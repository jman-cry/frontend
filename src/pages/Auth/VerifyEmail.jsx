import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { useNotification } from '../../contexts/NotificationContext';
import { authApi } from '../../api/authApi';
import Loader from '../../components/common/Loader';
import {
  CheckCircleIcon,
  XCircleIcon,
  EnvelopeIcon
} from '@heroicons/react/24/outline';

const VerifyEmail = () => {
  const { token } = useParams();
  const { language } = useTheme();
  const { showError, showSuccess } = useNotification();
  
  const [status, setStatus] = useState('verifying'); // 'verifying', 'success', 'error'
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        await authApi.verifyEmail(token);
        setStatus('success');
        showSuccess(language === 'ar' ? 'تم تأكيد البريد الإلكتروني بنجاح' : 'Email verified successfully');
      } catch (error) {
        setStatus('error');
        const errorMessage = error.response?.data?.message || 
          (language === 'ar' ? 'فشل في تأكيد البريد الإلكتروني' : 'Email verification failed');
        setMessage(errorMessage);
        showError(errorMessage);
      }
    };

    if (token) {
      verifyEmail();
    } else {
      setStatus('error');
      setMessage(language === 'ar' ? 'رمز التحقق غير صحيح' : 'Invalid verification token');
    }
  }, [token, language, showError, showSuccess]);

  const renderContent = () => {
    switch (status) {
      case 'verifying':
        return (
          <div className="text-center">
            <Loader size="lg" text={language === 'ar' ? 'جاري التحقق من البريد الإلكتروني...' : 'Verifying email address...'} />
          </div>
        );

      case 'success':
        return (
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircleIcon className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
            
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              {language === 'ar' ? 'تم التحقق بنجاح!' : 'Email Verified!'}
            </h2>
            
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              {language === 'ar' 
                ? 'تم تأكيد بريدك الإلكتروني بنجاح. يمكنك الآن الوصول إلى جميع ميزات المنصة.'
                : 'Your email has been successfully verified. You can now access all platform features.'
              }
            </p>
            
            <div className="space-y-4">
              <Link
                to="/dashboard"
                className="w-full btn-primary"
              >
                {language === 'ar' ? 'الذهاب للوحة التحكم' : 'Go to Dashboard'}
              </Link>
              
              <Link
                to="/projects"
                className="w-full btn-outline"
              >
                {language === 'ar' ? 'تصفح المشاريع' : 'Browse Projects'}
              </Link>
            </div>
          </div>
        );

      case 'error':
        return (
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <XCircleIcon className="w-8 h-8 text-red-600 dark:text-red-400" />
            </div>
            
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              {language === 'ar' ? 'فشل في التحقق' : 'Verification Failed'}
            </h2>
            
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              {message || (language === 'ar' 
                ? 'رابط التحقق غير صحيح أو منتهي الصلاحية.'
                : 'The verification link is invalid or has expired.'
              )}
            </p>
            
            <div className="space-y-4">
              <Link
                to="/login"
                className="w-full btn-primary"
              >
                {language === 'ar' ? 'تسجيل الدخول' : 'Sign In'}
              </Link>
              
              <Link
                to="/register"
                className="w-full btn-outline"
              >
                {language === 'ar' ? 'إنشاء حساب جديد' : 'Create New Account'}
              </Link>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white dark:bg-gray-800 py-8 px-4 shadow-lg sm:rounded-xl sm:px-10">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center mx-auto mb-4">
              <EnvelopeIcon className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
              {language === 'ar' ? 'تأكيد البريد الإلكتروني' : 'Email Verification'}
            </h1>
          </div>

          {renderContent()}

          {/* Saudi Branding */}
          <div className="mt-8 text-center">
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

export default VerifyEmail;