import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { preloadRoutes } from '../../utils/routePreloader';

/**
 * IdlePreloader component
 * Preloads routes during browser idle time using requestIdleCallback
 */
const IdlePreloader = () => {
  const location = useLocation();

  useEffect(() => {
    // Define priority routes to preload during idle time
    const priorityRoutes = [
      '/',           // Dashboard - most frequently accessed
      '/transactions', // Second most common
      '/budgets',     // Third most common
    ];

    // Filter out current route
    const routesToPreload = priorityRoutes.filter(
      route => route !== location.pathname
    );

    // Use requestIdleCallback for non-blocking preloading
    const preloadDuringIdle = () => {
      if ('requestIdleCallback' in window) {
        window.requestIdleCallback(
          () => {
            preloadRoutes(routesToPreload);
          },
          { timeout: 2000 } // Fallback timeout
        );
      } else {
        // Fallback for browsers without requestIdleCallback
        setTimeout(() => {
          preloadRoutes(routesToPreload);
        }, 2000);
      }
    };

    // Start preloading after initial page load stabilizes
    const timer = setTimeout(preloadDuringIdle, 1500);

    return () => clearTimeout(timer);
  }, [location.pathname]);

  // This component doesn't render anything
  return null;
};

export default IdlePreloader;
