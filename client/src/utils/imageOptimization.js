/**
 * Image Optimization Utility
 * Provides lazy loading, srcset, and optimization for images
 */

/**
 * Generate responsive image srcset
 * @param {string} src - Base image URL
 * @param {Array} sizes - Array of sizes [width, width, ...]
 * @returns {string} srcset string
 */
export const generateSrcSet = (src, sizes = [320, 640, 1024, 1920]) => {
  if (!src) return '';
  
  // If the source has query params, extract base and params
  const [baseSrc, params] = src.split('?');
  const queryString = params ? `?${params}` : '';
  
  return sizes
    .map(size => `${baseSrc}${queryString}&w=${size} ${size}w`)
    .join(', ');
};

/**
 * Get optimal image size based on device pixel ratio
 * @param {number} displayWidth - Display width in pixels
 * @returns {number} Optimal image width
 */
export const getOptimalImageSize = (displayWidth) => {
  const dpr = window.devicePixelRatio || 1;
  const optimalWidth = displayWidth * dpr;
  
  // Round up to nearest standard size
  const standardSizes = [320, 640, 1024, 1920, 2560];
  return standardSizes.find(size => size >= optimalWidth) || 2560;
};

/**
 * Lazy load images using Intersection Observer
 * @param {HTMLElement} element - Image element
 * @param {Object} options - Intersection Observer options
 */
export const lazyLoadImage = (element, options = {}) => {
  const defaultOptions = {
    root: null,
    rootMargin: '50px', // Load 50px before entering viewport
    threshold: 0.01,
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        
        // Load the image
        if (img.dataset.src) {
          img.src = img.dataset.src;
        }
        
        if (img.dataset.srcset) {
          img.srcset = img.dataset.srcset;
        }
        
        // Remove observer once loaded
        img.addEventListener('load', () => {
          img.classList.add('loaded');
          observer.unobserve(img);
        });
        
        img.classList.remove('lazy');
      }
    });
  }, { ...defaultOptions, ...options });

  observer.observe(element);
  return observer;
};

/**
 * Preload critical images
 * @param {Array} images - Array of image URLs
 */
export const preloadImages = (images = []) => {
  images.forEach(src => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = src;
    document.head.appendChild(link);
  });
};

/**
 * Generate blur placeholder data URL
 * @param {number} width - Width of blur placeholder
 * @param {number} height - Height of blur placeholder
 * @param {string} color - Base color
 * @returns {string} Data URL
 */
export const generateBlurPlaceholder = (width = 10, height = 10, color = '#e5e7eb') => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, width, height);
  
  return canvas.toDataURL();
};

/**
 * Image loader component helper
 * @param {string} src - Image source
 * @param {Object} options - Loading options
 * @returns {Object} Image loading state and handlers
 */
export const useImageLoader = (src, options = {}) => {
  const {
    placeholder = generateBlurPlaceholder(),
    lazy = true,
    onLoad = null,
    onError = null,
  } = options;

  const imageState = {
    src: lazy ? placeholder : src,
    dataSrc: lazy ? src : null,
    loading: true,
    error: false,
  };

  const handleLoad = () => {
    imageState.loading = false;
    if (onLoad) onLoad();
  };

  const handleError = () => {
    imageState.loading = false;
    imageState.error = true;
    if (onError) onError();
  };

  return {
    ...imageState,
    handleLoad,
    handleError,
  };
};

/**
 * Optimize image compression based on connection quality
 * @param {string} quality - Connection quality (fast, medium, slow)
 * @returns {number} JPEG quality (0-100)
 */
export const getOptimalQuality = (quality) => {
  const qualityMap = {
    fast: 90,
    medium: 75,
    slow: 60,
    offline: 50,
  };
  
  return qualityMap[quality] || 75;
};

/**
 * Convert file size to human readable format
 * @param {number} bytes - File size in bytes
 * @returns {string} Human readable size
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return `${Math.round((bytes / Math.pow(k, i)) * 100) / 100} ${sizes[i]}`;
};

export default {
  generateSrcSet,
  getOptimalImageSize,
  lazyLoadImage,
  preloadImages,
  generateBlurPlaceholder,
  useImageLoader,
  getOptimalQuality,
  formatFileSize,
};
