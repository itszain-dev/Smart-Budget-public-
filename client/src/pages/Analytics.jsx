import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { FaChartLine, FaArrowUp, FaArrowDown, FaEquals } from 'react-icons/fa';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import analyticsService from '../services/analyticsService';
import Card from '../components/common/Card';
import Select from '../components/common/Select';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { SkeletonCard, SkeletonStat } from '../components/common/LoadingSkeleton';
import { formatCurrency } from '../utils/helpers';
import { useTheme } from '../context/ThemeContext';
import { chartPalettes, chartConfigs } from '../utils/chartConfig';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Analytics = () => {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark';
  
  const [period, setPeriod] = useState(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  });
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  const getCurrentPeriod = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  };

  const getWeekPeriod = () => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const year = weekAgo.getFullYear();
    const month = String(weekAgo.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  };

  const getYearPeriod = () => {
    const now = new Date();
    const year = now.getFullYear();
    return `${year}-01`;
  };

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const [summaryRes, trendsRes, categoryRes] = await Promise.all([
        analyticsService.getSummary(period),
        analyticsService.getTrends('monthly', 6),
        analyticsService.getCategoryBreakdown(period, 'expense'),
      ]);

      setAnalytics({
        summary: summaryRes?.data || {},
        trends: Array.isArray(trendsRes?.data) ? trendsRes.data : [],
        categories: Array.isArray(categoryRes?.data) ? categoryRes.data : [],
      });
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
      toast.error('Failed to fetch analytics');
      setAnalytics({
        summary: {},
        trends: [],
        categories: [],
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-9 w-40 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          <div className="h-10 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
        </div>
        
        {/* Summary Stats Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <SkeletonStat key={i} />
          ))}
        </div>
        
        {/* Charts Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonCard className="h-80" />
          <SkeletonCard className="h-80" />
        </div>
        
        <SkeletonCard className="h-96" />
      </div>
    );
  }

  if (!analytics) return null;

  const { summary, trends, categories } = analytics;
  
  // Ensure arrays are valid
  const validTrends = Array.isArray(trends) ? trends : [];
  const validCategories = Array.isArray(categories) ? categories : [];

  // Trends Line Chart
  const trendsChartData = {
    labels: validTrends.map((t) => {
      if (t.month && t.year) {
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return `${monthNames[t.month - 1]} ${t.year}`;
      }
      return t.period || '';
    }),
    datasets: [
      {
        label: 'Income',
        data: validTrends.map((t) => t.income || 0),
        borderColor: '#34D399',
        backgroundColor: isDarkMode ? '#34D39920' : '#34D39930',
        fill: true,
        tension: 0.4,
        borderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: '#34D399',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
      },
      {
        label: 'Expense',
        data: validTrends.map((t) => t.expense || 0),
        borderColor: '#EF4444',
        backgroundColor: isDarkMode ? '#EF444420' : '#EF444430',
        fill: true,
        tension: 0.4,
        borderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: '#EF4444',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
      },
    ],
  };

  const trendsChartOptions = {
    ...chartConfigs.line(isDarkMode),
    plugins: {
      ...chartConfigs.line(isDarkMode).plugins,
      legend: {
        ...chartConfigs.line(isDarkMode).plugins.legend,
        position: 'top',
      },
      title: {
        display: true,
        text: 'Income vs Expense Trends',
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
        ...chartConfigs.line(isDarkMode).plugins.tooltip,
        callbacks: {
          label: (context) => `${context.dataset.label}: ${formatCurrency(context.parsed.y)}`,
        },
      },
    },
  };

  // Category Doughnut Chart
  const categoryChartData = {
    labels: validCategories.map((cat) => cat.category?.name || 'Uncategorized'),
    datasets: [
      {
        data: validCategories.map((cat) => cat.amount || 0),
        backgroundColor: chartPalettes.vibrant.map(color => color + 'B3'), // 70% opacity
        borderColor: chartPalettes.vibrant,
        borderWidth: 2,
        hoverOffset: 8,
      },
    ],
  };

  const categoryChartOptions = {
    ...chartConfigs.pie(isDarkMode),
    plugins: {
      ...chartConfigs.pie(isDarkMode).plugins,
      legend: {
        ...chartConfigs.pie(isDarkMode).plugins.legend,
        position: 'right',
      },
      title: {
        display: true,
        text: 'Spending by Category',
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

  const getMoMIcon = (change) => {
    if (change > 0) return <FaArrowUp className="text-success" />;
    if (change < 0) return <FaArrowDown className="text-danger" />;
    return <FaEquals className="text-text-secondary dark:text-dark-text-secondary" />;
  };

  const getMoMColor = (change) => {
    if (change > 0) return 'text-success';
    if (change < 0) return 'text-danger';
    return 'text-text-secondary dark:text-dark-text-secondary';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-text-primary dark:text-dark-text-primary">
          Analytics
        </h1>
        <div className="w-48">
          <Select
            value={period}
            onChange={(e) => {
              const value = e.target.value;
              if (value === 'week') {
                setPeriod(getWeekPeriod());
              } else if (value === 'month') {
                setPeriod(getCurrentPeriod());
              } else if (value === 'year') {
                setPeriod(getYearPeriod());
              }
            }}
            options={[
              { value: 'week', label: 'This Week' },
              { value: 'month', label: 'This Month' },
              { value: 'year', label: 'This Year' },
            ]}
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <div className="space-y-2">
            <p className="text-text-secondary dark:text-dark-text-secondary text-sm">
              Total Income
            </p>
            <p className="text-3xl font-bold text-success">
              {formatCurrency(summary.income || 0)}
            </p>
            <div className={`flex items-center text-sm ${getMoMColor(summary.incomeChange || 0)}`}>
              {getMoMIcon(summary.incomeChange || 0)}
              <span className="ml-1">
                {(summary.incomeChange || 0) > 0 ? '+' : ''}
                {(summary.incomeChange || 0).toFixed(1)}% from last month
              </span>
            </div>
          </div>
        </Card>

        <Card>
          <div className="space-y-2">
            <p className="text-text-secondary dark:text-dark-text-secondary text-sm">
              Total Expenses
            </p>
            <p className="text-3xl font-bold text-danger">
              {formatCurrency(summary.expense || 0)}
            </p>
            <div className={`flex items-center text-sm ${getMoMColor(-(summary.expenseChange || 0))}`}>
              {getMoMIcon(-(summary.expenseChange || 0))}
              <span className="ml-1">
                {(summary.expenseChange || 0) > 0 ? '+' : ''}
                {Math.abs(summary.expenseChange || 0).toFixed(1)}% from last month
              </span>
            </div>
          </div>
        </Card>

        <Card>
          <div className="space-y-2">
            <p className="text-text-secondary dark:text-dark-text-secondary text-sm">
              Net Balance
            </p>
            <p
              className={`text-3xl font-bold ${
                (summary.balance || 0) >= 0 ? 'text-success' : 'text-danger'
              }`}
            >
              {formatCurrency(summary.balance || 0)}
            </p>
            <p className="text-sm text-text-secondary dark:text-dark-text-secondary">
              Income - Expenses
            </p>
          </div>
        </Card>

        <Card>
          <div className="space-y-2">
            <p className="text-text-secondary dark:text-dark-text-secondary text-sm">
              Savings Rate
            </p>
            <p className="text-3xl font-bold text-primary">
              {summary.income > 0 
                ? (((summary.income - summary.expense) / summary.income) * 100).toFixed(1) 
                : 0}%
            </p>
            <p className="text-sm text-text-secondary dark:text-dark-text-secondary">
              of income saved
            </p>
          </div>
        </Card>
      </div>

      {/* Trends Chart */}
      <Card>
        <h2 className="text-xl font-semibold text-text-primary dark:text-dark-text-primary mb-4">
          Income vs Expense Trends
        </h2>
        <div style={{ height: '300px' }}>
          <Line data={trendsChartData} options={trendsChartOptions} />
        </div>
      </Card>

      {/* Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-xl font-semibold text-text-primary dark:text-dark-text-primary mb-4">
            Expense by Category
          </h2>
          <div style={{ height: '300px' }}>
            <Doughnut data={categoryChartData} options={categoryChartOptions} />
          </div>
        </Card>

        <Card>
          <h2 className="text-xl font-semibold text-text-primary dark:text-dark-text-primary mb-4">
            Top Spending Categories
          </h2>
          <div className="space-y-3">
            {validCategories.length > 0 ? (
              validCategories.slice(0, 5).map((cat, index) => {
                const total = validCategories.reduce((sum, c) => sum + (c.amount || 0), 0);
                const percentage = total > 0 ? ((cat.amount / total) * 100).toFixed(1) : 0;

                return (
                  <div key={index} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-text-primary dark:text-dark-text-primary font-medium">
                        {cat.category?.name || 'Uncategorized'}
                      </span>
                      <span className="text-text-secondary dark:text-dark-text-secondary text-sm">
                        {formatCurrency(cat.amount || 0)} ({percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-bg-muted dark:bg-dark-bg-muted rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-text-secondary dark:text-dark-text-secondary text-center py-4">
                No category data available
              </p>
            )}
          </div>
        </Card>
      </div>

      {/* Additional Insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <div className="text-center">
            <p className="text-text-secondary dark:text-dark-text-secondary text-sm mb-2">
              Average Daily Expense
            </p>
            <p className="text-2xl font-bold text-text-primary dark:text-dark-text-primary">
              {formatCurrency(summary.dailyAverage || 0)}
            </p>
          </div>
        </Card>

        <Card>
          <div className="text-center">
            <p className="text-text-secondary dark:text-dark-text-secondary text-sm mb-2">
              Highest Spending Category
            </p>
            <p className="text-2xl font-bold text-text-primary dark:text-dark-text-primary">
              {summary.highestSpendingCategory?.name || 'N/A'}
            </p>
            <p className="text-sm text-text-secondary dark:text-dark-text-secondary">
              {formatCurrency(summary.highestSpendingCategory?.amount || 0)}
            </p>
          </div>
        </Card>

        <Card>
          <div className="text-center">
            <p className="text-text-secondary dark:text-dark-text-secondary text-sm mb-2">
              Category Breakdown
            </p>
            <p className="text-2xl font-bold text-text-primary dark:text-dark-text-primary">
              {summary.categoryBreakdown?.length || 0}
            </p>
            <p className="text-sm text-text-secondary dark:text-dark-text-secondary">
              Active categories
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Analytics;
