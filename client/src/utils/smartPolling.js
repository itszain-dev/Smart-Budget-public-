/**
 * Smart Polling Utility
 * Implements exponential backoff and automatic stop on success/failure
 */

class SmartPoller {
  constructor() {
    this.pollers = new Map();
  }

  /**
   * Start polling with exponential backoff
   * @param {string} key - Unique identifier for this poller
   * @param {Function} pollFn - Async function to call on each poll
   * @param {Object} options - Polling options
   */
  startPolling(key, pollFn, options = {}) {
    const {
      initialInterval = 2000,      // Start with 2 seconds
      maxInterval = 30000,          // Max 30 seconds between polls
      maxAttempts = 20,             // Stop after 20 attempts
      backoffMultiplier = 1.5,      // Increase interval by 50% each time
      stopOnSuccess = null,         // Function to check if should stop (e.g., status === 'completed')
      onSuccess = null,             // Callback on successful completion
      onError = null,               // Callback on error
      onMaxAttempts = null,         // Callback when max attempts reached
    } = options;

    // Stop existing poller if any
    this.stopPolling(key);

    let attempts = 0;
    let currentInterval = initialInterval;
    let timeoutId = null;

    const poll = async () => {
      attempts++;

      try {
        const result = await pollFn();

        // Check if we should stop polling
        if (stopOnSuccess && stopOnSuccess(result)) {
          this.stopPolling(key);
          if (onSuccess) onSuccess(result);
          return;
        }

        // Continue polling if not done
        if (attempts < maxAttempts) {
          // Exponential backoff
          currentInterval = Math.min(
            currentInterval * backoffMultiplier,
            maxInterval
          );

          timeoutId = setTimeout(poll, currentInterval);
          this.pollers.set(key, { timeoutId, attempts, currentInterval });
        } else {
          // Max attempts reached
          this.stopPolling(key);
          if (onMaxAttempts) onMaxAttempts(result);
        }
      } catch (error) {
        console.error(`Polling error for ${key}:`, error);
        
        if (onError) {
          const shouldContinue = onError(error, attempts);
          if (!shouldContinue) {
            this.stopPolling(key);
            return;
          }
        }

        // Continue polling on error (with backoff)
        if (attempts < maxAttempts) {
          currentInterval = Math.min(
            currentInterval * backoffMultiplier,
            maxInterval
          );

          timeoutId = setTimeout(poll, currentInterval);
          this.pollers.set(key, { timeoutId, attempts, currentInterval });
        } else {
          this.stopPolling(key);
        }
      }
    };

    // Start first poll
    poll();
  }

  /**
   * Stop a specific poller
   * @param {string} key - Poller identifier
   */
  stopPolling(key) {
    const poller = this.pollers.get(key);
    if (poller) {
      clearTimeout(poller.timeoutId);
      this.pollers.delete(key);
    }
  }

  /**
   * Stop all active pollers
   */
  stopAll() {
    this.pollers.forEach((poller) => {
      clearTimeout(poller.timeoutId);
    });
    this.pollers.clear();
  }

  /**
   * Get polling status
   * @param {string} key - Poller identifier
   */
  getStatus(key) {
    const poller = this.pollers.get(key);
    if (!poller) return null;
    
    return {
      attempts: poller.attempts,
      interval: poller.currentInterval,
      active: true,
    };
  }

  /**
   * Check if a poller is active
   * @param {string} key - Poller identifier
   */
  isPolling(key) {
    return this.pollers.has(key);
  }
}

// Singleton instance
const smartPoller = new SmartPoller();

export default smartPoller;
