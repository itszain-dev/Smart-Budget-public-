import React, { useState } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  fullWidth = false,
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  icon,
  iconPosition = 'left',
  ...props 
}) => {
  const [isPressed, setIsPressed] = useState(false);

  const baseStyles = 'inline-flex items-center justify-center font-medium transition-all duration-200 rounded-button focus:outline-none focus:ring-2 focus:ring-offset-2 focus-visible:ring-4 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden';
  
  const variants = {
    primary: 'bg-gradient-to-r from-primary to-primary-hover text-white hover:shadow-lg hover:shadow-primary/30 dark:from-primary-dark dark:to-primary-darkHover dark:hover:shadow-glow-primary focus:ring-primary dark:focus:ring-primary-dark active:scale-95',
    secondary: 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-dark-bg-tertiary dark:text-dark-text-secondary dark:hover:bg-dark-bg-secondary focus:ring-gray-400 dark:focus:ring-dark-border-strong active:scale-95',
    danger: 'bg-gradient-to-r from-danger to-red-700 text-white hover:shadow-lg hover:shadow-danger/30 dark:from-danger-dark dark:to-danger-darkHover dark:hover:shadow-glow-danger focus:ring-danger dark:focus:ring-danger-dark active:scale-95',
    success: 'bg-gradient-to-r from-success to-green-700 text-white hover:shadow-lg hover:shadow-success/30 dark:from-success-dark dark:to-success-darkHover dark:hover:shadow-glow-success focus:ring-success dark:focus:ring-success-dark active:scale-95',
    outline: 'border-2 border-primary text-primary hover:bg-primary hover:text-white dark:border-primary-dark dark:text-primary-dark dark:hover:bg-primary-dark dark:hover:text-white focus:ring-primary dark:focus:ring-primary-dark active:scale-95',
    ghost: 'text-gray-700 hover:bg-gray-100 dark:text-dark-text-secondary dark:hover:bg-dark-bg-muted focus:ring-gray-400 dark:focus:ring-dark-border-subtle active:scale-95'
  };
  
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg'
  };
  
  const classes = twMerge(
    clsx(
      baseStyles,
      variants[variant],
      sizes[size],
      fullWidth && 'w-full',
      isPressed && 'scale-95',
      className
    )
  );

  const handleMouseDown = () => setIsPressed(true);
  const handleMouseUp = () => setIsPressed(false);
  const handleMouseLeave = () => setIsPressed(false);
  
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={classes}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      aria-busy={loading}
      aria-disabled={disabled || loading}
      {...props}
    >
      {/* Ripple effect overlay */}
      <span className="absolute inset-0 bg-white/20 opacity-0 hover:opacity-100 transition-opacity pointer-events-none" />
      
      {loading && (
        <svg 
          className="animate-spin -ml-1 mr-2 h-4 w-4" 
          xmlns="http://www.w3.org/2000/svg" 
          fill="none" 
          viewBox="0 0 24 24"
        >
          <circle 
            className="opacity-25" 
            cx="12" 
            cy="12" 
            r="10" 
            stroke="currentColor" 
            strokeWidth="4"
          />
          <path 
            className="opacity-75" 
            fill="currentColor" 
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}
      
      {!loading && icon && iconPosition === 'left' && (
        <span className="mr-2">{icon}</span>
      )}
      
      {children}
      
      {!loading && icon && iconPosition === 'right' && (
        <span className="ml-2">{icon}</span>
      )}
    </button>
  );
};

export default Button;
