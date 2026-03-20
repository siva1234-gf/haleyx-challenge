const mongoose = require('mongoose');

const ExecutionLogSchema = new mongoose.Schema(
  {
    execution_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Execution',
      required: [true, 'execution_id is required'],
    },
    step_name: {
      type: String,
      required: [true, 'step_name is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['success', 'failed', 'skipped'],
      required: [true, 'Log status is required'],
    },
    evaluated_rules: [
      {
        rule_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Rule' },
        condition: { type: String },
        matched: { type: Boolean },
      },
    ],
    next_step: {
      type: String,
      default: null,
      // Stores the next step name (or null if workflow ended)
    },
  },
  {
    timestamps: true,
    // Logs are append-only; disable update-heavy operations
  }
);

// Audit trail: all logs for a given execution in insertion order
ExecutionLogSchema.index({ execution_id: 1, createdAt: 1 });

module.exports = mongoose.model('ExecutionLog', ExecutionLogSchema);
