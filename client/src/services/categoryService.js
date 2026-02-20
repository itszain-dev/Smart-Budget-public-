import api from './api';
import cache from '../utils/cache';
import deduplicator from '../utils/requestDeduplicator';

const categoryService = {
  // Get all categories
  getAll: async () => {
    const cacheKey = cache.generateKey('categories');
    const cached = cache.get(cacheKey);
    
    if (cached) return cached;
    
    return deduplicator.request(cacheKey, async () => {
      const response = await api.get('/categories');
      cache.set(cacheKey, response.data, 'categories');
      return response.data;
    });
  },

  // Create category
  create: async (categoryData) => {
    const response = await api.post('/categories', categoryData);
    
    // Invalidate categories cache
    cache.invalidateType('categories');
    
    return response.data;
  },

  // Update category
  update: async (id, updates) => {
    const response = await api.patch(`/categories/${id}`, updates);
    
    // Invalidate categories cache
    cache.invalidateType('categories');
    
    return response.data;
  },

  // Delete category
  delete: async (id, reassignTo = null) => {
    const url = reassignTo 
      ? `/categories/${id}?reassignTo=${reassignTo}`
      : `/categories/${id}`;
    const response = await api.delete(url);
    
    // Invalidate categories cache and related data
    cache.invalidateType('categories');
    cache.invalidateType('transactions');
    cache.invalidateType('budgets');
    
    return response.data;
  }
};

export default categoryService;
