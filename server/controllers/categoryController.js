const { Category, Transaction } = require('../models');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get all categories for user
// @route   GET /api/categories
// @access  Private
const getCategories = asyncHandler(async (req, res, next) => {
  const categories = await Category.find({ userId: req.user._id }).sort({ isSystem: 1, name: 1 });

  // Get transaction counts for each category
  const categoriesWithCounts = await Promise.all(
    categories.map(async (category) => {
      const transactionCount = await Transaction.countDocuments({
        userId: req.user._id,
        categoryId: category._id
      });

      return {
        ...category.toObject(),
        transactionCount
      };
    })
  );

  res.status(200).json({
    success: true,
    count: categoriesWithCounts.length,
    data: categoriesWithCounts
  });
});

// @desc    Create new category
// @route   POST /api/categories
// @access  Private
const createCategory = asyncHandler(async (req, res, next) => {
  const { name, type, monthlyBudget, icon, color } = req.body;

  // Check if category name already exists for this user
  const existingCategory = await Category.findOne({
    userId: req.user._id,
    name: { $regex: new RegExp(`^${name}$`, 'i') }
  });

  if (existingCategory) {
    return next(new AppError('Category with this name already exists', 400));
  }

  const category = await Category.create({
    userId: req.user._id,
    name,
    type,
    monthlyBudget,
    icon,
    color,
    isSystem: false
  });

  res.status(201).json({
    success: true,
    data: category
  });
});

// @desc    Update category
// @route   PATCH /api/categories/:id
// @access  Private
const updateCategory = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  let category = await Category.findOne({ _id: id, userId: req.user._id });

  if (!category) {
    return next(new AppError('Category not found', 404));
  }

  // Check if user is trying to modify a system category name
  if (category.isSystem && req.body.name && req.body.name !== category.name) {
    return next(new AppError('Cannot rename system categories', 400));
  }

  // If updating name, check for duplicates
  if (req.body.name) {
    const existingCategory = await Category.findOne({
      userId: req.user._id,
      name: { $regex: new RegExp(`^${req.body.name}$`, 'i') },
      _id: { $ne: id }
    });

    if (existingCategory) {
      return next(new AppError('Category with this name already exists', 400));
    }
  }

  category = await Category.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    success: true,
    data: category
  });
});

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private
const deleteCategory = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { reassignTo } = req.query;

  const category = await Category.findOne({ _id: id, userId: req.user._id });

  if (!category) {
    return next(new AppError('Category not found', 404));
  }

  // Prevent deletion of system categories
  if (category.isSystem) {
    return next(new AppError('Cannot delete system categories', 400));
  }

  // Check if category has transactions
  const transactionCount = await Transaction.countDocuments({
    userId: req.user._id,
    categoryId: id
  });

  if (transactionCount > 0) {
    if (!reassignTo) {
      return next(new AppError(
        `Cannot delete category with ${transactionCount} transactions. Provide a reassignTo category ID.`,
        400
      ));
    }

    // Verify reassignment category exists
    const reassignCategory = await Category.findOne({
      _id: reassignTo,
      userId: req.user._id
    });

    if (!reassignCategory) {
      return next(new AppError('Reassignment category not found', 404));
    }

    // Reassign all transactions
    await Transaction.updateMany(
      { userId: req.user._id, categoryId: id },
      { categoryId: reassignTo }
    );
  }

  // Delete category
  await Category.findByIdAndDelete(id);

  res.status(200).json({
    success: true,
    message: `Category deleted successfully${transactionCount > 0 ? ` and ${transactionCount} transactions reassigned` : ''}`
  });
});

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
};
