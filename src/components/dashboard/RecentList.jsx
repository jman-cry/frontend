import React from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { formatDate, formatRelativeTime } from '../../utils/formatDate';
import { SkeletonLoader } from '../common/Loader';

const RecentList = ({
  title,
  items = [],
  loading = false,
  emptyMessage,
  viewAllLink,
  renderItem,
  className = ''
}) => {
  const { language } = useTheme();

  const defaultEmptyMessage = language === 'ar' ? 'لا توجد عناصر' : 'No items found';

  if (loading) {
    return (
      <div className={`card ${className}`}>
        <div className="card-header">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
        </div>
        <div className="card-body space-y-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <SkeletonLoader key={index} lines={2} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`card ${className}`}>
      {/* Header */}
      <div className="card-header flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          {title}
        </h3>
        {viewAllLink && items.length > 0 && (
          <Link
            to={viewAllLink}
            className="text-sm text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 font-medium"
          >
            {language === 'ar' ? 'عرض الكل' : 'View All'}
          </Link>
        )}
      </div>

      {/* Content */}
      <div className="card-body">
        {items.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p className="text-gray-500 dark:text-gray-400">
              {emptyMessage || defaultEmptyMessage}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item, index) => (
              <div key={item.id || index}>
                {renderItem ? renderItem(item, index) : (
                  <DefaultItemRenderer item={item} />
                )}
                {index < items.length - 1 && (
                  <hr className="border-gray-200 dark:border-gray-700" />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Default item renderer
const DefaultItemRenderer = ({ item }) => {
  const { language } = useTheme();

  return (
    <div className="flex items-center space-x-3 rtl:space-x-reverse">
      {item.avatar && (
        <img
          src={item.avatar}
          alt={item.title}
          className="w-10 h-10 rounded-full object-cover"
        />
      )}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
          {item.title}
        </p>
        {item.subtitle && (
          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
            {item.subtitle}
          </p>
        )}
      </div>
      {item.timestamp && (
        <div className="text-xs text-gray-400 dark:text-gray-500">
          {formatRelativeTime(item.timestamp, language)}
        </div>
      )}
    </div>
  );
};

// Specialized list components
export const RecentPurchases = ({ purchases, loading, className }) => {
  const { language } = useTheme();

  const renderPurchase = (purchase) => (
    <div className="flex items-center space-x-3 rtl:space-x-reverse">
      <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
        <svg className="w-5 h-5 text-primary-600 dark:text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
          {purchase.itemName || purchase.description}
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {purchase.amount} {language === 'ar' ? 'ر.س' : 'SAR'}
        </p>
      </div>
      <div className="text-xs text-gray-400 dark:text-gray-500">
        {formatRelativeTime(purchase.createdAt, language)}
      </div>
    </div>
  );

  return (
    <RecentList
      title={language === 'ar' ? 'المشتريات الأخيرة' : 'Recent Purchases'}
      items={purchases}
      loading={loading}
      emptyMessage={language === 'ar' ? 'لا توجد مشتريات' : 'No purchases yet'}
      renderItem={renderPurchase}
      className={className}
    />
  );
};

export const RecentUsers = ({ users, loading, className }) => {
  const { language } = useTheme();

  const renderUser = (user) => (
    <div className="flex items-center space-x-3 rtl:space-x-reverse">
      {user.profileImage ? (
        <img
          src={user.profileImage}
          alt={`${user.firstName} ${user.lastName}`}
          className="w-10 h-10 rounded-full object-cover"
        />
      ) : (
        <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
          {user.firstName} {user.lastName}
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {user.role === 'teacher' && (language === 'ar' ? 'معلم' : 'Teacher')}
          {user.role === 'student' && (language === 'ar' ? 'طالب' : 'Student')}
          {user.role === 'admin' && (language === 'ar' ? 'مدير' : 'Admin')}
        </p>
      </div>
      <div className="text-xs text-gray-400 dark:text-gray-500">
        {formatRelativeTime(user.createdAt, language)}
      </div>
    </div>
  );

  return (
    <RecentList
      title={language === 'ar' ? 'المستخدمون الجدد' : 'New Users'}
      items={users}
      loading={loading}
      emptyMessage={language === 'ar' ? 'لا توجد مستخدمون جدد' : 'No new users'}
      viewAllLink="/admin/users"
      renderItem={renderUser}
      className={className}
    />
  );
};

export const RecentProjects = ({ projects, loading, className }) => {
  const { language } = useTheme();

  const renderProject = (project) => (
    <Link
      to={`/projects/${project._id}`}
      className="flex items-center space-x-3 rtl:space-x-reverse hover:bg-gray-50 dark:hover:bg-gray-800 p-2 rounded-lg transition-colors duration-200"
    >
      {project.thumbnail ? (
        <img
          src={project.thumbnail.path}
          alt={project.title}
          className="w-10 h-10 rounded-lg object-cover"
        />
      ) : (
        <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
          <svg className="w-5 h-5 text-primary-600 dark:text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
          {project.title}
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {project.category} • {project.price} {language === 'ar' ? 'ر.س' : 'SAR'}
        </p>
      </div>
      <div className="text-xs text-gray-400 dark:text-gray-500">
        {formatRelativeTime(project.createdAt, language)}
      </div>
    </Link>
  );

  return (
    <RecentList
      title={language === 'ar' ? 'المشاريع الأخيرة' : 'Recent Projects'}
      items={projects}
      loading={loading}
      emptyMessage={language === 'ar' ? 'لا توجد مشاريع' : 'No projects yet'}
      viewAllLink="/projects"
      renderItem={renderProject}
      className={className}
    />
  );
};

export const RecentCalls = ({ calls, loading, className }) => {
  const { language } = useTheme();

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/20';
      case 'ongoing':
        return 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/20';
      case 'pending':
        return 'text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/20';
      case 'cancelled':
        return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/20';
      default:
        return 'text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-900/20';
    }
  };

  const getStatusText = (status) => {
    const statusMap = {
      ar: {
        completed: 'مكتملة',
        ongoing: 'جارية',
        pending: 'قيد الانتظار',
        cancelled: 'ملغية'
      },
      en: {
        completed: 'Completed',
        ongoing: 'Ongoing',
        pending: 'Pending',
        cancelled: 'Cancelled'
      }
    };
    return statusMap[language][status] || status;
  };

  const renderCall = (call) => (
    <div className="flex items-center space-x-3 rtl:space-x-reverse">
      <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
        <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
        </svg>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
          {call.subject}
        </p>
        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(call.status)}`}>
            {getStatusText(call.status)}
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {call.type === 'one-to-one' ? (language === 'ar' ? 'فردية' : '1-on-1') : (language === 'ar' ? 'جماعية' : 'Group')}
          </span>
        </div>
      </div>
      <div className="text-xs text-gray-400 dark:text-gray-500">
        {formatRelativeTime(call.scheduledAt, language)}
      </div>
    </div>
  );

  return (
    <RecentList
      title={language === 'ar' ? 'المكالمات الأخيرة' : 'Recent Calls'}
      items={calls}
      loading={loading}
      emptyMessage={language === 'ar' ? 'لا توجد مكالمات' : 'No calls yet'}
      viewAllLink="/my-calls"
      renderItem={renderCall}
      className={className}
    />
  );
};

export default RecentList;