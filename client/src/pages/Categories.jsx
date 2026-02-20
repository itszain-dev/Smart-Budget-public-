import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { FaPlus, FaEdit, FaTrash, FaFolderOpen, FaArrowUp, FaArrowDown } from 'react-icons/fa';
import * as FaIcons from 'react-icons/fa';
import categoryService from '../services/categoryService';
import { useCategories } from '../context/CategoriesContext';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import Modal from '../components/common/Modal';
import Badge from '../components/common/Badge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { SkeletonCard } from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';

// Helper function to dynamically render icon
const CategoryIcon = ({ iconName, color, size = 20 }) => {
  const Icon = FaIcons[iconName];

  if (!Icon) {
    return <FaFolderOpen size={size} style={{ color }} />;
  }

  return <Icon size={size} style={{ color }} />;
};

// Available icons for categories with predefined colors
const AVAILABLE_ICONS = [
  { name: 'FaShoppingCart', label: 'Shopping Cart', color: '#EC4899' },
  { name: 'FaCar', label: 'Car', color: '#0EA5E9' },
  { name: 'FaHome', label: 'Home', color: '#8B5CF6' },
  { name: 'FaUtensils', label: 'Food', color: '#F59E0B' },
  { name: 'FaPlane', label: 'Travel', color: '#06B6D4' },
  { name: 'FaFilm', label: 'Entertainment', color: '#EF4444' },
  { name: 'FaHeartbeat', label: 'Health', color: '#F43F5E' },
  { name: 'FaGraduationCap', label: 'Education', color: '#6366F1' },
  { name: 'FaTshirt', label: 'Clothing', color: '#EC4899' },
  { name: 'FaMoneyBillWave', label: 'Money', color: '#10B981' },
  { name: 'FaGift', label: 'Gift', color: '#D946EF' },
  { name: 'FaPhone', label: 'Phone', color: '#3B82F6' },
  { name: 'FaBolt', label: 'Utilities', color: '#F59E0B' },
  { name: 'FaGamepad', label: 'Gaming', color: '#A855F7' },
  { name: 'FaDumbbell', label: 'Fitness', color: '#EF4444' },
  { name: 'FaCoffee', label: 'Coffee', color: '#92400E' },
  { name: 'FaBook', label: 'Books', color: '#6366F1' },
  { name: 'FaMusic', label: 'Music', color: '#EC4899' },
  { name: 'FaPaw', label: 'Pets', color: '#F97316' },
  { name: 'FaTools', label: 'Tools', color: '#64748B' },
  { name: 'FaBriefcase', label: 'Work', color: '#0EA5E9' },
  { name: 'FaWallet', label: 'Wallet', color: '#10B981' },
  { name: 'FaPiggyBank', label: 'Savings', color: '#14B8A6' },
  { name: 'FaLaptop', label: 'Electronics', color: '#8B5CF6' },
];

