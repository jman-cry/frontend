import React from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { useAuth } from "../../contexts/AuthContext";
import { formatDate } from "../../utils/formatDate";
import {
  UserIcon,
  AcademicCapIcon,
  StarIcon,
  ClockIcon,
  PhoneIcon,
  CheckBadgeIcon,
  CalendarIcon,
  ChatBubbleLeftIcon,
} from "@heroicons/react/24/outline";
import { StarIcon as StarIconSolid } from "@heroicons/react/24/solid";

const TeacherCard = ({
  teacher,
  showCallButton = false,
  showMessageButton = false,
  onScheduleCall,
  onSendMessage,
  className = "",
}) => {
  const { language } = useTheme();
  const { user } = useAuth();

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
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start space-x-4 rtl:space-x-reverse mb-4">
          {/* Avatar */}
          {teacher.profileImage ? (
            <img
              src={teacher.profileImage}
              alt={`${teacher.firstName} ${teacher.lastName}`}
              className="w-16 h-16 rounded-full object-cover border-2 border-gray-200 dark:border-gray-700"
            />
          ) : (
            <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center border-2 border-gray-200 dark:border-gray-700">
              <UserIcon className="w-8 h-8 text-gray-400" />
            </div>
          )}

          {/* Basic Info */}
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
              {teacher.firstName} {teacher.lastName}
            </h3>

            {teacher.specialization && (
              <p className="text-sm text-primary-600 dark:text-primary-400 font-medium mb-2">
                {teacher.specialization}
              </p>
            )}

            {/* Rating */}
            <div className="flex items-center mb-2">
              <div className="flex items-center mr-2 rtl:mr-0 rtl:ml-2">
                {renderStars(teacher.rating?.average || 0)}
              </div>
              <span className="text-sm font-medium text-gray-900 dark:text-white mr-1 rtl:mr-0 rtl:ml-1">
                {teacher.rating?.average?.toFixed(1) || "0.0"}
              </span>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                ({teacher.rating?.count || 0}{" "}
                {language === "ar" ? "تقييم" : "reviews"})
              </span>
            </div>

            {/* Availability Status */}
            <div className="flex items-center">
              <div
                className={`w-2 h-2 rounded-full mr-2 rtl:mr-0 rtl:ml-2 ${
                  teacher.isAvailableForCalls ? "bg-green-500" : "bg-red-500"
                }`}
              ></div>
              <span
                className={`text-sm font-medium ${
                  teacher.isAvailableForCalls
                    ? "text-green-600 dark:text-green-400"
                    : "text-red-600 dark:text-red-400"
                }`}
              >
                {teacher.isAvailableForCalls
                  ? language === "ar"
                    ? "متاح للمكالمات"
                    : "Available for calls"
                  : language === "ar"
                  ? "غير متاح"
                  : "Not available"}
              </span>
            </div>
          </div>
        </div>

        {/* Bio */}
        {teacher.bio && (
          <div className="mb-4">
            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3">
              {teacher.bio}
            </p>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <ClockIcon className="w-5 h-5 text-blue-600 dark:text-blue-400 mx-auto mb-1" />
            <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
              {teacher.experience || 0}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">
              {language === "ar" ? "سنوات خبرة" : "Years Experience"}
            </div>
          </div>

          <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <AcademicCapIcon className="w-5 h-5 text-green-600 dark:text-green-400 mx-auto mb-1" />
            <div className="text-lg font-bold text-green-600 dark:text-green-400">
              {teacher.projectsCount || 0}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">
              {language === "ar" ? "مشاريع" : "Projects"}
            </div>
          </div>
        </div>

        {/* Achievements */}
        {teacher.isEmailVerified && (
          <div className="flex items-center mb-4">
            <CheckBadgeIcon className="w-4 h-4 text-green-500 mr-2 rtl:mr-0 rtl:ml-2" />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {language === "ar" ? "معلم موثق" : "Verified Teacher"}
            </span>
          </div>
        )}

        {/* Member Since */}
        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-4">
          <CalendarIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
          <span>
            {language === "ar" ? "عضو منذ" : "Member since"}{" "}
            {formatDate(teacher.createdAt, { language, format: "short" })}
          </span>
        </div>

        {/* Actions */}
        <div className="space-y-2">
          <Link
            to={`/teachers/${teacher._id}`}
            className="w-full btn-outline text-center"
          >
            {language === "ar" ? "عرض الملف الشخصي" : "View Profile"}
          </Link>

          {user && (
            <div className="space-y-2">
              {showCallButton && teacher.isAvailableForCalls && (
                <Link
                  to={`/schedule-call?teacher=${teacher._id}`}
                  className="w-full btn-primary text-center flex items-center justify-center"
                >
                  <PhoneIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                  {language === "ar" ? "حجز مكالمة" : "Book Call"}
                </Link>
              )}

              {showMessageButton && onSendMessage && (
                <button
                  onClick={() => onSendMessage(teacher)}
                  className="w-full btn-outline flex items-center justify-center"
                >
                  <ChatBubbleLeftIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                  {language === "ar" ? "رسالة مباشرة" : "Direct Message"}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Skeleton loader for teacher cards
export const TeacherCardSkeleton = ({ className = "" }) => {
  return (
    <div className={`card animate-pulse ${className}`}>
      <div className="p-6 space-y-4">
        <div className="flex items-start space-x-4 rtl:space-x-reverse">
          <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
          <div className="flex-1 space-y-2">
            <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
          </div>
        </div>
        <div className="space-y-2">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-5/6"></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="h-16 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
          <div className="h-16 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
        </div>
        <div className="space-y-2">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
      </div>
    </div>
  );
};

export default TeacherCard;