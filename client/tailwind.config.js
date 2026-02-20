/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // Enables dark mode via a class on the HTML tag
  theme: {
    extend: {
      colors: {
        // ===== BACKGROUND COLORS =====
        bg: {
          page: '#F7F9FB',          // Light Page Background
          card: '#FFFFFF',          // Light Card Surface
          muted: '#ECF1F6',         // Light Muted Section
        },
        // Dark Background Colors (Complete Elevation System)
        'dark-bg-page': '#0B1220',        // Main page background
        'dark-bg-card': '#111827',        // Card surfaces, elevated content
        'dark-bg-secondary': '#1F2937',   // Secondary surfaces, hover states
        'dark-bg-tertiary': '#374151',    // Tertiary surfaces, selected states
        'dark-bg-muted': '#0F172A',       // Muted sections, disabled backgrounds
        'dark-bg-elevated': '#1E293B',    // Modals, dropdowns, popovers

        // ===== TEXT COLORS =====
        text: {
          primary: '#0F172A',     // Slate 900 (Light Mode)
          secondary: '#475569',   // Slate 600 (Light Mode)
          tertiary: '#64748B',    // Slate 500 (Light Mode)
          muted: '#94A3B8',       // Slate 400 (Light Mode)
        },
        // Dark Text Colors
        'dark-text-primary': '#F9FAFB',     // Primary text, headings
        'dark-text-secondary': '#D1D5DB',   // Secondary text, labels
        'dark-text-tertiary': '#9CA3AF',    // Tertiary text, hints
        'dark-text-muted': '#6B7280',       // Muted text, placeholders
        'dark-text-disabled': '#4B5563',    // Disabled text
        'dark-text-inverse': '#111827',     // Text on light backgrounds

        // ===== PRIMARY COLORS =====
        primary: {
          DEFAULT: '#2563EB',       // Blue 600 (Light Mode Primary)
          hover: '#1E40AF',         // Blue 800 (Light Mode Hover)
          active: '#1E3A8A',        // Blue 900 (Light Mode Active)
          muted: '#DBEAFE',         // Blue 100 (Light Mode Muted)
          dark: '#60A5FA',          // Blue 400 (Dark Mode Primary)
          darkHover: '#3B82F6',     // Blue 500 (Dark Mode Hover)
          darkActive: '#2563EB',    // Blue 600 (Dark Mode Active)
          darkMuted: '#1E3A8A',     // Blue 900 (Dark Mode Muted)
        },

        // ===== SECONDARY COLORS =====
        secondary: {
          DEFAULT: '#6B7280',   // Gray 500 (Light Mode)
          hover: '#4B5563',     // Gray 600 (Light Mode Hover)
          dark: '#9CA3AF',      // Gray 400 (Dark Mode)
          darkHover: '#D1D5DB', // Gray 300 (Dark Mode Hover)
        },

        // ===== SUCCESS COLORS =====
        success: {
          DEFAULT: '#16A34A',       // Green 600 (Light Mode)
          hover: '#15803D',         // Green 700 (Light Mode Hover)
          bg: '#DCFCE7',            // Green 100 (Light Mode Background)
          border: '#86EFAC',        // Green 300 (Light Mode Border)
          dark: '#4ADE80',          // Green 400 (Dark Mode)
          darkHover: '#22C55E',     // Green 500 (Dark Mode Hover)
          darkBg: '#14532D',        // Green 900 (Dark Mode Background)
          darkBorder: '#166534',    // Green 800 (Dark Mode Border)
        },

        // ===== DANGER COLORS =====
        danger: {
          DEFAULT: '#DC2626',       // Red 600 (Light Mode)
          hover: '#B91C1C',         // Red 700 (Light Mode Hover)
          bg: '#FEE2E2',            // Red 100 (Light Mode Background)
          border: '#FCA5A5',        // Red 300 (Light Mode Border)
          dark: '#F87171',          // Red 400 (Dark Mode)
          darkHover: '#EF4444',     // Red 500 (Dark Mode Hover)
          darkBg: '#7F1D1D',        // Red 900 (Dark Mode Background)
          darkBorder: '#991B1B',    // Red 800 (Dark Mode Border)
        },

        // ===== WARNING COLORS =====
        warning: {
          DEFAULT: '#F59E0B',       // Amber 500 (Light Mode)
          hover: '#D97706',         // Amber 600 (Light Mode Hover)
          bg: '#FEF3C7',            // Amber 100 (Light Mode Background)
          border: '#FCD34D',        // Amber 300 (Light Mode Border)
          dark: '#FBBF24',          // Amber 400 (Dark Mode)
          darkHover: '#F59E0B',     // Amber 500 (Dark Mode Hover)
          darkBg: '#78350F',        // Amber 900 (Dark Mode Background)
          darkBorder: '#92400E',    // Amber 800 (Dark Mode Border)
        },

        // ===== INFO COLORS =====
        info: {
          DEFAULT: '#0891B2',       // Cyan 600 (Light Mode)
          hover: '#0E7490',         // Cyan 700 (Light Mode Hover)
          bg: '#CFFAFE',            // Cyan 100 (Light Mode Background)
          border: '#67E8F9',        // Cyan 300 (Light Mode Border)
          dark: '#22D3EE',          // Cyan 400 (Dark Mode)
          darkHover: '#06B6D4',     // Cyan 500 (Dark Mode Hover)
          darkBg: '#164E63',        // Cyan 900 (Dark Mode Background)
          darkBorder: '#155E75',    // Cyan 800 (Dark Mode Border)
        },

        // ===== BORDER COLORS =====
        border: {
          subtle: '#E2E8F0',        // Slate 200 (Light Mode)
          muted: '#F1F5F9',         // Slate 100 (Light Mode Muted)
          strong: '#CBD5E1',        // Slate 300 (Light Mode Strong)
        },
        // Dark Border Colors
        'dark-border-subtle': '#374151',    // Gray 700 (Dark Mode)
        'dark-border-muted': '#1F2937',     // Gray 800 (Dark Mode Muted)
        'dark-border-strong': '#4B5563',    // Gray 600 (Dark Mode Strong)
        'dark-border-focus': '#60A5FA',     // Blue 400 (Dark Mode Focus)

        // ===== CHART & DATA VISUALIZATION COLORS =====
        chart: {
          red: {
            light: '#EF4444',
            dark: '#F87171',
          },
          green: {
            light: '#10B981',
            dark: '#4ADE80',
          },
          blue: {
            light: '#3B82F6',
            dark: '#60A5FA',
          },
          purple: {
            light: '#8B5CF6',
            dark: '#A78BFA',
          },
          amber: {
            light: '#F59E0B',
            dark: '#FBBF24',
          },
          pink: {
            light: '#EC4899',
            dark: '#F472B6',
          },
          teal: {
            light: '#14B8A6',
            dark: '#2DD4BF',
          },
          orange: {
            light: '#F97316',
            dark: '#FB923C',
          },
        },
      },
      boxShadow: {
        // Light Mode Shadows
        'light-sm': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'light-md': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        'light-lg': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        'light-xl': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        
        // Dark Mode Shadows
        'dark-sm': '0 1px 2px 0 rgba(0, 0, 0, 0.3)',
        'dark-md': '0 4px 6px -1px rgba(0, 0, 0, 0.4), 0 2px 4px -1px rgba(0, 0, 0, 0.3)',
        'dark-lg': '0 10px 15px -3px rgba(0, 0, 0, 0.5), 0 4px 6px -2px rgba(0, 0, 0, 0.3)',
        'dark-xl': '0 20px 25px -5px rgba(0, 0, 0, 0.6), 0 10px 10px -5px rgba(0, 0, 0, 0.4)',
        
        // Glow Effects (for interactive elements)
        'glow-sm': '0 0 10px rgba(96, 165, 250, 0.3)',
        'glow-md': '0 0 20px rgba(96, 165, 250, 0.4)',
        'glow-lg': '0 0 30px rgba(96, 165, 250, 0.5)',
        'glow-primary': '0 0 20px rgba(96, 165, 250, 0.3)',
        'glow-success': '0 0 20px rgba(74, 222, 128, 0.3)',
        'glow-danger': '0 0 20px rgba(248, 113, 113, 0.3)',
        'glow-warning': '0 0 20px rgba(251, 191, 36, 0.3)',
      },
      borderRadius: {
        'button': '0.5rem',
        'card': '0.75rem',
        'input': '0.5rem',
      },
      backgroundImage: {
        // Light Mode Gradients
        'gradient-primary': 'linear-gradient(135deg, #2563EB 0%, #1E40AF 100%)',
        'gradient-success': 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
        'gradient-danger': 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
        'gradient-warning': 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
        
        // Dark Mode Gradients
        'gradient-primary-dark': 'linear-gradient(135deg, #60A5FA 0%, #3B82F6 100%)',
        'gradient-success-dark': 'linear-gradient(135deg, #4ADE80 0%, #22C55E 100%)',
        'gradient-danger-dark': 'linear-gradient(135deg, #F87171 0%, #EF4444 100%)',
        'gradient-warning-dark': 'linear-gradient(135deg, #FBBF24 0%, #F59E0B 100%)',
        
        // Shimmer Effect
        'gradient-shimmer': 'linear-gradient(90deg, transparent, rgba(255,255,255,0.8), transparent)',
        'gradient-shimmer-dark': 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)',
      },
      animation: {
        'shimmer': 'shimmer 2s infinite',
        'pulse-glow': 'pulse-glow 2s infinite',
        'slide-in-right': 'slide-in-right 0.3s ease-out',
        'fade-in-up': 'fade-in-up 0.4s ease-out',
        'scale-in': 'scale-in 0.2s ease-out',
      },
    },
  },
  plugins: [],
}