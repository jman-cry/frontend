import React, { useState } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { formatDate } from '../../utils/formatDate';
import { PAYMENT_STATUS_LABELS, PAYMENT_TYPE_LABELS } from '../../utils/constants';
import Pagination from '../common/Pagination';
import { SkeletonLoader } from '../common/Loader';
import {
  CreditCardIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  ArrowPathIcon,
  FunnelIcon,
  MagnifyingGlassIcon
} from '@heroicons/react/24/outline';

const PaymentHistory = ({
  payments = [],
  pagination,
  loading = false,
  onPageChange,
  onFilter,
  className = ''
}) => {
  const { language } = useTheme();
  
  const [filters, setFilters] = useState({
    status: '',
    type: '',
    startDate: '',
    endDate: '',
    search: ''
  });
  const [showFilters, setShowFilters] = useState(false);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return CheckCircleIcon;
      case 'failed':
      case 'cancelled':
        return XCircleIcon;
      case 'refunded':
        return ArrowPathIcon;
      default:
        return ClockIcon;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/20';
      case 'pending':
        return 'text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/20';
      case 'failed':
      case 'cancelled':
        return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/20';
      case 'refunded':
        return 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/20';
      default:
        return 'text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-900/20';
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const applyFilters = () => {
    if (onFilter) {
      onFilter(filters);
    }
  };

  const clearFilters = () => {
    setFilters({
      status: '',
      type: '',
      startDate: '',
      endDate: '',
      search: ''
    });
    if (onFilter) {
      onFilter({});
    }
  };

  const statusOptions = [
    { value: '', label: language === 'ar' ? 'جميع الحالات' : 'All Statuses' },
    { value: 'pending', label: PAYMENT_STATUS_LABELS[language]['pending'] },
    { value: 'completed', label: PAYMENT_STATUS_LABELS[language]['completed'] },
    { value: 'failed', label: PAYMENT_STATUS_LABELS[language]['failed'] },
    { value: 'refunded', label: PAYMENT_STATUS_LABELS[language]['refunded'] },
    { value: 'cancelled', label: PAYMENT_STATUS_LABELS[language]['cancelled'] }
  ];

  const typeOptions = [
    { value: 'one_to_one_points', label: PAYMENT_TYPE_LABELS[language]['one_to_one_points'] },
    { value: 'group_points', label: PAYMENT_TYPE_LABELS[language]['group_points'] },
    { value: 'teacher_payout', label: PAYMENT_TYPE_LABELS[language]['teacher_payout'] }
  ];

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header with Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {language === 'ar' ? 'تاريخ المدفوعات' : 'Payment History'}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {language === 'ar' ? 'عرض جميع معاملاتك المالية' : 'View all your financial transactions'}
          </p>
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className="btn-outline flex items-center"
        >
          <FunnelIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
          {language === 'ar' ? 'تصفية' : 'Filter'}
        </button>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="card p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <FormInput
              label={language === 'ar' ? 'الحالة' : 'Status'}
              type="select"
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              options={statusOptions}
            />

            <FormInput
              label={language === 'ar' ? 'النوع' : 'Type'}
              type="select"
              name="type"
              value={filters.type}
              onChange={handleFilterChange}
              options={typeOptions}
            />

            <FormInput
              label={language === 'ar' ? 'من تاريخ' : 'From Date'}
              type="date"
              name="startDate"
              value={filters.startDate}
              onChange={handleFilterChange}
            />

            <FormInput
              label={language === 'ar' ? 'إلى تاريخ' : 'To Date'}
              type="date"
              name="endDate"
              value={filters.endDate}
              onChange={handleFilterChange}
            />
          </div>

          <div className="flex space-x-4 rtl:space-x-reverse">
            <FormInput
              type="text"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder={language === 'ar' ? 'البحث في المعاملات...' : 'Search transactions...'}
              leftIcon={<MagnifyingGlassIcon className="w-5 h-5" />}
              className="flex-1"
            />
            <button
              onClick={applyFilters}
              className="btn-primary"
            >
              {language === 'ar' ? 'تطبيق' : 'Apply'}
            </button>
            <button
              onClick={clearFilters}
              className="btn-outline"
            >
              {language === 'ar' ? 'مسح' : 'Clear'}
            </button>
          </div>
        </div>
      )}

      {/* Payments List */}
      <div className="card">
        {loading ? (
          <div className="p-6 space-y-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <SkeletonLoader key={index} lines={3} />
            ))}
          </div>
        ) : payments.length === 0 ? (
          <div className="text-center py-12">
            <CreditCardIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              {language === 'ar' ? 'لا توجد معاملات' : 'No transactions found'}
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              {language === 'ar' ? 'لم تقم بأي معاملات مالية بعد' : 'You haven\'t made any transactions yet'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {payments.map((payment) => {
              const StatusIcon = getStatusIcon(payment.status);
              
              return (
                <div key={payment._id} className="p-6 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 rtl:space-x-reverse">
                      <div className={`p-2 rounded-lg ${getStatusColor(payment.status)}`}>
                        <StatusIcon className="w-5 h-5" />
                      </div>
                      
                      <div>
                        <div className="flex items-center space-x-2 rtl:space-x-reverse">
                          <h4 className="font-medium text-gray-900 dark:text-white">
                            {payment.description || PAYMENT_TYPE_LABELS[language][payment.type]}
                          </h4>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(payment.status)}`}>
                            {PAYMENT_STATUS_LABELS[language][payment.status]}
                          </span>
                        </div>
                        
                        <div className="text-sm text-gray-500 dark:text-gray-400 space-y-1">
                          <p>
                            {language === 'ar' ? 'رقم المعاملة:' : 'Transaction ID:'} {payment.transactionId}
                          </p>
                          <p>
                            {formatDate(payment.createdAt, { language, format: 'datetime' })}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="text-right rtl:text-left">
                      <p className="text-lg font-bold text-gray-900 dark:text-white">
                        {payment.amount} {language === 'ar' ? 'ر.س' : 'SAR'}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {PAYMENT_TYPE_LABELS[language][payment.type]}
                      </p>
                    </div>
                  </div>

                  {/* Additional Details */}
                  {(payment.project || payment.videoCallRecording || payment.pointsPurchased) && (
                    <div className="mt-3 text-sm text-gray-600 dark:text-gray-400">
                      {payment.pointsPurchased && (
                        <p>
                          {language === 'ar' ? 'النقاط:' : 'Points:'} {payment.pointsPurchased} {PAYMENT_TYPE_LABELS[language][payment.type]}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <Pagination
          currentPage={pagination.current}
          totalPages={pagination.pages}
          totalItems={pagination.total}
          itemsPerPage={10}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
};

export default PaymentHistory;