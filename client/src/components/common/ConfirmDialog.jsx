import React from 'react';
import { FaExclamationTriangle, FaTimes } from 'react-icons/fa';
import Button from './Button';

const ConfirmDialog = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
  icon: Icon = FaExclamationTriangle
}) => {
  if (!isOpen) return null;

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 transition-opacity backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Dialog */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-md transform overflow-hidden rounded-2xl bg-bg-card dark:bg-dark-bg-card shadow-light-xl dark:shadow-dark-xl border border-border-subtle dark:border-dark-border-subtle transition-all">
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-text-tertiary dark:text-dark-text-tertiary hover:text-text-primary dark:hover:text-dark-text-primary transition-colors"
          >
            <FaTimes className="h-5 w-5" />
          </button>

          {/* Content */}
          <div className="p-6">
            {/* Icon */}
            <div className="flex items-center justify-center">
              <div className={`
                flex h-16 w-16 items-center justify-center rounded-full
                ${variant === 'danger' ? 'bg-danger/10 text-danger' : ''}
                ${variant === 'warning' ? 'bg-warning/10 text-warning' : ''}
                ${variant === 'info' ? 'bg-info/10 text-info' : ''}
                ${variant === 'success' ? 'bg-success/10 text-success' : ''}
              `}>
                <Icon className="h-8 w-8" />
              </div>
            </div>

            {/* Title */}
            <h3 className="mt-4 text-center text-xl font-semibold text-text-primary dark:text-dark-text-primary">
              {title}
            </h3>

            {/* Message */}
            <p className="mt-3 text-center text-text-secondary dark:text-dark-text-secondary">
              {message}
            </p>

            {/* Actions */}
            <div className="mt-6 flex gap-3">
              <Button
                onClick={onClose}
                variant="outline"
                className="flex-1"
              >
                {cancelText}
              </Button>
              <Button
                onClick={handleConfirm}
                variant={variant}
                className="flex-1"
              >
                {confirmText}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
