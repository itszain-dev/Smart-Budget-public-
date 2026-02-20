import React from 'react';
import { clsx } from 'clsx';

const Select = ({ 
  label,
  error,
  value,
  onChange,
  options = [],
  placeholder = 'Select an option',
  required = false,
  disabled = false,
  className = '',
  ...props 
}) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-text-primary dark:text-dark-text-primary mb-1.5">
          {label}
          {required && <span className="text-danger ml-1">*</span>}
        </label>
      )}
      
      <select
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
        className={clsx(
          'w-full px-4 py-2 border rounded-button transition-colors',
          'bg-bg-card dark:bg-dark-bg-card',
          'text-text-primary dark:text-dark-text-primary',
          'border-border-subtle dark:border-dark-border-subtle',
          'focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent dark:focus:ring-primary-dark',
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-bg-muted dark:disabled:bg-dark-bg-muted',
          'hover:border-primary/50 dark:hover:border-primary-dark/50',
          error && 'border-danger focus:ring-danger dark:border-danger-dark dark:focus:ring-danger-dark',
          className
        )}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      
      {error && (
        <p className="mt-1.5 text-sm text-danger dark:text-danger-dark flex items-center gap-1 animate-fade-in-up" role="alert">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
};

export default Select;
