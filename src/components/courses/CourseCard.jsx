import React from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { useAuth } from "../../contexts/AuthContext";
import {
  StarIcon,
  ClockIcon,
  UserIcon,
  AcademicCapIcon,
  CheckBadgeIcon,
  CalendarIcon,
  VideoCameraIcon,
  UsersIcon,
} from "@heroicons/react/24/outline";
import { StarIcon as StarIconSolid } from "@heroicons/react/24/solid";
import {
  DIFFICULTY_LABELS,
  PROJECT_CATEGORY_LABELS,
} from "../../utils/constants";
import { formatDate, formatTime } from "../../utils/formatDate";

const CourseCard = ({
  course,
  showEnrollButton = true,
  onEnrollInSession,
  className = "",
}) => {
  const { language } = useTheme();
  const { user } = useAuth();

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case "Beginner":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300";
      case "Intermediate":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300";
      case "Advanced":
        return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300";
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
        stars.push(<StarIcon key={i} className="w-4 h-4 text-gray-300" />);
      }
    }

    return stars;
  };

  // Get upcoming sessions
  const upcomingSessions =
    course.sessions
      ?.filter(
        (session) =>
          new Date(session.scheduledAt) > new Date() &&
          session.status === "scheduled" &&
          session.enrolledStudents.length < session.maxStudents
      )
      .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt)) || [];

  const nextSession = upcomingSessions[0];

  return (
    <div
      className={`card hover:shadow-lg transition-all duration-300 hover:-translate-y-1 ${className}`}
    >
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

        {/* Difficulty Badge */}
        <div className="absolute top-3 left-3 rtl:left-auto rtl:right-3">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getDifficultyColor(
              course.difficulty
            )}`}
          >
            {DIFFICULTY_LABELS[language][course.difficulty] ||
              course.difficulty}
          </span>
        </div>

        {/* Live Badge */}
        <div className="absolute top-3 right-3 rtl:right-auto rtl:left-3">
          <div className="flex items-center bg-red-500 text-white px-2 py-1 rounded-full text-xs font-medium">
            <div className="w-2 h-2 bg-white rounded-full mr-1 rtl:mr-0 rtl:ml-1 animate-pulse"></div>
            {language === "ar" ? "مباشر" : "LIVE"}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Category */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-primary-600 dark:text-primary-400 font-medium">
            {PROJECT_CATEGORY_LABELS[language][course.category] ||
              course.category}
          </span>
          {course.isApproved && (
            <div className="flex items-center text-green-600 dark:text-green-400">
              <CheckBadgeIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
              <span className="text-xs font-medium">
                {language === "ar" ? "معتمد" : "Approved"}
              </span>
            </div>
          )}
        </div>

        {/* Title */}
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
          {course.title}
        </h3>

        {/* Description */}
        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
          {course.description}
        </p>

        {/* Teacher Info */}
        <div className="flex items-center mb-4">
          {course.teacher?.profileImage ? (
            <img
              src={course.teacher.profileImage}
              alt={`${course.teacher.firstName} ${course.teacher.lastName}`}
              className="w-8 h-8 rounded-full object-cover"
            />
          ) : (
            <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <UserIcon className="w-4 h-4 text-gray-400" />
            </div>
          )}
          <div className="ml-2 rtl:ml-0 rtl:mr-2">
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              {course.teacher?.firstName} {course.teacher?.lastName}
            </p>
            {course.teacher?.specialization && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {course.teacher.specialization}
              </p>
            )}
          </div>
        </div>

        {/* Next Session Info */}
        {nextSession && (
          <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200">
                {language === "ar" ? "الجلسة القادمة" : "Next Session"}
              </h4>
              <span className="text-xs text-blue-600 dark:text-blue-400">
                {nextSession.enrolledStudents.length}/{nextSession.maxStudents}{" "}
                {language === "ar" ? "طلاب" : "students"}
              </span>
            </div>
            <p className="text-sm text-blue-700 dark:text-blue-300 mb-1">
              {nextSession.title}
            </p>
            <div className="flex items-center text-xs text-blue-600 dark:text-blue-400">
              <CalendarIcon className="w-3 h-3 mr-1 rtl:mr-0 rtl:ml-1" />
              {formatDate(nextSession.scheduledAt, {
                language,
                format: "short",
              })}
              <ClockIcon className="w-3 h-3 mr-1 rtl:mr-0 rtl:ml-1 ml-2 rtl:ml-0 rtl:mr-2" />
              {formatTime(nextSession.scheduledAt, language)}
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="flex items-center justify-between mb-4">
          {/* Rating */}
          <div className="flex items-center">
            <div className="flex items-center mr-1 rtl:mr-0 rtl:ml-1">
              {renderStars(course.rating?.average || 0)}
            </div>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              ({course.rating?.count || 0})
            </span>
          </div>

          {/* Sessions Count */}
          <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
            <VideoCameraIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
            <span>
              {course.sessions?.length || 0}{" "}
              {language === "ar" ? "جلسة" : "sessions"}
            </span>
          </div>
        </div>

        {/* Enrollments */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
            <UsersIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
            <span>
              {course.totalEnrollments || 0}{" "}
              {language === "ar" ? "طالب" : "students"}
            </span>
          </div>
        </div>

        {/* Price and Actions */}
        <div className="flex items-center justify-between">
          <div className="text-2xl font-bold text-primary-600 dark:text-primary-400">
            {course.pricePerSession}{" "}
            <span className="text-sm font-normal">
              {language === "ar" ? "ر.س/جلسة" : "SAR/session"}
            </span>
          </div>

          <div className="flex space-x-2 rtl:space-x-reverse">
            <Link to={`/courses/${course._id}`} className="btn-outline btn-sm">
              {language === "ar" ? "عرض" : "View"}
            </Link>

            {/* {showEnrollButton && nextSession && onEnrollInSession && (
              <button
                onClick={() => onEnrollInSession(course, nextSession)}
                className="btn-primary btn-sm"
              >
                {language === 'ar' ? 'تسجيل' : 'Enroll'}
              </button>
            )} */}
          </div>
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

// Skeleton loader for course cards
export const CourseCardSkeleton = ({ className = "" }) => {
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
        <div className="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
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

export default CourseCard;
