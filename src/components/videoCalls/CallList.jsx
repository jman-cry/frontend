import React from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { useAuth } from "../../contexts/AuthContext";
import CallDetailsModal from "./CallDetailsModal";
import {
  PhoneIcon,
  UserIcon,
  UserGroupIcon,
  CalendarIcon,
  ClockIcon,
  CheckIcon,
  XMarkIcon,
  PlayIcon,
} from "@heroicons/react/24/outline";
import { formatDate, formatTime } from "../../utils/formatDate";
import { CALL_STATUS_LABELS, CALL_TYPE_LABELS } from "../../utils/constants";

const CallList = ({
  calls = [],
  loading = false,
  onAccept,
  onReject,
  onJoin,
  showActions = true,
  socket = null,
  className = "",
}) => {
  const { language } = useTheme();
  const { user } = useAuth();

  const [selectedCall, setSelectedCall] = React.useState(null);
  const [showDetailsModal, setShowDetailsModal] = React.useState(false);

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

  const getCallTypeIcon = (type) => {
    return type === "one-to-one" ? UserIcon : UserGroupIcon;
  };

  const handleViewDetails = (call) => {
    setSelectedCall(call);
    setShowDetailsModal(true);
  };

  const canJoinCall = (call) => {
    const now = new Date();
    const scheduledTime = new Date(call.scheduledAt);
    const timeDiff = scheduledTime.getTime() - now.getTime();

    // Allow joining if call is accepted or ongoing, and within time window
    return ['accepted', 'ongoing'].includes(call.status) && timeDiff <= 15 * 60 * 1000; // 15 minutes before
  };

  const isTeacher = user?.role === "teacher";

  if (loading) {
    return (
      <div className={`space-y-4 ${className}`}>
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="card p-6 animate-pulse">
            <div className="flex items-center space-x-4 rtl:space-x-reverse">
              <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
              </div>
              <div className="space-x-2 rtl:space-x-reverse flex">
                <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
                <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (calls.length === 0) {
    return (
      <div className={`text-center py-12 ${className}`}>
        <PhoneIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          {language === "ar" ? "لا توجد مكالمات" : "No calls found"}
        </h3>
        <p className="text-gray-500 dark:text-gray-400 mb-6">
          {language === "ar"
            ? "لم تقم بجدولة أي مكالمات بعد"
            : "You haven't scheduled any calls yet"}
        </p>
        <Link to="/schedule-call" className="btn-primary">
          {language === "ar" ? "جدولة مكالمة" : "Schedule Call"}
        </Link>
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {calls.map((call) => {
        const CallTypeIcon = getCallTypeIcon(call.type);
        const canJoin = canJoinCall(call);

        return (
          <div
            key={call._id}
            className="card p-6 hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4 rtl:space-x-reverse flex-1">
                {/* Call Type Icon */}
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <CallTypeIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>

                {/* Call Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 rtl:space-x-reverse mb-2">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                      {call.subject}
                    </h3>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                        call.status
                      )}`}
                    >
                      {CALL_STATUS_LABELS[language][call.status] || call.status}
                    </span>
                  </div>

                  <div className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                    <div className="flex items-center">
                      <span className="font-medium mr-2 rtl:mr-0 rtl:ml-2">
                        {language === "ar" ? "النوع:" : "Type:"}
                      </span>
                      {CALL_TYPE_LABELS[language][call.type] || call.type}
                    </div>

                    <div className="flex items-center">
                      <CalendarIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                      {formatDate(call.scheduledAt, {
                        language,
                        format: "short",
                      })}
                      <ClockIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2 ml-4 rtl:ml-0 rtl:mr-4" />
                      {formatTime(call.scheduledAt, language)}
                    </div>

                    <div className="flex items-center">
                      <UserIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                      <span className="font-medium mr-1 rtl:mr-0 rtl:ml-1">
                        {language === "ar" ? "المعلم:" : "Teacher:"}
                      </span>
                      {call.teacher?.firstName} {call.teacher?.lastName}
                    </div>

                    {call.type === "group" && call.students?.length > 1 && (
                      <div className="flex items-center">
                        <UserGroupIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                        <span className="font-medium mr-1 rtl:mr-0 rtl:ml-1">
                          {language === "ar" ? "المشاركون:" : "Participants:"}
                        </span>
                        {call.students.length}{" "}
                        {language === "ar" ? "طلاب" : "students"}
                      </div>
                    )}

                    {call.description && (
                      <p className="text-gray-500 dark:text-gray-400 mt-2">
                        {call.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Actions */}
              {showActions && (
                <div className="flex flex-col space-y-2 ml-4 rtl:ml-0 rtl:mr-4">
                  {/* Teacher Actions */}
                  {isTeacher && call.status === "pending" && (
                    <div className="flex space-x-2 rtl:space-x-reverse">
                      <button
                        onClick={() => onAccept && onAccept(call._id)}
                        className="btn-success btn-sm flex items-center"
                        title={language === "ar" ? "قبول" : "Accept"}
                        disabled={!socket && onAccept}
                      >
                        <CheckIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onReject && onReject(call._id)}
                        className="btn-danger btn-sm flex items-center"
                        title={language === "ar" ? "رفض" : "Reject"}
                        disabled={!socket && onReject}
                      >
                        <XMarkIcon className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* Join Call Button */}
                  {canJoin && onJoin && call.status !== 'completed' && (
                    <button
                      onClick={() => onJoin(call._id)}
                      className="btn-primary btn-sm flex items-center"
                    >
                      <PlayIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
                      {language === "ar" ? "انضمام" : "Join"}
                    </button>
                  )}

                  {/* View Details */}
                  {/* <Link
                    to={`/call/${call.callId}`}
                    className="btn-outline btn-sm text-center"
                  >
                    {language === "ar" ? "التفاصيل" : "Details"}
                  </Link> */}

                  {/* View Details Button */}
                  <button
                    onClick={() => handleViewDetails(call)}
                    className="btn-outline btn-sm"
                  >
                    {language === "ar" ? "عرض التفاصيل" : "View Details"}
                  </button>
                </div>
              )}
            </div>

            {/* Additional Info for Completed Calls */}
            {call.status === "completed" && (
              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                  <div className="flex items-center">
                    <ClockIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
                    {language === "ar" ? "المدة:" : "Duration:"}{" "}
                    {call.duration || 0}{" "}
                    {language === "ar" ? "دقيقة" : "minutes"}
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* Call Details Modal */}
      <CallDetailsModal
        isOpen={showDetailsModal}
        onClose={() => {
          setShowDetailsModal(false);
          setSelectedCall(null);
        }}
        call={selectedCall}
      />
    </div>
  );
};

export default CallList;
