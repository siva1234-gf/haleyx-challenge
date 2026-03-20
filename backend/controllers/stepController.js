const Step       = require('../models/Step');
const Workflow   = require('../models/Workflow');
const AppError   = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendCreated } = require('../utils/response');

// ─────────────────────────────────────────────
// @desc    Add a step to a workflow
// @route   POST /api/v1/workflows/:workflow_id/steps
// ─────────────────────────────────────────────
const createStep = asyncHandler(async (req, res) => {
  const { workflow_id } = req.params;
  const { name, step_type, order, metadata } = req.body;

  let workflow = await Workflow.findById(workflow_id);
  if (!workflow) throw new AppError(`Workflow not found with id: ${workflow_id}`, 404);

  const step = await Step.create({ workflow_id, name, step_type, order, metadata });

  // Automatically assign the first step as the start_step
  if (!workflow.start_step_id) {
    workflow.start_step_id = step._id;
    await workflow.save();
  }

  sendCreated(res, step, 'Step created successfully');
});

// ─────────────────────────────────────────────
// @desc    List all steps in a workflow
// @route   GET /api/v1/workflows/:workflow_id/steps
// ─────────────────────────────────────────────
const getStepsByWorkflow = asyncHandler(async (req, res) => {
  const { workflow_id } = req.params;

  const workflow = await Workflow.findById(workflow_id);
  if (!workflow) throw new AppError(`Workflow not found with id: ${workflow_id}`, 404);

  const steps = await Step.find({ workflow_id }).sort({ order: 1 });

  sendSuccess(res, steps, 200, 'Steps fetched successfully');
});

// ─────────────────────────────────────────────
// @desc    Update a step by ID
// @route   PUT /api/v1/steps/:id
// ─────────────────────────────────────────────
const updateStep = asyncHandler(async (req, res) => {
  // Prevent workflow_id from being changed via update
  const { workflow_id, ...updateData } = req.body;

  const step = await Step.findByIdAndUpdate(
    req.params.id,
    { $set: updateData },
    { new: true, runValidators: true }
  );

  if (!step) throw new AppError(`Step not found with id: ${req.params.id}`, 404);

  sendSuccess(res, step, 200, 'Step updated successfully');
});

// ─────────────────────────────────────────────
// @desc    Delete a step by ID
// @route   DELETE /api/v1/steps/:id
// ─────────────────────────────────────────────
const deleteStep = asyncHandler(async (req, res) => {
  const step = await Step.findByIdAndDelete(req.params.id);

  if (!step) throw new AppError(`Step not found with id: ${req.params.id}`, 404);

  sendSuccess(res, {}, 200, 'Step deleted successfully');
});

module.exports = { createStep, getStepsByWorkflow, updateStep, deleteStep };
