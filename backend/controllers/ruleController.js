/**
 * controllers/ruleController.js
 *
 * CRUD operations for Rules.
 * Rules are always scoped to a parent Step.
 */

const Rule       = require('../models/Rule');
const Step       = require('../models/Step');
const AppError   = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendCreated } = require('../utils/response');

// ─────────────────────────────────────────────
// @desc    Create a rule for a step
// @route   POST /api/rules
// @access  Public
// ─────────────────────────────────────────────
const createRule = asyncHandler(async (req, res) => {
  const { step_id, condition, next_step_id, priority } = req.body;

  // Confirm parent step exists
  const step = await Step.findById(step_id);
  if (!step) throw new AppError(`Step not found with id: ${step_id}`, 404);

  // If next_step_id is provided, confirm it exists
  if (next_step_id) {
    const nextStep = await Step.findById(next_step_id);
    if (!nextStep) {
      throw new AppError(`Next step not found with id: ${next_step_id}`, 404);
    }
  }

  const rule = await Rule.create({ step_id, condition, next_step_id, priority });

  sendCreated(res, rule, 'Rule created successfully');
});

// ─────────────────────────────────────────────
// @desc    List all rules for a step (ordered by priority)
// @route   GET /api/rules?step_id=:step_id
// @access  Public
// ─────────────────────────────────────────────
const getRulesByStep = asyncHandler(async (req, res) => {
  const { step_id } = req.query;

  if (!step_id) throw new AppError('Query parameter step_id is required', 400);

  const step = await Step.findById(step_id);
  if (!step) throw new AppError(`Step not found with id: ${step_id}`, 404);

  const rules = await Rule.find({ step_id })
    .populate('next_step_id', 'name step_type')
    .sort({ priority: 1 });

  sendSuccess(res, rules, 200, 'Rules fetched successfully');
});

// ─────────────────────────────────────────────
// @desc    Get a single rule by ID
// @route   GET /api/rules/:id
// @access  Public
// ─────────────────────────────────────────────
const getRuleById = asyncHandler(async (req, res) => {
  const rule = await Rule.findById(req.params.id)
    .populate('step_id',      'name step_type')
    .populate('next_step_id', 'name step_type');

  if (!rule) throw new AppError(`Rule not found with id: ${req.params.id}`, 404);

  sendSuccess(res, rule);
});

// ─────────────────────────────────────────────
// @desc    Update a rule
// @route   PUT /api/rules/:id
// @access  Public
// ─────────────────────────────────────────────
const updateRule = asyncHandler(async (req, res) => {
  // Prevent step_id re-assignment via update
  const { step_id, ...updateData } = req.body;

  const rule = await Rule.findByIdAndUpdate(
    req.params.id,
    { $set: updateData },
    { new: true, runValidators: true }
  );

  if (!rule) throw new AppError(`Rule not found with id: ${req.params.id}`, 404);

  sendSuccess(res, rule, 200, 'Rule updated successfully');
});

// ─────────────────────────────────────────────
// @desc    Delete a rule
// @route   DELETE /api/rules/:id
// @access  Public
// ─────────────────────────────────────────────
const deleteRule = asyncHandler(async (req, res) => {
  const rule = await Rule.findByIdAndDelete(req.params.id);

  if (!rule) throw new AppError(`Rule not found with id: ${req.params.id}`, 404);

  sendSuccess(res, {}, 200, 'Rule deleted successfully');
});

module.exports = { createRule, getRulesByStep, getRuleById, updateRule, deleteRule };
