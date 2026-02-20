import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Virtual Scrolling Hook
 * Renders only visible items for better performance with large lists
 * 
 * @param {Array} items - Full list of items
 * @param {number} itemHeight - Height of each item in pixels
 * @param {number} containerHeight - Height of the scrollable container
 * @param {number} overscan - Number of items to render outside viewport (default: 3)
 * @returns {Object} Virtual scrolling utilities
 */
const useVirtualScroll = (items = [], itemHeight = 80, containerHeight = 600, overscan = 3) => {
  const [scrollTop, setScrollTop] = useState(0);
  const scrollContainerRef = useRef(null);

  // Calculate visible range
  const totalHeight = items.length * itemHeight;
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const endIndex = Math.min(
    items.length - 1,
    Math.ceil((scrollTop + containerHeight) / itemHeight) + overscan
  );

  // Get visible items
  const visibleItems = items.slice(startIndex, endIndex + 1).map((item, index) => ({
    item,
    index: startIndex + index,
    offsetTop: (startIndex + index) * itemHeight,
  }));

  // Handle scroll
  const handleScroll = useCallback((e) => {
    setScrollTop(e.target.scrollTop);
  }, []);

  // Scroll to specific index
  const scrollToIndex = useCallback((index) => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = index * itemHeight;
    }
  }, [itemHeight]);

  // Scroll to top
  const scrollToTop = useCallback(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, []);

  return {
    visibleItems,
    totalHeight,
    scrollContainerRef,
    handleScroll,
    scrollToIndex,
    scrollToTop,
    startIndex,
    endIndex,
    isAtTop: scrollTop === 0,
    isAtBottom: scrollTop + containerHeight >= totalHeight - 10,
  };
};

export default useVirtualScroll;
