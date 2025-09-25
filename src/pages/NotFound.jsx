import React from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import {
  HomeIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

const NotFound = () => {
  const { language, direction } = useTheme();
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full text-center">
        {/* 404 Illustration */}
        <div className="mb-8">
          <div className="relative">
            {/* Large 404 */}
            <div className="text-8xl md:text-9xl font-bold text-primary-200 dark:text-primary-900 select-none">
              404
            </div>
            
            {/* Warning Icon Overlay */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-20 h-20 bg-yellow-100 dark:bg-yellow-900/20 rounded-full flex items-center justify-center">
                <ExclamationTriangleIcon className="w-10 h-10 text-yellow-600 dark:text-yellow-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {language === 'ar' ? 'الصفحة غير موجودة' : 'Page Not Found'}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              {language === 'ar' 
                ? 'عذراً، الصفحة التي تبحث عنها غير موجودة أو تم نقلها'
                : 'Sorry, the page you are looking for doesn\'t exist or has been moved'
              }
            </p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-4">
            <Link
              to={isAuthenticated ? "/dashboard" : "/"}
              className="w-full btn-primary flex items-center justify-center"
            >
              <HomeIcon className="w-5 h-5 mr-2 rtl:mr-0 rtl:ml-2" />
              {isAuthenticated 
                ? (language === 'ar' ? 'العودة للوحة التحكم' : 'Back to Dashboard')
                : (language === 'ar' ? 'العودة للرئيسية' : 'Back to Home')
              }
            </Link>

            <button
              onClick={() => window.history.back()}
              className="w-full btn-outline flex items-center justify-center"
            >
              {direction === 'rtl' ? (
                <ArrowRightIcon className="w-5 h-5 mr-2 rtl:mr-0 rtl:ml-2" />
              ) : (
                <ArrowLeftIcon className="w-5 h-5 mr-2 rtl:mr-0 rtl:ml-2" />
              )}
              {language === 'ar' ? 'العودة للصفحة السابقة' : 'Go Back'}
            </button>
          </div>

          {/* Help Links */}
          <div className="pt-8 border-t border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              {language === 'ar' ? 'هل تحتاج مساعدة؟' : 'Need help?'}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/projects"
                className="text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 text-sm font-medium"
              >
                {language === 'ar' ? 'تصفح المشاريع' : 'Browse Projects'}
              </Link>
              <Link
                to="/contact"
                className="text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 text-sm font-medium"
              >
                {language === 'ar' ? 'اتصل بنا' : 'Contact Us'}
              </Link>
              <Link
                to="/terms"
                className="text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 text-sm font-medium"
              >
                {language === 'ar' ? 'شروط الخدمة' : 'Terms of Service'}
              </Link>
            </div>
          </div>

          {/* Saudi Branding */}
          <div className="pt-8">
            <div className="flex items-center justify-center space-x-2 rtl:space-x-reverse text-sm text-gray-500 dark:text-gray-400">
              <div className="w-4 h-3 bg-green-600 rounded-sm"></div>
              <div className="w-4 h-3 bg-white border border-gray-300 rounded-sm"></div>
              <span>{language === 'ar' ? 'منصة سعودية' : 'Saudi Platform'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;