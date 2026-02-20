/**
 * Chart.js Dark Theme Configuration
 * Provides consistent dark mode styling for all charts across the application
 */

// Dark theme color palette
export const chartColors = {
  primary: '#60A5FA',      // Blue
  success: '#34D399',      // Green
  warning: '#F59E0B',      // Amber
  danger: '#EF4444',       // Red
  info: '#8B5CF6',         // Purple
  secondary: '#6B7280',    // Gray
  // Additional palette colors
  pink: '#EC4899',
  cyan: '#06B6D4',
  orange: '#F97316',
  teal: '#14B8A6',
  indigo: '#6366F1',
  lime: '#84CC16'
};

// Multi-color palettes for different chart types
export const chartPalettes = {
  vibrant: [
    chartColors.primary,
    chartColors.success,
    chartColors.warning,
    chartColors.danger,
    chartColors.info,
    chartColors.pink,
    chartColors.cyan,
    chartColors.orange
  ],
  categorical: [
    '#60A5FA', '#34D399', '#F59E0B', '#EF4444', 
    '#8B5CF6', '#EC4899', '#06B6D4', '#F97316',
    '#14B8A6', '#6366F1', '#84CC16', '#F472B6'
  ],
  monochrome: [
    '#60A5FA', '#3B82F6', '#2563EB', '#1D4ED8',
    '#1E40AF', '#1E3A8A', '#172554', '#0F172A'
  ]
};

/**
 * Get dark theme defaults for Chart.js
 * Apply these defaults to Chart.defaults or individual chart options
 */
export const getDarkThemeDefaults = () => ({
  color: '#9CA3AF', // dark-text-tertiary
  borderColor: 'rgba(156, 163, 175, 0.1)', // subtle borders
  
  font: {
    family: "'Inter', sans-serif",
    size: 12,
    weight: 500
  },
  
  plugins: {
    legend: {
      display: true,
      position: 'bottom',
      labels: {
        color: '#D1D5DB', // dark-text-secondary
        padding: 16,
        usePointStyle: true,
        pointStyle: 'circle',
        font: {
          family: "'Inter', sans-serif",
          size: 13,
          weight: 500
        }
      }
    },
    
    tooltip: {
      enabled: true,
      backgroundColor: '#1F2937', // dark-bg-tertiary
      titleColor: '#F9FAFB', // dark-text-primary
      bodyColor: '#D1D5DB', // dark-text-secondary
      borderColor: '#374151', // dark-border-subtle
      borderWidth: 1,
      padding: 12,
      cornerRadius: 8,
      displayColors: true,
      boxPadding: 6,
      usePointStyle: true,
      titleFont: {
        family: "'Inter', sans-serif",
        size: 13,
        weight: 600
      },
      bodyFont: {
        family: "'Inter', sans-serif",
        size: 12,
        weight: 500
      },
      callbacks: {
        // Format currency values
        label: function(context) {
          let label = context.dataset.label || '';
          if (label) {
            label += ': ';
          }
          if (context.parsed.y !== null) {
            label += new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: 'USD'
            }).format(context.parsed.y);
          }
          return label;
        }
      }
    }
  },
  
  scales: {
    x: {
      grid: {
        color: 'rgba(55, 65, 81, 0.3)', // subtle grid lines
        drawBorder: false
      },
      ticks: {
        color: '#9CA3AF', // dark-text-tertiary
        font: {
          family: "'Inter', sans-serif",
          size: 11,
          weight: 500
        }
      }
    },
    y: {
      grid: {
        color: 'rgba(55, 65, 81, 0.3)', // subtle grid lines
        drawBorder: false
      },
      ticks: {
        color: '#9CA3AF', // dark-text-tertiary
        font: {
          family: "'Inter', sans-serif",
          size: 11,
          weight: 500
        },
        // Format currency on y-axis
        callback: function(value) {
          return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0
          }).format(value);
        }
      },
      beginAtZero: true
    }
  }
});

/**
 * Get light theme defaults for Chart.js
 */
