import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { useNotification } from '../../contexts/NotificationContext';
import { messageApi } from '../../api/messageApi';
import { formatDate, formatRelativeTime } from '../../utils/formatDate';
import Pagination from '../../components/common/Pagination';
import FormInput from '../../components/common/FormInput';
import { SkeletonLoader } from '../../components/common/Loader';
import {
  EnvelopeIcon,
  UserIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  EyeIcon,
  CheckIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';

const StudentMessages = () => {
  const { language } = useTheme();
  const { showError, showSuccess } = useNotification();
  const [searchParams, setSearchParams] = useSearchParams();

  const [messages, setMessages] = useState([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pages: 1,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    isRead: searchParams.get('isRead') || '',
  });

  useEffect(() => {
    fetchMessages();
  }, [searchParams]);

  const fetchMessages = async (page = 1) => {
    try {
      setLoading(true);

      const params = {
        page,
        limit: 15,
        ...Object.fromEntries(
          Object.entries(filters).filter(([_, value]) => value)
        ),
      };

      // Get messages where the student is the recipient (teacher replies)
      const response = await messageApi.getStudentInbox(params);
      setMessages(response.data);
      setPagination(response.pagination);
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === 'ar'
            ? 'فشل في تحميل الرسائل'
            : 'Failed to load messages')
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const applyFilters = () => {
    const newSearchParams = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) newSearchParams.set(key, value);
    });
    setSearchParams(newSearchParams);
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      isRead: '',
    });
    setSearchParams({});
  };

  const handleMarkAsRead = async (messageId) => {
    try {
      await messageApi.markAsRead(messageId);
      setMessages(prev =>
        prev.map(msg =>
          msg._id === messageId ? { ...msg, isRead: true, readAt: new Date() } : msg
        )
      );
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === 'ar' ? 'فشل في تحديث الرسالة' : 'Failed to update message')
      );
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (window.confirm(
      language === 'ar' 
        ? 'هل أنت متأكد من حذف هذه الرسالة؟'
        : 'Are you sure you want to delete this message?'
    )) {
      try {
        await messageApi.deleteMessage(messageId);
        showSuccess(
          language === 'ar' ? 'تم حذف الرسالة بنجاح' : 'Message deleted successfully'
        );
        fetchMessages(pagination.current);
      } catch (error) {
        showError(
          error.response?.data?.message ||
            (language === 'ar' ? 'فشل في حذف الرسالة' : 'Failed to delete message')
        );
      }
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {language === 'ar' ? 'رسائل المعلمين' : 'Teacher Messages'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {language === 'ar'
              ? 'ردود المعلمين على رسائلك'
              : 'Teacher replies to your messages'}
          </p>
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className="mt-4 sm:mt-0 btn-outline flex items-center"
        >
          <FunnelIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
          {language === 'ar' ? 'تصفية' : 'Filter'}
        </button>
      </div>

      {/* Search and Filters */}
      <div className="space-y-4 mb-8">
        {/* Search Bar */}
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 rtl:left-auto rtl:right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            name="search"
            value={filters.search}
            onChange={handleFilterChange}
            placeholder={
              language === 'ar' ? 'البحث في الرسائل...' : 'Search messages...'
            }
            className="form-input pl-10 rtl:pl-3 rtl:pr-10 w-full"
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                applyFilters();
              }
            }}
          />
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="card p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <FormInput
                label={language === 'ar' ? 'حالة القراءة' : 'Read Status'}
                type="select"
                name="isRead"
                value={filters.isRead}
                onChange={handleFilterChange}
                options={[
                  { value: '', label: language === 'ar' ? 'الكل' : 'All' },
                  { value: 'false', label: language === 'ar' ? 'غير مقروءة' : 'Unread' },
                  { value: 'true', label: language === 'ar' ? 'مقروءة' : 'Read' },
                ]}
              />

              <div className="flex items-end space-x-2 rtl:space-x-reverse">
                <button onClick={applyFilters} className="btn-primary flex-1">
                  {language === 'ar' ? 'تطبيق' : 'Apply'}
                </button>
                <button onClick={clearFilters} className="btn-outline px-3">
                  {language === 'ar' ? 'مسح' : 'Clear'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Messages List */}
      <div className="card">
        {loading ? (
          <div className="p-6 space-y-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <SkeletonLoader key={index} lines={3} />
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-12">
            <EnvelopeIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              {language === 'ar' ? 'لا توجد رسائل' : 'No messages found'}
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              {language === 'ar'
                ? 'لم تتلق أي ردود من المعلمين بعد'
                : 'You haven\'t received any replies from teachers yet'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {messages.map((message) => (
              <div
                key={message._id}
                className={`p-6 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200 ${
                  !message.isRead ? 'bg-green-50 dark:bg-green-900/10' : ''
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 rtl:space-x-reverse mb-2">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                        {message.subject}
                      </h3>
                      {!message.isRead && (
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      )}
                      {message.isReply && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300">
                          {language === 'ar' ? 'رد' : 'Reply'}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center space-x-4 rtl:space-x-reverse mb-2">
                      <div className="flex items-center space-x-2 rtl:space-x-reverse">
                        {message.sender?.profileImage ? (
                          <img
                            src={message.sender.profileImage}
                            alt={`${message.sender.firstName} ${message.sender.lastName}`}
                            className="w-6 h-6 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-6 h-6 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                            <UserIcon className="w-4 h-4 text-gray-400" />
                          </div>
                        )}
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          <strong>{language === 'ar' ? 'من:' : 'From:'}</strong>{' '}
                          {message.sender?.firstName} {message.sender?.lastName}
                        </span>
                      </div>
                    </div>

                    <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2 mb-2">
                      {message.message}
                    </p>

                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {formatRelativeTime(message.createdAt, language)}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 rtl:space-x-reverse ml-4 rtl:ml-0 rtl:mr-4">
                    {!message.isRead && (
                      <button
                        onClick={() => handleMarkAsRead(message._id)}
                        className="p-2 text-gray-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors duration-200"
                        title={language === 'ar' ? 'تحديد كمقروءة' : 'Mark as read'}
                      >
                        <CheckIcon className="w-4 h-4" />
                      </button>
                    )}

                    <button
                      onClick={() => handleDeleteMessage(message._id)}
                      className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors duration-200"
                      title={language === 'ar' ? 'حذف' : 'Delete'}
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="mt-8">
          <Pagination
            currentPage={pagination.current}
            totalPages={pagination.pages}
            totalItems={pagination.total}
            itemsPerPage={15}
            onPageChange={(page) => fetchMessages(page)}
          />
        </div>
      )}
    </div>
  );
};

export default StudentMessages;