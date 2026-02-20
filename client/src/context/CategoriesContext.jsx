import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import categoryService from '../services/categoryService';
import cache from '../utils/cache';
import { useAuth } from './AuthContext';

const CategoriesContext = createContext();

/**
 * Categories Provider
 * Provides shared categories state across the application
 * Eliminates redundant API calls and improves performance
 */
export const CategoriesProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastFetch, setLastFetch] = useState(null);

  /**
   * Fetch categories with caching
   */
  const fetchCategories = useCallback(async (force = false) => {
    // Don't fetch if not authenticated
    if (!isAuthenticated) {
      return [];
    }

    // Return cached categories if available and not forced
    if (!force && categories.length > 0) {
      console.log('📦 Using in-memory categories');
      return categories;
    }

    // Check cache
    const cacheKey = cache.generateKey('categories');
    const cached = cache.get(cacheKey);
    
    if (cached && !force) {
      console.log('📦 Using cached categories');
      setCategories(cached);
      return cached;
    }

    // Fetch from API
    setLoading(true);
    setError(null);
    
    try {
      console.log('🌐 Fetching categories from API');
      const response = await categoryService.getAll();
      const data = response.data || [];
      
      // Update state and cache
      setCategories(data);
      cache.set(cacheKey, data, 'categories');
      setLastFetch(Date.now());
      
      return data;
    } catch (err) {
      console.error('Failed to fetch categories:', err);
      setError(err);
      return [];
    } finally {
      setLoading(false);
    }
  }, [categories, isAuthenticated]);

  /**
   * Get categories by type
   */
  const getCategoriesByType = useCallback((type) => {
    return categories.filter(cat => cat.type === type);
  }, [categories]);

  /**
   * Get category by ID
   */
  const getCategoryById = useCallback((id) => {
    return categories.find(cat => cat._id === id);
  }, [categories]);

  /**
   * Add category (optimistic update)
   */
  const addCategory = useCallback((newCategory) => {
    setCategories(prev => [...prev, newCategory]);
    cache.invalidatePattern('categories');
  }, []);

  /**
   * Update category (optimistic update)
   */
  const updateCategory = useCallback((id, updates) => {
    setCategories(prev => 
      prev.map(cat => cat._id === id ? { ...cat, ...updates } : cat)
    );
    cache.invalidatePattern('categories');
  }, []);

  /**
   * Delete category (optimistic update)
   */
  const deleteCategory = useCallback((id) => {
    setCategories(prev => prev.filter(cat => cat._id !== id));
    cache.invalidatePattern('categories');
  }, []);

  /**
   * Refresh categories
   */
  const refresh = useCallback(() => {
    return fetchCategories(true);
  }, [fetchCategories]);

  /**
   * Auto-fetch on mount only if authenticated
   */
  useEffect(() => {
    if (isAuthenticated) {
      fetchCategories();
    }
  }, [isAuthenticated]);

  const value = {
    categories,
    loading,
    error,
    lastFetch,
    fetchCategories,
    getCategoriesByType,
    getCategoryById,
    addCategory,
    updateCategory,
    deleteCategory,
    refresh,
  };

  return (
    <CategoriesContext.Provider value={value}>
      {children}
    </CategoriesContext.Provider>
  );
};

/**
 * Hook to use categories context
 */
export const useCategories = () => {
  const context = useContext(CategoriesContext);
  
  if (!context) {
    throw new Error('useCategories must be used within CategoriesProvider');
  }
  
  return context;
};

export default CategoriesContext;
