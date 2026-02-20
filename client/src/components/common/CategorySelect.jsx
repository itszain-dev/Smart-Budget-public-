import React, { useState, useRef, useEffect } from 'react';
import * as FaIcons from 'react-icons/fa';
import { FaChevronDown, FaFolderOpen, FaList } from 'react-icons/fa';

// Helper function to dynamically render icon
const CategoryIcon = ({ iconName, color, size = 20 }) => {
  const Icon = FaIcons[iconName];
  
  if (!Icon) {
    return <FaFolderOpen size={size} style={{ color }} />;
  }
  
  return <Icon size={size} style={{ color }} />;
};

const CategorySelect = ({ label, value, onChange, categories, placeholder = 'Select category', required = false, allowAll = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  
  const selectedCategory = categories.find(cat => cat._id === value);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (categoryId) => {
    onChange({ target: { value: categoryId } });
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {label && (
        <label className="block text-sm font-medium text-text-primary dark:text-dark-text-primary mb-2">
          {label} {required && <span className="text-danger">*</span>}
        </label>
      )}
      
      {/* Select Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-2.5 bg-bg-card dark:bg-dark-bg-card border border-border-subtle dark:border-dark-border-subtle rounded-lg text-left focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-primary-dark transition-all flex items-center justify-between hover:border-primary dark:hover:border-primary-dark"
      >
        {selectedCategory ? (
          <div className="flex items-center space-x-3">
            <CategoryIcon iconName={selectedCategory.icon} color={selectedCategory.color} size={20} />
            <span className="text-text-primary dark:text-dark-text-primary font-medium">{selectedCategory.name}</span>
          </div>
        ) : value === '' && allowAll ? (
          <div className="flex items-center space-x-3">
            <FaList className="text-primary dark:text-primary-dark" size={20} />
            <span className="text-text-primary dark:text-dark-text-primary font-medium">All categories</span>
          </div>
        ) : (
          <span className="text-text-tertiary dark:text-dark-text-muted">{placeholder}</span>
        )}
        <FaChevronDown 
          className={`text-text-tertiary dark:text-dark-text-tertiary transition-transform ${isOpen ? 'rotate-180' : ''}`} 
          size={14}
        />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-bg-card dark:bg-dark-bg-secondary border border-border-subtle dark:border-dark-border-subtle rounded-lg shadow-light-xl dark:shadow-dark-xl max-h-60 overflow-y-auto">
          {allowAll && (
            <button
              type="button"
              onClick={() => handleSelect('')}
              className={`w-full px-4 py-3 flex items-center space-x-3 hover:bg-bg-muted dark:hover:bg-dark-bg-tertiary transition-colors border-b border-border-subtle dark:border-dark-border-subtle ${
                value === '' ? 'bg-primary/10 dark:bg-primary-dark/20' : 'bg-bg-card dark:bg-dark-bg-secondary'
              }`}
            >
              <FaList className="text-primary dark:text-primary-dark" size={20} />
              <span className="text-text-primary dark:text-dark-text-primary font-medium">All categories</span>
            </button>
          )}
          {categories.length === 0 ? (
            <div className="px-4 py-3 text-text-tertiary dark:text-dark-text-tertiary text-sm bg-bg-card dark:bg-dark-bg-secondary">
              No categories available
            </div>
          ) : (
            categories.map((category) => (
              <button
                key={category._id}
                type="button"
                onClick={() => handleSelect(category._id)}
                className={`w-full px-4 py-3 flex items-center space-x-3 hover:bg-bg-muted dark:hover:bg-dark-bg-tertiary transition-colors ${
                  value === category._id ? 'bg-primary/10 dark:bg-primary-dark/20' : 'bg-bg-card dark:bg-dark-bg-secondary'
                }`}
              >
                <CategoryIcon iconName={category.icon} color={category.color} size={20} />
                <div className="flex-1 text-left">
                  <span className="text-text-primary dark:text-dark-text-primary font-medium">{category.name}</span>
                  {category.type && (
                    <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${
                      category.type === 'income' 
                        ? 'bg-success/20 dark:bg-success-dark/20 text-success dark:text-success-dark' 
                        : 'bg-danger/20 dark:bg-danger-dark/20 text-danger dark:text-danger-dark'
                    }`}>
                      {category.type}
                    </span>
                  )}
                </div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default CategorySelect;
