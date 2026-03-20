const Execution    = require('../models/Execution');
const ExecutionLog = require('../models/ExecutionLog');
const { runWorkflow }  = require('../services/workflowEngine');
const AppError     = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendCreated, buildPagination } = require('../utils/response');
const { PAGINATION, EXECUTION_STATUS } = require('../constants');

// ─────────────────────────────────────────────
// @desc    Start a workflow execution
// @route   POST /api/v1/executions/run/:workflow_id
// ─────────────────────────────────────────────
const startExecution = async (req, res, next) => {
  // NOTE: Cannot use asyncHandler here because the engine attaches `.execution`
  // to the error, which requires custom response handling before calling next().
  try {
    const inputData = req.body.data || {};
    const execution = await runWorkflow(req.params.workflow_id, inputData);

    sendCreated(res, execution, `Workflow execution ${execution.status}`);
  } catch (err) {
    if (err.execution) {
      return res.status(422).json({
        success: false,
        message: err.message,
        data:    err.execution,
      });
    }
    next(err);
  }
};

// ─────────────────────────────────────────────
// @desc    List executions (filterable, paginated)
// @route   GET /api/v1/executions
// ─────────────────────────────────────────────
const getAllExecutions = asyncHandler(async (req, res) => {
  const {
    workflow_id,
    status,
    page  = PAGINATION.DEFAULT_PAGE,
    limit = PAGINATION.DEFAULT_LIMIT,
  } = req.query;

  // Validate status if provided
  if (status && !Object.values(EXECUTION_STATUS).includes(status)) {
    throw new AppError(
      `Invalid status. Must be one of: ${Object.values(EXECUTION_STATUS).join(', ')}`, 400
    );
  }

  const filter    = {};
  if (workflow_id) filter.workflow_id = workflow_id;
  if (status)      filter.status      = status;

  const safePage  = Math.max(1, Number(page));
  const safeLimit = Math.min(Number(limit), PAGINATION.MAX_LIMIT);
  const skip      = (safePage - 1) * safeLimit;

  const [executions, total] = await Promise.all([
    Execution.find(filter)
      .populate('workflow_id', 'name version')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit),
    Execution.countDocuments(filter),
  ]);

  sendSuccess(res, executions, 200, 'Executions fetched successfully',
    buildPagination(total, safePage, safeLimit));
});

// ─────────────────────────────────────────────
// @desc    Get a single execution with full audit log
// @route   GET /api/v1/executions/:id
// ─────────────────────────────────────────────
const getExecutionById = asyncHandler(async (req, res) => {
  const execution = await Execution.findById(req.params.id)
    .populate('workflow_id',     'name version')
    .populate('current_step_id', 'name step_type');

  if (!execution) {
    throw new AppError(`Execution not found with id: ${req.params.id}`, 404);
  }

  const logs = await ExecutionLog.find({ execution_id: execution._id })
    .sort({ createdAt: 1 });

  sendSuccess(res, { execution, logs });
});

module.exports = { startExecution, getAllExecutions, getExecutionById };
