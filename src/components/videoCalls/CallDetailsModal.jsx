import React from "react";
import { useTheme } from "../../contexts/ThemeContext";
import { formatDate, formatTime } from "../../utils/formatDate";
import { CALL_STATUS_LABELS, CALL_TYPE_LABELS } from "../../utils/constants";
import Modal from "../common/Modal";
import {
  PhoneIcon,
  UserIcon,
  UserGroupIcon,
  CalendarIcon,
  ClockIcon,
  DocumentTextIcon,
  ChatBubbleLeftIcon,
  StarIcon,
} from "@heroicons/react/24/outline";
import { StarIcon as StarIconSolid } from "@heroicons/react/24/solid";

const CallDetailsModal = ({ isOpen, onClose, call }) => {
  const { language } = useTheme();

  if (!call) return null;

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/20";
      case "ongoing":
        return "text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/20";
      case "accepted":
        return "text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/20";
      case "pending":
        return "text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/20";
      case "rejected":
      case "cancelled":
        return "text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/20";
      default:
        return "text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-900/20";
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= rating) {
        stars.push(
          <StarIconSolid key={i} className="w-4 h-4 text-yellow-400" />
        );
      } else {
        stars.push(<StarIcon key={i} className="w-4 h-4 text-gray-300" />);
      }
    }
    return stars;
  };

  const formatDuration = (minutes) => {
    if (!minutes) return language === "ar" ? "غير محدد" : "Not specified";

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (language === "ar") {
      if (hours > 0) {
        return `${hours} ساعة${
          remainingMinutes > 0 ? ` و ${remainingMinutes} دقيقة` : ""
        }`;
      }
      return `${remainingMinutes} دقيقة`;
    } else {
      if (hours > 0) {
        return `${hours}h ${remainingMinutes}m`;
      }
      return `${remainingMinutes}m`;
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={language === "ar" ? "تفاصيل المكالمة" : "Call Details"}
      size="lg"
    >
      <div className="space-y-6">
        {/* Call Header */}
        <div className="flex items-start space-x-4 rtl:space-x-reverse">
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center flex-shrink-0">
            {call.type === "one-to-one" ? (
              <UserIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            ) : (
              <UserGroupIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            )}
          </div>

          <div className="flex-1">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              {call.subject}
            </h3>
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                  call.status
                )}`}
              >
                {CALL_STATUS_LABELS[language][call.status] || call.status}
              </span>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {CALL_TYPE_LABELS[language][call.type] || call.type}
              </span>
            </div>
          </div>
        </div>

        {/* Call Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Basic Details */}
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-900 dark:text-white">
              {language === "ar" ? "تفاصيل المكالمة" : "Call Details"}
            </h4>

            <div className="space-y-3">
              <div className="flex items-center">
                <CalendarIcon className="w-5 h-5 text-gray-400 mr-3 rtl:mr-0 rtl:ml-3" />
                <div>
                  <div className="text-sm font-medium text-gray-900 dark:text-white">
                    {formatDate(call.scheduledAt, { language, format: "full" })}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {language === "ar" ? "تاريخ المكالمة" : "Scheduled Date"}
                  </div>
                </div>
              </div>

              <div className="flex items-center">
                <ClockIcon className="w-5 h-5 text-gray-400 mr-3 rtl:mr-0 rtl:ml-3" />
                <div>
                  <div className="text-sm font-medium text-gray-900 dark:text-white">
                    {formatTime(call.scheduledAt, language)}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {language === "ar" ? "وقت المكالمة" : "Scheduled Time"}
                  </div>
                </div>
              </div>

              {call.duration && (
                <div className="flex items-center">
                  <ClockIcon className="w-5 h-5 text-gray-400 mr-3 rtl:mr-0 rtl:ml-3" />
                  <div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {formatDuration(call.duration)}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {language === "ar" ? "مدة المكالمة" : "Call Duration"}
                    </div>
                  </div>
                </div>
              )}

              {call.pointsUsed && (
                <div className="flex items-center">
                  <StarIcon className="w-5 h-5 text-gray-400 mr-3 rtl:mr-0 rtl:ml-3" />
                  <div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {call.pointsUsed} {language === "ar" ? "نقطة" : "points"}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {language === "ar" ? "النقاط المستخدمة" : "Points Used"}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Participants */}
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-900 dark:text-white">
              {language === "ar" ? "المشاركون" : "Participants"}
            </h4>

            <div className="space-y-3">
              {/* Teacher */}
              <div className="flex items-center space-x-3 rtl:space-x-reverse">
                {call.teacher?.profileImage ? (
                  <img
                    src={call.teacher.profileImage}
                    alt={`${call.teacher.firstName} ${call.teacher.lastName}`}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center">
                    <UserIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                )}
                <div>
                  <div className="text-sm font-medium text-gray-900 dark:text-white">
                    {call.teacher?.firstName} {call.teacher?.lastName}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {language === "ar" ? "المعلم" : "Teacher"}
                    {call.teacher?.specialization &&
                      ` • ${call.teacher.specialization}`}
                  </div>
                </div>
              </div>

              {/* Students */}
              {call.students &&
                call.students.map((student, index) => (
                  <div
                    key={student._id || index}
                    className="flex items-center space-x-3 rtl:space-x-reverse"
                  >
                    {student.profileImage ? (
                      <img
                        src={student.profileImage}
                        alt={`${student.firstName} ${student.lastName}`}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
                        <UserIcon className="w-5 h-5 text-green-600 dark:text-green-400" />
                      </div>
                    )}
                    <div>
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {student.firstName} {student.lastName}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {language === "ar" ? "طالب" : "Student"}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Description */}
        {call.description && (
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
              {language === "ar" ? "الوصف" : "Description"}
            </h4>
            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                {call.description}
              </p>
            </div>
          </div>
        )}

        {/* Teacher Notes */}
        {call.teacherNotes && (
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
              {language === "ar" ? "ملاحظات المعلم" : "Teacher Notes"}
            </h4>
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                {call.teacherNotes}
              </p>
            </div>
          </div>
        )}

        {/* Call Timeline */}
        <div>
          <h4 className="font-semibold text-gray-900 dark:text-white mb-4">
            {language === "ar" ? "الجدول الزمني" : "Timeline"}
          </h4>

          <div className="space-y-3">
            <div className="flex items-center space-x-3 rtl:space-x-reverse">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <div className="text-sm">
                <span className="font-medium text-gray-900 dark:text-white">
                  {language === "ar" ? "تم الإنشاء:" : "Created:"}
                </span>
                <span className="text-gray-600 dark:text-gray-400 ml-2 rtl:ml-0 rtl:mr-2">
                  {formatDate(call.createdAt, { language, format: "datetime" })}
                </span>
              </div>
            </div>

            {call.respondedAt && (
              <div className="flex items-center space-x-3 rtl:space-x-reverse">
                <div
                  className={`w-2 h-2 rounded-full ${
                    call.status === "accepted" ? "bg-green-500" : "bg-red-500"
                  }`}
                ></div>
                <div className="text-sm">
                  <span className="font-medium text-gray-900 dark:text-white">
                    {call.status === "accepted"
                      ? language === "ar"
                        ? "تم القبول:"
                        : "Accepted:"
                      : language === "ar"
                      ? "تم الرفض:"
                      : "Rejected:"}
                  </span>
                  <span className="text-gray-600 dark:text-gray-400 ml-2 rtl:ml-0 rtl:mr-2">
                    {formatDate(call.respondedAt, {
                      language,
                      format: "datetime",
                    })}
                  </span>
                </div>
              </div>
            )}

            {call.startedAt && (
              <div className="flex items-center space-x-3 rtl:space-x-reverse">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <div className="text-sm">
                  <span className="font-medium text-gray-900 dark:text-white">
                    {language === "ar" ? "بدأت المكالمة:" : "Call Started:"}
                  </span>
                  <span className="text-gray-600 dark:text-gray-400 ml-2 rtl:ml-0 rtl:mr-2">
                    {formatDate(call.startedAt, {
                      language,
                      format: "datetime",
                    })}
                  </span>
                </div>
              </div>
            )}

            {call.endedAt && (
              <div className="flex items-center space-x-3 rtl:space-x-reverse">
                <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                <div className="text-sm">
                  <span className="font-medium text-gray-900 dark:text-white">
                    {language === "ar" ? "انتهت المكالمة:" : "Call Ended:"}
                  </span>
                  <span className="text-gray-600 dark:text-gray-400 ml-2 rtl:ml-0 rtl:mr-2">
                    {formatDate(call.endedAt, { language, format: "datetime" })}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Feedback */}
        {call.feedback && call.feedback.length > 0 && (
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-4">
              {language === "ar" ? "التقييمات" : "Feedback"}
            </h4>

            <div className="space-y-4">
              {call.feedback.map((feedback, index) => (
                <div
                  key={index}
                  className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2 rtl:space-x-reverse">
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {feedback.user?.firstName} {feedback.user?.lastName}
                      </span>
                      <div className="flex items-center">
                        {renderStars(feedback.rating)}
                      </div>
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {formatDate(feedback.createdAt, {
                        language,
                        format: "short",
                      })}
                    </span>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 text-sm">
                    {feedback.comment}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recording Info */}

        {/* Call ID */}
        <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {language === "ar" ? "معرف المكالمة:" : "Call ID:"}
            <span className="font-mono ml-2 rtl:ml-0 rtl:mr-2">
              {call.callId || call._id}
            </span>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default CallDetailsModal;
