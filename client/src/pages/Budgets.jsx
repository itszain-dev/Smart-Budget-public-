import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { FaPlus, FaEdit, FaTrash, FaChartPie, FaExclamationTriangle, FaFolderOpen, FaCalendarAlt } from 'react-icons/fa';
import * as FaIcons from 'react-icons/fa';
import budgetService from '../services/budgetService';
import { useCategories } from '../context/CategoriesContext';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import CategorySelect from '../components/common/CategorySelect';
import Modal from '../components/common/Modal';
import Badge from '../components/common/Badge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { SkeletonCard } from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import { formatCurrency } from '../utils/helpers';

// Helper function to dynamically render icon
const CategoryIcon = ({ iconName, color, size = 20 }) => {
  const Icon = FaIcons[iconName];

  if (!Icon) {
    return <FaFolderOpen size={size} style={{ color }} />;
  }

  return <Icon size={size} style={{ color }} />;
};

const BudgetModal = ({ isOpen, onClose, budget, onSuccess }) => {
  const { categories: allCategories } = useCategories();
  const [formData, setFormData] = useState({
    category: '',
    amount: '',
    period: new Date().toISOString().slice(0, 7), // YYYY-MM
    scope: 'category',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (budget) {
        setFormData({
          category: budget.category?._id || '',
          amount: budget.amount,
          period: budget.period,
          scope: budget.scope,
        });
      } else {
        // Reset form for create mode
        setFormData({
          category: '',
          amount: '',
          period: new Date().toISOString().slice(0, 7),
          scope: 'category',
        });
      }
    }
  }, [isOpen, budget]);

  // Filter expense categories
  const categories = allCategories.filter((cat) => cat.type === 'expense');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Manual validation for CategorySelect
      if (formData.scope === 'category' && !formData.category) {
        toast.error('Please select a category');
        setLoading(false);
        return;
      }

      // Construct clean payload
      const payload = {
        amount: parseFloat(formData.amount),
        period: formData.period,
        scope: formData.scope,
        // Explicitly set categoryId to null if scope is overall to clear it in DB
        categoryId: formData.scope === 'category' ? formData.category : null,
      };

      if (budget) {
        await budgetService.update(budget._id, payload);
        toast.success('Budget updated successfully');
      } else {
        await budgetService.create(payload);
        toast.success('Budget created successfully');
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
    <Modal isOpen={isOpen} onClose={onClose} title={budget ? 'Edit Budget' : 'Create Budget'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-text-primary dark:text-dark-text-primary mb-2">
            Scope
          </label>
          <div className="flex space-x-2">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, scope: 'category', category: '' })}
              className={`flex-1 py-2 rounded-button transition-colors ${formData.scope === 'category'
                ? 'bg-primary text-white'
                : 'bg-bg-muted dark:bg-dark-bg-muted text-text-secondary dark:text-dark-text-secondary'
                }`}
            >
              Category
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, scope: 'overall' })}
              className={`flex-1 py-2 rounded-button transition-colors ${formData.scope === 'overall'
                ? 'bg-primary text-white'
                : 'bg-bg-muted dark:bg-dark-bg-muted text-text-secondary dark:text-dark-text-secondary'
                }`}
            >
              Overall
            </button>
          </div>
        </div>

        {formData.scope === 'category' && (
          <CategorySelect
            label="Category"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            categories={categories}
            placeholder="Select category"
            required
          />
        )}

        <Input
          label="Budget Amount"
          type="number"
          step="0.01"
          value={formData.amount}
          onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
          placeholder="0.00"
          required
        />

        <Input
          label="Period (YYYY-MM)"
          type="month"
          value={formData.period}
          onChange={(e) => setFormData({ ...formData, period: e.target.value })}
          required
        />

        <div className="flex space-x-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose} fullWidth>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading} fullWidth>
            {budget ? 'Update' : 'Create'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

const BudgetCard = ({ budget, onEdit, onDelete }) => {
  const percentage = (budget.spent / budget.amount) * 100;
  const isExceeded = percentage >= 100;
  const isCritical = percentage >= 90;
  const isWarning = percentage >= 80;

  const getProgressGradient = () => {
    if (isExceeded) return 'bg-gradient-to-r from-danger to-red-700';
    if (isCritical) return 'bg-gradient-to-r from-warning to-amber-600';
    if (isWarning) return 'bg-gradient-to-r from-blue-400 to-blue-600';
    return 'bg-gradient-to-r from-success to-green-600';
  };

  const getAlertBadge = () => {
    if (isExceeded) return <Badge variant="danger">Exceeded</Badge>;
    if (isCritical) return <Badge variant="warning">Critical (90%)</Badge>;
    if (isWarning) return <Badge variant="info">Warning (80%)</Badge>;
    return null;
  };

  return (
    <Card
      elevation="lg"
      hover
      className={`transition-all duration-300 border-2 ${isExceeded || isCritical
        ? 'border-red-500 dark:border-red-500'
        : isWarning
          ? 'border-blue-500 dark:border-blue-500'
          : 'border-transparent'
        }`}
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className={`p-3 rounded-xl transition-colors duration-300 ${budget.scope === 'category'
              ? 'bg-gradient-to-br from-primary/10 to-primary/5'
              : 'bg-gradient-to-br from-blue-500/10 to-blue-500/5'
              }`}>
              {budget.scope === 'category' && budget.category?.icon && (
                <CategoryIcon
                  iconName={budget.category.icon}
                  color={budget.category.color || '#3B82F6'}
                  size={32}
                />
              )}
              {budget.scope === 'overall' && (
                <FaChartPie size={32} className="text-primary dark:text-primary-dark" />
              )}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-text-primary dark:text-dark-text-primary">
                {budget.scope === 'category' ? budget.category?.name : 'Overall Budget'}
              </h3>
              <p className="text-sm font-medium text-text-secondary dark:text-dark-text-secondary">
                {budget.period}
              </p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            {getAlertBadge()}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-text-primary dark:text-dark-text-primary">
              {formatCurrency(budget.spent)} / {formatCurrency(budget.amount)}
            </span>
            <div className="flex items-center gap-2">
              <span className={`text-lg font-bold ${isExceeded ? 'text-danger' : isCritical ? 'text-warning' : 'text-text-primary dark:text-dark-text-primary'
                }`}>
                {percentage.toFixed(1)}%
              </span>
            </div>
          </div>

          {/* Enhanced Progress Bar with Gradient */}
          <div className="relative w-full bg-bg-muted dark:bg-dark-bg-tertiary rounded-full h-3 overflow-hidden shadow-inner">
            <div
              className={`h-3 rounded-full transition-all duration-1000 ease-out ${getProgressGradient()} relative overflow-hidden`}
              style={{ width: `${Math.min(percentage, 100)}%` }}
            >
            </div>

            {/* Milestone markers */}
            <div className="absolute top-0 left-[80%] w-0.5 h-3 bg-yellow-500/50" title="80% Warning" />
            <div className="absolute top-0 left-[90%] w-0.5 h-3 bg-orange-500/50" title="90% Critical" />
          </div>

          {/* Remaining amount with icon */}
          <div className="mt-2 flex items-center justify-between text-sm">
            <span className="text-text-secondary dark:text-dark-text-secondary">
              Remaining
            </span>
            <span className={`font-semibold ${budget.amount - budget.spent < 0 ? 'text-danger' : 'text-success'
              }`}>
              {formatCurrency(Math.max(budget.amount - budget.spent, 0))}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-border-subtle dark:border-dark-border-subtle">
          <div className="flex space-x-3">
            <button
              onClick={() => onEdit(budget)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-primary dark:text-primary-dark hover:bg-primary/10 dark:hover:bg-primary-dark/10 rounded-lg transition-all active:scale-95"
              title="Edit budget"
            >
              <FaEdit />
              <span>Edit</span>
            </button>
            <button
              onClick={() => onDelete(budget)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-danger hover:bg-danger/10 rounded-lg transition-all active:scale-95"
              title="Delete budget"
            >
              <FaTrash />
              <span>Delete</span>
            </button>
          </div>
        </div>
      </div>
    </Card>
  );
};

const DeleteConfirmModal = ({ isOpen, onClose, budget, onConfirm, loading }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Delete Budget">
      <div className="space-y-4">
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <div className="mb-2">
            <h3 className="font-semibold text-text-primary dark:text-dark-text-primary">
              {budget?.scope === 'category' ? budget?.category?.name : 'Overall Budget'}
            </h3>
            <p className="text-sm text-text-secondary dark:text-dark-text-secondary">
              {budget?.period}
            </p>
          </div>
          <p className="text-sm text-text-secondary dark:text-dark-text-secondary">
            Budget: {formatCurrency(budget?.amount || 0)} | Spent: {formatCurrency(budget?.spent || 0)}
          </p>
        </div>

        <div className="text-text-secondary dark:text-dark-text-secondary">
          <p className="text-sm">
            Are you sure you want to delete this budget? This action cannot be undone.
          </p>
        </div>

        <div className="flex space-x-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose} fullWidth disabled={loading}>
            Cancel
          </Button>
          <Button type="button" variant="danger" onClick={onConfirm} loading={loading} fullWidth>
            Delete Budget
          </Button>
        </div>
      </div>
    </Modal>
  );
};

const Budgets = () => {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedBudget, setSelectedBudget] = useState(null);

  useEffect(() => {
    fetchBudgets();
  }, []);

  const fetchBudgets = async () => {
    setLoading(true);
    try {
      const response = await budgetService.getAll();
      setBudgets(response.data);
    } catch (error) {
      toast.error('Failed to fetch budgets');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (budget) => {
    setSelectedBudget(budget);
    setIsModalOpen(true);
  };

  const handleDelete = (budget) => {
    setSelectedBudget(budget);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    setDeleteLoading(true);
    try {
      await budgetService.delete(selectedBudget._id);
      toast.success('Budget deleted successfully');
      fetchBudgets();
      setIsDeleteModalOpen(false);
      setSelectedBudget(null);
    } catch (error) {
      toast.error('Failed to delete budget');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleAddNew = () => {
    setSelectedBudget(null);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedBudget(null);
  };

  const handleSuccess = () => {
    fetchBudgets();
  };

  const currentMonthPeriod = new Date().toISOString().slice(0, 7);

  const alertBudgets = budgets.filter((b) =>
    b.period === currentMonthPeriod && (b.spent / b.amount) * 100 >= 80
  );

  // Group budgets by month
  const groupedBudgets = budgets.reduce((groups, budget) => {
    const period = budget.period;
    if (!groups[period]) {
      groups[period] = [];
    }
    groups[period].push(budget);
    return groups;
  }, {});

  // Sort months descending (newest first)
  const sortedPeriods = Object.keys(groupedBudgets).sort((a, b) => b.localeCompare(a));


  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-9 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          <div className="h-10 w-40 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-text-primary dark:text-dark-text-primary">
          Budgets
        </h1>
        <Button variant="primary" onClick={handleAddNew}>
          <FaPlus className="mr-2" />
          Create Budget
        </Button>
      </div>

      {/* Global Alerts Summary - Keep this for high-level overview */}
      {alertBudgets.length > 0 && (
        <Card className="border-l-4 border-warning bg-warning/5">
          <div className="flex items-start space-x-3">
            <FaExclamationTriangle className="text-warning text-xl mt-1" />
            <div className="flex-1">
              <h3 className="font-semibold text-text-primary dark:text-dark-text-primary mb-1">
                Current Month Alerts
              </h3>
              <p className="text-sm text-text-secondary dark:text-dark-text-secondary">
                {alertBudgets.length} budget(s) require your attention this month.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Month-wise Budget Sections */}
      {budgets.length === 0 ? (
        <Card>
          <EmptyState
            icon={<FaChartPie className="h-16 w-16" />}
            title="No budgets found"
            description="Create your first budget to track spending limits"
            action={
              <Button variant="primary" onClick={handleAddNew}>
                Create Budget
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="space-y-12">
          {sortedPeriods.map((period) => {
            const isCurrentMonth = period === currentMonthPeriod;

            // Re-format period 2024-05 -> May 2024
            const [year, month] = period.split('-');
            const date = new Date(year, month - 1);
            const formattedPeriod = date.toLocaleDateString('default', { month: 'long', year: 'numeric' });

            return (
              <section key={period} className={`space-y-4 ${isCurrentMonth ? 'relative' : 'opacity-80 hover:opacity-100 transition-opacity'
                }`}>
                {/* Month Header */}
                <div className="flex items-center gap-3 border-b border-border-subtle dark:border-dark-border-subtle pb-2">
                  <div className={`p-2 rounded-lg ${isCurrentMonth ? 'bg-primary/20 text-primary dark:text-primary-dark' : 'bg-bg-muted dark:bg-dark-bg-muted text-text-secondary'
                    }`}>
                    <FaCalendarAlt size={20} />
                  </div>
                  <h2 className={`text-2xl font-bold ${isCurrentMonth ? 'text-primary dark:text-primary-dark' : 'text-text-primary dark:text-dark-text-primary'
                    }`}>
                    {formattedPeriod}
                  </h2>
                  {isCurrentMonth && (
                    <Badge variant="success" className="ml-2">
                      Current Month
                    </Badge>
                  )}
                </div>

                {/* Grid for this Month */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {groupedBudgets[period].map((budget) => (
                    <BudgetCard
                      key={budget._id}
                      budget={budget}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Budget Modal */}
      <BudgetModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        budget={selectedBudget}
        onSuccess={handleSuccess}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        budget={selectedBudget}
        onConfirm={handleConfirmDelete}
        loading={deleteLoading}
      />
    </div>
  );
};

export default Budgets;
