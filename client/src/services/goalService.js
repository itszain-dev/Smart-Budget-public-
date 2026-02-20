import api from './api';
import cache from '../utils/cache';
import deduplicator from '../utils/requestDeduplicator';

const goalService = {
  // Get all goals
  getAll: async (status = null) => {
    const params = status ? { status } : {};
    const cacheKey = cache.generateKey('goals', params);
    const cached = cache.get(cacheKey);
    
    if (cached) return cached;
    
    return deduplicator.request(cacheKey, async () => {
      const response = await api.get('/goals', { params });
      cache.set(cacheKey, response.data, 'goals');
      return response.data;
    });
  },

  // Create goal
  create: async (goalData) => {
    const response = await api.post('/goals', goalData);
    
    // Invalidate related caches
    cache.invalidateType('goals');
    
    return response.data;
  },

  // Update goal
  update: async (id, updates) => {
    const response = await api.patch(`/goals/${id}`, updates);
    
    // Invalidate related caches
    cache.invalidateType('goals');
    
    return response.data;
  },

  // Delete goal
  delete: async (id) => {
    const response = await api.delete(`/goals/${id}`);
    
    // Invalidate related caches
    cache.invalidateType('goals');
    
    return response.data;
  }
};

export default goalService;
