/**
 * Request deduplication utility
 * Prevents multiple simultaneous identical requests
 */

class RequestDeduplicator {
  constructor() {
    this.pendingRequests = new Map();
  }

  /**
   * Execute a request with deduplication
   * If the same request is already pending, return the existing promise
   */
  async request(key, requestFn) {
    // Check if request is already pending
    if (this.pendingRequests.has(key)) {
      console.log(`🔄 Request DEDUPED: ${key} (returning existing promise)`);
      return this.pendingRequests.get(key);
    }

    // Execute new request
    console.log(`🚀 Request STARTED: ${key}`);
    const promise = requestFn()
      .then(result => {
        console.log(`✅ Request COMPLETED: ${key}`);
        return result;
      })
      .catch(error => {
        console.error(`❌ Request FAILED: ${key}`, error);
        throw error;
      })
      .finally(() => {
        // Remove from pending after completion
        this.pendingRequests.delete(key);
      });

    this.pendingRequests.set(key, promise);
    return promise;
  }

  /**
   * Cancel a pending request
   */
  cancel(key) {
    if (this.pendingRequests.has(key)) {
      this.pendingRequests.delete(key);
      console.log(`🛑 Request CANCELLED: ${key}`);
    }
  }

  /**
   * Clear all pending requests
   */
  clear() {
    const count = this.pendingRequests.size;
    this.pendingRequests.clear();
    console.log(`🧹 Cleared ${count} pending requests`);
  }

  /**
   * Get pending request count
   */
  getPendingCount() {
    return this.pendingRequests.size;
  }

  /**
   * Check if request is pending
   */
  isPending(key) {
    return this.pendingRequests.has(key);
  }
}

// Create singleton instance
const deduplicator = new RequestDeduplicator();

export default deduplicator;

/**
 * Higher-order function to wrap API calls with deduplication
 */
export const withDeduplication = (keyGenerator) => {
  return (apiCall) => {
    return async (...args) => {
      const key = typeof keyGenerator === 'function' 
        ? keyGenerator(...args)
        : keyGenerator;
      
      return deduplicator.request(key, () => apiCall(...args));
    };
  };
};
