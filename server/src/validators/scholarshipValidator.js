const { z } = require('zod');

const scholarshipRuleSchema = z.object({
  field: z.string().min(1),
  operator: z.enum(['lte', 'gte', 'eq', 'in', 'notIn']),
  value: z.unknown().refine((value) => value !== undefined),
  label: z.string().min(1),
});

const createScholarshipSchema = z.object({
  title: z.string().min(1),
  provider: z.string().min(1),
  description: z.string().min(1),
  amount: z.number().positive(),
  currency: z.string().default('INR'),
  deadline: z.coerce.date(),
  category: z.string().min(1),
  applicationUrl: z.url(),
  rules: z.array(scholarshipRuleSchema).default([]),
  isActive: z.boolean().default(true),
});

const updateScholarshipSchema = createScholarshipSchema.partial();

const studentProfileSchema = z.record(z.string(), z.unknown()).transform((profile) => {
  return Object.fromEntries(
    Object.entries(profile).map(([field, value]) => {
      if (typeof value !== 'string' || value.trim() === '') {
        return [field, value];
      }

      const number = Number(value);
      return [field, Number.isFinite(number) ? number : value];
    }),
  );
});

module.exports = {
  createScholarshipSchema,
  updateScholarshipSchema,
  studentProfileSchema,
};
