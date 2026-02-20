const { Goal, Notification } = require('../models');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { NOTIFICATION_TYPES } = require('../utils/constants');

// Helper to create goal completion notification
const createGoalCompletionNotification = async (userId, goalName) => {
  await Notification.create({
    userId,
    type: NOTIFICATION_TYPES.GOAL_COMPLETED,
    title: '🎉 Goal Completed!',
    message: `Congratulations! You've completed your goal: ${goalName}`,
    meta: { goalName }
  });
};

// @desc    Get all goals for user
// @route   GET /api/goals
// @access  Private
const getGoals = asyncHandler(async (req, res, next) => {
  const { status } = req.query;

  const query = { userId: req.user._id };
  if (status) query.status = status;

  const goals = await Goal.find(query).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: goals.length,
    data: goals
  });
});

// @desc    Create new goal
// @route   POST /api/goals
// @access  Private
const createGoal = asyncHandler(async (req, res, next) => {
  const { name, targetAmount, savedAmount } = req.body;

  const goal = await Goal.create({
    userId: req.user._id,
    name,
    targetAmount,
    savedAmount: savedAmount || 0
  });

  // Check if already completed on creation
  if (goal.status === 'completed') {
    await createGoalCompletionNotification(req.user._id, goal.name);
  }

  res.status(201).json({
    success: true,
    data: goal
  });
});

// @desc    Update goal
// @route   PATCH /api/goals/:id
// @access  Private
const updateGoal = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  let goal = await Goal.findOne({ _id: id, userId: req.user._id });

  if (!goal) {
    return next(new AppError('Goal not found', 404));
  }

  const wasCompleted = goal.status === 'completed';

  // Update goal fields
  Object.keys(req.body).forEach(key => {
    goal[key] = req.body[key];
  });

  // Check if goal should be marked as completed
  if (goal.savedAmount >= goal.targetAmount && goal.status !== 'completed') {
    goal.status = 'completed';
  }

  // Save the goal (triggers pre-save hooks)
  await goal.save();

  // Check if goal just became completed
  if (!wasCompleted && goal.status === 'completed') {
    await createGoalCompletionNotification(req.user._id, goal.name);
  }

  res.status(200).json({
    success: true,
    data: goal
  });
});

// @desc    Delete goal
// @route   DELETE /api/goals/:id
// @access  Private
const deleteGoal = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const goal = await Goal.findOne({ _id: id, userId: req.user._id });

  if (!goal) {
    return next(new AppError('Goal not found', 404));
  }

  await Goal.findByIdAndDelete(id);

  res.status(200).json({
    success: true,
    message: 'Goal deleted successfully'
  });
});

module.exports = {
  getGoals,
  createGoal,
  updateGoal,
  deleteGoal
};
