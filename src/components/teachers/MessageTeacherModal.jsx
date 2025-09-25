import React, { useState } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import { messageApi } from '../../api/messageApi';
import FormInput from '../common/FormInput';
import { ButtonLoader } from '../common/Loader';
import Modal from '../common/Modal';
import {
  ChatBubbleLeftRightIcon,
  UserIcon,
  DocumentTextIcon,
  PaperAirplaneIcon
} from '@heroicons/react/24/outline';

const MessageTeacherModal = ({
  isOpen,
  onClose,
  teacher,
  loading = false
}) => {
  const { language } = useTheme();
  const { user } = useAuth();
  const { showError, showSuccess } = useNotification();

  const [formData, setFormData] = useState({
    subject: '',
    message: ''
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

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

    if (!formData.subject.trim()) {
      newErrors.subject = language === 'ar' ? 'الموضوع مطلوب' : 'Subject is required';
    } else if (formData.subject.length < 5) {
      newErrors.subject = language === 'ar' ? 'الموضوع يجب أن يكون 5 أحرف على الأقل' : 'Subject must be at least 5 characters';
    }

    if (!formData.message.trim()) {
      newErrors.message = language === 'ar' ? 'الرسالة مطلوبة' : 'Message is required';
    } else if (formData.message.length < 10) {
      newErrors.message = language === 'ar' ? 'الرسالة يجب أن تكون 10 أحرف على الأقل' : 'Message must be at least 10 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      showError(language === 'ar' ? 'يرجى تصحيح الأخطاء في النموذج' : 'Please fix the errors in the form');
      return;
    }

    try {
      setSubmitting(true);

      const messageData = {
        teacherId: teacher._id,
        subject: formData.subject,
        message: formData.message,
        priority: 'medium'
      };

      await messageApi.sendDirectMessage(messageData);
      
      showSuccess(
        language === 'ar' 
          ? 'تم إرسال رسالتك بنجاح. سيتلقى المعلم إشعاراً فورياً.'
          : 'Your message has been sent successfully. The teacher will receive an instant notification.'
      );
      
      // Reset form
      setFormData({
        subject: '',
        message: ''
      });
      
      onClose();
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === 'ar' ? 'فشل في إرسال الرسالة' : 'Failed to send message')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData({
      subject: '',
      message: ''
    });
    setErrors({});
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={`${language === 'ar' ? 'مراسلة' : 'Message'} ${teacher?.firstName} ${teacher?.lastName}`}
      size="lg"
    >
      <div className="space-y-6">
        {/* Teacher Info */}
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            {teacher?.profileImage ? (
              <img
                src={teacher.profileImage}
                alt={`${teacher.firstName} ${teacher.lastName}`}
                className="w-12 h-12 rounded-full object-cover"
              />
            ) : (
              <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                <UserIcon className="w-6 h-6 text-gray-400" />
              </div>
            )}
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white">
                {teacher?.firstName} {teacher?.lastName}
              </h4>
              {teacher?.specialization && (
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {teacher.specialization}
                </p>
              )}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <FormInput
            label={language === 'ar' ? 'موضوع الرسالة' : 'Message Subject'}
            type="text"
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            placeholder={language === 'ar' ? 'ما هو موضوع رسالتك؟' : 'What is your message about?'}
            error={errors.subject}
            required
            leftIcon={<DocumentTextIcon className="w-5 h-5" />}
            disabled={submitting}
          />

          <FormInput
            label={language === 'ar' ? 'نص الرسالة' : 'Message Content'}
            type="textarea"
            name="message"
            value={formData.message}
            onChange={handleChange}
            placeholder={language === 'ar' ? 'اكتب رسالتك هنا...' : 'Write your message here...'}
            error={errors.message}
            required
            rows={6}
            leftIcon={<ChatBubbleLeftRightIcon className="w-5 h-5" />}
            disabled={submitting}
            helperText={language === 'ar' ? 'سيتم إرسال رسالتك عبر نظام الاتصال وسيرد عليك المعلم قريباً' : 'Your message will be sent through the contact system and the teacher will respond soon'}
          />

          {/* Actions */}
          <div className="flex justify-end space-x-4 rtl:space-x-reverse pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={handleClose}
              disabled={submitting}
              className="btn-outline"
            >
              {language === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary flex items-center"
            >
              {submitting && <ButtonLoader />}
              <PaperAirplaneIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
              {language === 'ar' ? 'إرسال الرسالة' : 'Send Message'}
            </button>
          </div>
        </form>

        {/* Info Notice */}
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-3 rtl:ml-0 rtl:mr-3">
              <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200">
                {language === 'ar' ? 'معلومات مهمة' : 'Important Information'}
              </h4>
              <div className="mt-2 text-sm text-blue-700 dark:text-blue-300">
                <ul className="list-disc list-inside space-y-1">
                  <li>
                    {language === 'ar' 
                      ? 'سيتلقى المعلم رسالتك فوراً في صندوق الرسائل الخاص به'
                      : 'The teacher will receive your message instantly in their private inbox'
                    }
                  </li>
                  <li>
                    {language === 'ar' 
                      ? 'يمكن للمعلم الرد عليك مباشرة وستتلقى إشعاراً فورياً'
                      : 'The teacher can reply to you directly and you will receive an instant notification'
                    }
                  </li>
                  <li>
                    {language === 'ar' 
                      ? 'هذا نظام رسائل مباشر وآمن بين الطلاب والمعلمين'
                      : 'This is a secure direct messaging system between students and teachers'
                    }
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default MessageTeacherModal;