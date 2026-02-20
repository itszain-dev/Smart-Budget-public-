const { Budget, Transaction, Category, Notification } = require('../models');
const mongoose = require('mongoose');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { BUDGET_THRESHOLDS, NOTIFICATION_TYPES } = require('../utils/constants');
const { getPeriodDates, calculatePercentage } = require('../utils/helpers');

// Helper function to create budget notification
const createBudgetNotification = async (userId, type, categoryName, percentage, period, budgetId = null) => {
  const titles = {
    budget_warning: '⚠️ Budget Warning',
    budget_critical: '🚨 Budget Critical',
    budget_exceeded: '❌ Budget Exceeded'
  };

  const messages = {
    budget_warning: `You've used ${percentage}% of your ${categoryName} budget for ${period}`,
    budget_critical: `Critical: ${percentage}% of ${categoryName} budget used for ${period}`,
    budget_exceeded: `Budget exceeded! You've spent ${percentage}% of ${categoryName} budget for ${period}`
  };

  await Notification.create({
    userId,
    type,
    title: titles[type],
    message: messages[type],
    meta: { categoryName, percentage, period, budgetId: budgetId ? budgetId.toString() : null }
  });
};

// Helper to calculate budget status
const calculateBudgetStatus = async (budget, userId) => {
  try {
    const { start, end } = getPeriodDates(budget.period);

    let spentAmount;

    if (budget.scope === 'overall') {
      // Calculate total expenses for the period
      const result = await Transaction.aggregate([
        {
          $match: {
            userId: new mongoose.Types.ObjectId(userId),
            type: 'expense',
            timestamp: { $gte: start, $lte: end }
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$amount' }
          }
        }
      ]);
      spentAmount = result.length > 0 ? result[0].total : 0;
    } else {
      // Calculate expenses for specific category
      const result = await Transaction.aggregate([
        {
          $match: {
            userId: new mongoose.Types.ObjectId(userId),
            categoryId: new mongoose.Types.ObjectId(budget.categoryId),
            type: 'expense',
            timestamp: { $gte: start, $lte: end }
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$amount' }
          }
        }
      ]);
      spentAmount = result.length > 0 ? result[0].total : 0;
    }

    const percentage = calculatePercentage(spentAmount, budget.amount);
    const remaining = budget.amount - spentAmount;

    return {
      spent: spentAmount,
      percentage: Math.round(percentage * 100) / 100,
      remaining,
      status: percentage >= 100 ? 'exceeded' :
        percentage >= 90 ? 'critical' :
          percentage >= 80 ? 'warning' : 'safe'
    };
  } catch (error) {
    console.error('Error calculating budget status:', error);
    // Return default values if calculation fails
    return {
      spent: 0,
      percentage: 0,
      remaining: budget.amount || 0,
      status: 'safe'
    };
  }
};

// @desc    Get all budgets for user
// @route   GET /api/budgets
// @access  Private
const getBudgets = asyncHandler(async (req, res, next) => {
  const { period } = req.query;

  const query = { userId: req.user._id };
  if (period) query.period = period;

  const budgets = await Budget.find(query)
    .populate('categoryId', 'name icon color')
    .sort({ period: -1, scope: 1 });

  // Calculate status for each budget
  const budgetsWithStatus = await Promise.all(
    budgets.map(async (budget) => {
      try {
        const status = await calculateBudgetStatus(budget, req.user._id);
        const budgetObj = budget.toObject();
        // Map categoryId to category for frontend compatibility
        if (budgetObj.categoryId) {
          budgetObj.category = budgetObj.categoryId;
        }
        return {
          ...budgetObj,
          ...status
        };
      } catch (error) {
        console.error(`Error processing budget ${budget._id}:`, error);
        // Return budget with default status if error occurs
        const budgetObj = budget.toObject();
        if (budgetObj.categoryId) {
          budgetObj.category = budgetObj.categoryId;
        }
        return {
          ...budgetObj,
          spent: 0,
          percentage: 0,
          remaining: budgetObj.amount || 0,
          status: 'safe'
        };
      }
    })
  );

  res.status(200).json({
    success: true,
    count: budgetsWithStatus.length,
    data: budgetsWithStatus
  });
});

// @desc    Create new budget
// @route   POST /api/budgets
// @access  Private
const createBudget = asyncHandler(async (req, res, next) => {
  const { period, scope, categoryId, amount } = req.body;

  // If scope is category, verify category exists
  if (scope === 'category') {
    const category = await Category.findOne({
      _id: categoryId,
      userId: req.user._id
    });

    if (!category) {
      return next(new AppError('Category not found', 404));
    }
  }

  // Check if budget already exists
  const existingBudget = await Budget.findOne({
    userId: req.user._id,
    period,
    scope,
    ...(scope === 'category' && { categoryId })
  });

  if (existingBudget) {
    return next(new AppError('Budget already exists for this period and scope', 400));
  }

  const budget = await Budget.create({
    userId: req.user._id,
    period,
    scope,
    categoryId: scope === 'category' ? categoryId : null,
    amount
  });

  await budget.populate('categoryId', 'name icon color');

  // Calculate initial status
  const status = await calculateBudgetStatus(budget, req.user._id);
  const budgetObj = budget.toObject();
  // Map categoryId to category for frontend compatibility
  if (budgetObj.categoryId) {
    budgetObj.category = budgetObj.categoryId;
  }

  res.status(201).json({
    success: true,
    data: {
      ...budgetObj,
      ...status
    }
  });
});

