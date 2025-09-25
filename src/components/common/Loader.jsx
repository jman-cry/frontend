import React from 'react';
import { useTheme } from '../../contexts/ThemeContext';

const Loader = ({ size = 'md', text, fullScreen = false }) => {
  const { language } = useTheme();

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  const defaultText = language === 'ar' ? 'جاري التحميل...' : 'Loading...';

  const LoaderContent = () => (
    <div className="flex flex-col items-center justify-center space-y-4">
      {/* Spinner */}
      <div className="relative">
        <div className={`${sizeClasses[size]} border-4 border-gray-200 dark:border-gray-700 rounded-full animate-spin`}>
          <div className="absolute top-0 left-0 w-full h-full border-4 border-transparent border-t-primary-600 rounded-full animate-spin"></div>
        </div>
        
        {/* Saudi-inspired accent */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-2 h-2 bg-primary-600 rounded-full animate-pulse"></div>
        </div>
      </div>

      {/* Loading text */}
      {(text || size === 'lg' || size === 'xl') && (
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400 font-medium">
            {text || defaultText}
          </p>
          {size === 'xl' && (
            <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
              {language === 'ar' ? 'يرجى الانتظار قليلاً' : 'Please wait a moment'}
            </p>
          )}
        </div>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-white dark:bg-gray-900 bg-opacity-80 dark:bg-opacity-80 backdrop-blur-sm z-50 flex items-center justify-center">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 max-w-sm mx-4">
          <LoaderContent />
        </div>
      </div>
    );
  }

  return <LoaderContent />;
};

// Skeleton loader for content
export const SkeletonLoader = ({ lines = 3, className = '' }) => {
  return (
    <div className={`animate-pulse ${className}`}>
      {Array.from({ length: lines }).map((_, index) => (
        <div
          key={index}
          className={`bg-gray-200 dark:bg-gray-700 rounded h-4 mb-3 ${
            index === lines - 1 ? 'w-3/4' : 'w-full'
          }`}
        />
      ))}
    </div>
  );
};

// Card skeleton loader
export const CardSkeleton = ({ className = '' }) => {
  return (
    <div className={`animate-pulse ${className}`}>
      <div className="bg-gray-200 dark:bg-gray-700 rounded-lg h-48 mb-4"></div>
      <div className="space-y-3">
        <div className="bg-gray-200 dark:bg-gray-700 rounded h-4 w-3/4"></div>
        <div className="bg-gray-200 dark:bg-gray-700 rounded h-4 w-1/2"></div>
        <div className="bg-gray-200 dark:bg-gray-700 rounded h-4 w-full"></div>
      </div>
    </div>
  );
};

// Loading dots animation
export const LoadingDots = ({ className = '' }) => {
  return (
    <div className={`flex space-x-1 rtl:space-x-reverse ${className}`}>
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          className="w-2 h-2 bg-primary-600 rounded-full animate-bounce"
          style={{
            animationDelay: `${index * 0.1}s`,
            animationDuration: '0.6s'
          }}
        />
      ))}
    </div>
  );
};

// Inline loader for buttons
export const ButtonLoader = ({ className = '' }) => {
  return (
    <div className={`inline-flex items-center ${className}`}>
      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2 rtl:mr-0 rtl:ml-2"></div>
    </div>
  );
};

export default Loader;