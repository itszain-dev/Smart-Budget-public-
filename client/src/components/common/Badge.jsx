import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const Badge = ({ 
  children, 
  variant = 'default',
  size = 'md',
  className = '',
  ...props 
}) => {
  const variants = {
    default: 'bg-gray-200 text-gray-800 dark:bg-dark-bg-tertiary dark:text-dark-text-secondary',
    primary: 'bg-blue-100 text-blue-800 dark:bg-primary-darkMuted dark:text-blue-300',
    success: 'bg-green-100 text-green-800 dark:bg-success-darkBg dark:text-green-300',
    warning: 'bg-yellow-100 text-yellow-800 dark:bg-warning-darkBg dark:text-amber-300',
    danger: 'bg-red-100 text-red-800 dark:bg-danger-darkBg dark:text-red-300',
    info: 'bg-cyan-100 text-cyan-800 dark:bg-info-darkBg dark:text-cyan-300'
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
    lg: 'px-3 py-1.5 text-base'
  };

  const classes = twMerge(
    clsx(
      'inline-flex items-center font-medium rounded-full',
      variants[variant],
      sizes[size],
      className
    )
  );

  return (
    <span className={classes} {...props}>
      {children}
    </span>
  );
};

export default Badge;
