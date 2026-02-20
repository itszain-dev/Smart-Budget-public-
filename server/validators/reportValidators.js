const Joi = require('joi');

const generateReportSchema = Joi.object({
  type: Joi.string().valid('weekly', 'monthly', 'yearly', 'custom').required().messages({
    'any.only': 'Report type must be weekly, monthly, yearly, or custom',
    'any.required': 'Report type is required'
  }),
  format: Joi.string().valid('csv', 'pdf', 'xlsx', 'excel').required().messages({
    'any.only': 'Format must be csv, pdf, or xlsx',
    'any.required': 'Format is required'
  }),
  startDate: Joi.date().optional().messages({
    'date.base': 'Start date must be a valid date'
  }),
  endDate: Joi.date().optional().when('startDate', {
    is: Joi.exist(),
    then: Joi.date().min(Joi.ref('startDate')).required().messages({
      'date.min': 'End date must be after start date',
      'any.required': 'End date is required when start date is provided'
    })
  })
});

module.exports = {
  generateReportSchema
};
