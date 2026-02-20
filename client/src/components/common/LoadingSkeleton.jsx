import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const LoadingSkeleton = ({ 
  variant = 'text',
  width = 'w-full',
  height,
  className = '',
  count = 1,
  circle = false,
  animation = 'pulse'
}) => {
  const getHeight = () => {
    if (height) return height;
    switch (variant) {
      case 'text':
        return 'h-4';
      case 'title':
        return 'h-8';
      case 'button':
        return 'h-10';
      case 'card':
        return 'h-32';
      case 'avatar':
        return 'h-12 w-12';
      default:
        return 'h-4';
    }
  };

  const baseClasses = twMerge(
    clsx(
      'bg-gray-200 dark:bg-dark-bg-tertiary',
      circle ? 'rounded-full' : 'rounded-lg',
      animation === 'pulse' && 'animate-pulse',
      animation === 'shimmer' && 'animate-shimmer bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 dark:from-dark-bg-tertiary dark:via-dark-bg-secondary dark:to-dark-bg-tertiary bg-[length:200%_100%]',
      getHeight(),
      width,
      className
    )
  );

  if (count === 1) {
    return <div className={baseClasses} />;
  }

  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className={baseClasses} />
      ))}
    </div>
  );
};

// Preset skeleton components
export const SkeletonCard = ({ className = '' }) => (
  <div className={clsx('bg-bg-card dark:bg-dark-bg-card rounded-lg border border-border-subtle dark:border-dark-border-subtle p-6 space-y-4', className)}>
    <div className="flex items-center justify-between">
      <LoadingSkeleton variant="title" width="w-1/3" animation="shimmer" />
      <LoadingSkeleton circle width="w-10 h-10" animation="shimmer" />
    </div>
    <LoadingSkeleton variant="text" width="w-2/3" animation="shimmer" />
    <LoadingSkeleton variant="text" width="w-full" animation="shimmer" />
    <LoadingSkeleton variant="button" width="w-1/4" animation="shimmer" />
  </div>
);

export const SkeletonStat = ({ className = '' }) => (
  <div className={clsx('bg-bg-card dark:bg-dark-bg-card rounded-xl border border-border-subtle dark:border-dark-border-subtle p-6', className)}>
    <div className="flex items-start justify-between mb-4">
      <div className="space-y-2 flex-1">
        <LoadingSkeleton variant="text" width="w-24" animation="shimmer" />
        <LoadingSkeleton variant="title" width="w-32" animation="shimmer" />
      </div>
      <LoadingSkeleton circle width="w-12 h-12" animation="shimmer" />
    </div>
    <LoadingSkeleton variant="text" width="w-28" animation="shimmer" />
  </div>
);

export const SkeletonTransaction = ({ className = '' }) => (
  <div className={clsx('bg-bg-card dark:bg-dark-bg-card rounded-xl border border-border-subtle dark:border-dark-border-subtle p-4', className)}>
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-4 flex-1">
        <LoadingSkeleton circle width="w-12 h-12" animation="shimmer" />
        <div className="space-y-2 flex-1">
          <LoadingSkeleton variant="text" width="w-40" animation="shimmer" />
          <LoadingSkeleton variant="text" width="w-32" animation="shimmer" />
        </div>
      </div>
      <div className="space-y-2">
        <LoadingSkeleton variant="text" width="w-24" animation="shimmer" />
        <LoadingSkeleton variant="text" width="w-20" animation="shimmer" />
      </div>
    </div>
  </div>
);

export const SkeletonTable = ({ rows = 5, className = '' }) => (
  <div className={clsx('space-y-2', className)}>
    {Array.from({ length: rows }).map((_, index) => (
      <div key={index} className="flex items-center justify-between p-4 border-b border-border-subtle dark:border-dark-border-subtle">
        <LoadingSkeleton variant="text" width="w-1/4" animation="shimmer" />
        <LoadingSkeleton variant="text" width="w-1/3" animation="shimmer" />
        <LoadingSkeleton variant="text" width="w-20" animation="shimmer" />
      </div>
    ))}
  </div>
);

export default LoadingSkeleton;
