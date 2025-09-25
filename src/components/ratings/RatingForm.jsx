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

const RatingForm = ({
  isOpen,
  onClose,
  onSubmit,
  itemData,
  itemType = 'project', // 'project' or 'teacher'
  loading = false,
  existingRating = null
}) => {
  const { language } = useTheme();
  const { showError } = useNotification();

  const [formData, setFormData] = useState({
    score: existingRating?.score || 0,
    review: existingRating?.review || ''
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
      score: rating
    }));
    
    if (errors.score) {
      setErrors(prev => ({
        ...prev,
        score: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (formData.score === 0) {
      newErrors.score = language === 'ar' ? 'التقييم مطلوب' : 'Rating is required';
    }

    if (!formData.review.trim()) {
      newErrors.review = language === 'ar' ? 'التعليق مطلوب' : 'Review is required';
    } else if (formData.review.trim().length < 10) {
      newErrors.review = language === 'ar' ? 'التعليق يجب أن يكون 10 أحرف على الأقل' : 'Review must be at least 10 characters';
    } else if (formData.review.trim().length > 500) {
      newErrors.review = language === 'ar' ? 'التعليق لا يمكن أن يتجاوز 500 حرف' : 'Review cannot exceed 500 characters';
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
      console.error('Rating submission error:', error);
    }
  };

  const renderStars = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      const isFilled = i <= (hoveredStar || formData.score);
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

  const getItemTypeLabel = () => {
    const labels = {
      ar: {
        project: 'المشروع',
        teacher: 'المعلم'
      },
      en: {
        project: 'Project',
        teacher: 'Teacher'
      }
    };

    return labels[language][itemType] || itemType;
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${language === 'ar' ? 'تقييم' : 'Rate'} ${getItemTypeLabel()}`}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Item Info */}
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
          <h4 className="font-medium text-gray-900 dark:text-white mb-2">
            {itemData?.title || itemData?.name || `${itemData?.firstName} ${itemData?.lastName}`}
          </h4>
          {itemData?.description && (
            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
              {itemData.description}
            </p>
          )}
          {itemData?.specialization && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {itemData.specialization}
            </p>
          )}
        </div>

        {/* Rating */}
        <div className="space-y-3">
          <label className="form-label">
            {language === 'ar' ? 'تقييمك' : 'Your Rating'}
          </label>
          
          <div className="flex items-center justify-center space-x-1 rtl:space-x-reverse">
            {renderStars()}
          </div>
          
          {(hoveredStar || formData.score) > 0 && (
            <p className="text-center text-sm text-gray-600 dark:text-gray-400">
              {getRatingText(hoveredStar || formData.score)}
            </p>
          )}
          
          {errors.score && (
            <p className="form-error text-center">{errors.score}</p>
          )}
        </div>

        {/* Review */}
        <FormInput
          label={language === 'ar' ? 'مراجعتك' : 'Your Review'}
          type="textarea"
          name="review"
          value={formData.review}
          onChange={handleChange}
          placeholder={language === 'ar' ? 'شارك تجربتك وآرائك...' : 'Share your experience and thoughts...'}
          error={errors.review}
          required
          rows={4}
          leftIcon={<ChatBubbleLeftRightIcon className="w-5 h-5" />}
          disabled={loading}
          helperText={language === 'ar' ? 'مراجعتك ستساعد الطلاب الآخرين في اتخاذ قرارهم' : 'Your review will help other students make their decision'}
        />

        {/* Guidelines */}
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
          <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-2">
            {language === 'ar' ? 'إرشادات التقييم' : 'Rating Guidelines'}
          </h4>
          <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
            <li>• {language === 'ar' ? 'كن صادقاً وعادلاً في تقييمك' : 'Be honest and fair in your rating'}</li>
            <li>• {language === 'ar' ? 'اذكر النقاط الإيجابية والسلبية' : 'Mention both positive and negative points'}</li>
            <li>• {language === 'ar' ? 'تجنب اللغة المسيئة أو غير المناسبة' : 'Avoid offensive or inappropriate language'}</li>
            <li>• {language === 'ar' ? 'ركز على المحتوى وجودة التعليم' : 'Focus on content and teaching quality'}</li>
          </ul>
        </div>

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
            {existingRating 
              ? (language === 'ar' ? 'تحديث التقييم' : 'Update Rating')
              : (language === 'ar' ? 'إرسال التقييم' : 'Submit Rating')
            }
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Rating Display Component
export const RatingDisplay = ({ 
  rating, 
  showCount = true, 
  size = 'sm',
  className = '' 
}) => {
  const { language } = useTheme();

  const sizeClasses = {
    xs: 'w-3 h-3',
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(
          <StarIconSolid key={i} className={`${sizeClasses[size]} text-yellow-400`} />
        );
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <div key={i} className="relative">
            <StarIcon className={`${sizeClasses[size]} text-gray-300`} />
            <div className="absolute inset-0 overflow-hidden w-1/2">
              <StarIconSolid className={`${sizeClasses[size]} text-yellow-400`} />
            </div>
          </div>
        );
      } else {
        stars.push(
          <StarIcon key={i} className={`${sizeClasses[size]} text-gray-300`} />
        );
      }
    }

    return stars;
  };

  if (!rating) {
    return (
      <div className={`flex items-center ${className}`}>
        {renderStars(0)}
        {showCount && (
          <span className="ml-1 rtl:ml-0 rtl:mr-1 text-sm text-gray-500 dark:text-gray-400">
            (0)
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`flex items-center ${className}`}>
      <div className="flex items-center mr-1 rtl:mr-0 rtl:ml-1">
        {renderStars(rating.average || 0)}
      </div>
      <span className="text-sm font-medium text-gray-900 dark:text-white mr-1 rtl:mr-0 rtl:ml-1">
        {(rating.average || 0).toFixed(1)}
      </span>
      {showCount && (
        <span className="text-sm text-gray-500 dark:text-gray-400">
          ({rating.count || 0} {language === 'ar' ? 'تقييم' : 'reviews'})
        </span>
      )}
    </div>
  );
};

// Rating Summary Component
export const RatingSummary = ({ 
  ratings = [], 
  averageRating = 0, 
  totalCount = 0,
  className = '' 
}) => {
  const { language } = useTheme();

  const getRatingDistribution = () => {
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    
    ratings.forEach(rating => {
      distribution[rating.score] = (distribution[rating.score] || 0) + 1;
    });

    return distribution;
  };

  const distribution = getRatingDistribution();

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Overall Rating */}
      <div className="text-center">
        <div className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          {averageRating.toFixed(1)}
        </div>
        <RatingDisplay rating={{ average: averageRating, count: totalCount }} size="lg" />
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
          {language === 'ar' ? 'متوسط التقييم' : 'Average Rating'}
        </p>
      </div>

      {/* Rating Distribution */}
      <div className="space-y-2">
        {[5, 4, 3, 2, 1].map((star) => {
          const count = distribution[star] || 0;
          const percentage = totalCount > 0 ? (count / totalCount) * 100 : 0;

          return (
            <div key={star} className="flex items-center space-x-2 rtl:space-x-reverse">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300 w-8">
                {star}
              </span>
              <StarIconSolid className="w-4 h-4 text-yellow-400" />
              <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-yellow-400 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <span className="text-sm text-gray-500 dark:text-gray-400 w-8 text-right rtl:text-left">
                {count}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RatingForm;