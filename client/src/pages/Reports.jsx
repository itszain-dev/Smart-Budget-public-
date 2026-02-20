import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { FaFileAlt, FaFilePdf, FaFileExcel, FaDownload, FaClock, FaCheckCircle, FaTrash, FaTimesCircle, FaCalendarWeek, FaCalendarAlt, FaCalendar, FaChartLine } from 'react-icons/fa';
import reportService from '../services/reportService';
import useSmartPolling from '../hooks/useSmartPolling';
import useConnectionQuality from '../hooks/useConnectionQuality';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import Badge from '../components/common/Badge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { SkeletonCard, SkeletonTable } from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { formatDate } from '../utils/helpers';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ isOpen: false, reportId: null, reportName: null });
  const { recommendations, isOnline, isSlow } = useConnectionQuality();

  // Initialize form data with current month dates
  const getInitialFormData = () => {
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    
    return {
      type: 'monthly',
      format: 'pdf',
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
    };
  };

  const [formData, setFormData] = useState(getInitialFormData());

  const fetchReports = async () => {
    try {
      const response = await reportService.getAll();
      const reportsData = response.data || [];
      setReports(reportsData);
      setLoading(false);
      return reportsData;
    } catch (error) {
      console.error('Failed to fetch reports:', error);
      setReports([]);
      setLoading(false);
      return [];
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchReports();
  }, []);

  // Smart polling - only poll if there are pending reports
  const hasPendingReports = reports.some(r => r.status === 'pending' || r.status === 'processing');
  
  useSmartPolling(
    'reports-status',
    fetchReports,
    {
      initialInterval: recommendations.pollInterval || 2000,
      maxInterval: 30000,
      maxAttempts: 30,
      stopOnSuccess: (fetchedReports) => {
        // Stop polling when no reports are pending
        if (!fetchedReports || !Array.isArray(fetchedReports)) return false;
        return !fetchedReports.some(r => r.status === 'pending' || r.status === 'processing');
      },
    },
    hasPendingReports && isOnline // Only poll if there are pending reports and we're online
  );

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenerating(true);

    try {
      console.log('Generating report with data:', formData);
      const response = await reportService.generate(formData);
      console.log('Report generation response:', response);
      toast.success('Report generated successfully');
      setFormData(getInitialFormData());
      // Fetch updated reports list
      await fetchReports();
    } catch (error) {
      console.error('Report generation error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to generate report';
      toast.error(errorMessage);
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = async (id, filename) => {
    try {
      const blob = await reportService.download(id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Report downloaded successfully');
    } catch (error) {
      toast.error('Failed to download report');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this report?')) {
      return;
    }

    try {
      await reportService.delete(id);
      toast.success('Report deleted successfully');
      fetchReports();
    } catch (error) {
      toast.error('Failed to delete report');
    }
  };

  const confirmDelete = async () => {
    try {
      await reportService.delete(deleteDialog.reportId);
      toast.success('Report deleted successfully');
      fetchReports();
    } catch (error) {
      toast.error('Failed to delete report');
    }
  };

  const getPresetDates = (type) => {
    const now = new Date();
    let startDate, endDate;

    switch (type) {
      case 'weekly':
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay());
        startOfWeek.setHours(0, 0, 0, 0);
        
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);
        
        startDate = startOfWeek;
        endDate = endOfWeek;
        break;
      case 'monthly':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        break;
      case 'yearly':
        startDate = new Date(now.getFullYear(), 0, 1);
        endDate = new Date(now.getFullYear(), 11, 31);
        break;
      case 'custom':
        // Don't set dates for custom - let user choose
        setFormData({ ...formData, type });
        return;
      default:
        return;
    }

    setFormData({
      ...formData,
      type,
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
    });
  };

  // Calculate report statistics
  const reportStats = {
    total: reports.length,
    ready: reports.filter(r => r.status === 'ready').length,
    pending: reports.filter(r => r.status === 'pending').length,
    failed: reports.filter(r => r.status === 'failed').length,
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-9 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
        </div>
        
        {/* Stats Skeleton */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-bg-card dark:bg-dark-bg-card rounded-xl border border-border-subtle dark:border-dark-border-subtle p-4">
              <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-2"></div>
              <div className="h-8 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            </div>
          ))}
        </div>
        
        {/* Form Skeleton */}
        <SkeletonCard />
        
        {/* Reports Table Skeleton */}
        <div className="bg-bg-card dark:bg-dark-bg-card rounded-xl border border-border-subtle dark:border-dark-border-subtle p-6">
          <div className="h-6 w-40 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-4"></div>
          <SkeletonTable rows={5} />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-text-primary dark:text-dark-text-primary">
          Reports
        </h1>
      </div>

      {/* Statistics Cards */}
      {reports.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="text-text-secondary dark:text-dark-text-secondary text-sm">Total Reports</div>
            <div className="text-2xl font-bold text-text-primary dark:text-dark-text-primary mt-1">
              {reportStats.total}
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-text-secondary dark:text-dark-text-secondary text-sm">Ready</div>
            <div className="text-2xl font-bold text-success mt-1">
              {reportStats.ready}
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-text-secondary dark:text-dark-text-secondary text-sm">Processing</div>
            <div className="text-2xl font-bold text-info mt-1">
              {reportStats.pending}
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-text-secondary dark:text-dark-text-secondary text-sm">Failed</div>
            <div className="text-2xl font-bold text-danger mt-1">
              {reportStats.failed}
            </div>
          </Card>
        </div>
      )}

      {/* Generate Report Form */}
      <Card>
        <h2 className="text-xl font-semibold text-text-primary dark:text-dark-text-primary mb-4">
          Generate New Report
        </h2>

        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Report Type - Custom Radio Buttons */}
            <div className="w-full">
              <label className="block text-sm font-medium text-text-primary dark:text-dark-text-primary mb-2">
                Report Type <span className="text-danger ml-1">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: 'weekly', label: 'Weekly', icon: FaCalendarWeek },
                  { value: 'monthly', label: 'Monthly', icon: FaCalendarAlt },
                  { value: 'yearly', label: 'Yearly', icon: FaCalendar },
                  { value: 'custom', label: 'Custom', icon: FaChartLine },
                ].map((option) => {
                  const Icon = option.icon;
                  const isSelected = formData.type === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => getPresetDates(option.value)}
                      className={`
                        relative flex items-center justify-center gap-2 p-3 rounded-lg border-2 transition-all
                        ${isSelected 
                          ? 'border-primary bg-primary/10 dark:bg-primary-dark/20' 
                          : 'border-border-subtle dark:border-dark-border-subtle bg-bg-card dark:bg-dark-bg-card hover:border-primary/50 dark:hover:border-primary-dark/50'
                        }
                      `}
                    >
                      <Icon className={`text-lg ${isSelected ? 'text-primary dark:text-primary-dark' : 'text-text-secondary dark:text-dark-text-secondary'}`} />
                      <span className={`font-medium ${isSelected ? 'text-primary dark:text-primary-dark' : 'text-text-primary dark:text-dark-text-primary'}`}>
                        {option.label}
                      </span>
                      {isSelected && (
                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-primary dark:bg-primary-dark rounded-full flex items-center justify-center">
                          <FaCheckCircle className="text-white text-xs" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Format - Custom Radio Buttons */}
            <div className="w-full">
              <label className="block text-sm font-medium text-text-primary dark:text-dark-text-primary mb-2">
                Format <span className="text-danger ml-1">*</span>
              </label>
              <div className="space-y-2">
                {[
                  { value: 'pdf', label: 'PDF Document', description: 'Beautifully formatted with charts & graphs', icon: FaFilePdf, iconColor: 'text-red-600 dark:text-red-400' },
                  { value: 'xlsx', label: 'Excel Spreadsheet', description: 'Interactive data with charts & filters', icon: FaFileExcel, iconColor: 'text-green-600 dark:text-green-400' },
                ].map((option) => {
                  const Icon = option.icon;
                  const isSelected = formData.format === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, format: option.value })}
                      className={`
                        relative w-full flex items-start gap-3 p-4 rounded-lg border-2 transition-all text-left
                        ${isSelected 
                          ? 'border-primary bg-primary/10 dark:bg-primary-dark/20' 
                          : 'border-border-subtle dark:border-dark-border-subtle bg-bg-card dark:bg-dark-bg-card hover:border-primary/50 dark:hover:border-primary-dark/50'
                        }
                      `}
                    >
                      <Icon className={`text-2xl mt-0.5 ${isSelected ? option.iconColor : 'text-text-secondary dark:text-dark-text-secondary'}`} />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className={`font-semibold ${isSelected ? 'text-primary dark:text-primary-dark' : 'text-text-primary dark:text-dark-text-primary'}`}>
                            {option.label}
                          </span>
                          {isSelected && (
                            <FaCheckCircle className="text-primary dark:text-primary-dark text-sm" />
                          )}
                        </div>
                        <p className="text-sm text-text-secondary dark:text-dark-text-secondary mt-0.5">
                          {option.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Start Date"
              type="date"
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              required
            />

            <Input
              label="End Date"
              type="date"
              value={formData.endDate}
              onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              required
            />
          </div>

          <Button type="submit" variant="primary" loading={generating}>
            Generate Report
          </Button>
        </form>
      </Card>

      {/* Reports List */}
      <Card>
        <h2 className="text-xl font-semibold text-text-primary dark:text-dark-text-primary mb-4">
          Generated Reports
        </h2>

        {reports.length === 0 ? (
          <EmptyState
            icon={<FaFileAlt className="h-16 w-16" />}
            title="No reports generated"
            description="Generate your first report to download financial summaries"
          />
        ) : (
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <div className="inline-block min-w-full align-middle">
              <div className="overflow-hidden">
                <table className="min-w-full divide-y divide-border-subtle dark:divide-dark-border-subtle">
                  <thead className="bg-bg-muted dark:bg-dark-bg-muted">
                    <tr>
                      <th className="text-left py-3 px-4 text-text-secondary dark:text-dark-text-secondary font-medium text-sm">
                        Type
                      </th>
                      <th className="text-left py-3 px-4 text-text-secondary dark:text-dark-text-secondary font-medium text-sm">
                        Period
                      </th>
                      <th className="text-left py-3 px-4 text-text-secondary dark:text-dark-text-secondary font-medium text-sm">
                        Format
                      </th>
                      <th className="text-left py-3 px-4 text-text-secondary dark:text-dark-text-secondary font-medium text-sm">
                        Status
                      </th>
                      <th className="text-left py-3 px-4 text-text-secondary dark:text-dark-text-secondary font-medium text-sm">
                        Created
                      </th>
                      <th className="text-right py-3 px-4 text-text-secondary dark:text-dark-text-secondary font-medium text-sm">
                        Actions
                      </th>
                    </tr>
                  </thead>
              <tbody className="bg-bg-card dark:bg-dark-bg-card divide-y divide-border-subtle dark:divide-dark-border-subtle">
                {reports.map((report) => (
                  <tr
                    key={report._id}
                    className="hover:bg-bg-muted dark:hover:bg-dark-bg-muted transition-colors"
                  >
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="text-text-primary dark:text-dark-text-primary capitalize font-medium">
                        {report.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-text-secondary dark:text-dark-text-secondary text-sm">
                      {report.periodStart && report.periodEnd ? (
                        <div className="text-xs">
                          <div>{formatDate(report.periodStart)}</div>
                          <div className="text-text-tertiary dark:text-dark-text-tertiary">to</div>
                          <div>{formatDate(report.periodEnd)}</div>
                        </div>
                      ) : (
                        <span className="text-text-tertiary dark:text-dark-text-tertiary">N/A</span>
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {report.format === 'pdf' ? (
                          <FaFilePdf className="text-danger mr-2 text-lg" />
                        ) : (
                          <FaFileExcel className="text-success mr-2 text-lg" />
                        )}
                        <span className="text-text-primary dark:text-dark-text-primary uppercase font-medium text-sm">
                          {report.format}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {report.status === 'ready' ? (
                        <Badge variant="success">
                          <FaCheckCircle className="inline mr-1" />
                          Ready
                        </Badge>
                      ) : report.status === 'failed' ? (
                        <Badge variant="danger" title={report.errorMessage || 'Failed to generate report'}>
                          <FaTimesCircle className="inline mr-1" />
                          Failed
                        </Badge>
                      ) : (
                        <Badge variant="info">
                          <FaClock className="inline mr-1" />
                          Processing
                        </Badge>
                      )}
                    </td>
                    <td className="py-3 px-4 text-text-secondary dark:text-dark-text-secondary text-sm whitespace-nowrap">
                      {formatDate(report.createdAt)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        {report.status === 'ready' && (
                          <button
                            onClick={() => handleDownload(report._id, report.fileName)}
                            className="flex items-center px-3 py-1.5 text-sm font-medium text-primary dark:text-primary-dark hover:bg-primary/10 dark:hover:bg-primary-dark/10 rounded-lg transition-colors"
                            title="Download Report"
                          >
                            <FaDownload className="mr-1.5" />
                            Download
                          </button>
                        )}
                        <button
                          onClick={() => setDeleteDialog({ 
                            isOpen: true, 
                            reportId: report._id,
                            reportName: `${report.type} report (${report.format.toUpperCase()})`
                          })}
                          className="flex items-center px-2 py-1.5 text-danger hover:bg-danger/10 rounded-lg transition-colors"
                          title="Delete Report"
                        >
                          <FaTrash className="text-sm" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteDialog.isOpen}
        onClose={() => setDeleteDialog({ isOpen: false, reportId: null, reportName: null })}
        onConfirm={confirmDelete}
        title="Delete Report"
        message={`Are you sure you want to delete ${deleteDialog.reportName}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />
    </div>
  );
};

export default Reports;
