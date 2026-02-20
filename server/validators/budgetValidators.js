const Joi = require('joi');

const createBudgetSchema = Joi.object({
  period: Joi.string().pattern(/^\d{4}-\d{2}$/).required().messages({
    'string.pattern.base': 'Period must be in YYYY-MM format',
    'any.required': 'Period is required'
  }),
  scope: Joi.string().valid('category', 'overall').required().messages({
    'any.only': 'Scope must be either category or overall',
    'any.required': 'Scope is required'
  }),
  categoryId: Joi.string().when('scope', {
    is: 'category',
    then: Joi.required(),
    otherwise: Joi.allow(null)
  }).messages({
    'any.required': 'Category ID is required when scope is category'
  }),
  amount: Joi.number().min(0.01).required().messages({
    'number.min': 'Budget amount must be greater than 0',
    'any.required': 'Budget amount is required'
  })
}).options({ stripUnknown: true });

const updateBudgetSchema = Joi.object({
  period: Joi.string().pattern(/^\d{4}-\d{2}$/).messages({
    'string.pattern.base': 'Period must be in YYYY-MM format'
  }),
  scope: Joi.string().valid('category', 'overall').messages({
    'any.only': 'Scope must be either category or overall'
  }),
  categoryId: Joi.string().when('scope', {
    is: 'category',
    then: Joi.required(),
    otherwise: Joi.allow(null)
  }),
  amount: Joi.number().min(0.01).messages({
    'number.min': 'Budget amount must be greater than 0'
  })
}).options({ stripUnknown: true });

module.exports = {
  createBudgetSchema,
  updateBudgetSchema
};
