import React from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import {
  StarIcon,
  ClockIcon,
  VideoCameraIcon,
  UsersIcon,
  CalendarIcon,
  CheckBadgeIcon,
  EyeIcon,
  PencilIcon,
  PlusIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';
import { DIFFICULTY_LABELS, PROJECT_CATEGORY_LABELS } from '../../utils/constants';
import { formatDate } from '../../utils/formatDate';

const TeacherCourseCard = ({ course, className = '' }) => {
  const { language } = useTheme();

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Beginner':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300';
      case 'Intermediate':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300';
      case 'Advanced':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300';
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(
          <StarIconSolid key={i} className="w-4 h-4 text-yellow-400" />
        );
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <div key={i} className="relative">
            <StarIcon className="w-4 h-4 text-gray-300" />
            <div className="absolute inset-0 overflow-hidden w-1/2">
              <StarIconSolid className="w-4 h-4 text-yellow-400" />
            </div>
          </div>
        );
      } else {
        stars.push(
          <StarIcon key={i} className="w-4 h-4 text-gray-300" />
        );
      }
    }

    return stars;
  };

  // Get upcoming sessions
  const upcomingSessions = course.sessions?.filter(session => 
    new Date(session.scheduledAt) > new Date() && 
    session.status === 'scheduled'
  ).sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt)) || [];

  const nextSession = upcomingSessions[0];

  return (
    <div className={`card hover:shadow-lg transition-all duration-300 hover:-translate-y-1 ${className}`}>
      {/* Image */}
      <div className="relative">
        {course.thumbnail?.url ? (
          <img
            src={course.thumbnail.url}
            alt={course.title}
            className="w-full h-48 object-cover rounded-t-xl"
          />
        ) : (
          <div className="w-full h-48 bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/20 dark:to-primary-800/20 rounded-t-xl flex items-center justify-center">
            <VideoCameraIcon className="w-16 h-16 text-primary-400 dark:text-primary-600" />
          </div>
        )}

        {/* Status Badges */}
        <div className="absolute top-3 left-3 rtl:left-auto rtl:right-3 flex space-x-2 rtl:space-x-reverse">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getDifficultyColor(course.difficulty)}`}>
            {DIFFICULTY_LABELS[language][course.difficulty] || course.difficulty}
          </span>
          {course.isApproved && (
            <div className="flex items-center bg-green-500 text-white px-2 py-1 rounded-full text-xs font-medium">
              <CheckBadgeIcon className="w-3 h-3 mr-1 rtl:mr-0 rtl:ml-1" />
              {language === 'ar' ? 'معتمد' : 'Approved'}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="absolute bottom-3 right-3 rtl:right-auto rtl:left-3 flex space-x-2 rtl:space-x-reverse">
          <Link
            to={`/courses/${course._id}`}
            className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200"
            title={language === 'ar' ? 'عرض' : 'View'}
          >
            <EyeIcon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </Link>
          
          <Link
            to={`/teacher/courses/${course._id}/edit`}
            className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200"
            title={language === 'ar' ? 'تعديل' : 'Edit'}
          >
            <PencilIcon className="w-4 h-4 text-gray-600 dark:text-gray-400" />
          </Link>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Category */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-primary-600 dark:text-primary-400 font-medium">
            {PROJECT_CATEGORY_LABELS[language][course.category] || course.category}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
          {course.title}
        </h3>

        {/* Description */}
        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
          {course.description}
        </p>

        {/* Next Session Info */}
        {nextSession && (
          <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <div className="flex items-center justify-between mb-1">
              <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200">
                {language === 'ar' ? 'الجلسة القادمة' : 'Next Session'}
              </h4>
              <span className="text-xs text-blue-600 dark:text-blue-400">
                {nextSession.enrolledStudents.length}/{nextSession.maxStudents} {language === 'ar' ? 'طلاب' : 'students'}
              </span>
            </div>
            <p className="text-sm text-blue-700 dark:text-blue-300 mb-1">
              {nextSession.title}
            </p>
            <div className="flex items-center text-xs text-blue-600 dark:text-blue-400">
              <CalendarIcon className="w-3 h-3 mr-1 rtl:mr-0 rtl:ml-1" />
              {formatDate(nextSession.scheduledAt, { language, format: 'short' })}
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="text-lg font-bold text-primary-600 dark:text-primary-400">
              {course.sessions?.length || 0}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">
              {language === 'ar' ? 'جلسات' : 'Sessions'}
            </div>
          </div>

          <div className="text-center p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="text-lg font-bold text-green-600 dark:text-green-400">
              {course.totalEnrollments || 0}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">
              {language === 'ar' ? 'طلاب' : 'Students'}
            </div>
          </div>

          <div className="text-center p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="text-lg font-bold text-yellow-600 dark:text-yellow-400">
              {course.totalRevenue || 0}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">
              {language === 'ar' ? 'ر.س' : 'SAR'}
            </div>
          </div>
        </div>

        {/* Rating */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <div className="flex items-center mr-1 rtl:mr-0 rtl:ml-1">
              {renderStars(course.rating?.average || 0)}
            </div>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              ({course.rating?.count || 0})
            </span>
          </div>

          <div className="text-lg font-bold text-primary-600 dark:text-primary-400">
            {course.pricePerSession} <span className="text-sm font-normal">{language === 'ar' ? 'ر.س' : 'SAR'}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex space-x-2 rtl:space-x-reverse">
          <Link
            to={`/courses/${course._id}`}
            className="flex-1 btn-outline text-center"
          >
            {language === 'ar' ? 'عرض' : 'View'}
          </Link>

          <Link
            to={`/teacher/courses/${course._id}/edit`}
            className="flex-1 btn-primary text-center flex items-center justify-center"
          >
            <PencilIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
            {language === 'ar' ? 'تعديل' : 'Edit'}
          </Link>
        </div>

        {/* Tags */}
        {course.tags && course.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1">
            {course.tags.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
              >
                {tag}
              </span>
            ))}
            {course.tags.length > 3 && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300">
                +{course.tags.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherCourseCard;