import React, { useState, useEffect } from "react";
import { useTheme } from "../../contexts/ThemeContext";
import { useNotification } from "../../contexts/NotificationContext";
import { useAuth } from "../../contexts/AuthContext";
import FormInput from "../common/FormInput";
import { ButtonLoader } from "../common/Loader";
import { Link } from "react-router-dom";
import {
  PhoneIcon,
  UserIcon,
  UserGroupIcon,
  CalendarIcon,
  ClockIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";
import { CALL_TYPES } from "../../utils/constants";

const CallScheduler = ({
  onSubmit,
  onCancel,
  loading = false,
  teachers = [],
  friends = [],
}) => {
  const { language } = useTheme();
  const { showError } = useNotification();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    type: "one-to-one",
    teacherId: "",
    subject: "",
    description: "",
    scheduledAt: "",
    students: [],
  });

  // Pre-select teacher if provided in URL params
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const teacherId = urlParams.get('teacher');
    if (teacherId && teachers.some(t => t._id === teacherId)) {
      setFormData(prev => ({
        ...prev,
        teacherId: teacherId
      }));
    }
  }, [teachers]);

  const [errors, setErrors] = useState({});
  const [selectedFriends, setSelectedFriends] = useState([]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleFriendSelection = (friendId) => {
    setSelectedFriends((prev) => {
      const isSelected = prev.includes(friendId);
      if (isSelected) {
        return prev.filter((id) => id !== friendId);
      } else {
        if (prev.length >= 4) {
          // Max 5 students including initiator
          showError(
            language === "ar"
              ? "يمكن دعوة 4 أصدقاء كحد أقصى"
              : "Maximum 4 friends can be invited"
          );
          return prev;
        }
        return [...prev, friendId];
      }
    });
  };

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      students: selectedFriends,
    }));
  }, [selectedFriends]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.teacherId) {
      newErrors.teacherId =
        language === "ar" ? "يجب اختيار معلم" : "Teacher selection is required";
    }

    if (!formData.subject.trim()) {
      newErrors.subject =
        language === "ar" ? "موضوع المكالمة مطلوب" : "Call subject is required";
    } else if (formData.subject.length < 5) {
      newErrors.subject =
        language === "ar"
          ? "الموضوع يجب أن يكون 5 أحرف على الأقل"
          : "Subject must be at least 5 characters";
    }

    if (!formData.scheduledAt) {
      newErrors.scheduledAt =
        language === "ar" ? "وقت المكالمة مطلوب" : "Call time is required";
    } else {
      const scheduledDate = new Date(formData.scheduledAt);
      const now = new Date();
      if (scheduledDate <= now) {
        newErrors.scheduledAt =
          language === "ar"
            ? "وقت المكالمة يجب أن يكون في المستقبل"
            : "Call time must be in the future";
      }
    }

    if (formData.type === "group" && selectedFriends.length === 0) {
      newErrors.students =
        language === "ar"
          ? "يجب دعوة صديق واحد على الأقل للمكالمة الجماعية"
          : "At least one friend must be invited for group calls";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      showError(
        language === "ar"
          ? "يرجى تصحيح الأخطاء في النموذج"
          : "Please fix the errors in the form"
      );
      return;
    }

    // Check if user has sufficient points for the selected call type
    const requiredPoints = 1;
    if (formData.type === "one-to-one") {
      if ((user?.oneToOneCallPoints || 0) < requiredPoints) {
        showError(
          language === "ar"
            ? "نقاط المكالمات الفردية غير كافية"
            : "Insufficient one-to-one call points"
        );
        return;
      }
    } else if (formData.type === "group") {
      if ((user?.groupCallPoints || 0) < requiredPoints) {
        showError(
          language === "ar"
            ? "نقاط المكالمات الجماعية غير كافية"
            : "Insufficient group call points"
        );
        return;
      }
    }

    try {
      await onSubmit(formData);
    } catch (error) {
      console.error("Form submission error:", error);
    }
  };

  const callTypeOptions = Object.keys(CALL_TYPES).map((key) => ({
    value: CALL_TYPES[key],
    label:
      language === "ar"
        ? CALL_TYPES[key] === "one-to-one"
          ? "مكالمة فردية"
          : "مكالمة جماعية"
        : CALL_TYPES[key] === "one-to-one"
        ? "One-to-One"
        : "Group Call",
  }));

  const teacherOptions = teachers.map((teacher) => ({
    value: teacher._id,
    label: `${teacher.firstName} ${teacher.lastName}${
      teacher.specialization ? ` - ${teacher.specialization}` : ""
    }`,
  }));

  // Get minimum date/time (current time + 1 hour)
  const getMinDateTime = () => {
    const now = new Date();
    now.setHours(now.getHours() + 1);
    return now.toISOString().slice(0, 16);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card p-6">
        {/* Header */}
        <div className="flex items-center space-x-3 rtl:space-x-reverse mb-6">
          <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
            <PhoneIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {language === "ar" ? "جدولة مكالمة فيديو" : "Schedule Video Call"}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {language === "ar"
                ? "احجز مكالمة فيديو مع معلم"
                : "Book a video call with a teacher"}
            </p>
          </div>
        </div>

        {/* Points Display */}
        <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-primary-50 dark:bg-primary-900/20 rounded-lg border border-primary-200 dark:border-primary-800">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary-600 dark:text-primary-400">
              {user?.oneToOneCallPoints || 0}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {language === "ar"
                ? "نقاط المكالمات الفردية"
                : "One-to-One Points"}
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary-600 dark:text-primary-400">
              {user?.groupCallPoints || 0}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {language === "ar"
                ? "نقاط المكالمات الجماعية"
                : "Group Call Points"}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Call Type */}
          <FormInput
            label={language === "ar" ? "نوع المكالمة" : "Call Type"}
            type="select"
            name="type"
            value={formData.type}
            onChange={handleChange}
            options={callTypeOptions}
            error={errors.type}
            required
            disabled={loading}
          />

          {/* Teacher Selection */}
          <FormInput
            label={language === "ar" ? "اختر المعلم" : "Select Teacher"}
            type="select"
            name="teacherId"
            value={formData.teacherId}
            onChange={handleChange}
            options={teacherOptions}
            error={errors.teacherId}
            required
            placeholder={language === "ar" ? "اختر معلم" : "Choose a teacher"}
            leftIcon={<UserIcon className="w-5 h-5" />}
            disabled={loading}
          />

          {/* Call Details */}
          <FormInput
            label={language === "ar" ? "موضوع المكالمة" : "Call Subject"}
            type="text"
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            placeholder={
              language === "ar"
                ? "ما هو موضوع المكالمة؟"
                : "What is the call about?"
            }
            error={errors.subject}
            required
            leftIcon={<DocumentTextIcon className="w-5 h-5" />}
            disabled={loading}
          />

          <FormInput
            label={
              language === "ar"
                ? "وصف إضافي (اختياري)"
                : "Additional Description (Optional)"
            }
            type="textarea"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder={
              language === "ar"
                ? "تفاصيل إضافية حول المكالمة"
                : "Additional details about the call"
            }
            error={errors.description}
            rows={3}
            disabled={loading}
          />

          {/* Scheduled Time */}
          <FormInput
            label={language === "ar" ? "وقت المكالمة" : "Call Time"}
            type="datetime-local"
            name="scheduledAt"
            value={formData.scheduledAt}
            onChange={handleChange}
            error={errors.scheduledAt}
            required
            min={getMinDateTime()}
            leftIcon={<CalendarIcon className="w-5 h-5" />}
            disabled={loading}
            helperText={
              language === "ar"
                ? "يجب أن يكون الوقت بعد ساعة من الآن على الأقل"
                : "Time must be at least 1 hour from now"
            }
          />

          {/* Group Call - Friend Selection */}
          {formData.type === "group" && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <UserGroupIcon className="w-5 h-5 text-gray-400" />
                <label className="form-label">
                  {language === "ar" ? "دعوة الأصدقاء" : "Invite Friends"}
                </label>
              </div>

              {friends.length === 0 ? (
                <div className="text-center py-8 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <UserGroupIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">
                    {language === "ar"
                      ? "لا توجد أصدقاء لدعوتهم"
                      : "No friends to invite"}
                  </p>
                  <Link
                    to="/friends"
                    className="text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 text-sm font-medium"
                  >
                    {language === "ar" ? "إضافة أصدقاء" : "Add Friends"}
                  </Link>
                </div>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {friends.map((friend) => (
                    <label
                      key={friend._id}
                      className="flex items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer transition-colors duration-200"
                    >
                      <input
                        type="checkbox"
                        checked={selectedFriends.includes(friend._id)}
                        onChange={() => handleFriendSelection(friend._id)}
                        disabled={loading}
                        className="form-checkbox text-primary-600 focus:ring-primary-500"
                      />
                      <div className="ml-3 rtl:ml-0 rtl:mr-3 flex items-center space-x-3 rtl:space-x-reverse">
                        {friend.profileImage ? (
                          <img
                            src={friend.profileImage}
                            alt={`${friend.firstName} ${friend.lastName}`}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-8 h-8 bg-gray-200 dark:bg-gray-600 rounded-full flex items-center justify-center">
                            <UserIcon className="w-4 h-4 text-gray-400" />
                          </div>
                        )}
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {friend.firstName} {friend.lastName}
                        </span>
                      </div>
                    </label>
                  ))}
                </div>
              )}

              {errors.students && (
                <p className="form-error">{errors.students}</p>
              )}

              <div className="text-sm text-gray-500 dark:text-gray-400">
                {language === "ar"
                  ? `تم اختيار ${selectedFriends.length} من 4 أصدقاء`
                  : `${selectedFriends.length} of 4 friends selected`}
              </div>
              
              {/* Warning about points requirement for all participants */}
              {selectedFriends.length > 0 && (
                <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-200 dark:border-blue-800">
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <svg className="w-4 h-4 text-blue-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div className="ml-2 rtl:ml-0 rtl:mr-2">
                      <p className="text-xs text-blue-700 dark:text-blue-300">
                        {language === "ar"
                          ? "تأكد من أن جميع الأصدقاء المدعوين لديهم نقاط مكالمات جماعية كافية. سيتم خصم نقطة واحدة من كل مشارك."
                          : "Make sure all invited friends have sufficient group call points. One point will be deducted from each participant."}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Points Cost Display */}
          <div className={`p-4 rounded-lg border ${
            formData.type === "one-to-one" 
              ? (user?.oneToOneCallPoints || 0) >= 1
                ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800"
                : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800"
              : (user?.groupCallPoints || 0) >= 1
                ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800"
                : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800"
          }`}>
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg
                  className={`w-5 h-5 ${
                    formData.type === "one-to-one" 
                      ? (user?.oneToOneCallPoints || 0) >= 1 ? "text-green-400" : "text-red-400"
                      : (user?.groupCallPoints || 0) >= 1 ? "text-green-400" : "text-red-400"
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div className="ml-3 rtl:ml-0 rtl:mr-3">
                <h4 className={`text-sm font-medium ${
                  formData.type === "one-to-one" 
                    ? (user?.oneToOneCallPoints || 0) >= 1 ? "text-green-800 dark:text-green-200" : "text-red-800 dark:text-red-200"
                    : (user?.groupCallPoints || 0) >= 1 ? "text-green-800 dark:text-green-200" : "text-red-800 dark:text-red-200"
                }`}>
                  {language === "ar" ? "تكلفة النقاط" : "Points Cost"}
                </h4>
                <p className={`mt-1 text-sm ${
                  formData.type === "one-to-one" 
                    ? (user?.oneToOneCallPoints || 0) >= 1 ? "text-green-700 dark:text-green-300" : "text-red-700 dark:text-red-300"
                    : (user?.groupCallPoints || 0) >= 1 ? "text-green-700 dark:text-green-300" : "text-red-700 dark:text-red-300"
                }`}>
                  {language === "ar"
                    ? formData.type === "group"
                      ? `هذه المكالمة ستكلف نقطة واحدة من كل مشارك (${selectedFriends.length + 1} مشاركين) من نقاط المكالمات الجماعية`
                      : `هذه المكالمة ستكلف نقطة واحدة من نقاط ${
                        formData.type === "one-to-one"
                          ? "المكالمات الفردية"
                          : "المكالمات الجماعية"
                      }`
                    : formData.type === "group"
                      ? `This call will cost 1 point from each participant (${selectedFriends.length + 1} participants) from group call points`
                      : `This call will cost 1 ${
                        formData.type === "one-to-one" ? "one-to-one" : "group"
                      } call point`}
                </p>
                {formData.type === "group" && (
                  <p className={`mt-1 text-xs ${
                    (user?.groupCallPoints || 0) >= 1 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
                  }`}>
                    {language === "ar"
                      ? `نقاطك الحالية: ${user?.groupCallPoints || 0}`
                      : `Your current points: ${user?.groupCallPoints || 0}`}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-4 rtl:space-x-reverse pt-6 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="btn-outline"
            >
              {language === "ar" ? "إلغاء" : "Cancel"}
            </button>

            <button
              type="submit"
              disabled={loading || (
                formData.type === "one-to-one" 
                  ? (user?.oneToOneCallPoints || 0) < 1
                  : (user?.groupCallPoints || 0) < 1
              )}
              className="btn-primary flex items-center"
            >
              {loading && <ButtonLoader />}
              <PhoneIcon className="w-5 h-5 mr-2 rtl:mr-0 rtl:ml-2" />
              {language === "ar" ? "جدولة المكالمة" : "Schedule Call"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CallScheduler;
