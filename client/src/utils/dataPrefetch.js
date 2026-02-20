/**
 * Data Prefetching Utility
 * Prefetches data for pages before navigation
 */

import analyticsService from '../services/analyticsService';
import transactionService from '../services/transactionService';
import budgetService from '../services/budgetService';
import goalService from '../services/goalService';
import reportService from '../services/reportService';
import connectionMonitor from './connectionAware';

class DataPrefetcher {
  constructor() {
    this.prefetchQueue = new Map();
    this.prefetchedRoutes = new Set();
  }

  /**
   * Prefetch data for a specific route
   * @param {string} route - Route path
   */
  async prefetchRoute(route) {
    // Don't prefetch if already done or connection is poor
    if (this.prefetchedRoutes.has(route) || connectionMonitor.isSlow()) {
      return;
    }

    // Don't prefetch if offline
    if (!connectionMonitor.isOnline()) {
      return;
    }

    const recommendations = connectionMonitor.getRecommendations();
    if (!recommendations.enablePrefetch) {
      return;
    }

    // Cancel if already in queue
    const existing = this.prefetchQueue.get(route);
    if (existing) {
      clearTimeout(existing);
    }

    // Delay prefetch slightly to avoid interfering with current page
    const timeoutId = setTimeout(async () => {
      try {
        await this.executePrefetch(route);
        this.prefetchedRoutes.add(route);
      } catch (error) {
        console.debug(`Prefetch failed for ${route}:`, error);
      } finally {
        this.prefetchQueue.delete(route);
      }
    }, 500);

    this.prefetchQueue.set(route, timeoutId);
  }

  /**
   * Execute prefetch based on route
   * @param {string} route - Route path
   */
  async executePrefetch(route) {
    switch (route) {
      case '/':
      case '/dashboard':
        // Prefetch dashboard data
        await Promise.all([
          analyticsService.getSummary().catch(() => {}),
          analyticsService.getTrends('monthly', 6).catch(() => {}),
          transactionService.getAll({ limit: 5 }).catch(() => {}),
        ]);
        break;

      case '/transactions':
        // Prefetch transactions
        await transactionService.getAll({ limit: 100 }).catch(() => {});
        break;

      case '/budgets':
        // Prefetch budgets
        await budgetService.getAll().catch(() => {});
        break;

      case '/goals':
        // Prefetch goals
        await goalService.getAll().catch(() => {});
        break;

      case '/analytics':
        // Prefetch analytics data
        await Promise.all([
          analyticsService.getSummary().catch(() => {}),
          analyticsService.getTrends('monthly', 6).catch(() => {}),
          analyticsService.getCategoryBreakdown(getCurrentPeriod(), 'expense').catch(() => {}),
        ]);
        break;

      case '/reports':
        // Prefetch reports
        await reportService.getAll().catch(() => {});
        break;

      default:
        // No prefetch for unknown routes
        break;
    }
  }

  /**
   * Cancel prefetch for a route
   * @param {string} route - Route path
   */
  cancelPrefetch(route) {
    const timeoutId = this.prefetchQueue.get(route);
    if (timeoutId) {
      clearTimeout(timeoutId);
      this.prefetchQueue.delete(route);
    }
  }

  /**
   * Cancel all pending prefetches
   */
  cancelAll() {
    this.prefetchQueue.forEach(timeoutId => clearTimeout(timeoutId));
    this.prefetchQueue.clear();
  }

  /**
   * Clear prefetch history (force re-prefetch next time)
   */
  clearHistory() {
    this.prefetchedRoutes.clear();
  }

  /**
   * Prefetch data for likely next pages based on current route
   * @param {string} currentRoute - Current route path
   */
  prefetchLikelyNext(currentRoute) {
    const predictions = this.getPredictions(currentRoute);
    predictions.forEach(route => this.prefetchRoute(route));
  }

  /**
   * Get predicted next routes based on current route and common patterns
   * @param {string} currentRoute - Current route path
   * @returns {string[]} Predicted routes
   */
  getPredictions(currentRoute) {
    const patterns = {
      '/': ['/transactions', '/analytics', '/budgets'], // Dashboard → likely to check transactions or analytics
      '/transactions': ['/analytics', '/budgets'], // After transactions, often check analytics
      '/budgets': ['/transactions', '/analytics'], // After budgets, check transactions or analytics
      '/goals': ['/transactions'], // After goals, might add transactions
      '/analytics': ['/reports', '/transactions'], // Analytics → reports or transactions
      '/reports': ['/analytics'], // Reports → back to analytics
      '/categories': ['/transactions', '/budgets'], // Categories → transactions or budgets
      '/settings': ['/'], // Settings → back to dashboard
    };

    return patterns[currentRoute] || [];
  }
}

/**
 * Helper to get current period in YYYY-MM format
 */
function getCurrentPeriod() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

const dataPrefetcher = new DataPrefetcher();

export default dataPrefetcher;
