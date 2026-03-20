const mongoose = require('mongoose');

const StepSchema = new mongoose.Schema(
  {
    workflow_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workflow',
      required: [true, 'workflow_id is required'],
    },
    name: {
      type: String,
      required: [true, 'Step name is required'],
      trim: true,
    },
    step_type: {
      type: String,
      enum: ['task', 'approval', 'notification'],
      required: [true, 'step_type is required'],
    },
    order: {
      type: Number,
      required: [true, 'Step order is required'],
      min: 0,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

// Ensure steps within a workflow have unique ordering
StepSchema.index({ workflow_id: 1, order: 1 }, { unique: true });

module.exports = mongoose.model('Step', StepSchema);
