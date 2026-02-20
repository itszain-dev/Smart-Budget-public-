import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { FaPlus, FaEdit, FaTrash, FaSearch, FaFilter, FaExchangeAlt, FaArrowUp, FaArrowDown } from 'react-icons/fa';
import transactionService from '../services/transactionService';
import { useCategories } from '../context/CategoriesContext';
import useVirtualScroll from '../hooks/useVirtualScroll';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import CategorySelect from '../components/common/CategorySelect';
import Modal from '../components/common/Modal';
import Badge from '../components/common/Badge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import TransactionCard from '../components/features/TransactionCard';
import { SkeletonTransaction } from '../components/common/LoadingSkeleton';
import { formatCurrency, formatDate } from '../utils/helpers';

const TransactionModal = ({ isOpen, onClose, transaction, onSuccess }) => {
  const { categories } = useCategories();
  const [formData, setFormData] = useState({
    type: 'expense',
    amount: '',
    description: '',
    category: '',
    date: new Date().toISOString().split('T')[0],
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (transaction) {
      setFormData({
        type: transaction.type,
        amount: transaction.amount,
        description: transaction.description,
        category: transaction.categoryId?._id || '',
        date: new Date(transaction.timestamp).toISOString().split('T')[0],
      });
    } else {
      setFormData({
        type: 'expense',
        amount: '',
        description: '',
        category: '',
        date: new Date().toISOString().split('T')[0],
      });
    }
  }, [transaction]);

  const filteredCategories = categories.filter((cat) => cat.type === formData.type);

  // Auto-select category if there's only one
  useEffect(() => {
    if (formData.type && filteredCategories.length === 1 && !transaction) {
      setFormData((prev) => ({ ...prev, category: filteredCategories[0]._id }));
    }
  }, [formData.type, filteredCategories.length, transaction]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Auto-set description if empty
      const description = formData.description.trim() || (formData.type === 'income' ? 'Income' : 'Expense');

      const payload = {
        type: formData.type,
        amount: parseFloat(formData.amount),
        categoryId: formData.category,
        timestamp: new Date(formData.date).toISOString(),
        description: description,
      };

      if (transaction) {
        await transactionService.update(transaction._id, payload);
        toast.success('Transaction updated successfully');
      } else {
        await transactionService.create(payload);
        toast.success('Transaction created successfully');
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
    <Modal isOpen={isOpen} onClose={onClose} title={transaction ? 'Edit Transaction' : 'Add Transaction'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-text-primary dark:text-dark-text-primary mb-2">
              Type
            </label>
            <div className="flex space-x-2">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, type: 'income', category: '' })}
                className={`flex-1 py-2 rounded-button transition-colors ${formData.type === 'income'
                  ? 'bg-success text-white'
                  : 'bg-bg-muted dark:bg-dark-bg-muted text-text-secondary dark:text-dark-text-secondary'
                  }`}
              >
                Income
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, type: 'expense', category: '' })}
                className={`flex-1 py-2 rounded-button transition-colors ${formData.type === 'expense'
                  ? 'bg-danger text-white'
                  : 'bg-bg-muted dark:bg-dark-bg-muted text-text-secondary dark:text-dark-text-secondary'
                  }`}
              >
                Expense
              </button>
            </div>
          </div>

          <Input
            label="Amount"
            type="number"
            step="0.01"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            placeholder="0.00"
            required
          />
        </div>

        <Input
          label="Description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="e.g., Grocery shopping"
        />

        <CategorySelect
          label="Category"
          value={formData.category}
          onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          categories={filteredCategories}
          placeholder="Select category"
          required
        />

        <Input
          label="Date"
          type="date"
          value={formData.date}
          onChange={(e) => setFormData({ ...formData, date: e.target.value })}
          required
        />

        <div className="flex space-x-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose} fullWidth>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading} fullWidth>
            {transaction ? 'Update' : 'Create'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

const DeleteConfirmModal = ({ isOpen, onClose, transaction, onConfirm, loading }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Delete Transaction">
      <div className="space-y-4">
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="font-semibold text-text-primary dark:text-dark-text-primary">
                {transaction?.description}
              </h3>
              <p className="text-sm text-text-secondary dark:text-dark-text-secondary">
                {transaction?.categoryId?.name || 'Uncategorized'}
              </p>
            </div>
            <div className="text-right">
              <p className={`font-bold ${transaction?.type === 'income' ? 'text-success' : 'text-danger'
                }`}>
                {transaction?.type === 'income' ? '+' : '-'}{formatCurrency(transaction?.amount || 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="text-text-secondary dark:text-dark-text-secondary">
          <p className="text-sm">
            Are you sure you want to delete this transaction? This action cannot be undone.
          </p>
        </div>

        <div className="flex space-x-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose} fullWidth disabled={loading}>
            Cancel
          </Button>
          <Button type="button" variant="danger" onClick={onConfirm} loading={loading} fullWidth>
            Delete Transaction
          </Button>
        </div>
      </div>
    </Modal>
  );
};

// Virtual Transaction List Component for better performance
const VirtualTransactionList = ({ transactions, onEdit, onDelete }) => {
  const ITEM_HEIGHT = 150; // Increased height to prevent overlapping (card + gap)
  const CONTAINER_HEIGHT = 600; // Fixed container height

  const {
    visibleItems,
    totalHeight,
    scrollContainerRef,
    handleScroll,
  } = useVirtualScroll(transactions, ITEM_HEIGHT, CONTAINER_HEIGHT, 2);

  // Use virtual scrolling only for lists > 20 items
  if (transactions.length <= 20) {
    return (
      <div className="space-y-4">
        {transactions.map((transaction, index) => (
          <div
            key={transaction._id}
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <TransactionCard
              transaction={transaction}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          </div>
        ))}
      </div>
    );
  }

  // Virtual scrolling for large lists
  return (
    <div
      ref={scrollContainerRef}
      onScroll={handleScroll}
      className="relative overflow-y-auto rounded-lg"
      style={{ height: `${CONTAINER_HEIGHT}px` }}
    >
      <div style={{ height: `${totalHeight}px`, position: 'relative' }}>
        {visibleItems.map(({ item: transaction, index, offsetTop }) => (
          <div
            key={transaction._id}
            style={{
              position: 'absolute',
              top: `${offsetTop}px`,
              left: 0,
              right: 0,
              height: `${ITEM_HEIGHT}px`,
              paddingBottom: '16px',
            }}
            className="px-1"
          >
            <TransactionCard
              transaction={transaction}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

const Transactions = () => {
  const { categories } = useCategories();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [searchTerm, setSearchTerm] = useState(''); // Immediate search input
  const [filters, setFilters] = useState({
    search: '',
    type: '',
    category: '',
    startDate: '',
    endDate: '',
  });
  const [showFilters, setShowFilters] = useState(false);

  // Debounce search input
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setFilters((prev) => ({ ...prev, search: searchTerm }));
    }, 500); // Wait 500ms after user stops typing

    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  // Fetch data when filters change
  useEffect(() => {
    fetchData();
  }, [filters]);

  const fetchData = async () => {
    // Only show loading indicator if we don't have any transactions yet (initial load)
    if (transactions.length === 0) {
      setLoading(true);
    }
    try {
      const transactionsRes = await transactionService.getAll({
        search: filters.search || undefined,
        type: filters.type || undefined,
        categoryId: filters.category || undefined,
        startDate: filters.startDate || undefined,
        endDate: filters.endDate || undefined,
        limit: 100,
      });
      setTransactions(transactionsRes.data || []);
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
      toast.error('Failed to fetch transactions');
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (transaction) => {
    setSelectedTransaction(transaction);
    setIsModalOpen(true);
  };

  const handleDelete = (transaction) => {
    setSelectedTransaction(transaction);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    setDeleteLoading(true);

    // Optimistic update - remove from UI immediately
    const deletedTransaction = selectedTransaction;
    setTransactions(prev => prev.filter(t => t._id !== deletedTransaction._id));
    setIsDeleteModalOpen(false);
    setSelectedTransaction(null);

    try {
      await transactionService.delete(deletedTransaction._id);
      toast.success('Transaction deleted successfully');
    } catch (error) {
      // Rollback on error
      setTransactions(prev => [...prev, deletedTransaction]);
      toast.error('Failed to delete transaction');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleAddNew = () => {
    setSelectedTransaction(null);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedTransaction(null);
  };

  const handleSuccess = () => {
    fetchData();
  };

  const clearFilters = () => {
    setSearchTerm(''); // Clear search input
    setFilters({
      search: '',
      type: '',
      category: '',
      startDate: '',
      endDate: '',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-text-primary dark:text-dark-text-primary">
          Transactions
        </h1>
        <Button variant="primary" onClick={handleAddNew}>
          <FaPlus className="mr-2" />
          Add Transaction
        </Button>
      </div>

      {/* Search and Filters */}
      <Card elevation="md" className="border border-border-subtle dark:border-dark-border-subtle overflow-visible z-50 relative" scrollAnimation={false}>
        <div className="space-y-4">
          <div className="flex items-center space-x-4">
            <div className="flex-1 flex items-center space-x-4">
              <div className="flex-1">
                <Input
                  type="text"
                  placeholder="Search transactions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  icon={<FaSearch className="h-5 w-5" />}
                />
              </div>
              <div className="w-1/3">
                <CategorySelect
                  value={filters.category}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                  categories={categories}
                  placeholder="All categories"
                  allowAll={true}
                />
              </div>
            </div>

            <Button
              variant={showFilters ? 'primary' : 'outline'}
              onClick={() => setShowFilters(!showFilters)}
            >
              <FaFilter className="mr-2" />
              More Filters
            </Button>
          </div>

          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-border-subtle dark:border-dark-border-subtle">
              {/* Enhanced Type Filter */}
              <div>
                <label className="block text-sm font-medium text-text-primary dark:text-dark-text-primary mb-2">
                  Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setFilters({ ...filters, type: '' })}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all border ${filters.type === ''
                      ? 'bg-primary text-white border-primary shadow-md scale-105'
                      : 'bg-bg-card dark:bg-dark-bg-card text-text-secondary dark:text-dark-text-secondary border-border-subtle dark:border-dark-border-subtle hover:border-primary'
                      }`}
                  >
                    All
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilters({ ...filters, type: 'income' })}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all border ${filters.type === 'income'
                      ? 'bg-success text-white border-success shadow-md scale-105'
                      : 'bg-bg-card dark:bg-dark-bg-card text-text-secondary dark:text-dark-text-secondary border-border-subtle dark:border-dark-border-subtle hover:border-success'
                      }`}
                  >
                    Income
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilters({ ...filters, type: 'expense' })}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all border ${filters.type === 'expense'
                      ? 'bg-danger text-white border-danger shadow-md scale-105'
                      : 'bg-bg-card dark:bg-dark-bg-card text-text-secondary dark:text-dark-text-secondary border-border-subtle dark:border-dark-border-subtle hover:border-danger'
                      }`}
                  >
                    Expense
                  </button>
                </div>
              </div>

              {/* Enhanced Category Filter */}


              <Input
                label="Start Date"
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              />

              <Input
                label="End Date"
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              />

              <div className="flex items-end">
                <Button variant="secondary" onClick={clearFilters} size="sm" fullWidth>
                  Clear Filters
                </Button>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Transactions List */}
      <div>
        {
          loading ? (
            <div className="space-y-4" >
              {
                Array.from({ length: 5 }).map((_, index) => (
                  <SkeletonTransaction key={index} />
                ))
              }
            </div>
          ) : transactions.length === 0 ? (
            <Card elevation="md">
              <EmptyState
                icon={<FaExchangeAlt className="h-16 w-16" />}
                title="No transactions found"
                description="Add your first transaction to start tracking your finances"
                action={
                  <Button variant="primary" onClick={handleAddNew}>
                    <FaPlus className="mr-2" />
                    Add Transaction
                  </Button>
                }
              />
            </Card>
          ) : (
            <VirtualTransactionList
              transactions={transactions}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          )}
      </div>

      {/* Transaction Modal */}
      <TransactionModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        transaction={selectedTransaction}
        onSuccess={handleSuccess}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        transaction={selectedTransaction}
        onConfirm={handleConfirmDelete}
        loading={deleteLoading}
      />
    </div>
  );
};

export default Transactions;
