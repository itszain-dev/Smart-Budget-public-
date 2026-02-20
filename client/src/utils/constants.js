// Budget thresholds for alerts
export const BUDGET_THRESHOLDS = {
  WARNING: 80,
  CRITICAL: 90,
  EXCEEDED: 100
};

// Notification types
export const NOTIFICATION_TYPES = {
  BUDGET_WARNING: 'budget_warning',
  BUDGET_CRITICAL: 'budget_critical',
  BUDGET_EXCEEDED: 'budget_exceeded',
  GOAL_COMPLETED: 'goal_completed'
};

// Report types
export const REPORT_TYPES = {
  WEEKLY: 'weekly',
  MONTHLY: 'monthly',
  YEARLY: 'yearly'
};

// Transaction types
export const TRANSACTION_TYPES = {
  INCOME: 'income',
  EXPENSE: 'expense'
};

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  LIMITS: [10, 20, 50, 100]
};

// Chart colors
export const CHART_COLORS = {
  income: '#16A34A',
  expense: '#DC2626',
  categories: [
    '#2563EB',
    '#14B8A6',
    '#6366F1',
    '#F59E0B',
    '#EF4444',
    '#10B981',
    '#8B5CF6',
    '#EC4899',
    '#0EA5E9',
    '#F97316'
  ]
};

// Budget status colors
export const BUDGET_STATUS_COLORS = {
  safe: 'success',
  warning: 'warning',
  critical: 'warning',
  exceeded: 'danger'
};

// Auto-refresh interval (in milliseconds)
export const REFRESH_INTERVAL = 30000; // 30 seconds

// Storage keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_DATA: 'user_data',
  THEME: 'theme_preference'
};
