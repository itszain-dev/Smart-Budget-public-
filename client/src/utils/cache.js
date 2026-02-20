/**
 * Advanced caching service with TTL and invalidation support
 * Reduces redundant API calls and improves performance
 */

class DataCache {
  constructor() {
    this.cache = new Map();
    this.timestamps = new Map();
    
    // TTL configuration for different data types (in milliseconds)
    this.TTL = {
      categories: 5 * 60 * 1000,      // 5 minutes - rarely changes
      transactions: 30 * 1000,         // 30 seconds - frequently updated
      budgets: 60 * 1000,              // 1 minute
      goals: 60 * 1000,                // 1 minute
      summary: 60 * 1000,              // 1 minute
      analytics: 2 * 60 * 1000,        // 2 minutes
      reports: 30 * 1000,              // 30 seconds
      user: 10 * 60 * 1000,            // 10 minutes
      default: 60 * 1000,              // 1 minute default
    };
  }

  /**
   * Generate cache key from multiple parameters
   */
  generateKey(prefix, params = {}) {
    const sortedParams = Object.keys(params)
      .sort()
      .reduce((acc, key) => {
        if (params[key] !== undefined && params[key] !== null) {
          acc[key] = params[key];
        }
        return acc;
      }, {});
    
    const paramString = Object.keys(sortedParams).length > 0
      ? JSON.stringify(sortedParams)
      : '';
    
    return `${prefix}${paramString ? ':' + paramString : ''}`;
  }

  /**
   * Set data in cache with timestamp
   */
  set(key, data, type = 'default') {
    this.cache.set(key, data);
    this.timestamps.set(key, {
      time: Date.now(),
      ttl: this.TTL[type] || this.TTL.default,
      type,
    });
    
    console.log(`📦 Cache SET: ${key} (TTL: ${this.TTL[type] || this.TTL.default}ms)`);
  }

  /**
   * Get data from cache if not expired
   */
  get(key) {
    const timestamp = this.timestamps.get(key);
    
    if (!timestamp) {
      console.log(`❌ Cache MISS: ${key} (not found)`);
      return null;
    }

    const age = Date.now() - timestamp.time;
    
    if (age > timestamp.ttl) {
      // Expired - remove from cache
      this.cache.delete(key);
      this.timestamps.delete(key);
      console.log(`⏰ Cache EXPIRED: ${key} (age: ${age}ms, ttl: ${timestamp.ttl}ms)`);
      return null;
    }

    const data = this.cache.get(key);
    console.log(`✅ Cache HIT: ${key} (age: ${age}ms)`);
    return data;
  }

  /**
   * Check if key exists and is valid
   */
  has(key) {
    return this.get(key) !== null;
  }

  /**
   * Invalidate specific cache entry
   */
  invalidate(key) {
    const existed = this.cache.has(key);
    this.cache.delete(key);
    this.timestamps.delete(key);
    
    if (existed) {
      console.log(`🗑️ Cache INVALIDATE: ${key}`);
    }
  }

  /**
   * Invalidate all entries matching a pattern
   */
  invalidatePattern(pattern) {
    const keysToDelete = [];
    
    for (const key of this.cache.keys()) {
      if (key.includes(pattern)) {
        keysToDelete.push(key);
      }
    }

    keysToDelete.forEach(key => {
      this.cache.delete(key);
      this.timestamps.delete(key);
    });

    if (keysToDelete.length > 0) {
      console.log(`🗑️ Cache INVALIDATE PATTERN: ${pattern} (${keysToDelete.length} entries)`);
    }
  }

  /**
   * Invalidate by type
   */
  invalidateType(type) {
    const keysToDelete = [];
    
    for (const [key, timestamp] of this.timestamps.entries()) {
      if (timestamp.type === type) {
        keysToDelete.push(key);
      }
    }

    keysToDelete.forEach(key => {
      this.cache.delete(key);
      this.timestamps.delete(key);
    });

    if (keysToDelete.length > 0) {
      console.log(`🗑️ Cache INVALIDATE TYPE: ${type} (${keysToDelete.length} entries)`);
    }
  }

  /**
   * Clear all cache
   */
  clear() {
    const size = this.cache.size;
    this.cache.clear();
    this.timestamps.clear();
    console.log(`🧹 Cache CLEARED (${size} entries)`);
  }

  /**
   * Get cache statistics
   */
  getStats() {
    const stats = {
      size: this.cache.size,
      entries: [],
    };

    for (const [key, timestamp] of this.timestamps.entries()) {
      const age = Date.now() - timestamp.time;
      const remaining = timestamp.ttl - age;
      
      stats.entries.push({
        key,
        type: timestamp.type,
        age,
        remaining: Math.max(0, remaining),
        expired: remaining <= 0,
      });
    }

    return stats;
  }

  /**
   * Clean up expired entries
   */
  cleanup() {
    const keysToDelete = [];
    
    for (const [key, timestamp] of this.timestamps.entries()) {
      const age = Date.now() - timestamp.time;
      if (age > timestamp.ttl) {
        keysToDelete.push(key);
      }
    }

    keysToDelete.forEach(key => {
      this.cache.delete(key);
      this.timestamps.delete(key);
    });

    if (keysToDelete.length > 0) {
      console.log(`🧹 Cache CLEANUP: removed ${keysToDelete.length} expired entries`);
    }

    return keysToDelete.length;
  }
}

// Create singleton instance
const cache = new DataCache();

// Auto cleanup every 2 minutes
setInterval(() => {
  cache.cleanup();
}, 2 * 60 * 1000);

export default cache;
