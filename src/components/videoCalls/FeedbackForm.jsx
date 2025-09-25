import React, { useState } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { useNotification } from '../../contexts/NotificationContext';
import FormInput from '../common/FormInput';
import { ButtonLoader } from '../common/Loader';
import Modal from '../common/Modal';
import {
  StarIcon,
  ChatBubbleLeftRightIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';

const FeedbackForm = ({
  isOpen,
  onClose,
  onSubmit,
  callData,
  loading = false
}) => {
  const { language } = useTheme();
  const { showError } = useNotification();

  const [formData, setFormData] = useState({
    rating: 0,
    comment: ''
  });
  const [errors, setErrors] = useState({});
  const [hoveredStar, setHoveredStar] = useState(0);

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

  const handleStarClick = (rating) => {
    setFormData(prev => ({
      ...prev,
      rating
    }));
    
    if (errors.rating) {
      setErrors(prev => ({
        ...prev,
        rating: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (formData.rating === 0) {
      newErrors.rating = language === 'ar' ? 'التقييم مطلوب' : 'Rating is required';
    }

    if (formData.comment.trim().length < 10) {
      newErrors.comment = language === 'ar' ? 'التعليق يجب أن يكون 10 أحرف على الأقل' : 'Comment must be at least 10 characters';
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
      await onSubmit(formData);
      onClose();
    } catch (error) {
      console.error('Feedback submission error:', error);
    }
  };

  const renderStars = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      const isFilled = i <= (hoveredStar || formData.rating);
      stars.push(
        <button
          key={i}
          type="button"
          onClick={() => handleStarClick(i)}
          onMouseEnter={() => setHoveredStar(i)}
          onMouseLeave={() => setHoveredStar(0)}
          className="focus:outline-none transition-transform duration-200 hover:scale-110"
        >
          {isFilled ? (
            <StarIconSolid className="w-8 h-8 text-yellow-400" />
          ) : (
            <StarIcon className="w-8 h-8 text-gray-300 hover:text-yellow-400" />
          )}
        </button>
      );
    }
    return stars;
  };

  const getRatingText = (rating) => {
    const ratingTexts = {
      ar: {
        1: 'سيء جداً',
        2: 'سيء',
        3: 'متوسط',
        4: 'جيد',
        5: 'ممتاز'
      },
      en: {
        1: 'Very Poor',
        2: 'Poor',
        3: 'Average',
        4: 'Good',
        5: 'Excellent'
      }
    };

    return ratingTexts[language][rating] || '';
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={language === 'ar' ? 'تقييم المكالمة' : 'Rate Call'}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Call Info */}
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
          <h4 className="font-medium text-gray-900 dark:text-white mb-2">
            {callData?.subject}
          </h4>
          <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
            <p>
              <span className="font-medium">
                {language === 'ar' ? 'المعلم:' : 'Teacher:'}
              </span>{' '}
              {callData?.teacher?.firstName} {callData?.teacher?.lastName}
            </p>
            <p>
              <span className="font-medium">
                {language === 'ar' ? 'المدة:' : 'Duration:'}
              </span>{' '}
              {callData?.duration || 0} {language === 'ar' ? 'دقيقة' : 'minutes'}
            </p>
          </div>
        </div>

        {/* Rating */}
        <div className="space-y-3">
          <label className="form-label">
            {language === 'ar' ? 'تقييم المكالمة' : 'Rate the Call'}
          </label>
          
          <div className="flex items-center justify-center space-x-1 rtl:space-x-reverse">
            {renderStars()}
          </div>
          
          {(hoveredStar || formData.rating) > 0 && (
            <p className="text-center text-sm text-gray-600 dark:text-gray-400">
              {getRatingText(hoveredStar || formData.rating)}
            </p>
          )}
          
          {errors.rating && (
            <p className="form-error text-center">{errors.rating}</p>
          )}
        </div>

        {/* Comment */}
        <FormInput
          label={language === 'ar' ? 'تعليقك' : 'Your Comment'}
          type="textarea"
          name="comment"
          value={formData.comment}
          onChange={handleChange}
          placeholder={language === 'ar' ? 'شارك تجربتك مع هذه المكالمة...' : 'Share your experience with this call...'}
          error={errors.comment}
          required
          rows={4}
          leftIcon={<ChatBubbleLeftRightIcon className="w-5 h-5" />}
          disabled={loading}
          helperText={language === 'ar' ? 'تعليقك سيساعد في تحسين جودة الخدمة' : 'Your feedback helps improve service quality'}
        />

        {/* Actions */}
        <div className="flex justify-end space-x-4 rtl:space-x-reverse pt-4 border-t border-gray-200 dark:border-gray-700">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="btn-outline"
          >
            {language === 'ar' ? 'إلغاء' : 'Cancel'}
          </button>
          
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex items-center"
          >
            {loading && <ButtonLoader />}
            {language === 'ar' ? 'إرسال التقييم' : 'Submit Feedback'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default FeedbackForm;