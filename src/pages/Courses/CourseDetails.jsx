import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { useAuth } from "../../contexts/AuthContext";
import { useNotification } from "../../contexts/NotificationContext";
import { courseApi } from "../../api/courseApi";
import PaymentForm from "../../components/payments/PaymentForm";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import {
  AcademicCapIcon,
  UserIcon,
  StarIcon,
  ClockIcon,
  CalendarIcon,
  VideoCameraIcon,
  UsersIcon,
  CheckBadgeIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
} from "@heroicons/react/24/outline";
import { StarIcon as StarIconSolid } from "@heroicons/react/24/solid";
import {
  DIFFICULTY_LABELS,
  PROJECT_CATEGORY_LABELS,
} from "../../utils/constants";
import { formatDate, formatTime } from "../../utils/formatDate";

const CourseDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { language, direction } = useTheme();
  const { user } = useAuth();
  const { showError, showSuccess } = useNotification();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);

  useEffect(() => {
    fetchCourseDetails();
  }, [id]);

  const fetchCourseDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await courseApi.getCourseById(id);
      setCourse(response.data);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في تحميل تفاصيل الدورة"
            : "Failed to load course details")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEnrollInSession = (session) => {
    if (!user) {
      showError(
        language === "ar"
          ? "يجب تسجيل الدخول للتسجيل"
          : "Please login to enroll"
      );
      navigate("/login");
      return;
    }
    setSelectedSession(session);
    setShowPaymentModal(true);
  };

  const handlePaymentSubmit = async (paymentData) => {
    try {
      console.log("Submitting course session enrollment:", course._id, selectedSession._id);

      const response = await courseApi.enrollInSession(
        course._id,
        selectedSession._id
      );

      console.log("Course enrollment response:", response);

      if (response.data?.redirectUrl) {
        console.log("Redirecting to payment page:", response.data.redirectUrl);
        window.location.href = response.data.redirectUrl;
      } else {
        console.warn("No redirect URL received for course enrollment");
        showError(
          language === "ar"
            ? "فشل في بدء عملية الدفع"
            : "Failed to initiate payment"
        );
        setShowPaymentModal(false);
      }
    } catch (error) {
      console.error("Course enrollment payment error:", error);

      let errorMessage =
        language === "ar" ? "فشل في عملية الدفع" : "Payment failed";

      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }

      showError(errorMessage);
    }
  };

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
        stars.push(<StarIcon key={i} className="w-5 h-5 text-gray-300" />);
      }
    }

    return stars;
  };

  const getSessionStatus = (session) => {
    const now = new Date();
    const sessionTime = new Date(session.scheduledAt);
    
    if (session.status === 'completed') {
      return { text: language === 'ar' ? 'مكتملة' : 'Completed', color: 'text-gray-500' };
    } else if (session.status === 'ongoing') {
      return { text: language === 'ar' ? 'جارية الآن' : 'Live Now', color: 'text-red-500' };
    } else if (sessionTime < now) {
      return { text: language === 'ar' ? 'فائتة' : 'Missed', color: 'text-red-500' };
    } else if (session.enrolledStudents.length >= session.maxStudents) {
      return { text: language === 'ar' ? 'ممتلئة' : 'Full', color: 'text-yellow-500' };
    } else {
      return { text: language === 'ar' ? 'متاحة' : 'Available', color: 'text-green-500' };
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Loader
          size="lg"
          text={
            language === "ar"
              ? "جاري تحميل تفاصيل الدورة..."
              : "Loading course details..."
          }
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <ErrorMessage
          type="error"
          message={error}
          actions={
            <button
              onClick={() => navigate("/courses")}
              className="btn-primary"
            >
              {language === "ar" ? "العودة للدورات" : "Back to Courses"}
            </button>
          }
        />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="container mx-auto px-4 py-8">
        <ErrorMessage
          type="warning"
          title={language === "ar" ? "الدورة غير موجودة" : "Course Not Found"}
          message={
            language === "ar"
              ? "الدورة المطلوبة غير موجودة أو تم حذفها"
              : "The requested course was not found or has been deleted"
          }
          actions={
            <button
              onClick={() => navigate("/courses")}
              className="btn-primary"
            >
              {language === "ar" ? "العودة للدورات" : "Back to Courses"}
            </button>
          }
        />
      </div>
    );
  }

  // Get upcoming sessions
  const upcomingSessions = course.sessions?.filter(session => 
    new Date(session.scheduledAt) > new Date() && 
    session.status === 'scheduled'
  ).sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt)) || [];

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center space-x-4 rtl:space-x-reverse mb-8">
        <button
          onClick={() => navigate("/courses")}
          className="p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200"
        >
          {direction === "rtl" ? (
            <ArrowRightIcon className="w-6 h-6" />
          ) : (
            <ArrowLeftIcon className="w-6 h-6" />
          )}
        </button>

        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {course.title}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {language === "ar" ? "تفاصيل الدورة" : "Course Details"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Course Header */}
          <div className="relative">
            {course.thumbnail?.url ? (
              <div className="relative h-64 md:h-80 rounded-xl overflow-hidden">
                <img
                  src={course.thumbnail.url}
                  alt={course.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black bg-opacity-40"></div>
                <div className="absolute bottom-6 left-6 rtl:left-auto rtl:right-6 text-white">
                  <div className="flex items-center space-x-2 rtl:space-x-reverse mb-2">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(
                        course.difficulty
                      )}`}
                    >
                      {DIFFICULTY_LABELS[language][course.difficulty] ||
                        course.difficulty}
                    </span>
                    <div className="flex items-center bg-red-500 text-white px-2 py-1 rounded-full text-sm">
                      <div className="w-2 h-2 bg-white rounded-full mr-1 rtl:mr-0 rtl:ml-1 animate-pulse"></div>
                      {language === "ar" ? "مباشر" : "LIVE"}
                    </div>
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold mb-2">
                    {course.title}
                  </h2>
                  <p className="text-lg opacity-90">{course.description}</p>
                </div>
              </div>
            ) : (
              <div className="h-64 md:h-80 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
                <div className="text-center text-white">
                  <VideoCameraIcon className="w-20 h-20 mx-auto mb-4 opacity-80" />
                  <h2 className="text-2xl md:text-3xl font-bold mb-2">
                    {course.title}
                  </h2>
                  <p className="text-lg opacity-90">{course.description}</p>
                </div>
              </div>
            )}
          </div>

          {/* Course Details */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4 rtl:space-x-reverse">
                {course.teacher?.profileImage ? (
                  <img
                    src={course.teacher.profileImage}
                    alt={`${course.teacher.firstName} ${course.teacher.lastName}`}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                    <UserIcon className="w-6 h-6 text-gray-400" />
                  </div>
                )}

                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {course.teacher?.firstName} {course.teacher?.lastName}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {course.teacher?.specialization}
                  </p>
                </div>
              </div>

              <div className="text-right rtl:text-left">
                <div className="flex items-center justify-end rtl:justify-start mb-1">
                  {renderStars(course.rating?.average || 0)}
                  <span className="ml-2 rtl:ml-0 rtl:mr-2 text-sm font-medium text-gray-900 dark:text-white">
                    {course.rating?.average?.toFixed(1) || "0.0"}
                  </span>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  ({course.rating?.count || 0}{" "}
                  {language === "ar" ? "تقييم" : "reviews"})
                </p>
              </div>
            </div>

            <div className="prose dark:prose-invert max-w-none">
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                {course.description}
              </p>
            </div>
          </div>

          {/* Upcoming Sessions */}
          <div className="card p-6">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {language === "ar" ? "الجلسات القادمة" : "Upcoming Sessions"}
            </h4>
            
            {upcomingSessions.length === 0 ? (
              <div className="text-center py-8">
                <CalendarIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 dark:text-gray-400">
                  {language === "ar" ? "لا توجد جلسات مجدولة" : "No sessions scheduled"}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {upcomingSessions.map((session) => {
                  const status = getSessionStatus(session);
                  const isEnrolled = session.enrolledStudents.some(
                    enrollment => enrollment.student._id === user?._id
                  );
                  
                  return (
                    <div
                      key={session._id}
                      className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow duration-200"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 rtl:space-x-reverse mb-2">
                            <h5 className="font-semibold text-gray-900 dark:text-white">
                              {session.title}
                            </h5>
                            <span className={`text-sm font-medium ${status.color}`}>
                              {status.text}
                            </span>
                          </div>
                          
                          <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">
                            {session.description}
                          </p>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div className="flex items-center text-gray-500 dark:text-gray-400">
                              <CalendarIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
                              {formatDate(session.scheduledAt, { language, format: 'short' })}
                            </div>
                            
                            <div className="flex items-center text-gray-500 dark:text-gray-400">
                              <ClockIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
                              {formatTime(session.scheduledAt, language)}
                            </div>
                            
                            <div className="flex items-center text-gray-500 dark:text-gray-400">
                              <ClockIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
                              {session.duration} {language === 'ar' ? 'دقيقة' : 'min'}
                            </div>
                            
                            <div className="flex items-center text-gray-500 dark:text-gray-400">
                              <UsersIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
                              {session.enrolledStudents.length}/{session.maxStudents}
                            </div>
                          </div>
                        </div>

                        <div className="ml-4 rtl:ml-0 rtl:mr-4">
                          {isEnrolled ? (
                            <div className="flex items-center text-green-600 dark:text-green-400">
                              <CheckBadgeIcon className="w-5 h-5 mr-1 rtl:mr-0 rtl:ml-1" />
                              <span className="text-sm font-medium">
                                {language === 'ar' ? 'مسجل' : 'Enrolled'}
                              </span>
                            </div>
                          ) : session.enrolledStudents.length < session.maxStudents ? (
                            <button
                              onClick={() => handleEnrollInSession(session)}
                              className="btn-primary btn-sm"
                            >
                              {language === 'ar' ? 'تسجيل' : 'Enroll'}
                            </button>
                          ) : (
                            <span className="text-sm text-yellow-600 dark:text-yellow-400 font-medium">
                              {language === 'ar' ? 'ممتلئة' : 'Full'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Course Info */}
          <div className="card p-6">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {language === "ar" ? "معلومات الدورة" : "Course Information"}
            </h4>

            <div className="space-y-4">
              <div>
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  {language === "ar" ? "الفئة:" : "Category:"}
                </span>
                <p className="text-gray-900 dark:text-white">
                  {PROJECT_CATEGORY_LABELS[language][course.category] ||
                    course.category}
                </p>
              </div>

              <div>
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  {language === "ar" ? "مستوى الصعوبة:" : "Difficulty:"}
                </span>
                <p className="text-gray-900 dark:text-white">
                  {DIFFICULTY_LABELS[language][course.difficulty] ||
                    course.difficulty}
                </p>
              </div>

              <div>
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  {language === "ar" ? "السعر لكل جلسة:" : "Price per Session:"}
                </span>
                <p className="text-gray-900 dark:text-white">
                  {course.pricePerSession} {language === "ar" ? "ر.س" : "SAR"}
                </p>
              </div>

              <div>
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  {language === "ar" ? "إجمالي الطلاب:" : "Total Students:"}
                </span>
                <p className="text-gray-900 dark:text-white">
                  {course.totalEnrollments || 0}
                </p>
              </div>

              <div>
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  {language === "ar" ? "عدد الجلسات:" : "Total Sessions:"}
                </span>
                <p className="text-gray-900 dark:text-white">
                  {course.sessions?.length || 0}
                </p>
              </div>
            </div>
          </div>

          {/* Tags */}
          {course.tags && course.tags.length > 0 && (
            <div className="card p-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {language === "ar" ? "العلامات" : "Tags"}
              </h4>
              <div className="flex flex-wrap gap-2">
                {course.tags.map((tag, index) => (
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

          {/* Course Features */}
          <div className="card p-6">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {language === "ar" ? "مميزات الدورة" : "Course Features"}
            </h4>
            <ul className="space-y-2">
              <li className="flex items-center">
                <CheckBadgeIcon className="w-5 h-5 text-green-500 mr-2 rtl:mr-0 rtl:ml-2" />
                <span className="text-gray-600 dark:text-gray-400 text-sm">
                  {language === "ar" ? "جلسات فيديو مباشرة" : "Live video sessions"}
                </span>
              </li>
              <li className="flex items-center">
                <CheckBadgeIcon className="w-5 h-5 text-green-500 mr-2 rtl:mr-0 rtl:ml-2" />
                <span className="text-gray-600 dark:text-gray-400 text-sm">
                  {language === "ar" ? "تفاعل مباشر مع المعلم" : "Direct interaction with teacher"}
                </span>
              </li>
              <li className="flex items-center">
                <CheckBadgeIcon className="w-5 h-5 text-green-500 mr-2 rtl:mr-0 rtl:ml-2" />
                <span className="text-gray-600 dark:text-gray-400 text-sm">
                  {language === "ar" ? "حتى 10 طلاب في الجلسة" : "Up to 10 students per session"}
                </span>
              </li>
              <li className="flex items-center">
                <CheckBadgeIcon className="w-5 h-5 text-green-500 mr-2 rtl:mr-0 rtl:ml-2" />
                <span className="text-gray-600 dark:text-gray-400 text-sm">
                  {language === "ar" ? "دردشة نصية أثناء الجلسة" : "Text chat during session"}
                </span>
              </li>
              <li className="flex items-center">
                <CheckBadgeIcon className="w-5 h-5 text-green-500 mr-2 rtl:mr-0 rtl:ml-2" />
                <span className="text-gray-600 dark:text-gray-400 text-sm">
                  {language === "ar" ? "مشاركة الشاشة" : "Screen sharing"}
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && selectedSession && (
        <PaymentForm
          isOpen={showPaymentModal}
          onClose={() => {
            setShowPaymentModal(false);
            setSelectedSession(null);
          }}
          amount={course.pricePerSession}
          description={`${
            language === "ar" ? "التسجيل في جلسة:" : "Enroll in session:"
          } ${selectedSession.title}`}
          onSubmit={handlePaymentSubmit}
          loading={false}
        />
      )}
    </div>
  );
};

export default CourseDetails;