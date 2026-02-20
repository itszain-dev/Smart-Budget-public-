/**
 * Route preloader utility for lazy-loaded components
 * Preloads route components on hover/touch to improve perceived performance
 */

// Map of routes to their lazy-loaded components
const routeComponentMap = {
  '/': () => import('../pages/Dashboard'),
  '/transactions': () => import('../pages/Transactions'),
  '/budgets': () => import('../pages/Budgets'),
  '/goals': () => import('../pages/Goals'),
  '/categories': () => import('../pages/Categories'),
  '/analytics': () => import('../pages/Analytics'),
  '/reports': () => import('../pages/Reports'),
  '/settings': () => import('../pages/Settings'),
};

// Cache to track already preloaded routes
const preloadedRoutes = new Set();

/**
 * Preload a route component
 * @param {string} path - Route path to preload
 */
export const preloadRoute = (path) => {
  // Skip if already preloaded
  if (preloadedRoutes.has(path)) {
    return;
  }

  const loader = routeComponentMap[path];
  if (loader) {
    loader()
      .then(() => {
        preloadedRoutes.add(path);
        console.log(`✅ Preloaded route: ${path}`);
      })
      .catch((error) => {
        console.warn(`⚠️ Failed to preload route: ${path}`, error);
      });
  }
};

/**
 * Preload multiple routes
 * @param {string[]} paths - Array of route paths to preload
 */
export const preloadRoutes = (paths) => {
  paths.forEach(preloadRoute);
};

/**
 * Preload routes based on current location (predictive preloading)
 * @param {string} currentPath - Current route path
 */
export const predictivePreload = (currentPath) => {
  const preloadMap = {
    '/': ['/transactions', '/analytics', '/budgets'],
    '/transactions': ['/categories', '/budgets'],
    '/budgets': ['/transactions', '/analytics'],
    '/goals': ['/transactions'],
    '/categories': ['/transactions', '/budgets'],
    '/analytics': ['/transactions', '/budgets'],
    '/reports': ['/analytics'],
    '/settings': [],
  };

  const routesToPreload = preloadMap[currentPath] || [];
  preloadRoutes(routesToPreload);
};

/**
 * React hook for route preloading
 * @returns {Object} Preloading utilities
 */
export const useRoutePreloader = () => {
  return {
    preloadRoute,
    preloadRoutes,
    predictivePreload,
  };
};

export default preloadRoute;
