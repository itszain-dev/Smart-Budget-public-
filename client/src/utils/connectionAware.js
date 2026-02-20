/**
 * Connection-Aware Utilities
 * Adjusts behavior based on connection quality
 */

class ConnectionMonitor {
  constructor() {
    this.connection = null;
    this.listeners = new Set();
    this.setupMonitoring();
  }

  setupMonitoring() {
    // Check if NetworkInformation API is available
    if ('connection' in navigator || 'mozConnection' in navigator || 'webkitConnection' in navigator) {
      this.connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      
      if (this.connection) {
        this.connection.addEventListener('change', () => {
          this.notifyListeners();
        });
      }
    }

    // Listen for online/offline events
    window.addEventListener('online', () => this.notifyListeners());
    window.addEventListener('offline', () => this.notifyListeners());
  }

  /**
   * Get current connection quality
   * @returns {'offline'|'slow'|'medium'|'fast'}
   */
  getQuality() {
    if (!navigator.onLine) return 'offline';

    if (!this.connection) return 'medium'; // Fallback

    const { effectiveType, downlink, rtt, saveData } = this.connection;

    // If user has enabled data saver
    if (saveData) return 'slow';

    // Based on effective connection type
    if (effectiveType === '4g' && downlink > 5) return 'fast';
    if (effectiveType === '4g' || effectiveType === '3g') return 'medium';
    
    return 'slow';
  }

  /**
   * Check if connection is online
   */
  isOnline() {
    return navigator.onLine;
  }

  /**
   * Check if connection is slow
   */
  isSlow() {
    const quality = this.getQuality();
    return quality === 'slow' || quality === 'offline';
  }

  /**
   * Get recommended behavior based on connection
   */
  getRecommendations() {
    const quality = this.getQuality();

    switch (quality) {
      case 'offline':
        return {
          enablePrefetch: false,
          enableBackgroundRefresh: false,
          cacheAggressive: true,
          imageQuality: 'low',
          pollInterval: null, // Don't poll when offline
        };
      
      case 'slow':
        return {
          enablePrefetch: false,
          enableBackgroundRefresh: false,
          cacheAggressive: true,
          imageQuality: 'medium',
          pollInterval: 10000, // Poll less frequently
        };
      
      case 'medium':
        return {
          enablePrefetch: true,
          enableBackgroundRefresh: true,
          cacheAggressive: false,
          imageQuality: 'medium',
          pollInterval: 5000,
        };
      
      case 'fast':
        return {
          enablePrefetch: true,
          enableBackgroundRefresh: true,
          cacheAggressive: false,
          imageQuality: 'high',
          pollInterval: 2000,
        };
      
      default:
        return {
          enablePrefetch: true,
          enableBackgroundRefresh: true,
          cacheAggressive: false,
          imageQuality: 'medium',
          pollInterval: 5000,
        };
    }
  }

  /**
   * Subscribe to connection changes
   * @param {Function} callback - Called when connection changes
   */
  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  /**
   * Notify all listeners
   */
  notifyListeners() {
    const quality = this.getQuality();
    const recommendations = this.getRecommendations();
    
    this.listeners.forEach(callback => {
      callback({ quality, recommendations });
    });
  }

  /**
   * Get connection details
   */
  getDetails() {
    if (!this.connection) {
      return {
        online: navigator.onLine,
        effectiveType: 'unknown',
        downlink: null,
        rtt: null,
        saveData: false,
      };
    }

    return {
      online: navigator.onLine,
      effectiveType: this.connection.effectiveType,
      downlink: this.connection.downlink,
      rtt: this.connection.rtt,
      saveData: this.connection.saveData,
    };
  }
}

const connectionMonitor = new ConnectionMonitor();

export default connectionMonitor;
