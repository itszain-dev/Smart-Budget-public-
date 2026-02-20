const express = require('express');
const router = express.Router();
const {
  getBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
  checkBudgetAlerts
} = require('../controllers/budgetController');
const protect = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createBudgetSchema,
  updateBudgetSchema
} = require('../validators/budgetValidators');

// All routes are protected
router.use(protect);

router.route('/')
  .get(getBudgets)
  .post(validate(createBudgetSchema), createBudget);

router.post('/check-alerts', checkBudgetAlerts);

router.route('/:id')
  .patch(validate(updateBudgetSchema), updateBudget)
  .delete(deleteBudget);

module.exports = router;
