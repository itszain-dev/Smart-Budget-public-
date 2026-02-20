const Joi = require('joi');

const createTransactionSchema = Joi.object({
  type: Joi.string().valid('income', 'expense').required().messages({
    'any.only': 'Type must be either income or expense',
    'any.required': 'Transaction type is required'
  }),
  amount: Joi.number().min(0.01).required().messages({
    'number.min': 'Amount must be greater than 0',
    'any.required': 'Amount is required'
  }),
  categoryId: Joi.string().optional().allow(null, ''),
  description: Joi.string().max(280).allow('').optional().default('').messages({
    'string.max': 'Description cannot exceed 280 characters'
  }),
  timestamp: Joi.date().optional().default(Date.now)
});

const updateTransactionSchema = Joi.object({
  type: Joi.string().valid('income', 'expense'),
  amount: Joi.number().min(0.01).messages({
    'number.min': 'Amount must be greater than 0'
  }),
  categoryId: Joi.string(),
  description: Joi.string().max(280).allow('').messages({
    'string.max': 'Description cannot exceed 280 characters'
  }),
  timestamp: Joi.date()
});

module.exports = {
  createTransactionSchema,
  updateTransactionSchema
};
