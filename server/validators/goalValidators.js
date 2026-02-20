const Joi = require('joi');

const createGoalSchema = Joi.object({
  name: Joi.string().min(2).max(100).required().messages({
    'string.min': 'Goal name must be at least 2 characters',
    'string.max': 'Goal name cannot exceed 100 characters',
    'any.required': 'Goal name is required'
  }),
  targetAmount: Joi.number().min(0.01).required().messages({
    'number.min': 'Target amount must be greater than 0',
    'any.required': 'Target amount is required'
  }),
  monthlyContribution: Joi.number().min(0).default(0).messages({
    'number.min': 'Monthly contribution cannot be negative'
  }),
  savedAmount: Joi.number().min(0).default(0).messages({
    'number.min': 'Saved amount cannot be negative'
  }),
  icon: Joi.string().default('FaBullseye'),
  color: Joi.string().pattern(/^#[0-9A-F]{6}$/i).default('#2563EB').messages({
    'string.pattern.base': 'Color must be a valid hex color code'
  })
});

const updateGoalSchema = Joi.object({
  name: Joi.string().min(2).max(100).messages({
    'string.min': 'Goal name must be at least 2 characters',
    'string.max': 'Goal name cannot exceed 100 characters'
  }),
  targetAmount: Joi.number().min(0.01).messages({
    'number.min': 'Target amount must be greater than 0'
  }),
  monthlyContribution: Joi.number().min(0).messages({
    'number.min': 'Monthly contribution cannot be negative'
  }),
  savedAmount: Joi.number().min(0).messages({
    'number.min': 'Saved amount cannot be negative'
  }),
  status: Joi.string().valid('active', 'completed'),
  icon: Joi.string(),
  color: Joi.string().pattern(/^#[0-9A-F]{6}$/i).messages({
    'string.pattern.base': 'Color must be a valid hex color code'
  })
});

module.exports = {
  createGoalSchema,
  updateGoalSchema
};
