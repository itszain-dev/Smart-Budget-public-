const { User, Category } = require('../models');
const { generateToken } = require('../utils/jwt');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { SYSTEM_CATEGORIES } = require('../utils/constants');

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res, next) => {
  const { name, email, password } = req.body;

  // Check if user already exists
  const userExists = await User.findOne({ email: email.toLowerCase() });
  if (userExists) {
    return next(new AppError('User already exists with this email', 400));
  }

  // Create user
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash: password
  });

  // Create system categories for the new user
  const systemCategories = SYSTEM_CATEGORIES.map(cat => ({
    ...cat,
    userId: user._id,
    isSystem: true
  }));
  await Category.insertMany(systemCategories);

  // Generate token
  const token = generateToken(user._id);

  // Send response
  res.status(201).json({
    success: true,
    data: {
      user,
      token
    }
  });
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // Find user with password field
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');

  if (!user) {
    return next(new AppError('Invalid email or password', 401));
  }

  // Check password
  const isPasswordCorrect = await user.comparePassword(password);

  if (!isPasswordCorrect) {
    return next(new AppError('Invalid email or password', 401));
  }

  // Generate token
  const token = generateToken(user._id);

  // Remove password from output
  user.passwordHash = undefined;

  res.status(200).json({
    success: true,
    data: {
      user,
      token
    }
  });
});

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user._id);

  res.status(200).json({
    success: true,
    data: user
  });
});

// @desc    Update user profile
// @route   PATCH /api/auth/me
// @access  Private
const updateProfile = asyncHandler(async (req, res, next) => {
  const { name } = req.body;

  const fieldsToUpdate = {};
  if (name) fieldsToUpdate.name = name;

  const user = await User.findByIdAndUpdate(
    req.user._id,
    fieldsToUpdate,
    { new: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    data: user
  });
});

// @desc    Change password
// @route   POST /api/auth/change-password
// @access  Private
const changePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  // Get user with password
  const user = await User.findById(req.user._id).select('+passwordHash');

  // Check current password
  const isPasswordCorrect = await user.comparePassword(currentPassword);

  if (!isPasswordCorrect) {
    return next(new AppError('Current password is incorrect', 401));
  }

  // Update password
  user.passwordHash = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password changed successfully'
  });
});

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logout = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
});

// @desc    Create test user (FOR TESTING ONLY)
// @route   POST /api/auth/create-test-user
// @access  Public
const createTestUser = asyncHandler(async (req, res, next) => {
  const testEmail = 'test@example.com';
  
  // Check if test user already exists
  const existingUser = await User.findOne({ email: testEmail });
  
  if (existingUser) {
    return res.status(200).json({
      success: true,
      message: 'Test user already exists',
      credentials: {
        email: 'test@example.com',
        password: 'test123'
      }
    });
  }

  // Create test user
  const user = await User.create({
    name: 'Test User',
    email: testEmail,
    passwordHash: 'test123'
  });

  // Create system categories for the test user
  const systemCategories = SYSTEM_CATEGORIES.map(cat => ({
    ...cat,
    userId: user._id,
    isSystem: true
  }));
  await Category.insertMany(systemCategories);

  res.status(201).json({
    success: true,
    message: 'Test user created successfully',
    credentials: {
      email: 'test@example.com',
      password: 'test123'
    }
  });
});

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  logout,
  createTestUser
};
