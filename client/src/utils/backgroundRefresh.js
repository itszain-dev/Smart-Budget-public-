/**
 * Background Refresh Utility
 * Implements stale-while-revalidate pattern for better UX
 */

import cache from './cache';

class BackgroundRefresher {
  constructor() {
    this.refreshQueue = new Map();
    this.isOnline = navigator.onLine;
    this.setupListeners();
  }

  setupListeners() {
    // Listen for online/offline events
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.processQueue();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
    });

    // Listen for visibility changes (tab switching)
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && this.isOnline) {
        this.processQueue();
      }
    });
  }

  /**
   * Schedule a background refresh
   * @param {string} key - Cache key to refresh
   * @param {Function} refreshFn - Function that fetches fresh data
   * @param {number} delay - Delay before refresh (ms)
   */
  scheduleRefresh(key, refreshFn, delay = 0) {
    // Clear existing timeout if any
    const existing = this.refreshQueue.get(key);
    if (existing) {
      clearTimeout(existing.timeoutId);
    }

    const timeoutId = setTimeout(async () => {
      if (!this.isOnline) return;

      try {
        const freshData = await refreshFn();
        cache.set(key, freshData);
        this.refreshQueue.delete(key);
      } catch (error) {
        console.error(`Background refresh failed for ${key}:`, error);
        this.refreshQueue.delete(key);
      }
    }, delay);

    this.refreshQueue.set(key, { timeoutId, refreshFn });
  }

  /**
   * Process queued refreshes (e.g., when coming back online)
   */
  async processQueue() {
    if (!this.isOnline) return;

    const promises = [];
    this.refreshQueue.forEach((item, key) => {
      clearTimeout(item.timeoutId);
      promises.push(
        item.refreshFn()
          .then(freshData => {
            cache.set(key, freshData);
          })
          .catch(error => {
            console.error(`Background refresh failed for ${key}:`, error);
          })
      );
    });

    await Promise.allSettled(promises);
    this.refreshQueue.clear();
  }

  /**
   * Cancel a scheduled refresh
   * @param {string} key - Cache key
   */
  cancelRefresh(key) {
    const item = this.refreshQueue.get(key);
    if (item) {
      clearTimeout(item.timeoutId);
      this.refreshQueue.delete(key);
    }
  }

  /**
   * Cancel all scheduled refreshes
   */
  cancelAll() {
    this.refreshQueue.forEach(item => {
      clearTimeout(item.timeoutId);
    });
    this.refreshQueue.clear();
  }
}

const backgroundRefresher = new BackgroundRefresher();

export default backgroundRefresher;
