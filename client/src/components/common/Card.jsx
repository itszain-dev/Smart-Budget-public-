import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import useScrollAnimation from '../../hooks/useScrollAnimation';

const Card = ({ 
  children, 
  className = '',
  padding = true,
  hover = false,
  onClick,
  elevation = 'md',
  variant = 'default',
  gradient = false,
  glass = false,
  scrollAnimation = true,
  animationDelay = 0,
  ...props 
}) => {
  const { ref, isVisible } = useScrollAnimation();

  const elevationClasses = {
    none: '',
    sm: 'shadow-light-sm dark:shadow-dark-sm',
    md: 'shadow-light-md dark:shadow-dark-md',
    lg: 'shadow-light-lg dark:shadow-dark-lg',
    xl: 'shadow-light-xl dark:shadow-dark-xl',
  };

  const variantClasses = {
    default: 'bg-bg-card dark:bg-dark-bg-card border border-border-subtle dark:border-dark-border-subtle',
    primary: 'bg-gradient-to-br from-primary to-primary-hover dark:from-primary-dark dark:to-primary-darkHover text-white border-0',
    success: 'bg-gradient-to-br from-success to-success-hover dark:from-success-dark dark:to-success-darkHover text-white border-0',
    danger: 'bg-gradient-to-br from-danger to-danger-hover dark:from-danger-dark dark:to-danger-darkHover text-white border-0',
    warning: 'bg-gradient-to-br from-warning to-warning-hover dark:from-warning-dark dark:to-warning-darkHover text-white border-0',
  };

  const delayClasses = {
    0: '',
    100: 'scroll-delay-100',
    200: 'scroll-delay-200',
    300: 'scroll-delay-300',
    400: 'scroll-delay-400',
  };

  const classes = twMerge(
    clsx(
      'rounded-card transition-all duration-200',
      glass ? 'glass-card' : variantClasses[variant],
      elevationClasses[elevation],
      padding && 'p-6',
      hover && 'hover-lift hover:shadow-light-lg dark:hover:shadow-dark-lg cursor-pointer',
      onClick && 'cursor-pointer',
      scrollAnimation && (isVisible ? 'scroll-visible' : 'scroll-hidden'),
      scrollAnimation && delayClasses[animationDelay],
      className
    )
  );

  return (
    <div ref={scrollAnimation ? ref : null} className={classes} onClick={onClick} {...props}>
      {children}
    </div>
  );
};

export default Card;