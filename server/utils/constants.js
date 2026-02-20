// System categories to be created for each new user
const SYSTEM_CATEGORIES = [
  {
    name: 'Salary',
    type: 'income',
    icon: 'FaMoneyBillWave',
    color: '#16A34A'
  },
  {
    name: 'Food',
    type: 'expense',
    icon: 'FaUtensils',
    color: '#F59E0B'
  },
  {
    name: 'Rent',
    type: 'expense',
    icon: 'FaHome',
    color: '#DC2626'
  },
  {
    name: 'Bills',
    type: 'expense',
    icon: 'FaFileInvoiceDollar',
    color: '#8B5CF6'
  },
  {
    name: 'Transport',
    type: 'expense',
    icon: 'FaCar',
    color: '#0EA5E9'
  },
  {
    name: 'Shopping',
    type: 'expense',
    icon: 'FaShoppingCart',
    color: '#EC4899'
  },
  {
    name: 'Healthcare',
    type: 'expense',
    icon: 'FaHeart',
    color: '#EF4444'
  },
  {
    name: 'Entertainment',
    type: 'expense',
    icon: 'FaFilm',
    color: '#6366F1'
  },
  {
    name: 'Other',
    type: 'both',
    icon: 'FaEllipsisH',
    color: '#6B7280'
  }
];

// Budget alert thresholds
const BUDGET_THRESHOLDS = {
  WARNING: 0.8,    // 80%
  CRITICAL: 0.9,   // 90%
  EXCEEDED: 1.0    // 100%
};

// Notification types
const NOTIFICATION_TYPES = {
  BUDGET_WARNING: 'budget_warning',
  BUDGET_CRITICAL: 'budget_critical',
  BUDGET_EXCEEDED: 'budget_exceeded',
  GOAL_COMPLETED: 'goal_completed'
};

// Report types
const REPORT_TYPES = {
  WEEKLY: 'weekly',
  MONTHLY: 'monthly',
  YEARLY: 'yearly'
};

// Pagination defaults
const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100
};

module.exports = {
  SYSTEM_CATEGORIES,
  BUDGET_THRESHOLDS,
  NOTIFICATION_TYPES,
  REPORT_TYPES,
  PAGINATION
};
