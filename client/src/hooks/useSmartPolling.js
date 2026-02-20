import { useEffect, useRef } from 'react';
import smartPoller from '../utils/smartPolling';

/**
 * Custom hook for smart polling with exponential backoff
 * @param {string} key - Unique identifier for this poller
 * @param {Function} pollFn - Function to poll
 * @param {Object} options - Polling options
 * @param {boolean} enabled - Whether polling is enabled
 */
const useSmartPolling = (key, pollFn, options = {}, enabled = true) => {
  const pollFnRef = useRef(pollFn);

  // Keep pollFn reference updated
  useEffect(() => {
    pollFnRef.current = pollFn;
  }, [pollFn]);

  useEffect(() => {
    if (!enabled || !key) return;

    // Start polling with current function
    smartPoller.startPolling(key, () => pollFnRef.current(), options);

    // Cleanup on unmount or when key changes
    return () => {
      smartPoller.stopPolling(key);
    };
  }, [key, enabled, options.initialInterval, options.maxInterval, options.maxAttempts]);

  return {
    stop: () => smartPoller.stopPolling(key),
    isPolling: smartPoller.isPolling(key),
    status: smartPoller.getStatus(key),
  };
};

export default useSmartPolling;
