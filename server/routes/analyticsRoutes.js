const express = require('express');
const router = express.Router();
const {
  getSummary,
  getTrends,
  getCategoryBreakdown,
  getComparison
} = require('../controllers/analyticsController');
const protect = require('../middleware/auth');

// All routes are protected
router.use(protect);

router.get('/summary', getSummary);
router.get('/trends', getTrends);
router.get('/categories', getCategoryBreakdown);
router.get('/comparison', getComparison);

module.exports = router;
