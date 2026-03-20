const mongoose = require('mongoose');

const RuleSchema = new mongoose.Schema(
  {
    step_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Step',
      required: [true, 'step_id is required'],
    },
    condition: {
      type: String,
      required: [true, 'Rule condition is required'],
      trim: true,
      // e.g. "data.amount > 1000" — evaluated at runtime
    },
    next_step_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Step',
      default: null,
      // null means end of workflow
    },
    priority: {
      type: Number,
      default: 0,
      // Lower number = higher priority; rules are evaluated in ascending order
    },
  },
  { timestamps: true }
);

// Efficient rule lookup per step, sorted by priority
RuleSchema.index({ step_id: 1, priority: 1 });

module.exports = mongoose.model('Rule', RuleSchema);
