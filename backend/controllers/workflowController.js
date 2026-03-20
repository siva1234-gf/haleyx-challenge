const Workflow   = require('../models/Workflow');
const AppError   = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendCreated, buildPagination } = require('../utils/response');
const { PAGINATION } = require('../constants');

// ─────────────────────────────────────────────
// @desc    Create a new workflow
// @route   POST /api/v1/workflows
// ─────────────────────────────────────────────
const createWorkflow = asyncHandler(async (req, res) => {
  const { name, version, is_active, input_schema, start_step_id } = req.body;

  const workflow = await Workflow.create({ name, version, is_active, input_schema, start_step_id });

  sendCreated(res, workflow, 'Workflow created successfully');
});

// ─────────────────────────────────────────────
// @desc    List all workflows (paginated)
// @route   GET /api/v1/workflows
// ─────────────────────────────────────────────
const getAllWorkflows = asyncHandler(async (req, res) => {
  const {
    is_active,
    page  = PAGINATION.DEFAULT_PAGE,
    limit = PAGINATION.DEFAULT_LIMIT,
  } = req.query;

  const filter   = {};
  if (is_active !== undefined) filter.is_active = is_active === 'true';

  const safePage  = Math.max(1, Number(page));
  const safeLimit = Math.min(Number(limit), PAGINATION.MAX_LIMIT);
  const skip      = (safePage - 1) * safeLimit;

  const [workflows, total] = await Promise.all([
    Workflow.find(filter).sort({ createdAt: -1 }).skip(skip).limit(safeLimit),
    Workflow.countDocuments(filter),
  ]);

  sendSuccess(res, workflows, 200, 'Workflows fetched successfully',
    buildPagination(total, safePage, safeLimit));
});

// ─────────────────────────────────────────────
// @desc    Get a single workflow by ID
// @route   GET /api/v1/workflows/:id
// ─────────────────────────────────────────────
const getWorkflowById = asyncHandler(async (req, res) => {
  const workflow = await Workflow.findById(req.params.id).populate('start_step_id');

  if (!workflow) throw new AppError(`Workflow not found with id: ${req.params.id}`, 404);

  sendSuccess(res, workflow);
});

// ─────────────────────────────────────────────
// @desc    Update a workflow
// @route   PUT /api/v1/workflows/:id
// ─────────────────────────────────────────────
const updateWorkflow = asyncHandler(async (req, res) => {
  const workflow = await Workflow.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  );

  if (!workflow) throw new AppError(`Workflow not found with id: ${req.params.id}`, 404);

  sendSuccess(res, workflow, 200, 'Workflow updated successfully');
});

// ─────────────────────────────────────────────
// @desc    Delete a workflow
// @route   DELETE /api/v1/workflows/:id
// ─────────────────────────────────────────────
const deleteWorkflow = asyncHandler(async (req, res) => {
  const workflow = await Workflow.findByIdAndDelete(req.params.id);

  if (!workflow) throw new AppError(`Workflow not found with id: ${req.params.id}`, 404);

  sendSuccess(res, {}, 200, 'Workflow deleted successfully');
});

module.exports = { createWorkflow, getAllWorkflows, getWorkflowById, updateWorkflow, deleteWorkflow };
