import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  FaWallet,
  FaArrowUp,
  FaArrowDown,
  FaChartLine,
  FaPlus,
  FaExclamationTriangle,
  FaExchangeAlt,
  FaFolderOpen,
} from 'react-icons/fa';
import * as FaIcons from 'react-icons/fa';
import { Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import analyticsService from '../services/analyticsService';
import transactionService from '../services/transactionService';
import budgetService from '../services/budgetService';
import useBackgroundRefresh from '../hooks/useBackgroundRefresh';
import useConnectionQuality from '../hooks/useConnectionQuality';
import { useCategories } from '../context/CategoriesContext';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import CategorySelect from '../components/common/CategorySelect';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { SkeletonStat, SkeletonCard } from '../components/common/LoadingSkeleton';
import { formatCurrency, formatDate, getMonthName } from '../utils/helpers';
import { useTheme } from '../context/ThemeContext';
import { chartPalettes, chartConfigs } from '../utils/chartConfig';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

// Helper function to dynamically render category icon
const CategoryIcon = ({ iconName, color, size = 20 }) => {
  const Icon = FaIcons[iconName];
  
  if (!Icon) {
    return <FaFolderOpen size={size} style={{ color }} />;
  }
  
  return <Icon size={size} style={{ color }} />;
};

// Transaction Modal Component
const TransactionModal = ({ isOpen, onClose, onSuccess }) => {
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
    if (isOpen) {
      setFormData({
        type: 'expense',
        amount: '',
        description: '',
        category: '',
        date: new Date().toISOString().split('T')[0],
      });
    }
  }, [isOpen]);

  const filteredCategories = categories.filter((cat) => cat.type === formData.type);

  // Auto-select category if there's only one
  useEffect(() => {
    if (formData.type && filteredCategories.length === 1) {
      setFormData((prev) => ({ ...prev, category: filteredCategories[0]._id }));
    }
  }, [formData.type, filteredCategories.length]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const description = formData.description.trim() || (formData.type === 'income' ? 'Income' : 'Expense');
      
      const payload = {
        type: formData.type,
        amount: parseFloat(formData.amount),
        categoryId: formData.category,
        timestamp: new Date(formData.date).toISOString(),
        description: description,
      };

      await transactionService.create(payload);
      toast.success('Transaction created successfully');
      onSuccess();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Transaction">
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
                className={`flex-1 py-2 rounded-button transition-colors ${
                  formData.type === 'income'
                    ? 'bg-success text-white'
                    : 'bg-bg-muted dark:bg-dark-bg-muted text-text-secondary dark:text-dark-text-secondary'
                }`}
              >
                Income
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, type: 'expense', category: '' })}
                className={`flex-1 py-2 rounded-button transition-colors ${
                  formData.type === 'expense'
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
            Create
          </Button>
        </div>
      </form>
    </Modal>
  );
};

const Dashboard = () => {
  const { theme } = useTheme();
  const { recommendations, isOnline } = useConnectionQuality();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [summary, setSummary] = useState(null);
  const [trends, setTrends] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [selectedPeriods, setSelectedPeriods] = useState(() => {
    const now = new Date();
    return [`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`];
  });
  const [categoryLoading, setCategoryLoading] = useState(false);
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);

  // Generate last 12 months for the dropdown
  const availableMonths = useMemo(() => {
    const months = [];
    const now = new Date();
    for (let i = 0; i < 12; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const period = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const label = `${getMonthName(date.getMonth() + 1)} ${date.getFullYear()}`;
      months.push({ value: period, label });
    }
    return months;
  }, []);

  console.log('Dashboard render:', { loading, error, hasSummary: !!summary, trendsCount: trends.length });

  const fetchDashboardData = useCallback(async () => {
    // Don't show loading spinner for background refreshes
    if (!summary) {
      setLoading(true);
    }
    setError(null);
    try {
      console.log('Dashboard: Fetching data...');
      const [summaryRes, trendsRes, transactionsRes] = await Promise.all([
        analyticsService.getSummary().catch(err => {
          console.error('Summary fetch error:', err);
          return { data: null };
        }),
        analyticsService.getTrends({ months: 6 }).catch(err => {
          console.error('Trends fetch error:', err);
          return { data: [] };
        }),
        transactionService.getAll({ limit: 5, sort: '-date' }).catch(err => {
          console.error('Transactions fetch error:', err);
          return { data: [] };
        }),
      ]);

      console.log('Dashboard: Data received', { 
        summaryRes,
        trendsRes,
        transactionsRes
      });

      // Ensure we always have arrays, not undefined
      const summaryData = summaryRes?.data || { balance: 0, income: 0, expense: 0 };
      const trendsData = Array.isArray(trendsRes?.data) ? trendsRes.data : [];
      const transactionsData = Array.isArray(transactionsRes?.data) ? transactionsRes.data : [];

      setSummary(summaryData);
      setTrends(trendsData);
      setRecentTransactions(transactionsData);
      
      // Set category breakdown from summary if available
      if (summaryData.categoryBreakdown) {
        setCategoryBreakdown(summaryData.categoryBreakdown);
      }

      console.log('Dashboard: State updated', {
        hasSummary: !!summaryData,
        trendsCount: trendsData.length,
        transactionsCount: transactionsData.length
      });

      // Check for budget alerts
      try {
        const budgetsRes = await budgetService.getAll();
        const alertBudgets = (budgetsRes.data || []).filter(
          (b) => b.spentPercentage >= 80 && b.spentPercentage < 100
        );
        setAlerts(alertBudgets);
      } catch (budgetError) {
        console.error('Failed to fetch budget alerts:', budgetError);
        setAlerts([]);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      setError(error.message || 'Failed to load dashboard data');
      // Set default values to prevent blank screen
      setSummary({ balance: 0, income: 0, expense: 0, categoryBreakdown: [] });
      setTrends([]);
      setRecentTransactions([]);
      setAlerts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Background refresh - refresh dashboard data when tab becomes visible
  // Only if connection is good and recommendations allow it
  useBackgroundRefresh(
    'dashboard-data',
    fetchDashboardData,
    {
      enabled: recommendations.enableBackgroundRefresh && isOnline,
      staleTime: 60000, // Consider data stale after 1 minute
      refreshOnMount: false, // Already fetched in useEffect
      refreshOnFocus: true, // Refresh when user returns to tab
    }
  );

  // Fetch category breakdown when selected periods change
  useEffect(() => {
    const fetchCategoryBreakdown = async () => {
      setCategoryLoading(true);
      try {
        // Fetch data for all selected periods
        const promises = selectedPeriods.map(period => 
          analyticsService.getCategoryBreakdown(period, 'expense').catch(err => ({ data: [] }))
        );
        
        const responses = await Promise.all(promises);
        
        // Combine data from all periods
        const combinedData = {};
        responses.forEach(response => {
          if (response?.data) {
            response.data.forEach(item => {
              const categoryName = item.category.name;
              if (combinedData[categoryName]) {
                combinedData[categoryName].amount += item.amount;
              } else {
                combinedData[categoryName] = {
                  name: item.category.name,
                  amount: item.amount,
                  color: item.category.color,
                  icon: item.category.icon
                };
              }
            });
          }
        });
        
        // Convert to array and sort by amount
        const breakdown = Object.values(combinedData).sort((a, b) => b.amount - a.amount);
        setCategoryBreakdown(breakdown);
      } catch (error) {
        console.error('Failed to fetch category breakdown:', error);
        setCategoryBreakdown([]);
      } finally {
        setCategoryLoading(false);
      }
    };

    if (selectedPeriods.length > 0) {
      fetchCategoryBreakdown();
    } else {
      setCategoryBreakdown([]);
    }
  }, [selectedPeriods]);

  // All hooks must be called before conditional returns
  const isDarkMode = theme === 'dark';

  // Trends Chart Data - Memoized to prevent re-creation
  // Show N months of partitions, even if there's no data
  const [trendsMonths, setTrendsMonths] = useState(4);
  const trendsChartData = useMemo(() => {
    const validTrends = Array.isArray(trends) ? trends : [];
    const now = new Date();
    const lastNMonths = [];
    for (let i = trendsMonths - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const month = date.getMonth() + 1;
      const year = date.getFullYear();
      // Find matching data from trends
      const trendData = validTrends.find(t => t.month === month && t.year === year);
      lastNMonths.push({
        month: month,
        year: year,
        label: getMonthName(month),
        income: trendData?.income || 0,
        expense: trendData?.expense || 0
      });
    }
    return {
      labels: lastNMonths.map((t) => t.label),
      datasets: [
        {
          label: 'Income',
          data: lastNMonths.map((t) => t.income),
          backgroundColor: isDarkMode ? '#34D39940' : '#34D39980',
          borderColor: '#34D399',
          borderWidth: 2,
          borderRadius: 6,
          hoverBackgroundColor: '#34D399CC',
        },
        {
          label: 'Expense',
          data: lastNMonths.map((t) => t.expense),
          backgroundColor: isDarkMode ? '#EF444440' : '#EF444480',
          borderColor: '#EF4444',
          borderWidth: 2,
          borderRadius: 6,
          hoverBackgroundColor: '#EF4444CC',
        },
      ],
    };
  }, [trends, isDarkMode, trendsMonths]);

  const trendsChartOptions = useMemo(() => ({
    ...chartConfigs.bar(isDarkMode),
    plugins: {
      ...chartConfigs.bar(isDarkMode).plugins,
      legend: {
        ...chartConfigs.bar(isDarkMode).plugins.legend,
        display: true,
        position: 'top'
      },
      title: {
        display: false,
        color: isDarkMode ? '#F9FAFB' : '#111827',
        font: {
          size: 16,
          weight: '600',
        },
        padding: {
          top: 10,
          bottom: 20,
        },
      },
      tooltip: {
        ...chartConfigs.bar(isDarkMode).plugins.tooltip,
        callbacks: {
          label: (context) => {
            const label = context.dataset.label || '';
            const value = formatCurrency(context.parsed.y);
            return `${label}: ${value}`;
          },
          footer: (tooltipItems) => {
            const total = tooltipItems.reduce((sum, item) => sum + item.parsed.y, 0);
            return `Total: ${formatCurrency(total)}`;
          },
        },
      },
    },
    interaction: {
      mode: 'index',
      intersect: false,
    },
    animation: {
      duration: 750,
      easing: 'easeInOutQuart',
    },
  }), [isDarkMode]);

  // Category Breakdown Chart - Memoized with unique colors for each category
  const categoryChartData = useMemo(() => {
    // Use the vibrant palette from chartConfig
    const colors = chartPalettes.vibrant;
    
    // Assign unique colors to each category from the palette
    const categoryColors = categoryBreakdown.map((c, index) => 
      colors[index % colors.length]
    );
    
    const backgroundColors = categoryColors.map(color => color + 'B3'); // 70% opacity
    
    return {
      labels: categoryBreakdown.map((c) => c.name) || [],
      datasets: [
        {
          data: categoryBreakdown.map((c) => c.amount) || [],
          backgroundColor: backgroundColors,
          borderColor: categoryColors,
          borderWidth: 2,
          hoverOffset: 8,
        },
      ],
    };
  }, [categoryBreakdown]);

  const categoryChartOptions = useMemo(() => {
    // Create title based on selected periods
    const periodText = selectedPeriods.length === 1 
      ? availableMonths.find(m => m.value === selectedPeriods[0])?.label || 'Selected Period'
      : `${selectedPeriods.length} Months Combined`;
    
    return {
      ...chartConfigs.pie(isDarkMode),
      plugins: {
        ...chartConfigs.pie(isDarkMode).plugins,
        legend: {
          ...chartConfigs.pie(isDarkMode).plugins.legend,
          position: 'bottom',
          labels: {
            ...chartConfigs.pie(isDarkMode).plugins.legend.labels,
            color: isDarkMode ? '#D1D5DB' : '#4B5563',
            generateLabels: (chart) => {
              const data = chart.data;
              if (data.labels.length && data.datasets.length) {
                return data.labels.map((label, i) => {
                  const value = data.datasets[0].data[i];
                  const total = data.datasets[0].data.reduce((a, b) => a + b, 0);
                  const percentage = ((value / total) * 100).toFixed(1);
                  return {
                    text: `${label} (${percentage}%)`,
                    fillStyle: data.datasets[0].backgroundColor[i],
                    fontColor: isDarkMode ? '#D1D5DB' : '#4B5563',
                    hidden: false,
                    index: i,
                  };
                });
              }
              return [];
            },
          },
        },
        title: {
          display: true,
          text: `Spending by Category - ${periodText}`,
          color: isDarkMode ? '#F9FAFB' : '#111827',
          font: {
            size: 16,
            weight: '600',
          },
          padding: {
            top: 10,
            bottom: 20,
          },
        },
        tooltip: {
          ...chartConfigs.pie(isDarkMode).plugins.tooltip,
          callbacks: {
            label: (context) => {
              const label = context.label || '';
              const value = formatCurrency(context.parsed);
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const percentage = ((context.parsed / total) * 100).toFixed(1);
              return `${label}: ${value} (${percentage}%)`;
            },
          },
        },
      },
    };
  }, [selectedPeriods, availableMonths, isDarkMode]);

  // Conditional returns AFTER all hooks
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-10 w-48 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
          <div className="h-10 w-40 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <SkeletonStat />
          <SkeletonStat />
          <SkeletonStat />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <Card className="max-w-md text-center">
          <div className="text-red-500 mb-4">
            <FaExclamationTriangle className="text-6xl mx-auto" />
          </div>
          <h2 className="text-xl font-bold mb-2 text-text-primary dark:text-dark-text-primary">
            Error Loading Dashboard
          </h2>
          <p className="text-text-secondary dark:text-dark-text-secondary mb-4">
            {error}
          </p>
          <button
            onClick={fetchDashboardData}
            className="bg-primary dark:bg-primary-dark text-white px-4 py-2 rounded-button hover:opacity-90 transition-opacity"
          >
            Try Again
          </button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <h1 className="text-2xl sm:text-3xl font-bold text-text-primary dark:text-dark-text-primary">
          Dashboard
        </h1>
        <button 
          onClick={() => setIsTransactionModalOpen(true)}
          className="flex items-center justify-center space-x-2 bg-primary dark:bg-primary-dark text-white px-4 py-2.5 sm:px-4 sm:py-2 rounded-button hover:opacity-90 transition-opacity min-h-[44px] sm:min-h-0 w-full sm:w-auto"
          aria-label="Add new transaction"
        >
          <FaPlus />
          <span>Add Transaction</span>
        </button>
      </div>

      {/* Transaction Modal */}
      <TransactionModal
        isOpen={isTransactionModalOpen}
        onClose={() => setIsTransactionModalOpen(false)}
        onSuccess={fetchDashboardData}
      />

      {/* Budget Alerts */}
      {alerts.length > 0 && (
        <Card elevation="md" className="border-l-4 border-l-warning bg-gradient-to-r from-yellow-50/50 to-transparent dark:from-yellow-900/10">
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0 w-12 h-12 bg-warning/20 rounded-xl flex items-center justify-center">
              <FaExclamationTriangle className="text-warning text-xl" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-text-primary dark:text-dark-text-primary mb-1">
                Budget Alerts
              </h3>
              <p className="text-sm text-text-secondary dark:text-dark-text-secondary mb-4">
                {alerts.length} budget{alerts.length > 1 ? 's' : ''} require your attention
              </p>
              <div className="space-y-3">
                {alerts.map((budget) => (
                  <div
                    key={budget._id}
                    className="flex items-center justify-between p-3 bg-bg-card dark:bg-dark-bg-card rounded-lg border border-border-subtle dark:border-dark-border-subtle"
                  >
                    <div className="flex-1">
                      <p className="font-semibold text-text-primary dark:text-dark-text-primary">
                        {budget.category?.name || 'Overall Budget'}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex-1 bg-bg-muted dark:bg-dark-bg-muted rounded-full h-2">
                          <div
                            className="bg-warning h-2 rounded-full transition-all duration-300"
                            style={{ width: `${Math.min(budget.spentPercentage, 100)}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-warning">
                          {budget.spentPercentage.toFixed(0)}%
                        </span>
                      </div>
                    </div>
                    <Badge variant="warning" className="ml-4">
                      {formatCurrency(budget.spent)} spent
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Stats Cards - Responsive grid with tablet optimization */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {/* Balance */}
        <Card elevation="lg" hover className="relative overflow-hidden">
          {/* Gradient Background Overlay */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-500/10 to-transparent rounded-full blur-2xl" />
          
          <div className="relative flex items-center justify-between">
            <div className="flex-1">
              <p className="text-text-secondary dark:text-dark-text-secondary text-sm font-medium mb-2">
                Current Balance
              </p>
              <p className="text-3xl font-bold text-text-primary dark:text-dark-text-primary mb-2">
                {formatCurrency(summary?.balance || 0)}
              </p>
              {summary?.momComparison && (
                <div className="flex items-center gap-1">
                  <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${
                    summary.momComparison.balanceChange >= 0
                      ? 'bg-green-100 dark:bg-green-900/30 text-success'
                      : 'bg-red-100 dark:bg-red-900/30 text-danger'
                  }`}>
                    {summary.momComparison.balanceChange >= 0 ? (
                      <FaArrowUp className="text-[10px]" />
                    ) : (
                      <FaArrowDown className="text-[10px]" />
                    )}
                    {Math.abs(summary.momComparison.balanceChange).toFixed(1)}%
                  </div>
                  <span className="text-xs text-text-secondary dark:text-dark-text-secondary">
                    from last month
                  </span>
                </div>
              )}
            </div>
            <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center">
              <FaWallet className="text-3xl text-white" />
            </div>
          </div>
        </Card>

        {/* Income */}
        <Card elevation="lg" hover className="relative overflow-hidden">
          {/* Gradient Background Overlay */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-green-500/10 to-transparent rounded-full blur-2xl" />
          
          <div className="relative flex items-center justify-between">
            <div className="flex-1">
              <p className="text-text-secondary dark:text-dark-text-secondary text-sm font-medium mb-2">
                Total Income
              </p>
              <p className="text-3xl font-bold text-success mb-2">
                {formatCurrency(summary?.income || 0)}
              </p>
              {summary?.momComparison && (
                <div className="flex items-center gap-1">
                  <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${
                    summary.momComparison.incomeChange >= 0
                      ? 'bg-green-100 dark:bg-green-900/30 text-success'
                      : 'bg-red-100 dark:bg-red-900/30 text-danger'
                  }`}>
                    {summary.momComparison.incomeChange >= 0 ? (
                      <FaArrowUp className="text-[10px]" />
                    ) : (
                      <FaArrowDown className="text-[10px]" />
                    )}
                    {Math.abs(summary.momComparison.incomeChange).toFixed(1)}%
                  </div>
                  <span className="text-xs text-text-secondary dark:text-dark-text-secondary">
                    from last month
                  </span>
                </div>
              )}
            </div>
            <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center">
              <FaArrowUp className="text-3xl text-white" />
            </div>
          </div>
        </Card>

        {/* Expense */}
        <Card elevation="lg" hover className="relative overflow-hidden">
          {/* Gradient Background Overlay */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-red-500/10 to-transparent rounded-full blur-2xl" />
          
          <div className="relative flex items-center justify-between">
            <div className="flex-1">
              <p className="text-text-secondary dark:text-dark-text-secondary text-sm font-medium mb-2">
                Total Expense
              </p>
              <p className="text-3xl font-bold text-danger mb-2">
                {formatCurrency(summary?.expense || 0)}
              </p>
              {summary?.momComparison && (
                <div className="flex items-center gap-1">
                  <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${
                    summary.momComparison.expenseChange <= 0
                      ? 'bg-green-100 dark:bg-green-900/30 text-success'
                      : 'bg-red-100 dark:bg-red-900/30 text-danger'
                  }`}>
                    {summary.momComparison.expenseChange >= 0 ? (
                      <FaArrowUp className="text-[10px]" />
                    ) : (
                      <FaArrowDown className="text-[10px]" />
                    )}
                    {Math.abs(summary.momComparison.expenseChange).toFixed(1)}%
                  </div>
                  <span className="text-xs text-text-secondary dark:text-dark-text-secondary">
                    from last month
                  </span>
                </div>
              )}
            </div>
            <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl flex items-center justify-center">
              <FaArrowDown className="text-3xl text-white" />
            </div>
          </div>
        </Card>
      </div>

      {/* Charts - Responsive layout with tablet optimization */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-6">
        {/* Trends Chart */}
        <Card>
          <div className="flex items-center justify-between px-4 pt-4">
            <span className="font-semibold text-text-primary dark:text-dark-text-primary text-lg">Income vs Expense Trends</span>
            <div className="relative">
              <select
                value={trendsMonths}
                onChange={e => setTrendsMonths(Number(e.target.value))}
                className="appearance-none bg-bg-muted dark:bg-dark-bg-muted border border-border dark:border-dark-border rounded px-3 py-1 text-sm text-text-primary dark:text-dark-text-primary focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-primary-dark transition-colors"
                style={{ minWidth: 80 }}
                aria-label="Select number of months"
              >
                {[4, 6, 8, 12].map(opt => (
                  <option key={opt} value={opt}>{opt} months</option>
                ))}
              </select>
            </div>
          </div>
          <div className="h-80 px-2 pb-2">
            {trends.length > 0 ? (
              <Bar data={trendsChartData} options={trendsChartOptions} />
            ) : (
              <EmptyState
                icon={<FaChartLine className="h-16 w-16" />}
                title="No trend data"
                description="Add transactions to see trends"
              />
            )}
          </div>
        </Card>

        {/* Category Chart */}
        <Card>
          <div className="flex gap-4 h-full">
            {/* Chart - Left Side */}
            <div className="flex-1 min-h-[320px]">
              {categoryLoading ? (
                <div className="flex items-center justify-center h-full">
                  <LoadingSpinner />
                </div>
              ) : categoryBreakdown.length > 0 ? (
                <Pie data={categoryChartData} options={categoryChartOptions} />
              ) : (
                <EmptyState
                  icon={<FaChartLine className="h-16 w-16" />}
                  title="No category data"
                  description="Add expenses to see category breakdown"
                />
              )}
            </div>
            
            {/* Month Selector - Right Side */}
            <div className="w-30 flex-shrink-0">
              <label className="block text-sm font-medium text-text-secondary dark:text-dark-text-secondary mb-2">
                Select Period(s)
              </label>
              <p className="text-xs text-text-secondary dark:text-dark-text-secondary mb-2">
                {selectedPeriods.length} {selectedPeriods.length === 1 ? 'month' : 'months'} selected
              </p>
              <div className="max-h-[300px] overflow-y-auto border border-border dark:border-dark-border rounded-button bg-bg-primary dark:bg-dark-bg-primary p-2">
                {availableMonths.map((month) => (
                  <label
                    key={month.value}
                    className="flex items-center space-x-2 p-2 hover:bg-bg-muted dark:hover:bg-dark-bg-muted rounded cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={selectedPeriods.includes(month.value)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedPeriods([...selectedPeriods, month.value]);
                        } else {
                          setSelectedPeriods(selectedPeriods.filter(p => p !== month.value));
                        }
                      }}
                      className="w-4 h-4 text-primary dark:text-primary-dark rounded focus:ring-2 focus:ring-primary dark:focus:ring-primary-dark"
                    />
                    <span className="text-sm text-text-primary dark:text-dark-text-primary">
                      {month.label}
                    </span>
                  </label>
                ))}
              </div>
              {selectedPeriods.length === 0 && (
                <p className="text-xs text-danger mt-2">Please select at least one period</p>
              )}
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card elevation="md">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-text-primary dark:text-dark-text-primary">
            Recent Transactions
          </h2>
          <Link
            to="/transactions"
            className="text-primary dark:text-primary-dark hover:underline text-sm font-medium flex items-center gap-1"
          >
            View all
            <FaArrowUp className="rotate-45 text-xs" />
          </Link>
        </div>
        {recentTransactions.length > 0 ? (
          <div className="space-y-3">
            {recentTransactions.map((transaction) => (
              <div
                key={transaction._id}
                className="group flex items-center justify-between p-4 bg-bg-muted dark:bg-dark-bg-muted rounded-xl hover:shadow-md transition-all duration-200 hover-lift border border-border-subtle dark:border-dark-border-subtle"
              >
                <div className="flex items-center space-x-4 flex-1 min-w-0">
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                    {transaction.categoryId?.icon ? (
                      <CategoryIcon 
                        iconName={transaction.categoryId.icon} 
                        color={transaction.categoryId.color || (transaction.type === 'income' ? '#10B981' : '#EF4444')} 
                        size={24} 
                      />
                    ) : (
                      transaction.type === 'income' ? (
                        <FaArrowUp className="text-success text-lg" />
                      ) : (
                        <FaArrowDown className="text-danger text-lg" />
                      )
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-text-primary dark:text-dark-text-primary truncate">
                      {transaction.description}
                    </p>
                    <p className="text-sm text-text-secondary dark:text-dark-text-secondary flex items-center gap-2">
                      <span className="truncate">{transaction.categoryId?.name || 'Uncategorized'}</span>
                      <span>•</span>
                      <span className="flex-shrink-0">{formatDate(transaction.timestamp)}</span>
                    </p>
                  </div>
                </div>
                <div className="flex-shrink-0 text-right ml-4">
                  <p
                    className={`text-lg font-bold ${
                      transaction.type === 'income' ? 'text-success' : 'text-danger'
                    }`}
                  >
                    {transaction.type === 'income' ? '+' : '-'}
                    {formatCurrency(transaction.amount)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<FaExchangeAlt className="h-12 w-12" />}
            title="No recent transactions"
            description="Start by adding your first transaction"
            action={
              <Button variant="primary" onClick={() => setIsTransactionModalOpen(true)} size="sm">
                <FaPlus className="mr-2" />
                Add Transaction
              </Button>
            }
          />
        )}
      </Card>
    </div>
  );
};

export default Dashboard;
