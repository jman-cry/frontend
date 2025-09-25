import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import {
  StarIcon,
  ClockIcon,
  UserIcon,
  AcademicCapIcon,
  CheckBadgeIcon,
  PlayIcon,
  DocumentArrowDownIcon,
  ChevronDownIcon,
  ChevronUpIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';
import { DIFFICULTY_LABELS, PROJECT_CATEGORY_LABELS } from '../../utils/constants';

const ProjectDetails = ({ 
  project, 
  hasPurchased = false, 
  onPurchase, 
  onRate,
  loading = false 
}) => {
  const { user } = useAuth();
  const { language } = useTheme();
  const [expandedSections, setExpandedSections] = useState({});
  const [showAllPrerequisites, setShowAllPrerequisites] = useState(false);
  const [showAllOutcomes, setShowAllOutcomes] = useState(false);

  const toggleSection = (sectionId) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };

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
          <StarIconSolid key={i} className="w-5 h-5 text-yellow-400" />
        );
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <div key={i} className="relative">
            <StarIcon className="w-5 h-5 text-gray-300" />
            <div className="absolute inset-0 overflow-hidden w-1/2">
              <StarIconSolid className="w-5 h-5 text-yellow-400" />
            </div>
          </div>
        );
      } else {
        stars.push(
          <StarIcon key={i} className="w-5 h-5 text-gray-300" />
        );
      }
    }

    return stars;
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
        <div className="space-y-4">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative">
        {/* Hero Image */}
        {project.thumbnail?.path ? (
          <div className="relative h-64 md:h-80 rounded-xl overflow-hidden">
            <img
              src={project.thumbnail.path}
              alt={project.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black bg-opacity-40"></div>
            <div className="absolute bottom-6 left-6 rtl:left-auto rtl:right-6 text-white">
              <div className="flex items-center space-x-2 rtl:space-x-reverse mb-2">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(project.difficulty)}`}>
                  {DIFFICULTY_LABELS[language][project.difficulty] || project.difficulty}
                </span>
                {project.isApproved && (
                  <div className="flex items-center bg-green-500 text-white px-2 py-1 rounded-full text-sm">
                    <CheckBadgeIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
                    {language === 'ar' ? 'معتمد' : 'Approved'}
                  </div>
                )}
              </div>
              <h1 className="text-2xl md:text-3xl font-bold mb-2">{project.title}</h1>
              <p className="text-lg opacity-90">{project.description}</p>
            </div>
          </div>
        ) : (
          <div className="h-64 md:h-80 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
            <div className="text-center text-white">
              <AcademicCapIcon className="w-20 h-20 mx-auto mb-4 opacity-80" />
              <h1 className="text-2xl md:text-3xl font-bold mb-2">{project.title}</h1>
              <p className="text-lg opacity-90">{project.description}</p>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Project Info */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4 rtl:space-x-reverse">
                {/* Teacher Avatar */}
                {project.teacher?.profileImage ? (
                  <img
                    src={project.teacher.profileImage}
                    alt={`${project.teacher.firstName} ${project.teacher.lastName}`}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                    <UserIcon className="w-6 h-6 text-gray-400" />
                  </div>
                )}
                
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {project.teacher?.firstName} {project.teacher?.lastName}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {project.teacher?.specialization}
                  </p>
                  {project.teacher?.experience && (
                    <p className="text-xs text-gray-400">
                      {project.teacher.experience} {language === 'ar' ? 'سنوات خبرة' : 'years experience'}
                    </p>
                  )}
                </div>
              </div>

              {/* Rating */}
              <div className="text-right rtl:text-left">
                <div className="flex items-center justify-end rtl:justify-start mb-1">
                  {renderStars(project.rating?.average || 0)}
                  <span className="ml-2 rtl:ml-0 rtl:mr-2 text-sm font-medium text-gray-900 dark:text-white">
                    {project.rating?.average?.toFixed(1) || '0.0'}
                  </span>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  ({project.rating?.count || 0} {language === 'ar' ? 'تقييم' : 'reviews'})
                </p>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <ClockIcon className="w-6 h-6 text-primary-600 dark:text-primary-400 mx-auto mb-1" />
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {project.estimatedHours} {language === 'ar' ? 'ساعة' : 'hours'}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {language === 'ar' ? 'مدة المشروع' : 'Duration'}
                </p>
              </div>

              <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <UserIcon className="w-6 h-6 text-primary-600 dark:text-primary-400 mx-auto mb-1" />
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {project.totalEnrollments || 0}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {language === 'ar' ? 'طالب' : 'Students'}
                </p>
              </div>

              <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <AcademicCapIcon className="w-6 h-6 text-primary-600 dark:text-primary-400 mx-auto mb-1" />
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {project.sections?.length || 0}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {language === 'ar' ? 'قسم' : 'Sections'}
                </p>
              </div>

              <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <span className="text-lg font-bold text-primary-600 dark:text-primary-400">
                  {PROJECT_CATEGORY_LABELS[language][project.category]?.slice(0, 3) || project.category?.slice(0, 3)}
                </span>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {language === 'ar' ? 'الفئة' : 'Category'}
                </p>
              </div>
            </div>

            {/* Full Description */}
            <div>
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                {language === 'ar' ? 'وصف المشروع' : 'Project Description'}
              </h4>
              <div className="prose dark:prose-invert max-w-none">
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                  {project.fullDescription || project.description}
                </p>
              </div>
            </div>
          </div>

          {/* Prerequisites */}
          {project.prerequisites && project.prerequisites.length > 0 && (
            <div className="card p-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {language === 'ar' ? 'المتطلبات المسبقة' : 'Prerequisites'}
              </h4>
              <ul className="space-y-2">
                {project.prerequisites
                  .slice(0, showAllPrerequisites ? undefined : 5)
                  .map((prerequisite, index) => (
                    <li key={index} className="flex items-start">
                      <CheckBadgeIcon className="w-5 h-5 text-green-500 mt-0.5 mr-2 rtl:mr-0 rtl:ml-2 flex-shrink-0" />
                      <span className="text-gray-600 dark:text-gray-400">{prerequisite}</span>
                    </li>
                  ))}
              </ul>
              {project.prerequisites.length > 5 && (
                <button
                  onClick={() => setShowAllPrerequisites(!showAllPrerequisites)}
                  className="mt-3 text-primary-600 dark:text-primary-400 text-sm font-medium hover:underline"
                >
                  {showAllPrerequisites 
                    ? (language === 'ar' ? 'عرض أقل' : 'Show less')
                    : (language === 'ar' ? `عرض ${project.prerequisites.length - 5} أكثر` : `Show ${project.prerequisites.length - 5} more`)
                  }
                </button>
              )}
            </div>
          )}

          {/* Learning Outcomes */}
          {project.learningOutcomes && project.learningOutcomes.length > 0 && (
            <div className="card p-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {language === 'ar' ? 'ما ستتعلمه' : 'What You\'ll Learn'}
              </h4>
              <ul className="space-y-2">
                {project.learningOutcomes
                  .slice(0, showAllOutcomes ? undefined : 5)
                  .map((outcome, index) => (
                    <li key={index} className="flex items-start">
                      <PlayIcon className="w-5 h-5 text-primary-500 mt-0.5 mr-2 rtl:mr-0 rtl:ml-2 flex-shrink-0" />
                      <span className="text-gray-600 dark:text-gray-400">{outcome}</span>
                    </li>
                  ))}
              </ul>
              {project.learningOutcomes.length > 5 && (
                <button
                  onClick={() => setShowAllOutcomes(!showAllOutcomes)}
                  className="mt-3 text-primary-600 dark:text-primary-400 text-sm font-medium hover:underline"
                >
                  {showAllOutcomes 
                    ? (language === 'ar' ? 'عرض أقل' : 'Show less')
                    : (language === 'ar' ? `عرض ${project.learningOutcomes.length - 5} أكثر` : `Show ${project.learningOutcomes.length - 5} more`)
                  }
                </button>
              )}
            </div>
          )}

          {/* Course Content */}
          {project.sections && project.sections.length > 0 && (
            <div className="card p-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {language === 'ar' ? 'محتوى المشروع' : 'Project Content'}
              </h4>
              <div className="space-y-3">
                {project.sections.map((section, index) => (
                  <div key={section._id || index} className="border border-gray-200 dark:border-gray-700 rounded-lg">
                    <button
                      onClick={() => toggleSection(section._id || index)}
                      className="w-full px-4 py-3 text-left rtl:text-right flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200"
                    >
                      <div className="flex items-center">
                        <span className="text-sm font-medium text-gray-500 dark:text-gray-400 mr-3 rtl:mr-0 rtl:ml-3">
                          {index + 1}.
                        </span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {section.title}
                        </span>
                      </div>
                      {expandedSections[section._id || index] ? (
                        <ChevronUpIcon className="w-5 h-5 text-gray-400" />
                      ) : (
                        <ChevronDownIcon className="w-5 h-5 text-gray-400" />
                      )}
                    </button>
                    
                    {expandedSections[section._id || index] && (
                      <div className="px-4 pb-4 border-t border-gray-200 dark:border-gray-700">
                        <p className="text-gray-600 dark:text-gray-400 mb-3">
                          {section.description}
                        </p>
                        
                        {hasPurchased ? (
                          <div className="space-y-2">
                            {section.content && (
                              <div className="prose dark:prose-invert max-w-none text-sm">
                                <p>{section.content}</p>
                              </div>
                            )}
                            
                            {/* Files */}
                            <div className="flex flex-wrap gap-2">
                              {section.pdfFile && (
                                <a
                                  href={section.pdfFile.path}
                                  download
                                  className="inline-flex items-center px-3 py-1 bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300 rounded-full text-sm hover:bg-red-200 dark:hover:bg-red-900/40 transition-colors duration-200"
                                >
                                  <DocumentArrowDownIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
                                  {section.pdfFile.originalName || 'PDF'}
                                </a>
                              )}
                              {section.optionalPdfFile && (
                                <a
                                  href={section.optionalPdfFile.path}
                                  download
                                  className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300 rounded-full text-sm hover:bg-blue-200 dark:hover:bg-blue-900/40 transition-colors duration-200"
                                >
                                  <DocumentArrowDownIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
                                  {section.optionalPdfFile.originalName || 'Additional PDF'}
                                </a>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg text-center">
                            <p className="text-gray-500 dark:text-gray-400 text-sm">
                              {language === 'ar' 
                                ? 'يجب شراء المشروع للوصول إلى المحتوى'
                                : 'Purchase the project to access content'
                              }
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Purchase Card */}
          <div className="card p-6 sticky top-6">
            <div className="text-center mb-6">
              <div className="text-3xl font-bold text-primary-600 dark:text-primary-400 mb-2">
                {project.price} <span className="text-lg font-normal">{language === 'ar' ? 'ر.س' : 'SAR'}</span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {language === 'ar' ? 'سعر المشروع' : 'Project Price'}
              </p>
            </div>

            {hasPurchased ? (
              <div className="space-y-3">
                <div className="flex items-center justify-center p-3 bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300 rounded-lg">
                  <CheckBadgeIcon className="w-5 h-5 mr-2 rtl:mr-0 rtl:ml-2" />
                  {language === 'ar' ? 'تم الشراء' : 'Purchased'}
                </div>
                {onRate && (
                  <button
                    onClick={onRate}
                    className="w-full btn-outline"
                  >
                    {language === 'ar' ? 'تقييم المشروع' : 'Rate Project'}
                  </button>
                )}
              </div>
            ) : (
              <button
                onClick={onPurchase}
                className="w-full btn-primary"
                disabled={!user}
              >
                {!user 
                  ? (language === 'ar' ? 'سجل الدخول للشراء' : 'Login to Purchase')
                  : (language === 'ar' ? 'شراء المشروع' : 'Purchase Project')
                }
              </button>
            )}

            {/* Features */}
            <div className="mt-6 space-y-3">
              <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                <CheckBadgeIcon className="w-4 h-4 text-green-500 mr-2 rtl:mr-0 rtl:ml-2" />
                {language === 'ar' ? 'وصول مدى الحياة' : 'Lifetime access'}
              </div>
              <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                <CheckBadgeIcon className="w-4 h-4 text-green-500 mr-2 rtl:mr-0 rtl:ml-2" />
                {language === 'ar' ? 'ملفات قابلة للتحميل' : 'Downloadable resources'}
              </div>
              <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                <CheckBadgeIcon className="w-4 h-4 text-green-500 mr-2 rtl:mr-0 rtl:ml-2" />
                {language === 'ar' ? 'دعم المعلم' : 'Teacher support'}
              </div>
            </div>
          </div>

          {/* Tags */}
          {project.tags && project.tags.length > 0 && (
            <div className="card p-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {language === 'ar' ? 'العلامات' : 'Tags'}
              </h4>
              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800 dark:bg-primary-900/20 dark:text-primary-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectDetails;