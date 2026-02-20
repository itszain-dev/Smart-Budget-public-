import React, { useEffect } from 'react';
import { FaTimes } from 'react-icons/fa';
import { clsx } from 'clsx';

const Modal = ({ 
  isOpen, 
  onClose, 
  title, 
  children,
  size = 'md',
  showClose = true 
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl'
  };

  return (
    <div 
      className="fixed inset-0 z-50 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? "modal-title" : undefined}
    >
      {/* Backdrop with blur */}
      <div 
        className="fixed inset-0 bg-black/60 dark:bg-black/80 backdrop-blur-sm transition-opacity duration-300 animate-fade-in-up"
        onClick={onClose}
        aria-hidden="true"
      />
      
      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div 
          className={clsx(
            'relative w-full bg-bg-card dark:bg-dark-bg-card rounded-2xl shadow-light-xl dark:shadow-dark-xl',
            'transform transition-all duration-300 animate-scale-in',
            'border border-border-subtle dark:border-dark-border-subtle',
            sizes[size]
          )}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header with gradient border */}
          {(title || showClose) && (
            <div className="relative flex items-center justify-between p-6 border-b border-border-subtle dark:border-dark-border-subtle">
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-primary via-primary-hover to-primary dark:from-primary-dark dark:via-primary-darkHover dark:to-primary-dark" />
              {title && (
                <h3 id="modal-title" className="text-xl font-bold text-text-primary dark:text-dark-text-primary">
                  {title}
                </h3>
              )}
              {showClose && (
                <button
                  onClick={onClose}
                  className="p-2 text-text-tertiary dark:text-dark-text-tertiary hover:text-text-primary dark:hover:text-dark-text-primary hover:bg-bg-muted dark:hover:bg-dark-bg-muted rounded-lg transition-all duration-200 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-primary-dark"
                  aria-label="Close modal"
                >
                  <FaTimes className="w-5 h-5" />
                </button>
              )}
            </div>
          )}
          
          {/* Content with scroll */}
          <div className="p-6 max-h-[calc(100vh-200px)] overflow-y-auto">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Modal;