// @desc    Update budget
// @route   PATCH /api/budgets/:id
// @access  Private
const updateBudget = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { scope, period, categoryId } = req.body;

  let budget = await Budget.findOne({ _id: id, userId: req.user._id });

  if (!budget) {
    return next(new AppError('Budget not found', 404));
  }

  // Check for duplicates if changing scope/period/category
  // We need to check if ANY of these identifying fields are changing to something that already exists
  const targetScope = scope || budget.scope;
  const targetPeriod = period || budget.period;
  const targetCategoryId = scope === 'overall' ? null : (categoryId !== undefined ? categoryId : budget.categoryId);

  // If any critical field is changing, check for duplicates
  if (
    (scope && scope !== budget.scope) ||
    (period && period !== budget.period) ||
    (categoryId !== undefined && categoryId !== String(budget.categoryId))
  ) {
    const existingBudget = await Budget.findOne({
      userId: req.user._id,
      _id: { $ne: id }, // Exclude current budget
      period: targetPeriod,
      scope: targetScope,
      ...(targetScope === 'category' && { categoryId: targetCategoryId })
    });

    if (existingBudget) {
      return next(new AppError('A budget already exists for this period and category', 400));
    }
  }

  // If scope is changing to overall, ensure categoryId is nulled
  const updateData = { ...req.body };
  if (scope === 'overall') {
    updateData.categoryId = null;
  }

  budget = await Budget.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true
  }).populate('categoryId', 'name icon color');

  const status = await calculateBudgetStatus(budget, req.user._id);
  const budgetObj = budget.toObject();
  // Map categoryId to category for frontend compatibility
  if (budgetObj.categoryId) {
    budgetObj.category = budgetObj.categoryId;
  }

  res.status(200).json({
    success: true,
    data: {
      ...budgetObj,
      ...status
    }
  });
});

// @desc    Delete budget
// @route   DELETE /api/budgets/:id
// @access  Private
const deleteBudget = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const budget = await Budget.findOne({ _id: id, userId: req.user._id });

  if (!budget) {
    return next(new AppError('Budget not found', 404));
  }

  await Budget.findByIdAndDelete(id);

  res.status(200).json({
    success: true,
    message: 'Budget deleted successfully'
  });
});

// @desc    Check budget alerts (can be called after transactions)
// @route   POST /api/budgets/check-alerts
// @access  Private
const checkBudgetAlerts = asyncHandler(async (req, res, next) => {
  const { period } = req.body;

  const budgets = await Budget.find({
    userId: req.user._id,
    period
  }).populate('categoryId', 'name');

  const alerts = [];

  for (const budget of budgets) {
    const status = await calculateBudgetStatus(budget, req.user._id);
    const categoryName = budget.scope === 'overall' ? 'Overall' : budget.categoryId.name;

    // Create notifications based on status
    if (status.percentage >= 100) {
      await createBudgetNotification(
        req.user._id,
        NOTIFICATION_TYPES.BUDGET_EXCEEDED,
        categoryName,
        Math.round(status.percentage),
        period,
        budget._id
      );
      alerts.push({ budget: categoryName, status: 'exceeded', percentage: status.percentage });
    } else if (status.percentage >= 90) {
      await createBudgetNotification(
        req.user._id,
        NOTIFICATION_TYPES.BUDGET_CRITICAL,
        categoryName,
        Math.round(status.percentage),
        period,
        budget._id
      );
      alerts.push({ budget: categoryName, status: 'critical', percentage: status.percentage });
    } else if (status.percentage >= 80) {
      await createBudgetNotification(
        req.user._id,
        NOTIFICATION_TYPES.BUDGET_WARNING,
        categoryName,
        Math.round(status.percentage),
        period,
        budget._id
      );
      alerts.push({ budget: categoryName, status: 'warning', percentage: status.percentage });
    }
  }

  res.status(200).json({
    success: true,
    data: alerts
  });
});

// Helper to check and create notifications for budget alerts after transaction
const checkAndNotifyBudgetAlerts = async (userId, transactionTimestamp) => {
  try {
    // Get the period from transaction timestamp
    const period = new Date(transactionTimestamp).toISOString().slice(0, 7); // YYYY-MM

    // Find all budgets for this period
    const budgets = await Budget.find({
      userId,
      period
    }).populate('categoryId', 'name');

    for (const budget of budgets) {
      const status = await calculateBudgetStatus(budget, userId);
      const categoryName = budget.scope === 'overall' ? 'Overall' : budget.categoryId?.name || 'Budget';

      // Determine notification type based on percentage
      let notificationType = null;
      if (status.percentage >= 100) {
        notificationType = NOTIFICATION_TYPES.BUDGET_EXCEEDED;
      } else if (status.percentage >= 90) {
        notificationType = NOTIFICATION_TYPES.BUDGET_CRITICAL;
      } else if (status.percentage >= 80) {
        notificationType = NOTIFICATION_TYPES.BUDGET_WARNING;
      }

      // Only create notification if there's an alert and it doesn't already exist
      if (notificationType) {
        // Check if notification already exists for this specific budget alert to avoid duplicates
        const existingNotification = await Notification.findOne({
          userId,
          type: notificationType,
          'meta.budgetId': budget._id.toString(),
          'meta.period': budget.period,
          createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Within last 24 hours
        });

        if (!existingNotification) {
          await createBudgetNotification(
            userId,
            notificationType,
            categoryName,
            Math.round(status.percentage),
            budget.period,
            budget._id
          );
        }
      }
    }
  } catch (error) {
    console.error('Error checking budget alerts:', error);
    // Don't throw error, just log it - transaction should still succeed
  }
};

module.exports = {
  getBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
  checkBudgetAlerts,
  checkAndNotifyBudgetAlerts
};
