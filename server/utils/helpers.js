/**
 * Format amount in PKR
 */
const formatCurrency = (amount) => {
  return `PKR ${amount.toLocaleString('en-PK', { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: 2 
  })}`;
};

/**
 * Calculate percentage
 */
const calculatePercentage = (part, total) => {
  if (total === 0) return 0;
  return (part / total) * 100;
};

/**
 * Get current period (YYYY-MM format)
 */
const getCurrentPeriod = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

/**
 * Get period from date (YYYY-MM format)
 */
const getPeriodFromDate = (date = new Date()) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

/**
 * Get start and end dates for a period
 */
const getPeriodDates = (period) => {
  // Default to current period if not provided
  const periodStr = period || getCurrentPeriod();
  
  // Handle different period formats
  if (periodStr.includes('-')) {
    const [year, month] = periodStr.split('-').map(Number);
    
    // If it's January, we might be looking at yearly data
    if (month === 1) {
      // Check if we should return full year
      const now = new Date();
      if (year < now.getFullYear() || (year === now.getFullYear() && now.getMonth() > 0)) {
        // Return full year for past years or if we're past January
        const start = new Date(year, 0, 1);
        const end = new Date(year, 11, 31, 23, 59, 59, 999);
        return { start, end };
      }
    }
    
    // Regular monthly period
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59, 999);
    return { start, end };
  }
  
  // Fallback to current month
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
  return { start, end };
};

/**
 * Get date range for report type
 */
const getDateRangeForReportType = (type) => {
  const now = new Date();
  let periodStart, periodEnd;

  switch (type) {
    case 'weekly':
      periodStart = new Date(now);
      periodStart.setDate(now.getDate() - 7);
      periodEnd = now;
      break;
    case 'monthly':
      periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
      periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
      break;
    case 'yearly':
      periodStart = new Date(now.getFullYear(), 0, 1);
      periodEnd = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
      break;
    default:
      throw new Error('Invalid report type');
  }

  return { periodStart, periodEnd };
};

/**
 * Calculate days between dates
 */
const getDaysBetween = (start, end) => {
  const diffTime = Math.abs(end - start);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

/**
 * Sanitize user input
 */
const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return input.trim().replace(/[<>]/g, '');
};

module.exports = {
  formatCurrency,
  calculatePercentage,
  getCurrentPeriod,
  getPeriodFromDate,
  getPeriodDates,
  getDateRangeForReportType,
  getDaysBetween,
  sanitizeInput
};
