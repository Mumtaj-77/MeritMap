const mongoose = require('mongoose');
const Scholarship = require('../models/Scholarship');
const SavedMatch = require('../models/SavedMatch');
const evaluateScholarship = require('../utils/ruleEngine');
const {
  createScholarshipSchema,
  updateScholarshipSchema,
  studentProfileSchema,
} = require('../validators/scholarshipValidator');

const CLOSING_SOON_DAYS = 14;

function sendValidationError(res, error) {
  return res.status(400).json({
    error: 'Validation failed',
    details: error.issues.map(({ path, message, code }) => ({
      path: path.join('.'),
      message,
      code,
    })),
  });
}

function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

const listScholarships = asyncHandler(async (req, res) => {
  const filter = { isActive: true };

  if (typeof req.query.category === 'string' && req.query.category.trim() !== '') {
    filter.category = req.query.category.trim();
  }

  if (req.query.closingSoon === 'true') {
    const now = new Date();
    const closingSoonAt = new Date(now.getTime() + CLOSING_SOON_DAYS * 24 * 60 * 60 * 1000);
    filter.deadline = { $gte: now, $lte: closingSoonAt };
  }

  const scholarships = await Scholarship.find(filter).sort({ deadline: 1 });
  return res.json(scholarships);
});

const getScholarshipStats = asyncHandler(async (req, res) => {
  const now = new Date();
  const closingSoonAt = new Date(now.getTime() + CLOSING_SOON_DAYS * 24 * 60 * 60 * 1000);
  const [stats] = await Scholarship.aggregate([
    {
      $facet: {
        totalActive: [
          { $match: { isActive: true } },
          { $count: 'count' },
        ],
        closingSoon: [
          {
            $match: {
              isActive: true,
              deadline: { $gte: now, $lte: closingSoonAt },
            },
          },
          { $count: 'count' },
        ],
        byCategory: [
          { $match: { isActive: true } },
          { $group: { _id: '$category', count: { $sum: 1 } } },
          { $sort: { _id: 1 } },
          { $project: { _id: 0, category: '$_id', count: 1 } },
        ],
      },
    },
    {
      $project: {
        totalActive: { $ifNull: [{ $arrayElemAt: ['$totalActive.count', 0] }, 0] },
        closingSoon: { $ifNull: [{ $arrayElemAt: ['$closingSoon.count', 0] }, 0] },
        byCategory: 1,
      },
    },
  ]);

  return res.json(stats || { totalActive: 0, closingSoon: 0, byCategory: [] });
});

const getScholarship = asyncHandler(async (req, res) => {
  const scholarship = await Scholarship.findOne({ _id: req.params.id, isActive: true });

  if (!scholarship) {
    return res.status(404).json({ error: 'Scholarship not found' });
  }

  return res.json(scholarship);
});

const createScholarship = asyncHandler(async (req, res) => {
  const parsed = createScholarshipSchema.safeParse(req.body);

  if (!parsed.success) {
    return sendValidationError(res, parsed.error);
  }

  const scholarship = await Scholarship.create(parsed.data);
  return res.status(201).json(scholarship);
});

const updateScholarship = asyncHandler(async (req, res) => {
  const parsed = updateScholarshipSchema.safeParse(req.body);

  if (!parsed.success) {
    return sendValidationError(res, parsed.error);
  }

  const scholarship = await Scholarship.findByIdAndUpdate(
    req.params.id,
    { $set: parsed.data },
    { new: true, runValidators: true },
  );

  if (!scholarship) {
    return res.status(404).json({ error: 'Scholarship not found' });
  }

  return res.json(scholarship);
});

const deleteScholarship = asyncHandler(async (req, res) => {
  const scholarship = await Scholarship.findByIdAndDelete(req.params.id);

  if (!scholarship) {
    return res.status(404).json({ error: 'Scholarship not found' });
  }

  return res.json({ message: 'Scholarship deleted' });
});

const matchScholarships = asyncHandler(async (req, res) => {
  const parsed = studentProfileSchema.safeParse(req.body?.studentProfile);

  if (!parsed.success) {
    return sendValidationError(res, parsed.error);
  }

  const scholarships = await Scholarship.find({ isActive: true });
  const results = scholarships.map((scholarship) => ({
    scholarship: {
      _id: scholarship._id,
      title: scholarship.title,
      provider: scholarship.provider,
      amount: scholarship.amount,
      currency: scholarship.currency,
      deadline: scholarship.deadline,
      category: scholarship.category,
      applicationUrl: scholarship.applicationUrl,
    },
    ...evaluateScholarship(parsed.data, scholarship),
  }));

  results.sort((left, right) => (
    Number(right.eligible) - Number(left.eligible)
    || right.score - left.score
    || new Date(left.scholarship.deadline || 8640000000000000)
      - new Date(right.scholarship.deadline || 8640000000000000)
  ));

  return res.json(results);
});

const saveMatch = asyncHandler(async (req, res) => {
  const { studentName, profile, results } = req.body ?? {};

  if (typeof studentName !== 'string' || studentName.trim() === ''
    || !Array.isArray(results)) {
    return res.status(400).json({
      error: 'Validation failed',
      details: [{ path: '', message: 'studentName and results are required', code: 'invalid_input' }],
    });
  }

  const parsedProfile = studentProfileSchema.safeParse(profile);

  if (!parsedProfile.success) {
    return sendValidationError(res, parsedProfile.error);
  }

  const normalizedResults = results.map((result) => {
    if (result && typeof result === 'object' && typeof result.scholarship === 'string'
      && mongoose.isValidObjectId(result.scholarship)) {
      return { ...result, scholarship: new mongoose.Types.ObjectId(result.scholarship) };
    }

    return result;
  });

  const savedMatch = await SavedMatch.create({
    userId: req.user.id,
    studentName: studentName.trim(),
    profile: parsedProfile.data,
    results: normalizedResults,
  });

  return res.status(201).json(savedMatch);
});

const listMatches = asyncHandler(async (req, res) => {
  const matches = await SavedMatch.find({ userId: req.user.id }).sort({ createdAt: -1 });
  return res.json(matches);
});

module.exports = {
  listScholarships,
  getScholarshipStats,
  getScholarship,
  createScholarship,
  updateScholarship,
  deleteScholarship,
  matchScholarships,
  saveMatch,
  listMatches,
};