import React from 'react';
import { SkeletonCard, SkeletonStat } from './LoadingSkeleton';

const PageSkeleton = ({ type = 'default' }) => {
  if (type === 'dashboard') {
    return (
      <div className="space-y-6 p-6">
        {/* Header Skeleton */}
        <div className="h-10 w-64 bg-gray-200 dark:bg-dark-bg-tertiary rounded-lg animate-pulse" />
        
        {/* Stats Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <SkeletonStat />
          <SkeletonStat />
          <SkeletonStat />
          <SkeletonStat />
        </div>
        
        {/* Charts Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-96 bg-gray-200 dark:bg-dark-bg-tertiary rounded-lg animate-pulse" />
          <div className="h-96 bg-gray-200 dark:bg-dark-bg-tertiary rounded-lg animate-pulse" />
        </div>
        
        {/* Transactions List Skeleton */}
        <div className="space-y-4">
          <div className="h-8 w-48 bg-gray-200 dark:bg-dark-bg-tertiary rounded-lg animate-pulse" />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  if (type === 'list') {
    return (
      <div className="space-y-6 p-6">
        {/* Header with Action Button */}
        <div className="flex items-center justify-between">
          <div className="h-10 w-64 bg-gray-200 dark:bg-dark-bg-tertiary rounded-lg animate-pulse" />
          <div className="h-10 w-32 bg-gray-200 dark:bg-dark-bg-tertiary rounded-lg animate-pulse" />
        </div>
        
        {/* Search/Filter Bar */}
        <div className="h-12 bg-gray-200 dark:bg-dark-bg-tertiary rounded-lg animate-pulse" />
        
        {/* List Items */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  if (type === 'analytics') {
    return (
      <div className="space-y-6 p-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="h-10 w-64 bg-gray-200 dark:bg-dark-bg-tertiary rounded-lg animate-pulse" />
          <div className="h-10 w-40 bg-gray-200 dark:bg-dark-bg-tertiary rounded-lg animate-pulse" />
        </div>
        
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <SkeletonStat />
          <SkeletonStat />
          <SkeletonStat />
        </div>
        
        {/* Large Charts */}
        <div className="space-y-6">
          <div className="h-96 bg-gray-200 dark:bg-dark-bg-tertiary rounded-lg animate-pulse" />
          <div className="h-96 bg-gray-200 dark:bg-dark-bg-tertiary rounded-lg animate-pulse" />
        </div>
      </div>
    );
  }

  // Default skeleton
  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="h-10 w-64 bg-gray-200 dark:bg-dark-bg-tertiary rounded-lg animate-pulse" />
      
      {/* Content Cards */}
      <div className="grid grid-cols-1 gap-6">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    </div>
  );
};

export default PageSkeleton;
