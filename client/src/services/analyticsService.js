import api from './api';
import cache from '../utils/cache';
import deduplicator from '../utils/requestDeduplicator';

const analyticsService = {
  // Get summary for period
  getSummary: async (period) => {
    const cacheKey = cache.generateKey('analytics-summary', { period });
    const cached = cache.get(cacheKey);
    
    if (cached) return cached;
    
    return deduplicator.request(cacheKey, async () => {
      const response = await api.get('/analytics/summary', { params: { period } });
      cache.set(cacheKey, response.data, 'summary');
      return response.data;
    });
  },

  // Get trends
  getTrends: async (range = 'monthly', months = 6) => {
    const cacheKey = cache.generateKey('analytics-trends', { range, months });
    const cached = cache.get(cacheKey);
    
    if (cached) return cached;
    
    return deduplicator.request(cacheKey, async () => {
      const response = await api.get('/analytics/trends', { params: { range, months } });
      cache.set(cacheKey, response.data, 'analytics');
      return response.data;
    });
  },

  // Get category breakdown
  getCategoryBreakdown: async (period, type = 'expense') => {
    const cacheKey = cache.generateKey('analytics-categories', { period, type });
    const cached = cache.get(cacheKey);
    
    if (cached) return cached;
    
    return deduplicator.request(cacheKey, async () => {
      const response = await api.get('/analytics/categories', { params: { period, type } });
      cache.set(cacheKey, response.data, 'analytics');
      return response.data;
    });
  },

  // Get comparison
  getComparison: async (startPeriod, endPeriod) => {
    const cacheKey = cache.generateKey('analytics-comparison', { startPeriod, endPeriod });
    const cached = cache.get(cacheKey);
    
    if (cached) return cached;
    
    return deduplicator.request(cacheKey, async () => {
      const response = await api.get('/analytics/comparison', { 
        params: { startPeriod, endPeriod } 
      });
      cache.set(cacheKey, response.data, 'analytics');
      return response.data;
    });
  }
};

export default analyticsService;