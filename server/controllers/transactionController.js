const { Transaction, Category } = require('../models');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { PAGINATION } = require('../utils/constants');
const { checkAndNotifyBudgetAlerts } = require('./budgetController');

// @desc    Get all transactions for user with filters
// @route   GET /api/transactions
// @access  Private
const getTransactions = asyncHandler(async (req, res, next) => {
  const {
    page = PAGINATION.DEFAULT_PAGE,
    limit = PAGINATION.DEFAULT_LIMIT,
    type,
    categoryId,
    startDate,
    endDate,
    minAmount,
    maxAmount,
    search
  } = req.query;

  // Build query
  const query = { userId: req.user._id };

  if (type) query.type = type;
  if (categoryId) query.categoryId = categoryId;

  // Date range filter
  if (startDate || endDate) {
    query.timestamp = {};
    if (startDate) query.timestamp.$gte = new Date(startDate);
    if (endDate) query.timestamp.$lte = new Date(endDate);
  }

  // Amount range filter
  if (minAmount || maxAmount) {
    query.amount = {};
    if (minAmount) query.amount.$gte = parseFloat(minAmount);
    if (maxAmount) query.amount.$lte = parseFloat(maxAmount);
  }

  // Search in description
  if (search) {
    query.description = { $regex: search, $options: 'i' };
  }

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const limitNum = Math.min(parseInt(limit), PAGINATION.MAX_LIMIT);

  // Execute query
  const [transactions, total] = await Promise.all([
    Transaction.find(query)
      .populate('categoryId', 'name icon color type')
      .sort({ timestamp: -1, createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Transaction.countDocuments(query)
  ]);

  res.status(200).json({
    success: true,
    count: transactions.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / limitNum),
    data: transactions
  });
});

// @desc    Create new transaction
// @route   POST /api/transactions
// @access  Private
const createTransaction = asyncHandler(async (req, res, next) => {
  const { type, amount, categoryId, description, timestamp } = req.body;

  // Treat empty string as null for categoryId
  const validCategoryId = categoryId && categoryId.trim() !== '' ? categoryId : null;

  // Verify category exists and belongs to user (only if categoryId is provided)
  if (validCategoryId) {
    const category = await Category.findOne({
      _id: validCategoryId,
      userId: req.user._id
    });

    if (!category) {
      return next(new AppError('Category not found', 404));
    }

    // Validate category type matches transaction type
    if (category.type !== 'both' && category.type !== type) {
      return next(new AppError(
        `Category "${category.name}" is for ${category.type} only, cannot be used for ${type}`,
        400
      ));
    }
  }

  const transaction = await Transaction.create({
    userId: req.user._id,
    type,
    amount,
    categoryId: validCategoryId,
    description: description || '',
    timestamp: timestamp || new Date()
  });

  // Populate category details if exists
  if (validCategoryId) {
    await transaction.populate('categoryId', 'name icon color type');
  }

  // Check budget alerts for expense transactions
  if (type === 'expense') {
    await checkAndNotifyBudgetAlerts(req.user._id, transaction.timestamp);
  }

  res.status(201).json({
    success: true,
    data: transaction
  });
});

// @desc    Update transaction
// @route   PATCH /api/transactions/:id
// @access  Private
const updateTransaction = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { type, categoryId } = req.body;

  let transaction = await Transaction.findOne({ _id: id, userId: req.user._id });

  if (!transaction) {
    return next(new AppError('Transaction not found', 404));
  }

  // Treat empty string as null for categoryId
  const validCategoryId = categoryId && categoryId.trim() !== '' ? categoryId : null;

  // If changing category, verify it exists
  if (validCategoryId) {
    const category = await Category.findOne({
      _id: validCategoryId,
      userId: req.user._id
    });

    if (!category) {
      return next(new AppError('Category not found', 404));
    }

    // Validate category type
    const txType = type || transaction.type;
    if (category.type !== 'both' && category.type !== txType) {
      return next(new AppError(
        `Category "${category.name}" is for ${category.type} only`,
        400
      ));
    }
  }

  // Update categoryId to null if empty string was provided
  const updateData = { ...req.body };
  if (categoryId !== undefined && validCategoryId === null) {
    updateData.categoryId = null;
  }

  // Check budget alerts for expense transactions
  if (transaction.type === 'expense') {
    await checkAndNotifyBudgetAlerts(req.user._id, transaction.timestamp);
  }

  transaction = await Transaction.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true
  }).populate('categoryId', 'name icon color type');

  res.status(200).json({
    success: true,
    data: transaction
  });
});

// @desc    Delete transaction
// @route   DELETE /api/transactions/:id
// @access  Private
const deleteTransaction = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const transaction = await Transaction.findOne({ _id: id, userId: req.user._id });

  if (!transaction) {
    return next(new AppError('Transaction not found', 404));
  }

  await Transaction.findByIdAndDelete(id);

  res.status(200).json({
    success: true,
    message: 'Transaction deleted successfully'
  });
});

module.exports = {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction
};
