import React from 'react';
import { ToastContainer } from 'react-toastify';
import { useTheme } from '../../context/ThemeContext';
import 'react-toastify/dist/ReactToastify.css';
import './ThemeAwareToast.css';

const ThemeAwareToast = () => {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark';

  return (
    <ToastContainer
      position="top-right"
      autoClose={3000}
      hideProgressBar={false}
      newestOnTop={true}
      closeOnClick
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      theme={isDarkMode ? 'dark' : 'light'}
      toastClassName={() =>
        `relative flex items-center p-4 mb-2 rounded-lg shadow-lg overflow-hidden ${
          isDarkMode
            ? 'bg-dark-bg-card border border-dark-border-subtle'
            : 'bg-white border border-gray-200'
        }`
      }
      toastStyle={{
        color: isDarkMode ? '#F9FAFB' : '#111827',
        backgroundColor: isDarkMode ? '#1F2937' : '#FFFFFF',
      }}
      bodyClassName={() =>
        `flex text-sm font-medium ${
          isDarkMode ? 'text-dark-text-primary !text-dark-text-primary' : 'text-gray-900 !text-gray-900'
        }`
      }
      bodyStyle={{
        color: isDarkMode ? '#F9FAFB' : '#111827',
        display: 'flex',
        alignItems: 'center',
      }}
      progressClassName={
        isDarkMode
          ? 'bg-gradient-to-r from-primary-dark to-primary'
          : 'bg-gradient-to-r from-primary to-primary-hover'
      }
      icon={({ type }) => {
        const iconStyles = 'w-6 h-6';
        
        const getIconColor = (toastType) => {
          const colorMap = {
            success: isDarkMode ? 'text-green-400' : 'text-green-600',
            error: isDarkMode ? 'text-red-400' : 'text-red-600',
            warning: isDarkMode ? 'text-amber-400' : 'text-amber-600',
            info: isDarkMode ? 'text-blue-400' : 'text-blue-600',
          };
          return colorMap[toastType] || (isDarkMode ? 'text-gray-400' : 'text-gray-600');
        };
        
        const iconMap = {
          success: (
            <svg
              className={iconStyles}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          ),
          error: (
            <svg
              className={iconStyles}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          ),
          warning: (
            <svg
              className={iconStyles}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          ),
          info: (
            <svg
              className={iconStyles}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          ),
        };
        return <div className={`mr-2 ${getIconColor(type)}`}>{iconMap[type]}</div>;
      }}
      style={{
        // Custom CSS variables for toast styling
        '--toastify-color-light': isDarkMode ? '#1F2937' : '#FFFFFF',
        '--toastify-color-dark': isDarkMode ? '#111827' : '#1F2937',
        '--toastify-color-info': isDarkMode ? '#60A5FA' : '#3B82F6',
        '--toastify-color-success': isDarkMode ? '#34D399' : '#10B981',
        '--toastify-color-warning': isDarkMode ? '#FBBF24' : '#F59E0B',
        '--toastify-color-error': isDarkMode ? '#F87171' : '#EF4444',
        '--toastify-text-color-light': isDarkMode ? '#F9FAFB' : '#111827',
        '--toastify-text-color-dark': '#FFFFFF',
      }}
    />
  );
};

export default ThemeAwareToast;
