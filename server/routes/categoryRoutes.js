const express = require('express');
const router = express.Router();
const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
} = require('../controllers/categoryController');
const protect = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createCategorySchema,
  updateCategorySchema
} = require('../validators/categoryValidators');

// All routes are protected
router.use(protect);

router.route('/')
  .get(getCategories)
  .post(validate(createCategorySchema), createCategory);

router.route('/:id')
  .patch(validate(updateCategorySchema), updateCategory)
  .delete(deleteCategory);

module.exports = router;
