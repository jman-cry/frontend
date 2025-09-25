import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { useNotification } from '../../contexts/NotificationContext';
import { messageApi } from '../../api/messageApi';
import { formatDate, formatRelativeTime } from '../../utils/formatDate';
import Pagination from '../../components/common/Pagination';
import FormInput from '../../components/common/FormInput';
import Modal from '../../components/common/Modal';
import { SkeletonLoader } from '../../components/common/Loader';
import {
  EnvelopeIcon,
  ChatBubbleLeftRightIcon,
  UserIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  EyeIcon,
  ArrowUturnLeftIcon,
  TrashIcon,
  CheckIcon,
  ExclamationCircleIcon,
} from '@heroicons/react/24/outline';

const MyMessages = () => {
  const { language } = useTheme();
  const { showError, showSuccess } = useNotification();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [messages, setMessages] = useState([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pages: 1,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [replySubject, setReplySubject] = useState('');
  const [replying, setReplying] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    isRead: searchParams.get('isRead') || '',
    priority: searchParams.get('priority') || '',
    senderId: searchParams.get('senderId') || '',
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

      const response = await messageApi.getInbox(params);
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
      priority: '',
      senderId: '',
    });
    setSearchParams({});
  };

  const handleViewMessage = async (message) => {
    setSelectedMessage(message);
    setShowMessageModal(true);

    // Mark as read if not already read
    if (!message.isRead) {
      try {
        await messageApi.markAsRead(message._id);
        setMessages(prev =>
          prev.map(msg =>
            msg._id === message._id ? { ...msg, isRead: true, readAt: new Date() } : msg
          )
        );
      } catch (error) {
        console.error('Failed to mark message as read:', error);
      }
    }
  };

  const handleReply = (message) => {
    setSelectedMessage(message);
    setReplySubject(`Re: ${message.subject}`);
    setReplyText('');
    setShowReplyModal(true);
  };

  const handleSubmitReply = async () => {
    if (!replySubject.trim() || !replyText.trim()) {
      showError(
        language === 'ar' 
          ? 'يرجى ملء جميع الحقول المطلوبة' 
          : 'Please fill in all required fields'
      );
      return;
    }

    try {
      setReplying(true);

      await messageApi.replyToMessage({
        studentId: selectedMessage.sender._id,
        subject: replySubject.trim(),
        message: replyText.trim(),
        originalMessageId: selectedMessage._id,
      });

      showSuccess(
        language === 'ar' ? 'تم إرسال الرد بنجاح' : 'Reply sent successfully'
      );

      setShowReplyModal(false);
      setSelectedMessage(null);
      setReplySubject('');
      setReplyText('');
      fetchMessages(pagination.current);
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === 'ar' ? 'فشل في إرسال الرد' : 'Failed to send reply')
      );
    } finally {
      setReplying(false);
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

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300';
      case 'low':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300';
    }
  };

  const priorityOptions = [
    { value: '', label: language === 'ar' ? 'جميع الأولويات' : 'All Priorities' },
    { value: 'high', label: language === 'ar' ? 'عالية' : 'High' },
    { value: 'medium', label: language === 'ar' ? 'متوسطة' : 'Medium' },
    { value: 'low', label: language === 'ar' ? 'منخفضة' : 'Low' },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {language === 'ar' ? 'رسائلي' : 'My Messages'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {language === 'ar'
              ? 'رسائل مباشرة من الطلاب'
              : 'Direct messages from students'}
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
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

              <FormInput
                label={language === 'ar' ? 'الأولوية' : 'Priority'}
                type="select"
                name="priority"
                value={filters.priority}
                onChange={handleFilterChange}
                options={priorityOptions}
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
                ? 'لم تتلق أي رسائل من الطلاب بعد'
                : 'You haven\'t received any messages from students yet'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {messages.map((message) => (
              <div
                key={message._id}
                className={`p-6 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200 ${
                  !message.isRead ? 'bg-blue-50 dark:bg-blue-900/10' : ''
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 rtl:space-x-reverse mb-2">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                        {message.subject}
                      </h3>
                      {!message.isRead && (
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      )}
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(
                          message.priority
                        )}`}
                      >
                        {priorityOptions.find(
                          (opt) => opt.value === message.priority
                        )?.label || message.priority}
                      </span>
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
                    <button
                      onClick={() => handleViewMessage(message)}
                      className="p-2 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors duration-200"
                      title={language === 'ar' ? 'عرض' : 'View'}
                    >
                      <EyeIcon className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleReply(message)}
                      className="p-2 text-gray-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors duration-200"
                      title={language === 'ar' ? 'رد' : 'Reply'}
                    >
                      <ArrowUturnLeftIcon className="w-4 h-4" />
                    </button>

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

      {/* View Message Modal */}
      <Modal
        isOpen={showMessageModal}
        onClose={() => {
          setShowMessageModal(false);
          setSelectedMessage(null);
        }}
        title={language === 'ar' ? 'تفاصيل الرسالة' : 'Message Details'}
        size="lg"
      >
        {selectedMessage && (
          <div className="space-y-6">
            <div className="flex items-center space-x-3 rtl:space-x-reverse">
              {selectedMessage.sender?.profileImage ? (
                <img
                  src={selectedMessage.sender.profileImage}
                  alt={`${selectedMessage.sender.firstName} ${selectedMessage.sender.lastName}`}
                  className="w-12 h-12 rounded-full object-cover"
                />
              ) : (
                <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                  <UserIcon className="w-6 h-6 text-gray-400" />
                </div>
              )}
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white">
                  {selectedMessage.sender?.firstName} {selectedMessage.sender?.lastName}
                </h4>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {selectedMessage.sender?.email}
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  {formatDate(selectedMessage.createdAt, { language, format: 'datetime' })}
                </p>
              </div>
            </div>

            <div>
              <label className="form-label">
                {language === 'ar' ? 'الموضوع' : 'Subject'}
              </label>
              <p className="text-gray-900 dark:text-white font-medium">
                {selectedMessage.subject}
              </p>
            </div>

            <div>
              <label className="form-label">
                {language === 'ar' ? 'الرسالة' : 'Message'}
              </label>
              <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                <p className="text-gray-900 dark:text-white whitespace-pre-wrap">
                  {selectedMessage.message}
                </p>
              </div>
            </div>

            <div className="flex justify-end space-x-4 rtl:space-x-reverse">
              <button
                onClick={() => {
                  setShowMessageModal(false);
                  handleReply(selectedMessage);
                }}
                className="btn-primary flex items-center"
              >
                <ArrowUturnLeftIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                {language === 'ar' ? 'رد على الرسالة' : 'Reply to Message'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Reply Modal */}
      <Modal
        isOpen={showReplyModal}
        onClose={() => {
          setShowReplyModal(false);
          setSelectedMessage(null);
          setReplySubject('');
          setReplyText('');
        }}
        title={language === 'ar' ? 'الرد على الرسالة' : 'Reply to Message'}
        size="lg"
      >
        {selectedMessage && (
          <div className="space-y-6">
            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                {language === 'ar' ? 'الرسالة الأصلية:' : 'Original Message:'}
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                <strong>{language === 'ar' ? 'من:' : 'From:'}</strong>{' '}
                {selectedMessage.sender?.firstName} {selectedMessage.sender?.lastName}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                <strong>{language === 'ar' ? 'الموضوع:' : 'Subject:'}</strong>{' '}
                {selectedMessage.subject}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 line-clamp-3">
                {selectedMessage.message}
              </p>
            </div>

            <FormInput
              label={language === 'ar' ? 'موضوع الرد' : 'Reply Subject'}
              type="text"
              value={replySubject}
              onChange={(e) => setReplySubject(e.target.value)}
              placeholder={language === 'ar' ? 'موضوع الرد' : 'Reply subject'}
              required
              disabled={replying}
            />

            <FormInput
              label={language === 'ar' ? 'ردك' : 'Your Reply'}
              type="textarea"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={
                language === 'ar'
                  ? 'اكتب ردك هنا...'
                  : 'Write your reply here...'
              }
              rows={6}
              required
              disabled={replying}
            />

            <div className="flex justify-end space-x-4 rtl:space-x-reverse">
              <button
                onClick={() => {
                  setShowReplyModal(false);
                  setSelectedMessage(null);
                  setReplySubject('');
                  setReplyText('');
                }}
                disabled={replying}
                className="btn-outline"
              >
                {language === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>

              <button
                onClick={handleSubmitReply}
                disabled={replying || !replySubject.trim() || !replyText.trim()}
                className="btn-primary flex items-center"
              >
                {replying && (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2 rtl:mr-0 rtl:ml-2"></div>
                )}
                <ArrowUturnLeftIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                {language === 'ar' ? 'إرسال الرد' : 'Send Reply'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default MyMessages;