import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { useNotification } from '../../contexts/NotificationContext';
import { authApi } from '../../api/authApi';
import FormInput from '../../components/common/FormInput';
import { ButtonLoader } from '../../components/common/Loader';
import {
  LockClosedIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { language } = useTheme();
  const { showError, showSuccess } = useNotification();

  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.password) {
      newErrors.password = language === 'ar' ? 'كلمة المرور الجديدة مطلوبة' : 'New password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = language === 'ar' ? 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' : 'Password must be at least 6 characters';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = language === 'ar' ? 'تأكيد كلمة المرور مطلوب' : 'Password confirmation is required';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = language === 'ar' ? 'كلمات المرور غير متطابقة' : 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsLoading(true);
    
    try {
      await authApi.resetPassword(token, formData.password);
      setIsSuccess(true);
      showSuccess(language === 'ar' ? 'تم تغيير كلمة المرور بنجاح' : 'Password reset successfully');
      
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (error) {
      showError(error.response?.data?.message || (language === 'ar' ? 'فشل في تغيير كلمة المرور' : 'Password reset failed'));
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-white dark:bg-gray-800 py-8 px-4 shadow-lg sm:rounded-xl sm:px-10">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircleIcon className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                {language === 'ar' ? 'تم تغيير كلمة المرور!' : 'Password Reset Complete!'}
              </h2>
              
              <p className="text-gray-600 dark:text-gray-400 mb-8">
                {language === 'ar' 
                  ? 'تم تغيير كلمة المرور بنجاح. سيتم توجيهك لصفحة تسجيل الدخول.'
                  : 'Your password has been successfully reset. You will be redirected to the login page.'
                }
              </p>
              
              <Link
                to="/login"
                className="w-full btn-primary"
              >
                {language === 'ar' ? 'تسجيل الدخول الآن' : 'Sign In Now'}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white dark:bg-gray-800 py-8 px-4 shadow-lg sm:rounded-xl sm:px-10">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center mx-auto mb-4">
              <LockClosedIcon className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {language === 'ar' ? 'إعادة تعيين كلمة المرور' : 'Reset Password'}
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              {language === 'ar' 
                ? 'أدخل كلمة المرور الجديدة'
                : 'Enter your new password'
              }
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <FormInput
              label={language === 'ar' ? 'كلمة المرور الجديدة' : 'New Password'}
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder={language === 'ar' ? 'أدخل كلمة المرور الجديدة' : 'Enter new password'}
              error={errors.password}
              required
              leftIcon={<LockClosedIcon className="w-5 h-5" />}
              showPasswordToggle
              disabled={isLoading}
            />

            <FormInput
              label={language === 'ar' ? 'تأكيد كلمة المرور' : 'Confirm Password'}
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder={language === 'ar' ? 'أعد إدخال كلمة المرور' : 'Re-enter password'}
              error={errors.confirmPassword}
              required
              leftIcon={<LockClosedIcon className="w-5 h-5" />}
              showPasswordToggle
              disabled={isLoading}
            />

            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary flex items-center justify-center"
            >
              {isLoading && <ButtonLoader />}
              {language === 'ar' ? 'تغيير كلمة المرور' : 'Reset Password'}
            </button>
          </form>

          {/* Back to Login */}
          <div className="mt-6 text-center">
            <Link
              to="/login"
              className="text-sm text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300"
            >
              {language === 'ar' ? 'العودة لتسجيل الدخول' : 'Back to Login'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;