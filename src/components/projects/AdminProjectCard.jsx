import React from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import {
  StarIcon,
  ClockIcon,
  UserIcon,
  AcademicCapIcon,
  CheckBadgeIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";
import { StarIcon as StarIconSolid } from "@heroicons/react/24/solid";
import {
  DIFFICULTY_LABELS,
  PROJECT_CATEGORY_LABELS,
} from "../../utils/constants";
import { formatDate } from "../../utils/formatDate";

const AdminProjectCard = ({ project, onApprove, onDelete, className = "" }) => {
  const { language } = useTheme();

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

  return (
    <div
      className={`card hover:shadow-lg transition-all duration-300 hover:-translate-y-1 ${className}`}
    >
      {/* Image */}
      <div className="relative">
        {project.thumbnail?.url ? (
          <img
            src={project.thumbnail.url}
            alt={project.title}
            className="w-full h-48 object-cover rounded-t-xl"
          />
        ) : (
          <div className="w-full h-48 bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/20 dark:to-primary-800/20 rounded-t-xl flex items-center justify-center">
            <AcademicCapIcon className="w-16 h-16 text-primary-400 dark:text-primary-600" />
          </div>
        )}

        {/* Status Badge */}
        <div className="absolute top-3 left-3 rtl:left-auto rtl:right-3">
          {project.isApproved ? (
            <div className="flex items-center bg-green-500 text-white px-2 py-1 rounded-full text-xs font-medium">
              <CheckBadgeIcon className="w-3 h-3 mr-1 rtl:mr-0 rtl:ml-1" />
              {language === "ar" ? "معتمد" : "Approved"}
            </div>
          ) : (
            <div className="flex items-center bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-medium">
              <ClockIcon className="w-3 h-3 mr-1 rtl:mr-0 rtl:ml-1" />
              {language === "ar" ? "قيد المراجعة" : "Pending"}
            </div>
          )}
        </div>

        {/* Difficulty Badge */}
        <div className="absolute top-3 right-3 rtl:right-auto rtl:left-3">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getDifficultyColor(
              project.difficulty
            )}`}
          >
            {DIFFICULTY_LABELS[language][project.difficulty] ||
              project.difficulty}
          </span>
        </div>

        {/* Admin Actions Overlay */}
        <div className="absolute bottom-3 right-3 rtl:right-auto rtl:left-3 flex space-x-1 rtl:space-x-reverse">
          <Link
            to={`/admin/projects/${project._id}`}
            className="p-2 bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
            title={language === "ar" ? "عرض" : "View"}
          >
            <EyeIcon className="w-4 h-4" />
          </Link>

          <Link
            to={`/admin/projects/${project._id}/edit`}
            className="p-2 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
            title={language === "ar" ? "تعديل" : "Edit"}
          >
            <PencilIcon className="w-4 h-4" />
          </Link>

          {!project.isApproved && onApprove && (
            <button
              onClick={() => onApprove(project)}
              className="p-2 bg-white dark:bg-gray-800 text-green-600 dark:text-green-400 rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
              title={language === "ar" ? "اعتماد" : "Approve"}
            >
              <CheckBadgeIcon className="w-4 h-4" />
            </button>
          )}

          {onDelete && (
            <button
              onClick={() => onDelete(project)}
              className="p-2 bg-white dark:bg-gray-800 text-red-600 dark:text-red-400 rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
              title={language === "ar" ? "حذف" : "Delete"}
            >
              <TrashIcon className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Category */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-primary-600 dark:text-primary-400 font-medium">
            {PROJECT_CATEGORY_LABELS[language][project.category] ||
              project.category}
          </span>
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
              {project.estimatedHours} {language === "ar" ? "ساعة" : "hours"}
            </span>
          </div>
        </div>

        {/* Enrollments and Price */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
            <UserIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
            <span>
              {project.totalEnrollments || 0}{" "}
              {language === "ar" ? "طالب" : "students"}
            </span>
          </div>

          <div className="text-lg font-bold text-primary-600 dark:text-primary-400">
            {project.price}{" "}
            <span className="text-sm font-normal">
              {language === "ar" ? "ر.س" : "SAR"}
            </span>
          </div>
        </div>

        {/* Created Date */}
        <div className="text-xs text-gray-500 dark:text-gray-400 mb-4">
          {language === "ar" ? "تم الإنشاء:" : "Created:"}{" "}
          {formatDate(project.createdAt, { language, format: "short" })}
        </div>

        {/* Tags */}
        {project.tags && project.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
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

export default AdminProjectCard;
