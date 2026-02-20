import React, { cloneElement } from 'react';

const EmptyState = ({ 
  icon, 
  title, 
  description, 
  action 
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      {icon && (
        <div className="mb-4 text-gray-400 dark:text-gray-600">
          {cloneElement(icon, { className: 'h-16 w-16' })}
        </div>
      )}
      
      <h3 className="text-lg font-semibold text-text-primary dark:text-dark-text-primary mb-2">
        {title}
      </h3>
      
      {description && (
        <p className="text-text-secondary dark:text-dark-text-secondary text-center mb-6 max-w-md">
          {description}
        </p>
      )}
      
      {action}
    </div>
  );
};

export default EmptyState;
