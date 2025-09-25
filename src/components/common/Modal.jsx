import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { XMarkIcon } from '@heroicons/react/24/outline';

const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  showCloseButton = true,
  closeOnOverlayClick = true,
  className = ''
}) => {
  const { language } = useTheme();

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
    full: 'max-w-7xl'
  };

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const modalContent = (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm transition-opacity"
        onClick={closeOnOverlayClick ? onClose : undefined}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div 
          className={`
            relative w-full ${sizeClasses[size]} bg-white dark:bg-gray-800 
            rounded-xl shadow-xl transform transition-all
            ${className}
          `}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          {(title || showCloseButton) && (
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              {title && (
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {title}
                </h3>
              )}
              
              {showCloseButton && (
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:text-gray-300 dark:hover:bg-gray-700 transition-colors duration-200"
                  aria-label={language === 'ar' ? 'إغلاق' : 'Close'}
                >
                  <XMarkIcon className="w-5 h-5" />
                </button>
              )}
            </div>
          )}

          {/* Content */}
          <div className="p-6">
            {children}
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

// Confirmation Modal
export const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText,
  cancelText,
  type = 'danger',
  isLoading = false
}) => {
  const { language } = useTheme();

  const typeStyles = {
    danger: 'btn-danger',
    warning: 'bg-yellow-600 hover:bg-yellow-700 text-white',
    success: 'btn-success',
    primary: 'btn-primary'
  };

  const defaultTexts = {
    ar: {
      confirm: 'تأكيد',
      cancel: 'إلغاء',
      title: 'تأكيد العملية'
    },
    en: {
      confirm: 'Confirm',
      cancel: 'Cancel',
      title: 'Confirm Action'
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title || defaultTexts[language].title}
      size="sm"
    >
      <div className="space-y-4">
        {message && (
          <p className="text-gray-600 dark:text-gray-300">
            {message}
          </p>
        )}

        <div className="flex space-x-3 rtl:space-x-reverse justify-end">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="btn-outline"
          >
            {cancelText || defaultTexts[language].cancel}
          </button>
          
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className={`btn ${typeStyles[type]} ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isLoading ? (
              <div className="flex items-center">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2 rtl:mr-0 rtl:ml-2"></div>
                {language === 'ar' ? 'جاري التحميل...' : 'Loading...'}
              </div>
            ) : (
              confirmText || defaultTexts[language].confirm
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};

// Alert Modal
export const AlertModal = ({
  isOpen,
  onClose,
  title,
  message,
  type = 'info',
  buttonText
}) => {
  const { language } = useTheme();

  const typeIcons = {
    success: '✅',
    error: '❌',
    warning: '⚠️',
    info: 'ℹ️'
  };

  const defaultButtonText = language === 'ar' ? 'موافق' : 'OK';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
    >
      <div className="space-y-4 text-center">
        <div className="text-4xl mb-4">
          {typeIcons[type]}
        </div>
        
        {message && (
          <p className="text-gray-600 dark:text-gray-300">
            {message}
          </p>
        )}

        <button
          onClick={onClose}
          className="btn-primary w-full"
        >
          {buttonText || defaultButtonText}
        </button>
      </div>
    </Modal>
  );
};

export default Modal;