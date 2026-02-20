const Joi = require('joi');

const createCategorySchema = Joi.object({
  name: Joi.string().min(2).max(50).required().messages({
    'string.min': 'Category name must be at least 2 characters',
    'string.max': 'Category name cannot exceed 50 characters',
    'any.required': 'Category name is required'
  }),
  type: Joi.string().valid('income', 'expense', 'both').default('both'),
  monthlyBudget: Joi.number().min(0).allow(null).messages({
    'number.min': 'Monthly budget cannot be negative'
  }),
  icon: Joi.string().default('FaFolder'),
  color: Joi.string().pattern(/^#[0-9A-F]{6}$/i).default('#6B7280').messages({
    'string.pattern.base': 'Color must be a valid hex color code'
  })
});

const updateCategorySchema = Joi.object({
  name: Joi.string().min(2).max(50).messages({
    'string.min': 'Category name must be at least 2 characters',
    'string.max': 'Category name cannot exceed 50 characters'
  }),
  type: Joi.string().valid('income', 'expense', 'both'),
  monthlyBudget: Joi.number().min(0).allow(null).messages({
    'number.min': 'Monthly budget cannot be negative'
  }),
  icon: Joi.string(),
  color: Joi.string().pattern(/^#[0-9A-F]{6}$/i).messages({
    'string.pattern.base': 'Color must be a valid hex color code'
  })
});

module.exports = {
  createCategorySchema,
  updateCategorySchema
};
