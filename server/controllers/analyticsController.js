const { Transaction, Category } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const { getPeriodDates, getDaysBetween, calculatePercentage } = require('../utils/helpers');

// @desc    Get summary analytics for a period
// @route   GET /api/analytics/summary
// @access  Private
const getSummary = asyncHandler(async (req, res, next) => {
  const { period } = req.query; // YYYY-MM format
  const { start, end } = getPeriodDates(period);

  // Get totals for income and expenses
  const totals = await Transaction.aggregate([
    {
      $match: {
        userId: req.user._id,
        timestamp: { $gte: start, $lte: end }
      }
    },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' }
      }
    }
  ]);

  const income = totals.find(t => t._id === 'income')?.total || 0;
  const expense = totals.find(t => t._id === 'expense')?.total || 0;
  const balance = income - expense;

  // Get highest spending category
  const highestCategory = await Transaction.aggregate([
    {
      $match: {
        userId: req.user._id,
        type: 'expense',
        timestamp: { $gte: start, $lte: end }
      }
    },
    {
      $group: {
        _id: '$categoryId',
        total: { $sum: '$amount' }
      }
    },
    { $sort: { total: -1 } },
    { $limit: 1 },
    {
      $lookup: {
        from: 'categories',
        localField: '_id',
        foreignField: '_id',
        as: 'category'
      }
    },
    { $unwind: '$category' }
  ]);

  // Calculate daily average expense
  const days = getDaysBetween(start, end);
  const dailyAverage = days > 0 ? expense / days : 0;

  // Calculate MoM change for both income and expense
  const prevStart = new Date(start);
  prevStart.setMonth(prevStart.getMonth() - 1);
  const prevEnd = new Date(end);
  prevEnd.setMonth(prevEnd.getMonth() - 1);

  const prevTotals = await Transaction.aggregate([
    {
      $match: {
        userId: req.user._id,
        timestamp: { $gte: prevStart, $lte: prevEnd }
      }
    },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' }
      }
    }
  ]);

  const prevIncome = prevTotals.find(t => t._id === 'income')?.total || 0;
  const prevExpense = prevTotals.find(t => t._id === 'expense')?.total || 0;
  
  const incomeChange = prevIncome > 0 
    ? ((income - prevIncome) / prevIncome) * 100 
    : (income > 0 ? 100 : 0);
    
  const expenseChange = prevExpense > 0 
    ? ((expense - prevExpense) / prevExpense) * 100 
    : (expense > 0 ? 100 : 0);

  // Get category breakdown for expenses
  const categoryBreakdown = await Transaction.aggregate([
    {
      $match: {
        userId: req.user._id,
        type: 'expense',
        timestamp: { $gte: start, $lte: end }
      }
    },
    {
      $group: {
        _id: '$categoryId',
        amount: { $sum: '$amount' }
      }
    },
    {
      $lookup: {
        from: 'categories',
        localField: '_id',
        foreignField: '_id',
        as: 'category'
      }
    },
    { $unwind: '$category' },
    { $sort: { amount: -1 } },
    {
      $project: {
        name: '$category.name',
        amount: 1,
        color: '$category.color',
        icon: '$category.icon'
      }
    }
  ]);

  res.status(200).json({
    success: true,
    data: {
      period,
      income,
      expense,
      balance,
      dailyAverage: Math.round(dailyAverage * 100) / 100,
      highestSpendingCategory: highestCategory.length > 0 
        ? {
            name: highestCategory[0].category.name,
            amount: highestCategory[0].total,
            icon: highestCategory[0].category.icon,
            color: highestCategory[0].category.color
          }
        : null,
      incomeChange: Math.round(incomeChange * 100) / 100,
      expenseChange: Math.round(expenseChange * 100) / 100,
      categoryBreakdown
    }
  });
});

