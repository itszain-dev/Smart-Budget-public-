/**
 * Request Batching Utility
 * Batches multiple API requests to reduce network overhead
 */

class RequestBatcher {
  constructor() {
    this.batches = new Map();
    this.batchTimeout = 50; // 50ms batch window
  }

  /**
   * Batch requests by endpoint
   * @param {string} endpoint - API endpoint
   * @param {Object} params - Request parameters
   * @param {Function} fetchFn - Function to execute batch
   * @returns {Promise} Batched request promise
   */
  batch(endpoint, params, fetchFn) {
    return new Promise((resolve, reject) => {
      // Get or create batch for this endpoint
      let batch = this.batches.get(endpoint);
      
      if (!batch) {
        batch = {
          requests: [],
          timeoutId: null,
        };
        this.batches.set(endpoint, batch);
      }

      // Add this request to the batch
      batch.requests.push({ params, resolve, reject });

      // Clear existing timeout
      if (batch.timeoutId) {
        clearTimeout(batch.timeoutId);
      }

      // Set new timeout to execute batch
      batch.timeoutId = setTimeout(() => {
        this.executeBatch(endpoint, fetchFn);
      }, this.batchTimeout);
    });
  }

  /**
   * Execute batched requests
   * @param {string} endpoint - API endpoint
   * @param {Function} fetchFn - Function to execute
   */
  async executeBatch(endpoint, fetchFn) {
    const batch = this.batches.get(endpoint);
    if (!batch || batch.requests.length === 0) return;

    // Get all unique params
    const allParams = batch.requests.map(r => r.params);
    const requests = batch.requests;

    // Clear the batch
    this.batches.delete(endpoint);

    try {
      // Execute the batched request
      const results = await fetchFn(allParams);

      // Resolve all promises with their respective results
      requests.forEach((request, index) => {
        request.resolve(results[index] || results);
      });
    } catch (error) {
      // Reject all promises with the error
      requests.forEach(request => {
        request.reject(error);
      });
    }
  }

  /**
   * Clear all pending batches
   */
  clearAll() {
    this.batches.forEach(batch => {
      if (batch.timeoutId) {
        clearTimeout(batch.timeoutId);
      }
      batch.requests.forEach(request => {
        request.reject(new Error('Batch cleared'));
      });
    });
    this.batches.clear();
  }

  /**
   * Get batch statistics
   */
  getStats() {
    const stats = {
      totalBatches: this.batches.size,
      totalRequests: 0,
      batches: {},
    };

    this.batches.forEach((batch, endpoint) => {
      stats.totalRequests += batch.requests.length;
      stats.batches[endpoint] = batch.requests.length;
    });

    return stats;
  }
}

/**
 * Debounced batch executor
 * Groups multiple calls within a time window into a single request
 */
class DebouncedBatcher {
  constructor(delay = 100) {
    this.delay = delay;
    this.pending = new Map();
  }

  /**
   * Debounce a function call
   * @param {string} key - Unique key for this call
   * @param {Function} fn - Function to call
   * @param {Array} args - Arguments to pass
   * @returns {Promise} Promise that resolves with function result
   */
  debounce(key, fn, ...args) {
    return new Promise((resolve, reject) => {
      // Clear existing timeout
      const existing = this.pending.get(key);
      if (existing) {
        clearTimeout(existing.timeoutId);
      }

      // Set new timeout
      const timeoutId = setTimeout(async () => {
        try {
          const result = await fn(...args);
          
          // Resolve all pending promises for this key
          const pending = this.pending.get(key);
          if (pending) {
            pending.promises.forEach(p => p.resolve(result));
            this.pending.delete(key);
          }
        } catch (error) {
          // Reject all pending promises
          const pending = this.pending.get(key);
          if (pending) {
            pending.promises.forEach(p => p.reject(error));
            this.pending.delete(key);
          }
        }
      }, this.delay);

      // Store promise resolvers
      const pendingItem = this.pending.get(key) || { timeoutId, promises: [] };
      pendingItem.timeoutId = timeoutId;
      pendingItem.promises.push({ resolve, reject });
      this.pending.set(key, pendingItem);
    });
  }

  /**
   * Cancel all pending debounced calls
   */
  cancelAll() {
    this.pending.forEach(item => {
      clearTimeout(item.timeoutId);
      item.promises.forEach(p => p.reject(new Error('Debounce cancelled')));
    });
    this.pending.clear();
  }
}

const requestBatcher = new RequestBatcher();
const debouncedBatcher = new DebouncedBatcher();

export { requestBatcher, debouncedBatcher };
export default requestBatcher;
