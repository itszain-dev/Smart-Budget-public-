import api from './api';
import cache from '../utils/cache';
import deduplicator from '../utils/requestDeduplicator';

const reportService = {
  // Generate new report
  generate: async (reportData) => {
    const response = await api.post('/reports/generate', reportData);
    
    // Invalidate reports cache
    cache.invalidateType('reports');
    
    return response.data;
  },

  // Get all reports
  getAll: async () => {
    const cacheKey = cache.generateKey('reports');
    const cached = cache.get(cacheKey);
    
    if (cached) return cached;
    
    return deduplicator.request(cacheKey, async () => {
      const response = await api.get('/reports');
      cache.set(cacheKey, response.data, 'reports');
      return response.data;
    });
  },

  // Download report
  download: async (id) => {
    const response = await api.get(`/reports/${id}/download`, {
      responseType: 'blob'
    });
    return response.data;
  },

  // Delete report
  delete: async (id) => {
    const response = await api.delete(`/reports/${id}`);
    
    // Invalidate reports cache
    cache.invalidateType('reports');
    
    return response.data;
  }
};

export default reportService;
