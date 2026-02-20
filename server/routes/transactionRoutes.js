const express = require('express');
const router = express.Router();
const {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction
} = require('../controllers/transactionController');
const protect = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createTransactionSchema,
  updateTransactionSchema
} = require('../validators/transactionValidators');

// All routes are protected
router.use(protect);

router.route('/')
  .get(getTransactions)
  .post(validate(createTransactionSchema), createTransaction);

router.route('/:id')
  .patch(validate(updateTransactionSchema), updateTransaction)
  .delete(deleteTransaction);

module.exports = router;