export const getLightThemeDefaults = () => ({
  color: '#6B7280', // text-tertiary
  borderColor: 'rgba(107, 114, 128, 0.1)',
  
  font: {
    family: "'Inter', sans-serif",
    size: 12,
    weight: 500
  },
  
  plugins: {
    legend: {
      display: true,
      position: 'bottom',
      labels: {
        color: '#4B5563', // text-secondary
        padding: 16,
        usePointStyle: true,
        pointStyle: 'circle',
        font: {
          family: "'Inter', sans-serif",
          size: 13,
          weight: 500
        }
      }
    },
    
    tooltip: {
      enabled: true,
      backgroundColor: '#FFFFFF',
      titleColor: '#111827', // text-primary
      bodyColor: '#4B5563', // text-secondary
      borderColor: '#E5E7EB', // border-subtle
      borderWidth: 1,
      padding: 12,
      cornerRadius: 8,
      displayColors: true,
      boxPadding: 6,
      usePointStyle: true,
      titleFont: {
        family: "'Inter', sans-serif",
        size: 13,
        weight: 600
      },
      bodyFont: {
        family: "'Inter', sans-serif",
        size: 12,
        weight: 500
      },
      callbacks: {
        label: function(context) {
          let label = context.dataset.label || '';
          if (label) {
            label += ': ';
          }
          if (context.parsed.y !== null) {
            label += new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: 'USD'
            }).format(context.parsed.y);
          }
          return label;
        }
      }
    }
  },
  
  scales: {
    x: {
      grid: {
        color: 'rgba(229, 231, 235, 0.5)',
        drawBorder: false
      },
      ticks: {
        color: '#6B7280',
        font: {
          family: "'Inter', sans-serif",
          size: 11,
          weight: 500
        }
      }
    },
    y: {
      grid: {
        color: 'rgba(229, 231, 235, 0.5)',
        drawBorder: false
      },
      ticks: {
        color: '#6B7280',
        font: {
          family: "'Inter', sans-serif",
          size: 11,
          weight: 500
        },
        callback: function(value) {
          return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0
          }).format(value);
        }
      },
      beginAtZero: true
    }
  }
});

/**
 * Apply chart theme based on current theme
 * @param {boolean} isDarkMode - Whether dark mode is active
 * @returns {object} Chart.js configuration object
 */
export const getChartTheme = (isDarkMode) => {
  return isDarkMode ? getDarkThemeDefaults() : getLightThemeDefaults();
};

/**
 * Create gradient for bar/line charts
 * @param {CanvasRenderingContext2D} ctx - Chart canvas context
 * @param {string} color - Base color
 * @param {number} height - Chart height
 * @returns {CanvasGradient}
 */
export const createChartGradient = (ctx, color, height) => {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, color + '40'); // 25% opacity at bottom
  return gradient;
};

/**
 * Predefined chart configurations for common use cases
 */
export const chartConfigs = {
  // Bar chart configuration
  bar: (isDarkMode = true) => ({
    ...getChartTheme(isDarkMode),
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      ...getChartTheme(isDarkMode).plugins,
      legend: {
        ...getChartTheme(isDarkMode).plugins.legend,
        display: false
      }
    }
  }),
  
  // Pie/Doughnut chart configuration
  pie: (isDarkMode = true) => ({
    ...getChartTheme(isDarkMode),
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      ...getChartTheme(isDarkMode).plugins,
      legend: {
        ...getChartTheme(isDarkMode).plugins.legend,
        display: true,
        position: 'right'
      }
    },
    scales: {
      x: {
        display: false
      },
      y: {
        display: false
      }
    }
    // No cutout for solid pie chart
  }),
  
  // Line chart configuration
  line: (isDarkMode = true) => ({
    ...getChartTheme(isDarkMode),
    responsive: true,
    maintainAspectRatio: false,
    elements: {
      line: {
        tension: 0.4, // Smooth curves
        borderWidth: 2
      },
      point: {
        radius: 4,
        hitRadius: 10,
        hoverRadius: 6,
        borderWidth: 2
      }
    }
  })
};

export default {
  chartColors,
  chartPalettes,
  getChartTheme,
  getDarkThemeDefaults,
  getLightThemeDefaults,
  createChartGradient,
  chartConfigs
};
