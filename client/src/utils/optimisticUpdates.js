/**
 * Optimistic update utilities
 * Update UI immediately, then sync with server
 */

import { toast } from 'react-toastify';
import cache from './cache';

/**
 * Execute optimistic update with rollback on error
 * 
 * @param {Function} optimisticUpdate - Function to update UI immediately
 * @param {Function} serverUpdate - Async function to sync with server
 * @param {Function} rollback - Function to rollback changes on error
 * @param {Object} options - Configuration options
 */
export const withOptimisticUpdate = async (
  optimisticUpdate,
  serverUpdate,
  rollback,
  options = {}
) => {
  const {
    successMessage = 'Updated successfully',
    errorMessage = 'Update failed',
    showSuccess = false,
    showError = true,
    invalidateCache = [],
  } = options;

  // Step 1: Apply optimistic update immediately
  const rollbackData = optimisticUpdate();

  try {
    // Step 2: Sync with server
    const result = await serverUpdate();

    // Step 3: Invalidate related cache
    invalidateCache.forEach(pattern => {
      cache.invalidatePattern(pattern);
    });

    // Step 4: Show success message if enabled
    if (showSuccess && successMessage) {
      toast.success(successMessage);
    }

    return result;
  } catch (error) {
    // Step 5: Rollback on error
    rollback(rollbackData);

    // Step 6: Show error message
    if (showError) {
      const message = error.response?.data?.message || errorMessage;
      toast.error(message);
    }

    throw error;
  }
};

/**
 * Create optimistic update handler for array operations
 */
export const createArrayUpdater = (setState) => {
  return {
    /**
     * Add item optimistically
     */
    add: (item) => {
      let previousState;
      
      const optimisticUpdate = () => {
        setState(prev => {
          previousState = [...prev];
          return [...prev, item];
        });
        return previousState;
      };

      const rollback = (data) => {
        setState(data);
      };

      return { optimisticUpdate, rollback };
    },

    /**
     * Update item optimistically
     */
    update: (id, updates) => {
      let previousState;
      
      const optimisticUpdate = () => {
        setState(prev => {
          previousState = [...prev];
          return prev.map(item => 
            item._id === id ? { ...item, ...updates } : item
          );
        });
        return previousState;
      };

      const rollback = (data) => {
        setState(data);
      };

      return { optimisticUpdate, rollback };
    },

    /**
     * Delete item optimistically
     */
    delete: (id) => {
      let previousState;
      
      const optimisticUpdate = () => {
        setState(prev => {
          previousState = [...prev];
          return prev.filter(item => item._id !== id);
        });
        return previousState;
      };

      const rollback = (data) => {
        setState(data);
      };

      return { optimisticUpdate, rollback };
    },
  };
};

/**
 * Batch optimistic updates
 */
export const batchOptimisticUpdates = async (updates) => {
  const rollbackFunctions = [];

  try {
    // Execute all optimistic updates
    for (const update of updates) {
      const rollback = update.optimisticUpdate();
      rollbackFunctions.push({ rollback: update.rollback, data: rollback });
    }

    // Execute all server updates
    const results = await Promise.all(
      updates.map(update => update.serverUpdate())
    );

    // Invalidate cache
    updates.forEach(update => {
      if (update.invalidateCache) {
        update.invalidateCache.forEach(pattern => {
          cache.invalidatePattern(pattern);
        });
      }
    });

    return results;
  } catch (error) {
    // Rollback all changes
    rollbackFunctions.reverse().forEach(({ rollback, data }) => {
      rollback(data);
    });

    throw error;
  }
};

/**
 * Higher-order component for optimistic mutations
 */
export const useOptimisticMutation = (mutationFn, options = {}) => {
  return async (optimisticData) => {
    const {
      onOptimisticUpdate,
      onSuccess,
      onError,
      invalidateCache = [],
    } = options;

    // Apply optimistic update
    const rollbackData = onOptimisticUpdate?.(optimisticData);

    try {
      // Execute mutation
      const result = await mutationFn(optimisticData);

      // Invalidate cache
      invalidateCache.forEach(pattern => {
        cache.invalidatePattern(pattern);
      });

      // Success callback
      onSuccess?.(result);

      return result;
    } catch (error) {
      // Rollback
      if (rollbackData && onError) {
        onError(rollbackData);
      }

      throw error;
    }
  };
};

export default withOptimisticUpdate;
