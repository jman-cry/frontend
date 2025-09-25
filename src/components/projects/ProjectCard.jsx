import React from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import {
  StarIcon,
  ClockIcon,
  UserIcon,
  AcademicCapIcon,
  CheckBadgeIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';
import { DIFFICULTY_LABELS, PROJECT_CATEGORY_LABELS } from '../../utils/constants';

const ProjectCard = ({ 
  project, 
  showPurchaseButton = true, 
  onPurchase,
  className = '' 
}) => {
  const { language } = useTheme();
  const { user } = useAuth();

  const hasPurchased = user?.purchasedProjects?.includes(project._id);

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

  return (
    <div className={`card hover:shadow-lg transition-all duration-300 hover:-translate-y-1 ${className}`}>
      {/* Image */}
      <div className="relative">
        {project.thumbnail?.path ? (
          <img
            src={project.thumbnail.path}
            alt={project.title}
            className="w-full h-48 object-cover rounded-t-xl"
          />
        ) : (
          <div className="w-full h-48 bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/20 dark:to-primary-800/20 rounded-t-xl flex items-center justify-center">
            <AcademicCapIcon className="w-16 h-16 text-primary-400 dark:text-primary-600" />
          </div>
        )}

        {/* Difficulty Badge */}
        <div className="absolute top-3 left-3 rtl:left-auto rtl:right-3">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getDifficultyColor(project.difficulty)}`}>
            {DIFFICULTY_LABELS[language][project.difficulty] || project.difficulty}
          </span>
        </div>

        {/* Purchased Badge */}
        {hasPurchased && (
          <div className="absolute top-3 right-3 rtl:right-auto rtl:left-3">
            <div className="bg-green-500 text-white p-1.5 rounded-full">
              <CheckBadgeIcon className="w-4 h-4" />
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Category */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-primary-600 dark:text-primary-400 font-medium">
            {PROJECT_CATEGORY_LABELS[language][project.category] || project.category}
          </span>
          {project.isApproved && (
            <div className="flex items-center text-green-600 dark:text-green-400">
              <CheckBadgeIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
              <span className="text-xs font-medium">
                {language === 'ar' ? 'معتمد' : 'Approved'}
              </span>
            </div>
          )}
        </div>

        {/* Title */}
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
          {project.title}
        </h3>

        {/* Description */}
        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
          {project.description}
        </p>

        {/* Teacher Info */}
        <div className="flex items-center mb-4">
          {project.teacher?.profileImage ? (
            <img
              src={project.teacher.profileImage}
              alt={`${project.teacher.firstName} ${project.teacher.lastName}`}
              className="w-8 h-8 rounded-full object-cover"
            />
          ) : (
            <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <UserIcon className="w-4 h-4 text-gray-400" />
            </div>
          )}
          <div className="ml-2 rtl:ml-0 rtl:mr-2">
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              {project.teacher?.firstName} {project.teacher?.lastName}
            </p>
            {project.teacher?.specialization && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {project.teacher.specialization}
              </p>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between mb-4">
          {/* Rating */}
          <div className="flex items-center">
            <div className="flex items-center mr-1 rtl:mr-0 rtl:ml-1">
              {renderStars(project.rating?.average || 0)}
            </div>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              ({project.rating?.count || 0})
            </span>
          </div>

          {/* Duration */}
          <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
            <ClockIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
            <span>
              {project.estimatedHours} {language === 'ar' ? 'ساعة' : 'hours'}
            </span>
          </div>
        </div>

        {/* Enrollments */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
            <UserIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
            <span>
              {project.totalEnrollments || 0} {language === 'ar' ? 'طالب' : 'students'}
            </span>
          </div>
        </div>

        {/* Price and Actions */}
        <div className="flex items-center justify-between">
          <div className="text-2xl font-bold text-primary-600 dark:text-primary-400">
            {project.price} <span className="text-sm font-normal">{language === 'ar' ? 'ر.س' : 'SAR'}</span>
          </div>

          <div className="flex space-x-2 rtl:space-x-reverse">
            <Link
              to={`/projects/${project._id}`}
              className="btn-outline btn-sm"
            >
              {language === 'ar' ? 'عرض' : 'View'}
            </Link>

            {showPurchaseButton && !hasPurchased && onPurchase && (
              <button
                onClick={() => onPurchase(project)}
                className="btn-primary btn-sm"
              >
                {language === 'ar' ? 'شراء' : 'Purchase'}
              </button>
            )}

            {hasPurchased && (
              <Link
                to={`/projects/${project._id}`}
                className="btn-success btn-sm"
              >
                {language === 'ar' ? 'الوصول' : 'Access'}
              </Link>
            )}
          </div>
        </div>

        {/* Tags */}
        {project.tags && project.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1">
            {project.tags.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
              >
                {tag}
              </span>
            ))}
            {project.tags.length > 3 && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300">
                +{project.tags.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Skeleton loader for project cards
export const ProjectCardSkeleton = ({ className = '' }) => {
  return (
    <div className={`card animate-pulse ${className}`}>
      <div className="w-full h-48 bg-gray-200 dark:bg-gray-700 rounded-t-xl"></div>
      <div className="p-6 space-y-4">
        <div className="flex justify-between">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/6"></div>
        </div>
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
        <div className="space-y-2">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
        </div>
        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
          <div className="space-y-1">
            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
          </div>
        </div>
        <div className="flex justify-between">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
          <div className="flex space-x-2 rtl:space-x-reverse">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;