import React from 'react';
import { FaEdit, FaTrash, FaArrowUp, FaArrowDown } from 'react-icons/fa';
import * as FaIcons from 'react-icons/fa';
import { formatCurrency, formatDate } from '../../utils/helpers';
import { clsx } from 'clsx';
import useScrollAnimation from '../../hooks/useScrollAnimation';

// Helper function to dynamically render icon
const CategoryIcon = ({ iconName, color, size = 20 }) => {
  const Icon = FaIcons[iconName];
  
  if (!Icon) {
    return <FaIcons.FaFolderOpen size={size} style={{ color }} />;
  }
  
  return <Icon size={size} style={{ color }} />;
};

const TransactionCard = ({ transaction, onEdit, onDelete }) => {
  const { ref, isVisible } = useScrollAnimation();
  const isIncome = transaction.type === 'income';
  const borderColor = isIncome ? 'border-l-success dark:border-l-success-dark' : 'border-l-danger dark:border-l-danger-dark';
  const amountColor = isIncome ? 'text-success dark:text-success-dark' : 'text-danger dark:text-danger-dark';
  const bgColor = isIncome ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20';
  const iconBgColor = isIncome ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30';

  return (
    <div ref={ref} className={clsx(
      'group relative bg-bg-card dark:bg-dark-bg-card rounded-xl border border-border-subtle dark:border-dark-border-subtle border-l-4',
      borderColor,
      'shadow-light-sm dark:shadow-dark-sm',
      'hover:shadow-light-md dark:hover:shadow-dark-md',
      'transition-all duration-200 overflow-hidden',
      isVisible ? 'scroll-visible' : 'scroll-hidden'
    )}>
      <div className="relative p-4">
        <div className="flex items-center justify-between">
          {/* Left section - Icon and Details */}
          <div className="flex items-center space-x-4 flex-1 min-w-0">
            {/* Category Icon */}
            <div className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center">
              {transaction.categoryId?.icon ? (
                <CategoryIcon 
                  iconName={transaction.categoryId.icon} 
                  color={transaction.categoryId.color || (isIncome ? '#10B981' : '#EF4444')} 
                  size={24} 
                />
              ) : (
                isIncome ? (
                  <FaArrowUp className="text-success text-xl" />
                ) : (
                  <FaArrowDown className="text-danger text-xl" />
                )
              )}
            </div>

            {/* Transaction Details */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-semibold text-text-primary dark:text-dark-text-primary truncate">
                    {transaction.description}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-bg-muted dark:bg-dark-bg-muted text-text-secondary dark:text-dark-text-secondary">
                      {transaction.categoryId?.name || 'Uncategorized'}
                    </span>
                    <span className="text-xs text-text-secondary dark:text-dark-text-secondary">
                      {formatDate(transaction.timestamp)}
                    </span>
                  </div>
                  {transaction.notes && (
                    <p className="text-sm text-text-secondary dark:text-dark-text-secondary mt-1 truncate">
                      {transaction.notes}
                    </p>
                  )}
                </div>

                {/* Amount - Desktop */}
                <div className="hidden sm:block text-right flex-shrink-0">
                  <p className={clsx('text-2xl font-bold', amountColor)}>
                    {isIncome ? '+' : '-'}{formatCurrency(transaction.amount)}
                  </p>
                </div>
              </div>

              {/* Amount - Mobile */}
              <div className="sm:hidden mt-3">
                <p className={clsx('text-xl font-bold', amountColor)}>
                  {isIncome ? '+' : '-'}{formatCurrency(transaction.amount)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Action buttons - Visible on hover or always on mobile with larger touch targets */}
        <div className="mt-3 pt-3 border-t border-border-subtle dark:border-dark-border-subtle opacity-0 group-hover:opacity-100 sm:opacity-100 transition-opacity duration-200">
          <div className="flex items-center justify-between gap-2">
            {/* Income/Expense Badge - Left Bottom */}
            <span className={clsx(
              'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border',
              isIncome 
                ? 'bg-success/10 dark:bg-success/20 text-success border-success/30 dark:border-success/40' 
                : 'bg-danger/10 dark:bg-danger/20 text-danger border-danger/30 dark:border-danger/40'
            )}>
              {isIncome ? (
                <>
                  <FaArrowUp className="mr-1 text-[10px]" />
                  Income
                </>
              ) : (
                <>
                  <FaArrowDown className="mr-1 text-[10px]" />
                  Expense
                </>
              )}
            </span>

            {/* Action Buttons - Right Side */}
            <div className="flex items-center gap-2">
            <button
              onClick={() => onEdit(transaction)}
              className="flex items-center gap-1.5 px-4 py-2.5 sm:px-3 sm:py-1.5 text-sm font-medium text-primary dark:text-primary-dark hover:bg-primary/10 dark:hover:bg-primary-dark/10 rounded-lg transition-colors min-h-[44px] sm:min-h-0 active:scale-95"
              title="Edit transaction"
              aria-label="Edit transaction"
            >
              <FaEdit className="text-xs" />
              <span className="hidden sm:inline">Edit</span>
            </button>
            <button
              onClick={() => onDelete(transaction)}
              className="flex items-center gap-1.5 px-4 py-2.5 sm:px-3 sm:py-1.5 text-sm font-medium text-danger hover:bg-danger/10 rounded-lg transition-colors min-h-[44px] sm:min-h-0 active:scale-95"
              title="Delete transaction"
              aria-label="Delete transaction"
            >
              <FaTrash className="text-xs" />
              <span className="hidden sm:inline">Delete</span>
            </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransactionCard;
