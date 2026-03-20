const mongoose = require('mongoose');

const ExecutionSchema = new mongoose.Schema(
  {
    workflow_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workflow',
      required: [true, 'workflow_id is required'],
    },
    status: {
      type: String,
      enum: ['pending', 'running', 'paused', 'completed', 'failed'],
      default: 'pending',
    },
    data: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
      // Holds the runtime payload that rules are evaluated against
    },
    current_step_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Step',
      default: null,
    },
    started_at: {
      type: Date,
      default: null,
    },
    ended_at: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Fast status-based queries for dashboards / monitoring
ExecutionSchema.index({ workflow_id: 1, status: 1 });

module.exports = mongoose.model('Execution', ExecutionSchema);
