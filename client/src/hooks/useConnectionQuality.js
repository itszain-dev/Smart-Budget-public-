import { useState, useEffect } from 'react';
import connectionMonitor from '../utils/connectionAware';

/**
 * Custom hook to monitor connection quality
 * @returns {Object} Connection quality and recommendations
 */
const useConnectionQuality = () => {
  const [state, setState] = useState({
    quality: connectionMonitor.getQuality(),
    recommendations: connectionMonitor.getRecommendations(),
    details: connectionMonitor.getDetails(),
  });

  useEffect(() => {
    // Initial state
    setState({
      quality: connectionMonitor.getQuality(),
      recommendations: connectionMonitor.getRecommendations(),
      details: connectionMonitor.getDetails(),
    });

    // Subscribe to connection changes
    const unsubscribe = connectionMonitor.subscribe(({ quality, recommendations }) => {
      setState({
        quality,
        recommendations,
        details: connectionMonitor.getDetails(),
      });
    });

    return unsubscribe;
  }, []);

  return {
    ...state,
    isOnline: connectionMonitor.isOnline(),
    isSlow: connectionMonitor.isSlow(),
  };
};

export default useConnectionQuality;
