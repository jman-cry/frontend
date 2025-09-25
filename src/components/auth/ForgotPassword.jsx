import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { useNotification } from '../../contexts/NotificationContext';
import { authApi } from '../../api/authApi';
import FormInput from '../common/FormInput';
import { ButtonLoader } from '../common/Loader';
import { EnvelopeIcon, ArrowLeftIcon, ArrowRightIcon } from '@heroicons/react/24/outline';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState('');

  const { language, direction } = useTheme();
  const { showError, showSuccess } = useNotification();

  const validateEmail = (email) => {
    return /\S+@\S+\.\S+/.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email) {
      setError(language === 'ar' ? 'البريد الإلكتروني مطلوب' : 'Email is required');
      return;
    }

    if (!validateEmail(email)) {
      setError(language === 'ar' ? 'البريد الإلكتروني غير صحيح' : 'Email is invalid');
      return;
    }

    setIsLoading(true);
    setError('');
    
    try {
      await authApi.forgotPassword(email);
      setIsSubmitted(true);
      showSuccess(language === 'ar' ? 'تم إرسال رابط إعادة تعيين كلمة المرور' : 'Password reset link sent');
    } catch (error) {
      showError(error.response?.data?.message || (language === 'ar' ? 'فشل في إرسال الرابط' : 'Failed to send reset link'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    setEmail(e.target.value);
    if (error) setError('');
  };

  if (isSubmitted) {
    return (
      <div className="w-full max-w-md mx-auto text-center">
        {/* Success Icon */}
        <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          {language === 'ar' ? 'تم إرسال الرابط' : 'Link Sent'}
        </h2>

        <p className="text-gray-600 dark:text-gray-400 mb-6">
          {language === 'ar' 
            ? `تم إرسال رابط إعادة تعيين كلمة المرور إلى ${email}. يرجى التحقق من بريدك الإلكتروني.`
            : `A password reset link has been sent to ${email}. Please check your email.`
          }
        </p>

        <div className="space-y-4">
          <button
            onClick={() => setIsSubmitted(false)}
            className="w-full btn-outline"
          >
            {language === 'ar' ? 'إرسال مرة أخرى' : 'Send Again'}
          </button>

          <Link
            to="/login"
            className="w-full btn-primary inline-flex items-center justify-center"
          >
            {direction === 'rtl' ? (
              <ArrowRightIcon className="w-4 h-4 ml-2" />
            ) : (
              <ArrowLeftIcon className="w-4 h-4 mr-2" />
            )}
            {language === 'ar' ? 'العودة لتسجيل الدخول' : 'Back to Login'}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center mx-auto mb-4">
          <span className="text-white font-bold text-2xl">LMS</span>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          {language === 'ar' ? 'نسيت كلمة المرور؟' : 'Forgot Password?'}
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          {language === 'ar' 
            ? 'أدخل بريدك الإلكتروني وسنرسل لك رابط إعادة تعيين كلمة المرور'
            : 'Enter your email address and we\'ll send you a password reset link'
          }
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <FormInput
          label={language === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}
          type="email"
          name="email"
          value={email}
          onChange={handleChange}
          placeholder={language === 'ar' ? 'أدخل بريدك الإلكتروني' : 'Enter your email'}
          error={error}
          required
          leftIcon={<EnvelopeIcon className="w-5 h-5" />}
          disabled={isLoading}
        />

        <button
          type="submit"
          disabled={isLoading}
          className="w-full btn-primary flex items-center justify-center"
        >
          {isLoading && <ButtonLoader />}
          {language === 'ar' ? 'إرسال رابط إعادة التعيين' : 'Send Reset Link'}
        </button>
      </form>

      {/* Back to Login */}
      <div className="mt-6 text-center">
        <Link
          to="/login"
          className="inline-flex items-center text-sm text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300"
        >
          {direction === 'rtl' ? (
            <ArrowRightIcon className="w-4 h-4 ml-1" />
          ) : (
            <ArrowLeftIcon className="w-4 h-4 mr-1" />
          )}
          {language === 'ar' ? 'العودة لتسجيل الدخول' : 'Back to Login'}
        </Link>
      </div>

      {/* Help Text */}
      <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="ml-3 rtl:ml-0 rtl:mr-3">
            <h3 className="text-sm font-medium text-blue-800 dark:text-blue-200">
              {language === 'ar' ? 'تعليمات' : 'Instructions'}
            </h3>
            <div className="mt-2 text-sm text-blue-700 dark:text-blue-300">
              <ul className="list-disc list-inside space-y-1">
                <li>
                  {language === 'ar' 
                    ? 'تحقق من صندوق البريد الوارد والرسائل المزعجة'
                    : 'Check your inbox and spam folder'
                  }
                </li>
                <li>
                  {language === 'ar' 
                    ? 'الرابط صالح لمدة 10 دقائق فقط'
                    : 'The link is valid for 10 minutes only'
                  }
                </li>
                <li>
                  {language === 'ar' 
                    ? 'إذا لم تتلق الرسالة، جرب مرة أخرى'
                    : 'If you don\'t receive the email, try again'
                  }
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;