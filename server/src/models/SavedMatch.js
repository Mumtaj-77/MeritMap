const mongoose = require('mongoose');

const matchResultSchema = new mongoose.Schema(
  {
    scholarship: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Scholarship',
      required: true,
    },
    title: { type: String, required: true },
    eligible: { type: Boolean, required: true },
    score: { type: Number, required: true },
    passedRules: { type: [mongoose.Schema.Types.Mixed], default: [] },
    failedRules: { type: [mongoose.Schema.Types.Mixed], default: [] },
  },
  { _id: false },
);

const savedMatchSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    studentName: { type: String, required: true },
    profile: { type: mongoose.Schema.Types.Mixed, required: true },
    results: { type: [matchResultSchema], default: [] },
  },
  { timestamps: true },
);

module.exports = mongoose.models.SavedMatch
  || mongoose.model('SavedMatch', savedMatchSchema);
