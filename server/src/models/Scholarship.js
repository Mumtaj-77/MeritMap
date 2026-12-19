const mongoose = require('mongoose');

const scholarshipRuleSchema = new mongoose.Schema(
  {
    field: { type: String, required: true },
    operator: {
      type: String,
      enum: ['lte', 'gte', 'eq', 'in', 'notIn'],
      required: true,
    },
    value: { type: mongoose.Schema.Types.Mixed, required: true },
    label: { type: String, required: true },
  },
  { _id: false },
);

const scholarshipSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    provider: { type: String, required: true },
    description: { type: String, required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    deadline: { type: Date, index: true },
    category: { type: String, required: true },
    applicationUrl: { type: String, required: true },
    rules: { type: [scholarshipRuleSchema], default: [] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

module.exports = mongoose.models.Scholarship
  || mongoose.model('Scholarship', scholarshipSchema);