// @desc    Get trends data
// @route   GET /api/analytics/trends
// @access  Private
const getTrends = asyncHandler(async (req, res, next) => {
  const { range = 'monthly', months = 6 } = req.query;

  const now = new Date();
  const startDate = new Date(now);
  startDate.setMonth(now.getMonth() - parseInt(months));

  let groupByFormat;
  if (range === 'weekly') {
    groupByFormat = { $week: '$timestamp' };
  } else {
    groupByFormat = { 
      year: { $year: '$timestamp' },
      month: { $month: '$timestamp' }
    };
  }

  const trends = await Transaction.aggregate([
    {
      $match: {
        userId: req.user._id,
        timestamp: { $gte: startDate, $lte: now }
      }
    },
    {
      $group: {
        _id: {
          period: groupByFormat,
          type: '$type'
        },
        total: { $sum: '$amount' }
      }
    },
    { $sort: { '_id.period': 1 } }
  ]);

  // Format response as array with month/year info
  const formattedTrends = {};
  trends.forEach(item => {
    const periodKey = range === 'weekly' 
      ? `Week ${item._id.period}`
      : `${item._id.period.year}-${String(item._id.period.month).padStart(2, '0')}`;
    
    if (!formattedTrends[periodKey]) {
      formattedTrends[periodKey] = { 
        period: periodKey,
        month: item._id.period.month,
        year: item._id.period.year,
        income: 0, 
        expense: 0 
      };
    }
    formattedTrends[periodKey][item._id.type] = item.total;
  });

  // Convert to array and sort by date
  const trendsArray = Object.values(formattedTrends).sort((a, b) => {
    if (a.year !== b.year) return a.year - b.year;
    return a.month - b.month;
  });

  res.status(200).json({
    success: true,
    data: trendsArray
  });
});

// @desc    Get category breakdown
// @route   GET /api/analytics/categories
// @access  Private
const getCategoryBreakdown = asyncHandler(async (req, res, next) => {
  const { period, type = 'expense' } = req.query;
  const { start, end } = getPeriodDates(period);

  const breakdown = await Transaction.aggregate([
    {
      $match: {
        userId: req.user._id,
        type,
        timestamp: { $gte: start, $lte: end }
      }
    },
    {
      $group: {
        _id: '$categoryId',
        total: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    },
    {
      $lookup: {
        from: 'categories',
        localField: '_id',
        foreignField: '_id',
        as: 'category'
      }
    },
    { $unwind: '$category' },
    { $sort: { total: -1 } }
  ]);

  // Calculate total for percentages
  const grandTotal = breakdown.reduce((sum, item) => sum + item.total, 0);

  // Add percentage to each category
  const categoriesWithPercentage = breakdown.map(item => ({
    category: {
      id: item.category._id,
      name: item.category.name,
      icon: item.category.icon,
      color: item.category.color
    },
    amount: item.total,
    count: item.count,
    percentage: grandTotal > 0 ? calculatePercentage(item.total, grandTotal) : 0
  }));

  res.status(200).json({
    success: true,
    period,
    type,
    total: grandTotal,
    data: categoriesWithPercentage
  });
});

// @desc    Get expense vs income comparison
// @route   GET /api/analytics/comparison
// @access  Private
const getComparison = asyncHandler(async (req, res, next) => {
  const { startPeriod, endPeriod } = req.query;

  const start = getPeriodDates(startPeriod).start;
  const end = getPeriodDates(endPeriod).end;

  const comparison = await Transaction.aggregate([
    {
      $match: {
        userId: req.user._id,
        timestamp: { $gte: start, $lte: end }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$timestamp' },
          month: { $month: '$timestamp' },
          type: '$type'
        },
        total: { $sum: '$amount' }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ]);

  // Format response
  const formattedComparison = {};
  comparison.forEach(item => {
    const periodKey = `${item._id.year}-${String(item._id.month).padStart(2, '0')}`;
    if (!formattedComparison[periodKey]) {
      formattedComparison[periodKey] = { income: 0, expense: 0, balance: 0 };
    }
    formattedComparison[periodKey][item._id.type] = item.total;
  });

  // Calculate balance for each period
  Object.keys(formattedComparison).forEach(period => {
    formattedComparison[period].balance = 
      formattedComparison[period].income - formattedComparison[period].expense;
  });

  res.status(200).json({
    success: true,
    data: formattedComparison
  });
});

module.exports = {
  getSummary,
  getTrends,
  getCategoryBreakdown,
  getComparison
};
