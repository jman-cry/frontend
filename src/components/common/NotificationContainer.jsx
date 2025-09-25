import React from 'react';
import { useNotification } from '../../contexts/NotificationContext';
import { useTheme } from '../../contexts/ThemeContext';
import {
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  XMarkIcon,
  BellIcon,
  UserIcon,
  AcademicCapIcon,
  PhoneIcon
} from '@heroicons/react/24/outline';

const NotificationContainer = () => {
  const { notifications, removeNotification, markNotificationAsRead } = useNotification();
  const { direction } = useTheme();

  if (notifications.length === 0) return null;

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
      case 'success':
        return CheckCircleIcon;
      case 'error':
        return XCircleIcon;
      case 'warning':
        return ExclamationTriangleIcon;
      default:
        return BellIcon;
    }
  };
  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return CheckCircleIcon;
      case 'error':
        return XCircleIcon;
      case 'warning':
        return ExclamationTriangleIcon;
      default:
        return InformationCircleIcon;
    }
  };

  const getStyles = (type) => {
    switch (type) {
      case 'success':
      case 'project_approved':
      case 'friend_accepted':
      case 'call_accepted':
      case 'payment_success':
        return {
          bg: 'bg-green-50 dark:bg-green-900/20',
          border: 'border-green-200 dark:border-green-800',
          icon: 'text-green-400',
          text: 'text-green-800 dark:text-green-200'
        };
      case 'error':
      case 'project_rejected':
      case 'call_rejected':
      case 'payment_failed':
        return {
          bg: 'bg-red-50 dark:bg-red-900/20',
          border: 'border-red-200 dark:border-red-800',
          icon: 'text-red-400',
          text: 'text-red-800 dark:text-red-200'
        };
      case 'warning':
      case 'call_reminder':
        return {
          bg: 'bg-yellow-50 dark:bg-yellow-900/20',
          border: 'border-yellow-200 dark:border-yellow-800',
          icon: 'text-yellow-400',
          text: 'text-yellow-800 dark:text-yellow-200'
        };
      case 'friend_request':
      case 'call_request':
      case 'direct_message':
      case 'teacher_reply':
      case 'contact_response':
      case 'system_announcement':
      default:
        return {
          bg: 'bg-blue-50 dark:bg-blue-900/20',
          border: 'border-blue-200 dark:border-blue-800',
          icon: 'text-blue-400',
          text: 'text-blue-800 dark:text-blue-200'
        };
    }
  };

  const handleNotificationClick = (notification) => {
    if (notification.actionUrl) {
      window.location.href = notification.actionUrl;
    }
    
    if (notification.isLive) {
      markNotificationAsRead(notification.id);
    } else {
      removeNotification(notification.id);
    }
  };
  return (
    <div className={`
      fixed top-4 z-50 w-full max-w-sm mx-auto px-4
      ${direction === 'rtl' ? 'left-4' : 'right-4'}
    `}>
      <div className="space-y-2">
        {notifications.map((notification) => {
          const Icon = notification.isLive ? getNotificationIcon(notification.type) : getIcon(notification.type);
          const styles = getStyles(notification.type);

          return (
            <div
              key={notification.id}
              className={`
                ${styles.bg} ${styles.border} border rounded-lg p-4 shadow-lg
                transform transition-all duration-300 ease-in-out
                animate-slide-down cursor-pointer hover:shadow-xl
                ${notification.isLive ? 'ring-2 ring-primary-200 dark:ring-primary-800' : ''}
              `}
              onClick={() => handleNotificationClick(notification)}
            >
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <Icon className={`h-5 w-5 ${styles.icon}`} />
                </div>
                
                <div className="ml-3 rtl:ml-0 rtl:mr-3 flex-1">
                  {(notification.title || notification.titleAr) && (
                    <h4 className={`text-sm font-medium ${styles.text} mb-1`}>
                      {notification.titleAr || notification.title}
                    </h4>
                  )}
                  
                  <p className={`text-sm ${styles.text}`}>
                    {notification.messageAr || notification.message}
                  </p>
                  
                  {notification.isLive && (
                    <div className="mt-2 flex items-center">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-2 rtl:mr-0 rtl:ml-2"></div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(notification.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  )}
                </div>

                <div className="ml-4 rtl:ml-0 rtl:mr-4 flex-shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (notification.isLive) {
                        markNotificationAsRead(notification.id);
                      } else {
                        removeNotification(notification.id);
                      }
                    }}
                    className={`
                      inline-flex rounded-md p-1.5 focus:outline-none focus:ring-2 focus:ring-offset-2
                      ${styles.text} hover:${styles.bg}
                    `}
                  >
                    <span className="sr-only">Dismiss</span>
                    <XMarkIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export { NotificationContainer };