import { useEffect } from 'react';
import backgroundRefresher from '../utils/backgroundRefresh';

/**
 * Custom hook for background data refresh
 * Automatically refreshes stale data in the background
 * @param {string} key - Cache key
 * @param {Function} refreshFn - Function that fetches fresh data
 * @param {Object} options - Options
 */
const useBackgroundRefresh = (key, refreshFn, options = {}) => {
  const {
    enabled = true,
    staleTime = 30000, // Consider data stale after 30 seconds
    refreshOnMount = true,
    refreshOnFocus = true,
  } = options;

  useEffect(() => {
    if (!enabled || !key || !refreshFn) return;

    // Schedule background refresh after staleTime
    if (refreshOnMount) {
      backgroundRefresher.scheduleRefresh(key, refreshFn, staleTime);
    }

    // Refresh when tab becomes visible
    const handleVisibilityChange = () => {
      if (!document.hidden && refreshOnFocus) {
        backgroundRefresher.scheduleRefresh(key, refreshFn, 0);
      }
    };

    if (refreshOnFocus) {
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }

    return () => {
      backgroundRefresher.cancelRefresh(key);
      if (refreshOnFocus) {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
    };
  }, [key, refreshFn, enabled, staleTime, refreshOnMount, refreshOnFocus]);

  return {
    scheduleRefresh: (delay = 0) => backgroundRefresher.scheduleRefresh(key, refreshFn, delay),
    cancelRefresh: () => backgroundRefresher.cancelRefresh(key),
  };
};

export default useBackgroundRefresh;
