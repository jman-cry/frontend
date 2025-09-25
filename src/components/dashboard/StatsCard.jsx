import React from 'react';
import { useTheme } from '../../contexts/ThemeContext';

const StatsCard = ({
  title,
  value,
  change,
  changeType = 'increase',
  icon: Icon,
  color = 'primary',
  loading = false,
  onClick,
  className = ''
}) => {
  const { language } = useTheme();

  const colorClasses = {
    primary: {
      bg: 'bg-primary-50 dark:bg-primary-900/20',
      icon: 'text-primary-600 dark:text-primary-400',
      border: 'border-primary-200 dark:border-primary-800'
    },
    success: {
      bg: 'bg-green-50 dark:bg-green-900/20',
      icon: 'text-green-600 dark:text-green-400',
      border: 'border-green-200 dark:border-green-800'
    },
    warning: {
      bg: 'bg-yellow-50 dark:bg-yellow-900/20',
      icon: 'text-yellow-600 dark:text-yellow-400',
      border: 'border-yellow-200 dark:border-yellow-800'
    },
    danger: {
      bg: 'bg-red-50 dark:bg-red-900/20',
      icon: 'text-red-600 dark:text-red-400',
      border: 'border-red-200 dark:border-red-800'
    },
    info: {
      bg: 'bg-blue-50 dark:bg-blue-900/20',
      icon: 'text-blue-600 dark:text-blue-400',
      border: 'border-blue-200 dark:border-blue-800'
    }
  };

  const colors = colorClasses[color];

  const formatValue = (val) => {
    if (typeof val === 'number') {
      if (val >= 1000000) {
        return `${(val / 1000000).toFixed(1)}${language === 'ar' ? 'م' : 'M'}`;
      } else if (val >= 1000) {
        return `${(val / 1000).toFixed(1)}${language === 'ar' ? 'ك' : 'K'}`;
      }
      return val.toLocaleString(language === 'ar' ? 'ar-SA' : 'en-US');
    }
    return val;
  };

  const getChangeIcon = () => {
    if (changeType === 'increase') {
      return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17l9.2-9.2M17 17V7H7" />
        </svg>
      );
    } else {
      return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 7l-9.2 9.2M7 7v10h10" />
        </svg>
      );
    }
  };

  const getChangeColor = () => {
    return changeType === 'increase' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';
  };

  if (loading) {
    return (
      <div className={`card p-6 animate-pulse ${className}`}>
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-2"></div>
            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
          </div>
          <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`
        card p-6 transition-all duration-200 hover:shadow-md
        ${onClick ? 'cursor-pointer hover:scale-105' : ''}
        ${className}
      `}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
            {title}
          </p>
          
          <p className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            {formatValue(value)}
          </p>
          
          {change !== undefined && (
            <div className={`flex items-center text-sm ${getChangeColor()}`}>
              {getChangeIcon()}
              <span className="ml-1 rtl:ml-0 rtl:mr-1">
                {typeof change === 'number' ? `${Math.abs(change)}%` : change}
              </span>
              <span className="text-gray-500 dark:text-gray-400 ml-2 rtl:ml-0 rtl:mr-2">
                {language === 'ar' ? 'من الشهر الماضي' : 'from last month'}
              </span>
            </div>
          )}
        </div>
        
        {Icon && (
          <div className={`p-3 rounded-lg ${colors.bg} ${colors.border} border`}>
            <Icon className={`w-6 h-6 ${colors.icon}`} />
          </div>
        )}
      </div>
    </div>
  );
};

// Specialized stat cards
export const RevenueCard = ({ value, change, loading, onClick }) => {
  const { language } = useTheme();
  
  return (
    <StatsCard
      title={language === 'ar' ? 'إجمالي الإيرادات' : 'Total Revenue'}
      value={`${value} ${language === 'ar' ? 'ر.س' : 'SAR'}`}
      change={change}
      changeType={change >= 0 ? 'increase' : 'decrease'}
      color="success"
      loading={loading}
      onClick={onClick}
      icon={({ className }) => (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
        </svg>
      )}
    />
  );
};

export const UsersCard = ({ value, change, loading, onClick }) => {
  const { language } = useTheme();
  
  return (
    <StatsCard
      title={language === 'ar' ? 'إجمالي المستخدمين' : 'Total Users'}
      value={value}
      change={change}
      changeType={change >= 0 ? 'increase' : 'decrease'}
      color="primary"
      loading={loading}
      onClick={onClick}
      icon={({ className }) => (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
        </svg>
      )}
    />
  );
};

export const ProjectsCard = ({ value, change, loading, onClick }) => {
  const { language } = useTheme();
  
  return (
    <StatsCard
      title={language === 'ar' ? 'المشاريع النشطة' : 'Active Projects'}
      value={value}
      change={change}
      changeType={change >= 0 ? 'increase' : 'decrease'}
      color="info"
      loading={loading}
      onClick={onClick}
      icon={({ className }) => (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      )}
    />
  );
};

export const CallsCard = ({ value, change, loading, onClick }) => {
  const { language } = useTheme();
  
  return (
    <StatsCard
      title={language === 'ar' ? 'المكالمات المكتملة' : 'Completed Calls'}
      value={value}
      change={change}
      changeType={change >= 0 ? 'increase' : 'decrease'}
      color="warning"
      loading={loading}
      onClick={onClick}
      icon={({ className }) => (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
        </svg>
      )}
    />
  );
};

export default StatsCard;