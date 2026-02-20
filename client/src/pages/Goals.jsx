import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { FaPlus, FaEdit, FaTrash, FaBullseye, FaCheckCircle, FaArrowUp } from 'react-icons/fa';
import goalService from '../services/goalService';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Modal from '../components/common/Modal';
import Badge from '../components/common/Badge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { SkeletonCard } from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import { formatCurrency, formatDate } from '../utils/helpers';

const GoalModal = ({ isOpen, onClose, goal, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    targetAmount: '',
    savedAmount: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (goal) {
      setFormData({
        name: goal.name,
        targetAmount: goal.targetAmount,
        savedAmount: goal.savedAmount || 0,
      });
    } else {
      setFormData({
        name: '',
        targetAmount: '',
        savedAmount: '0',
      });
    }
  }, [goal]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        ...formData,
        targetAmount: parseFloat(formData.targetAmount),
        savedAmount: parseFloat(formData.savedAmount) || 0,
      };

      if (goal) {
        await goalService.update(goal._id, payload);
        toast.success('Goal updated successfully');
      } else {
        await goalService.create(payload);
        toast.success('Goal created successfully');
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
    <Modal isOpen={isOpen} onClose={onClose} title={goal ? 'Edit Goal' : 'Create Goal'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Goal Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g., Buy a laptop"
          required
        />

        <Input
          label="Target Amount"
          type="number"
          step="0.01"
          value={formData.targetAmount}
          onChange={(e) => setFormData({ ...formData, targetAmount: e.target.value })}
          placeholder="0.00"
          required
        />

        <Input
          label="Current Amount"
          type="number"
          step="0.01"
          value={formData.savedAmount}
          onChange={(e) => setFormData({ ...formData, savedAmount: e.target.value })}
          placeholder="0.00"
          required
        />

        <div className="flex space-x-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose} fullWidth>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading} fullWidth>
            {goal ? 'Update' : 'Create'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

const GoalCard = ({ goal, onEdit, onDelete, onQuickAdd }) => {
  const [quickAmount, setQuickAmount] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const savedAmount = goal.savedAmount || 0;
  const targetAmount = goal.targetAmount || 1;
  const percentage = (savedAmount / targetAmount) * 100;
  const isCompleted = goal.status === 'completed';

  // Calculate milestones
  const milestones = [25, 50, 75, 100];
  const currentMilestone = milestones.findIndex(m => percentage < m);

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    const amount = parseFloat(quickAmount);
    if (!amount || amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    
    setIsAdding(true);
    try {
      await onQuickAdd(goal._id, amount);
      setQuickAmount('');
      toast.success(`Added ${formatCurrency(amount)} to ${goal.name}`);
      
      // Show celebration if completed
      if ((savedAmount + amount) >= targetAmount) {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 3000);
      }
    } catch (error) {
      toast.error('Failed to add amount');
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <Card 
      elevation="lg" 
      hover 
      className={isCompleted ? 'ring-2 ring-success/30 bg-gradient-to-br from-green-50/50 to-transparent dark:from-green-900/10' : ''}
    >
      <div className="space-y-4 relative">
        {/* Celebration Effect */}
        {showConfetti && (
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 text-6xl animate-bounce">
              🎉
            </div>
          </div>
        )}

        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-text-primary dark:text-dark-text-primary flex items-center gap-2">
              {goal.name}
              {isCompleted && (
                <span className="text-2xl">🏆</span>
              )}
            </h3>
          </div>
          {isCompleted && (
            <Badge variant="success">
              <FaCheckCircle className="inline mr-1" />
              Completed
            </Badge>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-text-primary dark:text-dark-text-primary">
              {formatCurrency(savedAmount)} / {formatCurrency(targetAmount)}
            </span>
            <span className={`text-lg font-bold ${
              isCompleted ? 'text-success' : 'text-primary dark:text-primary-dark'
            }`}>
              {isFinite(percentage) ? percentage.toFixed(1) : 0}%
            </span>
          </div>
          
          {/* Enhanced Progress Bar with Milestones */}
          <div className="relative w-full bg-bg-muted dark:bg-dark-bg-tertiary rounded-full h-4 overflow-hidden shadow-inner">
            <div
              className={`h-4 rounded-full transition-all duration-500 ease-out relative overflow-hidden ${
                isCompleted 
                  ? 'bg-gradient-to-r from-success to-green-600 shadow-success' 
                  : 'bg-gradient-to-r from-primary to-primary-hover dark:from-primary-dark dark:to-primary shadow-primary'
              }`}
              style={{ width: `${Math.min(percentage, 100)}%` }}
            >
              {/* Shimmer effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
            </div>
          </div>
          
          {/* Milestone Progress */}
          <div className="mt-2 flex items-center justify-between text-xs text-text-secondary dark:text-dark-text-secondary">
            <span>
              {currentMilestone === -1 ? 'Goal Achieved! 🎯' : `Next: ${milestones[currentMilestone]}%`}
            </span>
            <span className="font-medium text-success">
              {formatCurrency(Math.max(targetAmount - savedAmount, 0))} to go
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2 border-t border-border-subtle dark:border-dark-border-subtle">
          {!isCompleted && (
            <form onSubmit={handleQuickAdd} className="flex-1 flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={quickAmount}
                  onChange={(e) => setQuickAmount(e.target.value)}
                  placeholder="Add amount..."
                  disabled={isAdding}
                  className="w-full px-3 py-2 text-sm border border-border-primary dark:border-dark-border-primary rounded-lg bg-bg-card dark:bg-dark-bg-card text-text-primary dark:text-dark-text-primary placeholder-text-tertiary dark:placeholder-dark-text-tertiary focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-primary-dark transition-all disabled:opacity-50"
                />
              </div>
              <button
                type="submit"
                disabled={isAdding || !quickAmount}
                className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 text-sm font-medium shadow-sm"
                title="Add to savings"
              >
                <FaArrowUp className="text-xs" />
                Add
              </button>
            </form>
          )}
          
          {/* For completed goals - show only delete button centered */}
          {isCompleted ? (
            <div className="flex-1 flex justify-center">
              <button
                onClick={() => onDelete(goal)}
                className="px-4 py-2 bg-danger hover:bg-red-700 text-white rounded-lg transition-colors flex items-center gap-2 text-sm font-medium shadow-sm"
                title="Delete Goal"
              >
                <FaTrash />
                Delete
              </button>
            </div>
          ) : (
            <div className="flex space-x-2">
              <button
                onClick={() => onEdit(goal)}
                className="p-2 text-primary dark:text-primary-dark hover:bg-bg-muted dark:hover:bg-dark-bg-muted rounded-button transition-colors"
                title="Edit"
              >
                <FaEdit />
              </button>
              <button
                onClick={() => onDelete(goal)}
                className="p-2 text-danger hover:bg-bg-muted dark:hover:bg-dark-bg-muted rounded-button transition-colors"
                title="Delete"
              >
                <FaTrash />
              </button>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

const DeleteConfirmModal = ({ isOpen, onClose, goal, onConfirm, loading }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Delete Goal">
      <div className="space-y-4">
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <div className="mb-2">
            <h3 className="font-semibold text-text-primary dark:text-dark-text-primary">
              {goal?.name}
            </h3>
            <p className="text-sm text-text-secondary dark:text-dark-text-secondary">
              Target: {formatCurrency(goal?.targetAmount || 0)}
            </p>
          </div>
          <p className="text-sm text-text-secondary dark:text-dark-text-secondary">
            Current: {formatCurrency(goal?.savedAmount || 0)}
          </p>
        </div>

        <div className="text-text-secondary dark:text-dark-text-secondary">
          <p className="text-sm">
            Are you sure you want to delete this goal? This action cannot be undone.
          </p>
        </div>

        <div className="flex space-x-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose} fullWidth disabled={loading}>
            Cancel
          </Button>
          <Button type="button" variant="danger" onClick={onConfirm} loading={loading} fullWidth>
            Delete Goal
          </Button>
        </div>
      </div>
    </Modal>
  );
};

const Goals = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState(null);

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    setLoading(true);
    try {
      const response = await goalService.getAll();
      setGoals(response.data);
    } catch (error) {
      toast.error('Failed to fetch goals');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (goal) => {
    setSelectedGoal(goal);
    setIsModalOpen(true);
  };

  const handleDelete = (goal) => {
    setSelectedGoal(goal);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    setDeleteLoading(true);
    try {
      await goalService.delete(selectedGoal._id);
      toast.success('Goal deleted successfully');
      fetchGoals();
      setIsDeleteModalOpen(false);
      setSelectedGoal(null);
    } catch (error) {
      toast.error('Failed to delete goal');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleAddNew = () => {
    setSelectedGoal(null);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedGoal(null);
  };

  const handleSuccess = () => {
    fetchGoals();
  };

  const handleQuickAdd = async (goalId, amount) => {
    try {
      const goal = goals.find(g => g._id === goalId);
      if (!goal) throw new Error('Goal not found');
      
      const newSavedAmount = (goal.savedAmount || 0) + amount;
      
      await goalService.update(goalId, { savedAmount: newSavedAmount });
      await fetchGoals();
    } catch (error) {
      throw error;
    }
  };

  const activeGoals = goals.filter((g) => g.status === 'active');
  const completedGoals = goals.filter((g) => g.status === 'completed');

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-9 w-24 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          <div className="h-10 w-40 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
        </div>
        
        {/* Summary Stats Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-bg-card dark:bg-dark-bg-card rounded-xl border border-border-subtle dark:border-dark-border-subtle p-6">
              <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-2"></div>
              <div className="h-8 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-1"></div>
              <div className="h-3 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            </div>
          ))}
        </div>
        
        {/* Goals Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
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
          Savings Goals
        </h1>
        <Button variant="primary" onClick={handleAddNew}>
          <FaPlus className="mr-2" />
          Create Goal
        </Button>
      </div>

      {/* Summary */}
      {goals.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <div className="text-center">
              <p className="text-text-secondary dark:text-dark-text-secondary text-sm mb-1">
                Total Goals
              </p>
              <p className="text-3xl font-bold text-text-primary dark:text-dark-text-primary">
                {goals.length}
              </p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-text-secondary dark:text-dark-text-secondary text-sm mb-1">
                Active
              </p>
              <p className="text-3xl font-bold text-primary">{activeGoals.length}</p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-text-secondary dark:text-dark-text-secondary text-sm mb-1">
                Completed
              </p>
              <p className="text-3xl font-bold text-success">{completedGoals.length}</p>
            </div>
          </Card>
        </div>
      )}

      {/* Goals Grid */}
      {goals.length === 0 ? (
        <Card>
          <EmptyState
            icon={<FaBullseye className="h-16 w-16" />}
            title="No savings goals found"
            description="Create your first savings goal to start tracking your progress"
            action={
              <Button variant="primary" onClick={handleAddNew}>
                Create Goal
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          {activeGoals.length > 0 && (
            <>
              <h2 className="text-xl font-semibold text-text-primary dark:text-dark-text-primary">
                Active Goals
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeGoals.map((goal) => (
                  <GoalCard key={goal._id} goal={goal} onEdit={handleEdit} onDelete={handleDelete} onQuickAdd={handleQuickAdd} />
                ))}
              </div>
            </>
          )}

          {completedGoals.length > 0 && (
            <>
              <h2 className="text-xl font-semibold text-text-primary dark:text-dark-text-primary mt-8">
                Completed Goals
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {completedGoals.map((goal) => (
                  <GoalCard key={goal._id} goal={goal} onEdit={handleEdit} onDelete={handleDelete} onQuickAdd={handleQuickAdd} />
                ))}
              </div>
            </>
          )}
        </>
      )}

      {/* Goal Modal */}
      <GoalModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        goal={selectedGoal}
        onSuccess={handleSuccess}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        goal={selectedGoal}
        onConfirm={handleConfirmDelete}
        loading={deleteLoading}
      />
    </div>
  );
};

export default Goals;