const CategoryModal = ({ isOpen, onClose, category, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    type: 'expense',
    icon: 'FaFolderOpen',
    color: '#3B82F6',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (category) {
      setFormData({
        name: category.name,
        type: category.type,
        icon: category.icon || 'FaFolderOpen',
        color: category.color || '#3B82F6',
      });
    } else {
      setFormData({
        name: '',
        type: 'expense',
        icon: 'FaFolderOpen',
        color: '#3B82F6',
      });
    }
  }, [category]);

  const handleIconSelect = (iconName) => {
    const selectedIcon = AVAILABLE_ICONS.find(icon => icon.name === iconName);
    setFormData({
      ...formData,
      icon: iconName,
      color: selectedIcon?.color || '#3B82F6'
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (category) {
        await categoryService.update(category._id, formData);
        toast.success('Category updated successfully');
      } else {
        await categoryService.create(formData);
        toast.success('Category created successfully');
      }

      onSuccess();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={category ? 'Edit Category' : 'Add Category'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g., Groceries"
          required
        />

        <div>
          <label className="block text-sm font-medium text-text-primary dark:text-dark-text-primary mb-2">
            Type {category && <span className="text-xs text-text-secondary dark:text-dark-text-secondary">(cannot be changed)</span>}
          </label>
          <div className="flex space-x-2">
            <button
              type="button"
              onClick={() => !category && setFormData({ ...formData, type: 'income' })}
              disabled={!!category}
              className={`flex-1 py-2 rounded-button transition-colors ${formData.type === 'income'
                ? 'bg-success text-white'
                : 'bg-bg-muted dark:bg-dark-bg-muted text-text-secondary dark:text-dark-text-secondary'
                } ${category ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              Income
            </button>
            <button
              type="button"
              onClick={() => !category && setFormData({ ...formData, type: 'expense' })}
              disabled={!!category}
              className={`flex-1 py-2 rounded-button transition-colors ${formData.type === 'expense'
                ? 'bg-danger text-white'
                : 'bg-bg-muted dark:bg-dark-bg-muted text-text-secondary dark:text-dark-text-secondary'
                } ${category ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              Expense
            </button>
          </div>
        </div>

        {/* Icon Selector */}
        <div>
          <label className="block text-sm font-medium text-text-primary dark:text-dark-text-primary mb-2">
            Icon
          </label>
          <div className="grid grid-cols-6 gap-2 max-h-48 overflow-y-auto p-2 border border-border-subtle dark:border-dark-border-subtle rounded-lg bg-bg-muted/30 dark:bg-dark-bg-secondary/30">
            {AVAILABLE_ICONS.map((icon) => (
              <button
                key={icon.name}
                type="button"
                onClick={() => handleIconSelect(icon.name)}
                className={`p-3 rounded-lg transition-all border-2 ${formData.icon === icon.name
                  ? 'bg-gradient-to-br from-primary to-primary-hover dark:from-primary-dark dark:to-primary text-white shadow-primary border-primary dark:border-primary-dark scale-110'
                  : 'bg-bg-card dark:bg-dark-bg-card border-border-subtle dark:border-dark-border-subtle hover:border-primary/50 dark:hover:border-primary-dark/50 hover:bg-bg-hover dark:hover:bg-dark-bg-tertiary hover:shadow-md'
                  }`}
                title={icon.label}
              >
                <CategoryIcon
                  iconName={icon.name}
                  color={formData.icon === icon.name ? '#ffffff' : icon.color}
                  size={24}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Preview */}
        <div className="p-4 bg-bg-muted dark:bg-dark-bg-muted rounded-lg">
          <label className="block text-sm font-medium text-text-primary dark:text-dark-text-primary mb-2">
            Preview
          </label>
          <div className="flex items-center space-x-3">
            <CategoryIcon iconName={formData.icon} color={formData.color} size={32} />
            <span className="text-lg font-semibold text-text-primary dark:text-dark-text-primary">
              {formData.name || 'Category Name'}
            </span>
          </div>
        </div>

        <div className="flex space-x-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose} fullWidth>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading} fullWidth>
            {category ? 'Update' : 'Create'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

const ReassignModal = ({ isOpen, onClose, category, categories, onSuccess }) => {
  const [targetCategory, setTargetCategory] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Reset target category when modal opens
    if (isOpen) {
      setTargetCategory('');
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await categoryService.delete(category._id, targetCategory);
      toast.success('Category deleted and transactions reassigned');
      onSuccess();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const availableCategories = categories.filter(
    (cat) => cat._id !== category?._id && cat.type === category?.type
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Delete Category">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Show category being deleted */}
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <div className="flex items-center space-x-3 mb-2">
            {category?.icon && (
              <CategoryIcon iconName={category.icon} color={category.color} size={24} />
            )}
            <h3 className="font-semibold text-text-primary dark:text-dark-text-primary">
              {category?.name}
            </h3>
          </div>
          <p className="text-sm text-text-secondary dark:text-dark-text-secondary">
            {category?.transactionCount || 0} transaction(s) will be reassigned
          </p>
        </div>

        <div className="text-text-secondary dark:text-dark-text-secondary">
          <p className="font-medium mb-2">⚠️ Warning</p>
          <p className="text-sm">
            This category has {category?.transactionCount || 0} transaction(s).
            Please select another category to reassign them to before deletion.
          </p>
        </div>

        {availableCategories.length === 0 ? (
          <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
            <p className="text-sm text-yellow-800 dark:text-yellow-200">
              No other {category?.type} categories available. Please create a new category first before deleting this one.
            </p>
          </div>
        ) : (
          <Select
            label="Reassign transactions to"
            value={targetCategory}
            onChange={(e) => setTargetCategory(e.target.value)}
            options={availableCategories.map((cat) => ({
              value: cat._id,
              label: `${cat.name} (${cat.transactionCount || 0} transactions)`
            }))}
            placeholder="Select a category"
            required
          />
        )}

        <div className="flex space-x-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose} fullWidth>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="danger"
            loading={loading}
            fullWidth
            disabled={availableCategories.length === 0}
          >
            Delete & Reassign
          </Button>
        </div>
      </form>
    </Modal>
  );
};

const DeleteConfirmModal = ({ isOpen, onClose, category, onConfirm, loading }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Delete Category">
      <div className="space-y-4">
        {/* Show category being deleted */}
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <div className="flex items-center space-x-3 mb-2">
            {category?.icon && (
              <CategoryIcon iconName={category.icon} color={category.color} size={24} />
            )}
            <h3 className="font-semibold text-text-primary dark:text-dark-text-primary">
              {category?.name}
            </h3>
          </div>
          <p className="text-sm text-text-secondary dark:text-dark-text-secondary">
            This category has no transactions
          </p>
        </div>

        <div className="text-text-secondary dark:text-dark-text-secondary">
          <p className="text-sm">
            Are you sure you want to delete this category? This action cannot be undone.
          </p>
        </div>

        <div className="flex space-x-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose} fullWidth disabled={loading}>
            Cancel
          </Button>
          <Button type="button" variant="danger" onClick={onConfirm} loading={loading} fullWidth>
            Delete Category
          </Button>
        </div>
      </div>
    </Modal>
  );
};

const Categories = () => {
  const { categories, loading, refresh, updateCategory: updateCategoryContext, deleteCategory: deleteCategoryContext, addCategory: addCategoryContext } = useCategories();
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReassignModalOpen, setIsReassignModalOpen] = useState(false);
  const [isDeleteConfirmModalOpen, setIsDeleteConfirmModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const handleEdit = (category) => {
    if (category.isSystem) {
      toast.error('System categories cannot be edited');
      return;
    }
    setSelectedCategory(category);
    setIsModalOpen(true);
  };

  const handleDelete = async (category) => {
    if (category.isSystem) {
      toast.error('System categories cannot be deleted');
      return;
    }

    if (category.transactionCount > 0) {
      setSelectedCategory(category);
      setIsReassignModalOpen(true);
    } else {
      setSelectedCategory(category);
      setIsDeleteConfirmModalOpen(true);
    }
  };

  const handleConfirmDelete = async () => {
    setDeleteLoading(true);

    // Optimistic update
    const categoryId = selectedCategory._id;
    deleteCategoryContext(categoryId);
    setIsDeleteConfirmModalOpen(false);
    setSelectedCategory(null);

    try {
      await categoryService.delete(categoryId);
      toast.success('Category deleted successfully');
    } catch (error) {
      // Rollback - refresh from server
      refresh();
      toast.error('Failed to delete category');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleAddNew = () => {
    setSelectedCategory(null);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedCategory(null);
  };

  const handleReassignModalClose = () => {
    setIsReassignModalOpen(false);
    setSelectedCategory(null);
  };

  const handleDeleteConfirmModalClose = () => {
    setIsDeleteConfirmModalOpen(false);
    setSelectedCategory(null);
  };

  const handleSuccess = () => {
    refresh();
  };

  const incomeCategories = categories.filter((cat) => cat.type === 'income');
  const expenseCategories = categories.filter((cat) => cat.type === 'expense');

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-9 w-40 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          <div className="h-10 w-48 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-text-primary dark:text-dark-text-primary">
          Categories
        </h1>
        <Button variant="primary" onClick={handleAddNew}>
          <FaPlus className="mr-2" />
          Add Category
        </Button>
      </div>

      {categories.length === 0 ? (
        <Card>
          <EmptyState
            icon={<FaFolderOpen className="h-16 w-16" />}
            title="No categories found"
            description="Create your first category to organize transactions"
            action={
              <Button variant="primary" onClick={handleAddNew}>
                Add Category
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          {/* Income Categories */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <FaArrowUp className="text-success text-lg" />
              <h2 className="text-xl font-bold text-text-primary dark:text-dark-text-primary">
                Income Categories
              </h2>
              <Badge variant="success">{incomeCategories.length}</Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {incomeCategories.map((category, index) => (
                <Card
                  key={category._id}
                  elevation="md"
                  hover
                  className="group relative overflow-hidden animate-fade-in-up"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent opacity-0 transition-opacity duration-300" />

                  <div className="relative space-y-3">
                    <div className="flex items-center justify-between">
                      <div
                        className="p-3 rounded-xl bg-gradient-to-br from-green-500/10 to-green-500/5 group-hover:scale-110 transition-transform duration-200"
                        style={{ backgroundColor: `${category.color}15` }}
                      >
                        <CategoryIcon
                          iconName={category.icon}
                          color={category.color || '#10B981'}
                          size={28}
                        />
                      </div>
                      {category.isSystem && (
                        <Badge variant="info" size="sm">System</Badge>
                      )}
                    </div>

                    <div>
                      <h3 className="font-bold text-text-primary dark:text-dark-text-primary text-lg mb-1">
                        {category.name}
                      </h3>
                      <span className="text-sm text-text-secondary dark:text-dark-text-secondary">
                        {category.transactionCount || 0} transactions
                      </span>
                    </div>

                    {!category.isSystem && (
                      <div className="flex gap-2 pt-2 border-t border-border-subtle dark:border-dark-border-subtle opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <button
                          onClick={() => handleEdit(category)}
                          className="flex-1 py-2 px-3 text-sm font-medium bg-primary/10 text-primary dark:text-primary-dark rounded-lg hover:bg-primary hover:text-white transition-all active:scale-95"
                        >
                          <FaEdit className="inline mr-1" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(category)}
                          className="flex-1 py-2 px-3 text-sm font-medium bg-danger/10 text-danger rounded-lg hover:bg-danger hover:text-white transition-all active:scale-95"
                        >
                          <FaTrash className="inline mr-1" />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Expense Categories */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <FaArrowDown className="text-danger text-lg" />
              <h2 className="text-xl font-bold text-text-primary dark:text-dark-text-primary">
                Expense Categories
              </h2>
              <Badge variant="danger">{expenseCategories.length}</Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {expenseCategories.map((category, index) => (
                <Card
                  key={category._id}
                  elevation="md"
                  hover
                  className="group relative overflow-hidden animate-fade-in-up"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-transparent opacity-0 transition-opacity duration-300" />

                  <div className="relative space-y-3">
                    <div className="flex items-center justify-between">
                      <div
                        className="p-3 rounded-xl bg-gradient-to-br from-red-500/10 to-red-500/5 group-hover:scale-110 transition-transform duration-200"
                        style={{ backgroundColor: `${category.color}15` }}
                      >
                        <CategoryIcon
                          iconName={category.icon}
                          color={category.color || '#EF4444'}
                          size={28}
                        />
                      </div>
                      {category.isSystem && (
                        <Badge variant="info" size="sm">System</Badge>
                      )}
                    </div>

                    <div>
                      <h3 className="font-bold text-text-primary dark:text-dark-text-primary text-lg mb-1">
                        {category.name}
                      </h3>
                      <span className="text-sm text-text-secondary dark:text-dark-text-secondary">
                        {category.transactionCount || 0} transactions
                      </span>
                    </div>

                    {!category.isSystem && (
                      <div className="flex gap-2 pt-2 border-t border-border-subtle dark:border-dark-border-subtle opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <button
                          onClick={() => handleEdit(category)}
                          className="flex-1 py-2 px-3 text-sm font-medium bg-primary/10 text-primary dark:text-primary-dark rounded-lg hover:bg-primary hover:text-white transition-all active:scale-95"
                        >
                          <FaEdit className="inline mr-1" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(category)}
                          className="flex-1 py-2 px-3 text-sm font-medium bg-danger/10 text-danger rounded-lg hover:bg-danger hover:text-white transition-all active:scale-95"
                        >
                          <FaTrash className="inline mr-1" />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Modals */}
      <CategoryModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        category={selectedCategory}
        onSuccess={handleSuccess}
      />

      <ReassignModal
        isOpen={isReassignModalOpen}
        onClose={handleReassignModalClose}
        category={selectedCategory}
        categories={categories}
        onSuccess={handleSuccess}
      />

      <DeleteConfirmModal
        isOpen={isDeleteConfirmModalOpen}
        onClose={handleDeleteConfirmModalClose}
        category={selectedCategory}
        onConfirm={handleConfirmDelete}
        loading={deleteLoading}
      />
    </div>
  );
};

export default Categories;
