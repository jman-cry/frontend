import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useNotification } from '../../contexts/NotificationContext';
import FormInput from '../common/FormInput';
import { ButtonLoader } from '../common/Loader';
import { EnvelopeIcon, LockClosedIcon } from '@heroicons/react/24/outline';

const LoginForm = ({ onSuccess }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();
  const { language } = useTheme();
  const { showError, showSuccess } = useNotification();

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

    if (!formData.email) {
      newErrors.email = language === 'ar' ? 'البريد الإلكتروني مطلوب' : 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = language === 'ar' ? 'البريد الإلكتروني غير صحيح' : 'Email is invalid';
    }

    if (!formData.password) {
      newErrors.password = language === 'ar' ? 'كلمة المرور مطلوبة' : 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsLoading(true);
    
    try {
      await login(formData);
      showSuccess(language === 'ar' ? 'تم تسجيل الدخول بنجاح' : 'Login successful');
      if (onSuccess) onSuccess();
    } catch (error) {
      showError(error.response?.data?.message || (language === 'ar' ? 'فشل تسجيل الدخول' : 'Login failed'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center mx-auto mb-4">
          <span className="text-white font-bold text-2xl">LMS</span>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          {language === 'ar' ? 'تسجيل الدخول' : 'Sign In'}
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          {language === 'ar' 
            ? 'مرحباً بك في منصة التعلم الإلكتروني' 
            : 'Welcome to the Learning Management System'
          }
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <FormInput
          label={language === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder={language === 'ar' ? 'أدخل بريدك الإلكتروني' : 'Enter your email'}
          error={errors.email}
          required
          leftIcon={<EnvelopeIcon className="w-5 h-5" />}
          disabled={isLoading}
        />

        <FormInput
          label={language === 'ar' ? 'كلمة المرور' : 'Password'}
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder={language === 'ar' ? 'أدخل كلمة المرور' : 'Enter your password'}
          error={errors.password}
          required
          leftIcon={<LockClosedIcon className="w-5 h-5" />}
          showPasswordToggle
          disabled={isLoading}
        />

        {/* Forgot Password Link */}
        <div className="text-right rtl:text-left">
          <Link
            to="/forgot-password"
            className="text-sm text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300"
          >
            {language === 'ar' ? 'نسيت كلمة المرور؟' : 'Forgot your password?'}
          </Link>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full btn-primary flex items-center justify-center"
        >
          {isLoading && <ButtonLoader />}
          {language === 'ar' ? 'تسجيل الدخول' : 'Sign In'}
        </button>
      </form>

      {/* Sign Up Link */}
      <div className="mt-6 text-center">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'ar' ? 'ليس لديك حساب؟' : "Don't have an account?"}{' '}
          <Link
            to="/register"
            className="font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300"
          >
            {language === 'ar' ? 'إنشاء حساب جديد' : 'Sign up'}
          </Link>
        </p>
      </div>

      {/* Saudi Branding */}
      <div className="mt-8 text-center">
        <div className="flex items-center justify-center space-x-2 rtl:space-x-reverse text-sm text-gray-500 dark:text-gray-400">
          <div className="w-4 h-3 bg-green-600 rounded-sm"></div>
          <div className="w-4 h-3 bg-white border border-gray-300 rounded-sm"></div>
          <span>{language === 'ar' ? 'منصة سعودية' : 'Saudi Platform'}</span>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;