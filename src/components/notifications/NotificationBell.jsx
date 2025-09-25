import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { useNotification } from '../../contexts/NotificationContext';
import {
  BellIcon,
  XMarkIcon,
  UserIcon,
  AcademicCapIcon,
  PhoneIcon,
  CreditCardIcon,
  ChatBubbleLeftIcon,
  SpeakerWaveIcon
} from '@heroicons/react/24/outline';

const NotificationBell = ({ className = '' }) => {
  const { language } = useTheme();
  const navigate = useNavigate();
  const { notifications, isConnected, markNotificationAsRead, clearAllNotifications } = useNotification();
  const [isOpen, setIsOpen] = useState(false);

  // Get live notifications only
  const liveNotifications = notifications.filter(n => n.isLive);
  const unreadCount = liveNotifications.filter(n => !n.isRead).length;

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
      case 'direct_message':
      case 'teacher_reply':
        return ChatBubbleLeftIcon;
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
        return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/20';
      case 'project_rejected':
      case 'call_rejected':
      case 'payment_failed':
        return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/20';
      case 'call_reminder':
        return 'text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/20';
      default:
      case 'direct_message':
      case 'teacher_reply':
        return 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/20';
    }
  };

  const handleNotificationClick = (notification) => {
    if (notification.actionUrl) {
      navigate(notification.actionUrl);
    }
    markNotificationAsRead(notification.id);
    setIsOpen(false);
  };

  const formatTime = (timestamp) => {
    const now = new Date();
    const notificationTime = new Date(timestamp);
    const diffInMinutes = Math.floor((now - notificationTime) / (1000 * 60));

    if (diffInMinutes < 1) {
      return language === 'ar' ? 'الآن' : 'now';
    } else if (diffInMinutes < 60) {
      return language === 'ar' ? `منذ ${diffInMinutes} دقيقة` : `${diffInMinutes}m ago`;
    } else if (diffInMinutes < 1440) {
      const hours = Math.floor(diffInMinutes / 60);
      return language === 'ar' ? `منذ ${hours} ساعة` : `${hours}h ago`;
    } else {
      return notificationTime.toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US');
    }
  };

  return (
    <div className={`relative ${className}`}>
      {/* Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200"
        aria-label={language === 'ar' ? 'الإشعارات' : 'Notifications'}
      >
        <BellIcon className="w-5 h-5" />
        
        {/* Unread Count Badge */}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 rtl:-right-auto rtl:-left-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center animate-pulse">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
        
        {/* Connection Status Indicator */}
        <span className={`absolute -bottom-1 -right-1 rtl:-right-auto rtl:-left-1 w-2 h-2 rounded-full ${
          isConnected ? 'bg-green-500' : 'bg-gray-400'
        }`}></span>
      </button>

      {/* Notifications Dropdown */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)}
          />
          
          {/* Dropdown */}
          <div className="absolute right-0 rtl:right-auto rtl:left-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-50">
            {/* Header */}
            <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  {language === 'ar' ? 'الإشعارات' : 'Notifications'}
                </h3>
                <div className="flex items-center space-x-2 rtl:space-x-reverse">
                  <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {isConnected ? (language === 'ar' ? 'مباشر' : 'Live') : (language === 'ar' ? 'غير متصل' : 'Offline')}
                  </span>
                  {liveNotifications.length > 0 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        clearAllNotifications();
                      }}
                      className="text-xs text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300"
                    >
                      {language === 'ar' ? 'مسح الكل' : 'Clear All'}
                    </button>
                  )}
                </div>
              </div>
            </div>
            
            {/* Notifications List */}
            <div className="max-h-80 overflow-y-auto">
              {liveNotifications.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <BellIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {language === 'ar' ? 'لا توجد إشعارات جديدة' : 'No new notifications'}
                  </p>
                </div>
              ) : (
                liveNotifications.slice(0, 10).map((notification) => {
                  const Icon = getNotificationIcon(notification.type);
                  const colorClass = getNotificationColor(notification.type);
                  
                  return (
                    <div
                      key={notification.id}
                      onClick={() => handleNotificationClick(notification)}
                      className="px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer border-b border-gray-100 dark:border-gray-600 last:border-b-0 transition-colors duration-200"
                    >
                      <div className="flex items-start space-x-3 rtl:space-x-reverse">
                        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${colorClass}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                            {notification.titleAr || notification.title}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-1">
                            {notification.messageAr || notification.message}
                          </p>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-400 dark:text-gray-500">
                              {formatTime(notification.timestamp)}
                            </span>
                            {notification.priority === 'high' && (
                              <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            markNotificationAsRead(notification.id);
                          }}
                          className="flex-shrink-0 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                        >
                          <XMarkIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            
            {/* Footer */}
            {liveNotifications.length > 10 && (
              <div className="px-4 py-2 border-t border-gray-200 dark:border-gray-700 text-center">
                <button
                  onClick={() => {
                    navigate('/notifications');
                    setIsOpen(false);
                  }}
                  className="text-sm text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300"
                >
                  {language === 'ar' ? 'عرض جميع الإشعارات' : 'View All Notifications'}
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationBell;