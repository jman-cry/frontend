import React, { useState, useEffect } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { useNotification } from '../../contexts/NotificationContext';
import { formatDate } from '../../utils/formatDate';
import {
  BellIcon,
  UserIcon,
  AcademicCapIcon,
  PhoneIcon,
  CreditCardIcon,
  ChatBubbleLeftIcon,
  SpeakerWaveIcon,
  CheckIcon,
  XMarkIcon,
  FunnelIcon
} from '@heroicons/react/24/outline';

const NotificationCenter = () => {
  const { language } = useTheme();
  const { notifications, isConnected, markNotificationAsRead, clearAllNotifications } = useNotification();
  const [filter, setFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  // Get live notifications only
  const liveNotifications = notifications.filter(n => n.isLive);
  
  const filteredNotifications = liveNotifications.filter(notification => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !notification.isRead;
    if (filter === 'read') return notification.isRead;
    return notification.type === filter;
  });

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'project_approved':
      case 'project_rejected':
      case 'project_purchased':
        return AcademicCapIcon;
      case 'friend_request':
      case 'friend_accepted':
        return UserIcon;
      case 'call_request':
      case 'call_accepted':
      case 'call_rejected':
        return PhoneIcon;
      case 'payment_success':
      case 'payment_failed':
        return CreditCardIcon;
      case 'contact_response':
        return ChatBubbleLeftIcon;
      case 'system_announcement':
        return SpeakerWaveIcon;
      default:
        return BellIcon;
    }
  };

  const getNotificationColor = (type) => {
    switch (type) {
      case 'project_approved':
      case 'friend_accepted':
      case 'call_accepted':
      case 'payment_success':
        return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/20 border-green-200 dark:border-green-800';
      case 'project_rejected':
      case 'call_rejected':
      case 'payment_failed':
        return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/20 border-red-200 dark:border-red-800';
      case 'call_reminder':
        return 'text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800';
      default:
        return 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800';
    }
  };

  const handleNotificationClick = (notification) => {
    if (notification.actionUrl) {
      window.location.href = notification.actionUrl;
    }
    markNotificationAsRead(notification.id);
  };

  const markAllAsRead = () => {
    liveNotifications.forEach(notification => {
      if (!notification.isRead) {
        markNotificationAsRead(notification.id);
      }
    });
  };

  const filterOptions = [
    { value: 'all', label: language === 'ar' ? 'جميع الإشعارات' : 'All Notifications' },
    { value: 'unread', label: language === 'ar' ? 'غير مقروءة' : 'Unread' },
    { value: 'read', label: language === 'ar' ? 'مقروءة' : 'Read' },
    { value: 'project_approved', label: language === 'ar' ? 'اعتماد المشاريع' : 'Project Approvals' },
    { value: 'friend_request', label: language === 'ar' ? 'طلبات الصداقة' : 'Friend Requests' },
    { value: 'call_request', label: language === 'ar' ? 'طلبات المكالمات' : 'Call Requests' },
    { value: 'payment_success', label: language === 'ar' ? 'المدفوعات' : 'Payments' },
  ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {language === 'ar' ? 'مركز الإشعارات' : 'Notification Center'}
          </h1>
          <div className="flex items-center space-x-2 rtl:space-x-reverse mt-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              {isConnected 
                ? (language === 'ar' ? 'متصل - الإشعارات المباشرة نشطة' : 'Connected - Live notifications active')
                : (language === 'ar' ? 'غير متصل - الإشعارات المباشرة معطلة' : 'Disconnected - Live notifications disabled')
              }
            </p>
          </div>
        </div>

        <div className="mt-4 sm:mt-0 flex space-x-3 rtl:space-x-reverse">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn-outline flex items-center"
          >
            <FunnelIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
            {language === 'ar' ? 'تصفية' : 'Filter'}
          </button>
          
          {liveNotifications.some(n => !n.isRead) && (
            <button
              onClick={markAllAsRead}
              className="btn-primary flex items-center"
            >
              <CheckIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
              {language === 'ar' ? 'تحديد الكل كمقروء' : 'Mark All as Read'}
            </button>
          )}
          
          <button
            onClick={clearAllNotifications}
            className="btn-danger flex items-center"
          >
            <XMarkIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
            {language === 'ar' ? 'مسح الكل' : 'Clear All'}
          </button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="card p-6 mb-8">
          <div className="flex flex-wrap gap-2">
            {filterOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setFilter(option.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                  filter === option.value
                    ? 'bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Notifications List */}
      <div className="space-y-4">
        {filteredNotifications.length === 0 ? (
          <div className="text-center py-16">
            <BellIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              {language === 'ar' ? 'لا توجد إشعارات' : 'No notifications'}
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              {filter === 'unread' 
                ? (language === 'ar' ? 'جميع الإشعارات مقروءة' : 'All notifications are read')
                : (language === 'ar' ? 'لا توجد إشعارات لعرضها' : 'No notifications to display')
              }
            </p>
          </div>
        ) : (
          filteredNotifications.map((notification) => {
            const Icon = getNotificationIcon(notification.type);
            const colorClass = getNotificationColor(notification.type);
            
            return (
              <div
                key={notification.id}
                onClick={() => handleNotificationClick(notification)}
                className={`
                  card p-6 cursor-pointer hover:shadow-md transition-all duration-200
                  ${!notification.isRead ? 'ring-2 ring-primary-200 dark:ring-primary-800' : ''}
                `}
              >
                <div className="flex items-start space-x-4 rtl:space-x-reverse">
                  <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${colorClass}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                          {notification.titleAr || notification.title}
                        </h4>
                        <p className="text-gray-600 dark:text-gray-400 mb-2">
                          {notification.messageAr || notification.message}
                        </p>
                        <div className="flex items-center space-x-4 rtl:space-x-reverse text-sm text-gray-500 dark:text-gray-400">
                          <span>
                            {formatDate(notification.timestamp, { language, format: 'datetime' })}
                          </span>
                          {notification.priority === 'high' && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300">
                              {language === 'ar' ? 'عاجل' : 'High Priority'}
                            </span>
                          )}
                          {!notification.isRead && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300">
                              {language === 'ar' ? 'جديد' : 'New'}
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          markNotificationAsRead(notification.id);
                        }}
                        className="flex-shrink-0 p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors duration-200"
                      >
                        <XMarkIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default NotificationCenter;