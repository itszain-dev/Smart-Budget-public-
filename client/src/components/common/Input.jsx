import React, { useState } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const Input = ({ 
  label,
  error,
  type = 'text',
  placeholder,
  value,
  onChange,
  required = false,
  disabled = false,
  className = '',
  icon,
  floatingLabel = false,
  id,
  name,
  ...props 
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const hasValue = value && value.toString().length > 0;
  const showFloatingLabel = floatingLabel && (isFocused || hasValue);
  
  // Generate ID if not provided for accessibility
  const inputId = id || `input-${name || Math.random().toString(36).substr(2, 9)}`;

  const inputClasses = twMerge(
    clsx(
      'w-full px-4 border rounded-button transition-all duration-200',
      'bg-bg-card dark:bg-dark-bg-card',
      'text-text-primary dark:text-dark-text-primary',
      'placeholder:text-text-muted dark:placeholder:text-dark-text-muted',
      'border-border-subtle dark:border-dark-border-subtle',
      'focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary dark:focus:ring-primary-dark dark:focus:border-primary-dark',
      'disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-bg-muted dark:disabled:bg-dark-bg-muted',
      'hover:border-primary/50 dark:hover:border-primary-dark/50',
      error && 'border-danger focus:ring-danger focus:border-danger dark:border-danger-dark dark:focus:ring-danger-dark',
      icon && 'pl-10',
      floatingLabel ? 'pt-6 pb-2' : 'py-2',
      isFocused && !error && 'ring-2 ring-primary/20 dark:ring-primary-dark/20',
      className
    )
  );

  const labelClasses = twMerge(
    clsx(
      'font-medium transition-all duration-200',
      floatingLabel && 'absolute left-4 pointer-events-none',
      floatingLabel && !showFloatingLabel && 'top-1/2 -translate-y-1/2 text-base text-text-tertiary dark:text-dark-text-muted',
      floatingLabel && showFloatingLabel && 'top-2 text-xs text-primary dark:text-primary-dark',
      !floatingLabel && 'block text-sm text-text-primary dark:text-dark-text-primary mb-1.5',
      error && floatingLabel && showFloatingLabel && 'text-danger dark:text-danger-dark'
    )
  );

  return (
    <div className="w-full">
      <div className={clsx('relative', floatingLabel && 'relative')}>
        {label && (
          <label htmlFor={inputId} className={labelClasses}>
            {label}
            {required && !floatingLabel && <span className="text-danger ml-1">*</span>}
          </label>
        )}
        
        {icon && (
          <div className="absolute left-0 top-0 bottom-0 pl-3 flex items-center pointer-events-none text-text-tertiary dark:text-dark-text-tertiary" style={{ marginTop: label && !floatingLabel ? '28px' : '0' }}>
            {icon}
          </div>
        )}
        
        <input
          id={inputId}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={floatingLabel ? '' : placeholder}
          required={required}
          disabled={disabled}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className={inputClasses}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${inputId}-error` : undefined}
          aria-required={required}
          {...props}
        />
      </div>
      
      {error && (
        <p id={`${inputId}-error`} className="mt-1.5 text-sm text-danger dark:text-danger-dark flex items-center gap-1 animate-fade-in-up" role="alert">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
};

export default Input;
