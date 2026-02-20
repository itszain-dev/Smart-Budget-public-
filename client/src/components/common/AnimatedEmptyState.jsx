import React from 'react';
import { clsx } from 'clsx';

const AnimatedEmptyState = ({ 
  icon, 
  title, 
  description, 
  action,
  tips = [],
  className = '' 
}) => {
  return (
    <div className={clsx('text-center py-12 px-6', className)}>
      {/* Animated Icon Container */}
      <div className="flex justify-center mb-6">
        <div className="relative">
          {/* Pulsing background circles */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-32 h-32 bg-primary/10 dark:bg-primary-dark/10 rounded-full animate-ping" style={{ animationDuration: '2s' }} />
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 bg-primary/20 dark:bg-primary-dark/20 rounded-full animate-pulse" />
          </div>
          
          {/* Icon */}
          <div className="relative w-20 h-20 mx-auto flex items-center justify-center text-text-secondary dark:text-dark-text-secondary animate-bounce" style={{ animationDuration: '3s' }}>
            {icon}
          </div>
        </div>
      </div>

      {/* Title */}
      <h3 className="text-2xl font-bold text-text-primary dark:text-dark-text-primary mb-3 animate-fade-in-up">
        {title}
      </h3>

      {/* Description */}
      <p className="text-text-secondary dark:text-dark-text-secondary mb-6 max-w-md mx-auto animate-fade-in-up" style={{ animationDelay: '100ms' }}>
        {description}
      </p>

      {/* Tips */}
      {tips.length > 0 && (
        <div className="mb-6 max-w-md mx-auto">
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
            <div className="flex items-start gap-2 text-left">
              <svg className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <div className="flex-1">
                <p className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-2">
                  Quick Tips:
                </p>
                <ul className="space-y-1 text-sm text-blue-800 dark:text-blue-200">
                  {tips.map((tip, index) => (
                    <li key={index} className="flex items-start gap-1">
                      <span className="text-blue-600 dark:text-blue-400 mt-0.5">•</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Action Button */}
      {action && (
        <div className="animate-fade-in-up" style={{ animationDelay: '300ms' }}>
          {action}
        </div>
      )}

      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
        <div className="absolute top-10 left-10 w-2 h-2 bg-primary rounded-full animate-ping" style={{ animationDuration: '3s', animationDelay: '0s' }} />
        <div className="absolute top-20 right-20 w-2 h-2 bg-success rounded-full animate-ping" style={{ animationDuration: '3s', animationDelay: '1s' }} />
        <div className="absolute bottom-20 left-20 w-2 h-2 bg-warning rounded-full animate-ping" style={{ animationDuration: '3s', animationDelay: '2s' }} />
      </div>
    </div>
  );
};

export default AnimatedEmptyState;
