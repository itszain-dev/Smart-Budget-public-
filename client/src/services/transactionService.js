import api from './api';
import cache from '../utils/cache';
import deduplicator from '../utils/requestDeduplicator';

const transactionService = {
  // Get all transactions with filters
  getAll: async (params = {}) => {
    const cacheKey = cache.generateKey('transactions', params);
    const cached = cache.get(cacheKey);

    if (cached) return cached;

    return deduplicator.request(cacheKey, async () => {
      const response = await api.get('/transactions', { params });
      cache.set(cacheKey, response.data, 'transactions');
      return response.data;
    });
  },

  // Create transaction
  create: async (transactionData) => {
    const response = await api.post('/transactions', transactionData);

    // Invalidate related caches
    cache.invalidateType('transactions');
    cache.invalidateType('summary');
    cache.invalidateType('analytics');
    cache.invalidateType('budgets');
    cache.invalidateType('categories');

    return response.data;
  },

  // Update transaction
  update: async (id, updates) => {
    const response = await api.patch(`/transactions/${id}`, updates);

    // Invalidate related caches
    cache.invalidateType('transactions');
    cache.invalidateType('summary');
    cache.invalidateType('analytics');
    cache.invalidateType('budgets');
    cache.invalidateType('categories');

    return response.data;
  },

  // Delete transaction
  delete: async (id) => {
    const response = await api.delete(`/transactions/${id}`);

    // Invalidate related caches
    cache.invalidateType('transactions');
    cache.invalidateType('summary');
    cache.invalidateType('analytics');
    cache.invalidateType('budgets');
    cache.invalidateType('categories');

    return response.data;
  }
};

export default transactionService;
