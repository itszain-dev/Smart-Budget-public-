import api from './api';
import cache from '../utils/cache';
import deduplicator from '../utils/requestDeduplicator';

const budgetService = {
  // Get all budgets
  getAll: async (period = null) => {
    const params = period ? { period } : {};
    const cacheKey = cache.generateKey('budgets', params);
    const cached = cache.get(cacheKey);
    
    if (cached) return cached;
    
    return deduplicator.request(cacheKey, async () => {
      const response = await api.get('/budgets', { params });
      cache.set(cacheKey, response.data, 'budgets');
      return response.data;
    });
  },

  // Create budget
  create: async (budgetData) => {
    const response = await api.post('/budgets', budgetData);
    
    // Invalidate related caches
    cache.invalidateType('budgets');
    
    return response.data;
  },

  // Update budget
  update: async (id, updates) => {
    const response = await api.patch(`/budgets/${id}`, updates);
    
    // Invalidate related caches
    cache.invalidateType('budgets');
    
    return response.data;
  },

  // Delete budget
  delete: async (id) => {
    const response = await api.delete(`/budgets/${id}`);
    
    // Invalidate related caches
    cache.invalidateType('budgets');
    
    return response.data;
  },

  // Check budget alerts
  checkAlerts: async (period) => {
    const response = await api.post('/budgets/check-alerts', { period });
    return response.data;
  }
};

export default budgetService;
