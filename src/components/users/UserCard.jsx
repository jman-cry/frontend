import React from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { formatDate } from "../../utils/formatDate";
import { ROLE_LABELS } from "../../utils/constants";
import {
  UserIcon,
  EnvelopeIcon,
  PhoneIcon,
  CalendarIcon,
  CheckBadgeIcon,
  XCircleIcon,
  PencilIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";

const UserCard = ({
  user,
  showActions = false,
  isSelected = false,
  onSelect,
  onEdit,
  onDelete,
  onToggleStatus,
  className = "",
}) => {
  const { language } = useTheme();

  const getRoleColor = (role) => {
    switch (role) {
      case "admin":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300";
      case "teacher":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300";
      case "student":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300";
    }
  };

  const getStatusColor = (isActive) => {
    return isActive
      ? "text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/20"
      : "text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/20";
  };

  return (
    <div
      className={`card hover:shadow-md transition-all duration-300 ${
        isSelected ? "ring-2 ring-primary-500" : ""
      } ${className}`}
    >
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            {/* Selection Checkbox */}
            {onSelect && (
              <input
                type="checkbox"
                checked={isSelected}
                onChange={onSelect}
                className="form-checkbox text-primary-600 focus:ring-primary-500"
              />
            )}

            {/* Avatar */}
            {user.profileImage ? (
              <img
                src={user.profileImage}
                alt={`${user.firstName} ${user.lastName}`}
                className="w-12 h-12 rounded-full object-cover"
              />
            ) : (
              <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                <UserIcon className="w-6 h-6 text-gray-400" />
              </div>
            )}

            {/* User Info */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {user.firstName} {user.lastName}
              </h3>
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getRoleColor(
                    user.role
                  )}`}
                >
                  {ROLE_LABELS[language][user.role]}
                </span>
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                    user.isActive
                  )}`}
                >
                  {user.isActive
                    ? language === "ar"
                      ? "نشط"
                      : "Active"
                    : language === "ar"
                    ? "غير نشط"
                    : "Inactive"}
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          {showActions && (
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              {onEdit && (
                <button
                  onClick={() => onEdit(user)}
                  className="p-2 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors duration-200"
                  title={language === "ar" ? "تعديل" : "Edit"}
                >
                  <PencilIcon className="w-4 h-4" />
                </button>
              )}

              {onToggleStatus && (
                <button
                  onClick={() => onToggleStatus(user)}
                  className={`p-2 rounded-lg transition-colors duration-200 ${
                    user.isActive
                      ? "text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                      : "text-gray-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                  }`}
                  title={
                    user.isActive
                      ? language === "ar"
                        ? "إلغاء التفعيل"
                        : "Deactivate"
                      : language === "ar"
                      ? "تفعيل"
                      : "Activate"
                  }
                >
                  {user.isActive ? (
                    <XCircleIcon className="w-4 h-4" />
                  ) : (
                    <CheckBadgeIcon className="w-4 h-4" />
                  )}
                </button>
              )}

              {onDelete && (
                <button
                  onClick={() => onDelete(user)}
                  className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors duration-200"
                  title={language === "ar" ? "حذف" : "Delete"}
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Contact Info */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
            <EnvelopeIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
            <span className="truncate">{user.email}</span>
            {user.isEmailVerified && (
              <CheckBadgeIcon className="w-4 h-4 text-green-500 ml-1 rtl:ml-0 rtl:mr-1" />
            )}
          </div>

          {user.phoneNumber && (
            <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
              <PhoneIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
              <span>{user.phoneNumber}</span>
            </div>
          )}

          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
            <CalendarIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
            <span>
              {language === "ar" ? "انضم في" : "Joined"}{" "}
              {formatDate(user.createdAt, { language, format: "short" })}
            </span>
          </div>
        </div>

        {/* Teacher-specific Info */}
        {user.role === "teacher" && (
          <div className="space-y-2 mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            {user.specialization && (
              <div className="text-sm">
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  {language === "ar" ? "التخصص:" : "Specialization:"}
                </span>
                <span className="ml-2 rtl:ml-0 rtl:mr-2 text-gray-600 dark:text-gray-400">
                  {user.specialization}
                </span>
              </div>
            )}

            {user.experience !== undefined && (
              <div className="text-sm">
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  {language === "ar" ? "سنوات الخبرة:" : "Experience:"}
                </span>
                <span className="ml-2 rtl:ml-0 rtl:mr-2 text-gray-600 dark:text-gray-400">
                  {user.experience} {language === "ar" ? "سنوات" : "years"}
                </span>
              </div>
            )}

            {user.earnings && (
              <div className="text-sm">
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  {language === "ar" ? "إجمالي الأرباح:" : "Total Earnings:"}
                </span>
                <span className="ml-2 rtl:ml-0 rtl:mr-2 text-gray-600 dark:text-gray-400">
                  {user.earnings.total || 0} {language === "ar" ? "ر.س" : "SAR"}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Student-specific Info */}
        {user.role === "student" && (
          <div className="space-y-2 mb-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  {language === "ar" ? "المشاريع:" : "Projects:"}
                </span>
                <span className="ml-2 rtl:ml-0 rtl:mr-2 text-gray-600 dark:text-gray-400">
                  {user.purchasedProjects?.length || 0}
                </span>
              </div>


              <div>
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  {language === "ar" ? "نقاط فردية:" : "1-on-1 Points:"}
                </span>
                <span className="ml-2 rtl:ml-0 rtl:mr-2 text-gray-600 dark:text-gray-400">
                  {user.oneToOneCallPoints || 0}
                </span>
              </div>

              <div>
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  {language === "ar" ? "نقاط جماعية:" : "Group Points:"}
                </span>
                <span className="ml-2 rtl:ml-0 rtl:mr-2 text-gray-600 dark:text-gray-400">
                  {user.groupCallPoints || 0}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Bio */}
        {user.bio && (
          <div className="mb-4">
            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
              {user.bio}
            </p>
          </div>
        )}

        {/* Last Login */}
        {user.lastLogin && (
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {language === "ar" ? "آخر دخول:" : "Last login:"}{" "}
            {formatDate(user.lastLogin, { language, format: "datetime" })}
          </div>
        )}
      </div>
    </div>
  );
};

// Skeleton loader for user cards
export const UserCardSkeleton = ({ className = "" }) => {
  return (
    <div className={`card animate-pulse ${className}`}>
      <div className="p-6 space-y-4">
        <div className="flex items-center space-x-3 rtl:space-x-reverse">
          <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
            <div className="flex space-x-2 rtl:space-x-reverse">
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-12"></div>
            </div>
          </div>
        </div>
        <div className="space-y-2">
          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
        </div>
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
      </div>
    </div>
  );
};

export default UserCard;
