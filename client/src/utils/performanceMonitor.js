/**
 * Performance Monitoring Utility
 * Tracks and logs performance metrics
 */

class PerformanceMonitor {
  constructor() {
    this.metrics = new Map();
    this.marks = new Map();
    this.enabled = process.env.NODE_ENV === 'development';
  }

  /**
   * Start a performance measurement
   * @param {string} name - Measurement name
   */
  start(name) {
    if (!this.enabled || !performance.mark) return;
    
    const markName = `${name}-start`;
    performance.mark(markName);
    this.marks.set(name, markName);
  }

  /**
   * End a performance measurement
   * @param {string} name - Measurement name
   * @returns {number} Duration in milliseconds
   */
  end(name) {
    if (!this.enabled || !performance.mark || !performance.measure) return 0;
    
    const startMark = this.marks.get(name);
    if (!startMark) {
      console.warn(`No start mark found for: ${name}`);
      return 0;
    }

    const endMark = `${name}-end`;
    performance.mark(endMark);

    try {
      const measureName = `measure-${name}`;
      performance.measure(measureName, startMark, endMark);
      
      const entries = performance.getEntriesByName(measureName);
      const duration = entries[0]?.duration || 0;
      
      this.metrics.set(name, duration);
      this.marks.delete(name);
      
      // Clean up
      performance.clearMarks(startMark);
      performance.clearMarks(endMark);
      performance.clearMeasures(measureName);
      
      return duration;
    } catch (error) {
      console.error('Performance measurement error:', error);
      return 0;
    }
  }

  /**
   * Measure a function execution time
   * @param {string} name - Measurement name
   * @param {Function} fn - Function to measure
   * @returns {*} Function result
   */
  async measure(name, fn) {
    this.start(name);
    try {
      const result = await fn();
      const duration = this.end(name);
      if (this.enabled) {
        console.log(`⏱️ ${name}: ${duration.toFixed(2)}ms`);
      }
      return result;
    } catch (error) {
      this.end(name);
      throw error;
    }
  }

  /**
   * Get Core Web Vitals
   * @returns {Object} Web vitals metrics
   */
  getWebVitals() {
    if (typeof window === 'undefined' || !window.performance) {
      return {};
    }

    const navigation = performance.getEntriesByType('navigation')[0];
    const paint = performance.getEntriesByType('paint');

    return {
      // First Contentful Paint
      FCP: paint.find(entry => entry.name === 'first-contentful-paint')?.startTime || 0,
      
      // Largest Contentful Paint (requires PerformanceObserver)
      LCP: this.metrics.get('lcp') || 0,
      
      // First Input Delay (requires PerformanceObserver)
      FID: this.metrics.get('fid') || 0,
      
      // Cumulative Layout Shift (requires PerformanceObserver)
      CLS: this.metrics.get('cls') || 0,
      
      // Time to Interactive
      TTI: this.metrics.get('tti') || 0,
      
      // Navigation timing
      domContentLoaded: navigation?.domContentLoadedEventEnd - navigation?.domContentLoadedEventStart || 0,
      domComplete: navigation?.domComplete - navigation?.fetchStart || 0,
      loadComplete: navigation?.loadEventEnd - navigation?.fetchStart || 0,
    };
  }

  /**
   * Observe Largest Contentful Paint
   */
  observeLCP() {
    if (!this.enabled || typeof PerformanceObserver === 'undefined') return;

    try {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        this.metrics.set('lcp', lastEntry.renderTime || lastEntry.loadTime);
      });
      
      observer.observe({ entryTypes: ['largest-contentful-paint'] });
    } catch (error) {
      console.warn('LCP observation not supported:', error);
    }
  }

  /**
   * Observe First Input Delay
   */
  observeFID() {
    if (!this.enabled || typeof PerformanceObserver === 'undefined') return;

    try {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry) => {
          this.metrics.set('fid', entry.processingStart - entry.startTime);
        });
      });
      
      observer.observe({ entryTypes: ['first-input'] });
    } catch (error) {
      console.warn('FID observation not supported:', error);
    }
  }

  /**
   * Observe Cumulative Layout Shift
   */
  observeCLS() {
    if (!this.enabled || typeof PerformanceObserver === 'undefined') return;

    let clsValue = 0;
    
    try {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
            this.metrics.set('cls', clsValue);
          }
        }
      });
      
      observer.observe({ entryTypes: ['layout-shift'] });
    } catch (error) {
      console.warn('CLS observation not supported:', error);
    }
  }

  /**
   * Initialize all observers
   */
  initObservers() {
    this.observeLCP();
    this.observeFID();
    this.observeCLS();
  }

  /**
   * Get memory usage (Chrome only)
   * @returns {Object} Memory info
   */
  getMemoryUsage() {
    if (performance.memory) {
      return {
        usedJSHeapSize: performance.memory.usedJSHeapSize,
        totalJSHeapSize: performance.memory.totalJSHeapSize,
        jsHeapSizeLimit: performance.memory.jsHeapSizeLimit,
        usedPercentage: ((performance.memory.usedJSHeapSize / performance.memory.jsHeapSizeLimit) * 100).toFixed(2),
      };
    }
    return null;
  }

  /**
   * Log all metrics
   */
  logMetrics() {
    if (!this.enabled) return;

    console.group('📊 Performance Metrics');
    console.log('Web Vitals:', this.getWebVitals());
    console.log('Memory:', this.getMemoryUsage());
    console.log('Custom Metrics:', Object.fromEntries(this.metrics));
    console.groupEnd();
  }

  /**
   * Get navigation timing
   * @returns {Object} Navigation timing
   */
  getNavigationTiming() {
    const navigation = performance.getEntriesByType('navigation')[0];
    if (!navigation) return {};

    return {
      dns: navigation.domainLookupEnd - navigation.domainLookupStart,
      tcp: navigation.connectEnd - navigation.connectStart,
      request: navigation.responseStart - navigation.requestStart,
      response: navigation.responseEnd - navigation.responseStart,
      dom: navigation.domComplete - navigation.domInteractive,
      load: navigation.loadEventEnd - navigation.loadEventStart,
      total: navigation.loadEventEnd - navigation.fetchStart,
    };
  }

  /**
   * Monitor route changes
   * @param {string} route - Route name
   */
  monitorRouteChange(route) {
    if (!this.enabled) return;
    
    this.start(`route-${route}`);
    
    // End on next frame
    requestAnimationFrame(() => {
      const duration = this.end(`route-${route}`);
      console.log(`🔀 Route change to ${route}: ${duration.toFixed(2)}ms`);
    });
  }

  /**
   * Clear all metrics
   */
  clear() {
    this.metrics.clear();
    this.marks.clear();
    if (performance.clearMarks) {
      performance.clearMarks();
    }
    if (performance.clearMeasures) {
      performance.clearMeasures();
    }
  }
}

const performanceMonitor = new PerformanceMonitor();

// Initialize observers
if (typeof window !== 'undefined') {
  performanceMonitor.initObservers();
  
  // Log metrics on page load (after 5 seconds)
  setTimeout(() => {
    performanceMonitor.logMetrics();
  }, 5000);
}

export default performanceMonitor;
