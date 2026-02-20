const express = require('express');
const router = express.Router();
const {
  generateReport,
  getReports,
  downloadReport,
  deleteReport
} = require('../controllers/reportController');
const protect = require('../middleware/auth');
const validate = require('../middleware/validate');
const { generateReportSchema } = require('../validators/reportValidators');

// All routes are protected
router.use(protect);

router.post('/generate', validate(generateReportSchema), generateReport);
router.get('/', getReports);
router.get('/:id/download', downloadReport);
router.delete('/:id', deleteReport);

module.exports = router;
