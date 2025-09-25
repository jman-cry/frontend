import React from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import {
  ExclamationTriangleIcon,
  XCircleIcon,
  InformationCircleIcon,
  CheckCircleIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

const ErrorMessage = ({ 
  type = 'error', 
  title, 
  message, 
  onClose, 
  actions,
  className = '' 
}) => {
  const { language } = useTheme();

  const types = {
    error: {
      icon: XCircleIcon,
      bgColor: 'bg-red-50 dark:bg-red-900/20',
      borderColor: 'border-red-200 dark:border-red-800',
      iconColor: 'text-red-400',
      titleColor: 'text-red-800 dark:text-red-200',
      textColor: 'text-red-700 dark:text-red-300'
    },
    warning: {
      icon: ExclamationTriangleIcon,
      bgColor: 'bg-yellow-50 dark:bg-yellow-900/20',
      borderColor: 'border-yellow-200 dark:border-yellow-800',
      iconColor: 'text-yellow-400',
      titleColor: 'text-yellow-800 dark:text-yellow-200',
      textColor: 'text-yellow-700 dark:text-yellow-300'
    },
    info: {
      icon: InformationCircleIcon,
      bgColor: 'bg-blue-50 dark:bg-blue-900/20',
      borderColor: 'border-blue-200 dark:border-blue-800',
      iconColor: 'text-blue-400',
      titleColor: 'text-blue-800 dark:text-blue-200',
      textColor: 'text-blue-700 dark:text-blue-300'
    },
    success: {
      icon: CheckCircleIcon,
      bgColor: 'bg-green-50 dark:bg-green-900/20',
      borderColor: 'border-green-200 dark:border-green-800',
      iconColor: 'text-green-400',
      titleColor: 'text-green-800 dark:text-green-200',
      textColor: 'text-green-700 dark:text-green-300'
    }
  };

  const config = types[type];
  const Icon = config.icon;

  const defaultTitles = {
    ar: {
      error: 'خطأ',
      warning: 'تحذير',
      info: 'معلومات',
      success: 'نجح'
    },
    en: {
      error: 'Error',
      warning: 'Warning',
      info: 'Information',
      success: 'Success'
    }
  };

  const displayTitle = title || defaultTitles[language][type];

  return (
    <div className={`
      rounded-lg border p-4 ${config.bgColor} ${config.borderColor} ${className}
    `}>
      <div className="flex">
        <div className="flex-shrink-0">
          <Icon className={`h-5 w-5 ${config.iconColor}`} />
        </div>
        
        <div className="ml-3 rtl:ml-0 rtl:mr-3 flex-1">
          {displayTitle && (
            <h3 className={`text-sm font-medium ${config.titleColor} mb-1`}>
              {displayTitle}
            </h3>
          )}
          
          {message && (
            <div className={`text-sm ${config.textColor}`}>
              {typeof message === 'string' ? (
                <p>{message}</p>
              ) : (
                message
              )}
            </div>
          )}

          {actions && (
            <div className="mt-4">
              <div className="flex space-x-2 rtl:space-x-reverse">
                {actions}
              </div>
            </div>
          )}
        </div>

        {onClose && (
          <div className="ml-auto rtl:ml-0 rtl:mr-auto pl-3 rtl:pl-0 rtl:pr-3">
            <div className="-mx-1.5 -my-1.5">
              <button
                onClick={onClose}
                className={`
                  inline-flex rounded-md p-1.5 focus:outline-none focus:ring-2 focus:ring-offset-2
                  ${config.textColor} hover:${config.bgColor}
                `}
              >
                <span className="sr-only">
                  {language === 'ar' ? 'إغلاق' : 'Dismiss'}
                </span>
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Specialized error components
export const NetworkError = ({ onRetry, className }) => {
  const { language } = useTheme();
  
  return (
    <ErrorMessage
      type="error"
      title={language === 'ar' ? 'خطأ في الاتصال' : 'Connection Error'}
      message={language === 'ar' 
        ? 'تعذر الاتصال بالخادم. يرجى التحقق من اتصال الإنترنت والمحاولة مرة أخرى.'
        : 'Unable to connect to the server. Please check your internet connection and try again.'
      }
      actions={onRetry && (
        <button
          onClick={onRetry}
          className="btn-outline btn-sm text-red-600 border-red-300 hover:bg-red-50"
        >
          {language === 'ar' ? 'إعادة المحاولة' : 'Retry'}
        </button>
      )}
      className={className}
    />
  );
};

export const ValidationError = ({ errors, className }) => {
  const { language } = useTheme();
  
  return (
    <ErrorMessage
      type="error"
      title={language === 'ar' ? 'خطأ في البيانات' : 'Validation Error'}
      message={
        <ul className="list-disc list-inside space-y-1">
          {Array.isArray(errors) ? errors.map((error, index) => (
            <li key={index}>{error}</li>
          )) : (
            <li>{errors}</li>
          )}
        </ul>
      }
      className={className}
    />
  );
};

export const NotFoundError = ({ resource, className }) => {
  const { language } = useTheme();
  
  return (
    <ErrorMessage
      type="warning"
      title={language === 'ar' ? 'غير موجود' : 'Not Found'}
      message={language === 'ar' 
        ? `${resource || 'المورد المطلوب'} غير موجود أو تم حذفه.`
        : `The requested ${resource || 'resource'} was not found or has been deleted.`
      }
      className={className}
    />
  );
};

export const PermissionError = ({ className }) => {
  const { language } = useTheme();
  
  return (
    <ErrorMessage
      type="warning"
      title={language === 'ar' ? 'غير مصرح' : 'Access Denied'}
      message={language === 'ar' 
        ? 'ليس لديك صلاحية للوصول إلى هذا المحتوى.'
        : 'You do not have permission to access this content.'
      }
      className={className}
    />
  );
};

export default ErrorMessage;