import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { useAuth } from "../../contexts/AuthContext";
import { useNotification } from "../../contexts/NotificationContext";
import { studentApi } from "../../api/studentApi";
import { teacherApi } from "../../api/teacherApi";
import ProjectCard from "../../components/projects/ProjectCard";
import MessageTeacherModal from "../../components/teachers/MessageTeacherModal";
import { RatingDisplay } from "../../components/ratings/RatingForm";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import {
  UserIcon,
  AcademicCapIcon,
  StarIcon,
  ClockIcon,
  PhoneIcon,
  CheckBadgeIcon,
  CalendarIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ChatBubbleLeftIcon,
} from "@heroicons/react/24/outline";
import { formatDate } from "../../utils/formatDate";

const TeacherProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { language, direction } = useTheme();
  const { user } = useAuth();
  const { showError } = useNotification();

  const [teacher, setTeacher] = useState(null);
  const [teacherProjects, setTeacherProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);

  useEffect(() => {
    fetchTeacherData();
  }, [id]);

  const fetchTeacherData = async () => {
    try {
      setLoading(true);

      // Get all available teachers and find the specific one
      const teachersResponse = await studentApi.getAvailableTeachers();
      const foundTeacher = teachersResponse.data.find((t) => t._id === id);

      if (!foundTeacher) {
        throw new Error("Teacher not found");
      }

      setTeacher(foundTeacher);

      // Fetch teacher's projects
      setProjectsLoading(true);
      try {
        const projectsResponse = await studentApi.browseProjects({
          teacher: id,
          limit: 6,
        });
        setTeacherProjects(projectsResponse.data || []);
      } catch (projectsError) {
        console.error("Failed to load teacher projects:", projectsError);
        // Don't fail the whole page if projects can't be loaded
      } finally {
        setProjectsLoading(false);
      }
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في تحميل بيانات المعلم"
            : "Failed to load teacher data")
      );
      navigate("/teachers");
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = () => {
    if (!user) {
      showError(
        language === "ar"
          ? "يجب تسجيل الدخول لإرسال رسالة"
          : "Please login to send a message"
      );
      return;
    }
    setShowMessageModal(true);
  };
  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Loader
          size="lg"
          text={
            language === "ar"
              ? "جاري تحميل بيانات المعلم..."
              : "Loading teacher data..."
          }
        />
      </div>
    );
  }

  if (!teacher) {
    return (
      <div className="container mx-auto px-4 py-8">
        <ErrorMessage
          type="error"
          title={language === "ar" ? "المعلم غير موجود" : "Teacher Not Found"}
          message={
            language === "ar"
              ? "المعلم المطلوب غير موجود"
              : "The requested teacher was not found"
          }
          actions={
            <button
              onClick={() => navigate("/teachers")}
              className="btn-primary"
            >
              {language === "ar" ? "العودة للمعلمين" : "Back to Teachers"}
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center space-x-4 rtl:space-x-reverse mb-8">
        <button
          onClick={() => navigate("/teachers")}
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
            {language === "ar" ? "الملف الشخصي للمعلم" : "Teacher Profile"}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {language === "ar"
              ? "تعرف على المعلم ومشاريعه"
              : "Learn about the teacher and their projects"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Teacher Info */}
        <div className="lg:col-span-1 space-y-6">
          {/* Profile Card */}
          <div className="card p-6 text-center">
            {/* Profile Image */}
            <div className="mb-6">
              {teacher.profileImage ? (
                <img
                  src={teacher.profileImage}
                  alt={`${teacher.firstName} ${teacher.lastName}`}
                  className="w-32 h-32 rounded-full object-cover mx-auto border-4 border-gray-200 dark:border-gray-700"
                />
              ) : (
                <div className="w-32 h-32 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto border-4 border-gray-200 dark:border-gray-700">
                  <UserIcon className="w-16 h-16 text-gray-400" />
                </div>
              )}
            </div>

            {/* Basic Info */}
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              {teacher.firstName} {teacher.lastName}
            </h2>

            {teacher.specialization && (
              <p className="text-primary-600 dark:text-primary-400 font-medium mb-4">
                {teacher.specialization}
              </p>
            )}

            {/* Rating */}
            <div className="flex items-center justify-center mb-4">
              <RatingDisplay
                rating={teacher.rating}
                showCount={true}
                size="md"
              />
            </div>

            {/* Availability Status */}
            <div className="mb-6">
              <div
                className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                  teacher.isAvailableForCalls
                    ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300"
                    : "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300"
                }`}
              >
                <div
                  className={`w-2 h-2 rounded-full mr-2 rtl:mr-0 rtl:ml-2 ${
                    teacher.isAvailableForCalls ? "bg-green-500" : "bg-red-500"
                  }`}
                ></div>
                {teacher.isAvailableForCalls
                  ? language === "ar"
                    ? "متاح للمكالمات"
                    : "Available for calls"
                  : language === "ar"
                  ? "غير متاح حالياً"
                  : "Currently unavailable"}
              </div>
            </div>

            {/* Action Buttons */}
            {user && teacher.isAvailableForCalls && (
              <div className="space-y-3">
                <Link
                  to={`/schedule-call?teacher=${teacher._id}`}
                  className="w-full btn-primary flex items-center justify-center"
                >
                  <PhoneIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                  {language === "ar" ? "حجز مكالمة" : "Book Call"}
                </Link>
              </div>
            )}

            {/* Bio */}
            {teacher.bio && (
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                  {language === "ar" ? "نبذة شخصية" : "About"}
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                  {teacher.bio}
                </p>
              </div>
            )}
          </div>

          {/* Stats Card */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {language === "ar" ? "الإحصائيات" : "Statistics"}
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <ClockIcon className="w-5 h-5 text-gray-400 mr-3 rtl:mr-0 rtl:ml-3" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {language === "ar" ? "سنوات الخبرة" : "Years of Experience"}
                  </span>
                </div>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {teacher.experience || 0}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <AcademicCapIcon className="w-5 h-5 text-gray-400 mr-3 rtl:mr-0 rtl:ml-3" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {language === "ar" ? "المشاريع" : "Projects"}
                  </span>
                </div>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {teacherProjects.length}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <StarIcon className="w-5 h-5 text-gray-400 mr-3 rtl:mr-0 rtl:ml-3" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {language === "ar" ? "التقييمات" : "Reviews"}
                  </span>
                </div>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {teacher.rating?.count || 0}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <CalendarIcon className="w-5 h-5 text-gray-400 mr-3 rtl:mr-0 rtl:ml-3" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {language === "ar" ? "عضو منذ" : "Member Since"}
                  </span>
                </div>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {formatDate(teacher.createdAt, { language, format: "short" })}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Teacher Projects */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                {language === "ar"
                  ? "مشاريع المعلم"
                  : "Teacher's Projects"}
              </h3>
              {teacherProjects.length > 6 && (
                <Link
                  to={`/projects?teacher=${teacher._id}`}
                  className="text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 text-sm font-medium"
                >
                  {language === "ar" ? "عرض الكل" : "View All"}
                </Link>
              )}
            </div>

            {projectsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="card animate-pulse">
                    <div className="w-full h-48 bg-gray-200 dark:bg-gray-700 rounded-t-xl"></div>
                    <div className="p-6 space-y-4">
                      <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                      <div className="space-y-2">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : teacherProjects.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <AcademicCapIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  {language === "ar" ? "لا توجد مشاريع" : "No Projects Yet"}
                </h4>
                <p className="text-gray-500 dark:text-gray-400">
                  {language === "ar"
                    ? "هذا المعلم لم ينشر أي مشاريع بعد"
                    : "This teacher hasn't published any projects yet"}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {teacherProjects.slice(0, 6).map((project) => (
                  <ProjectCard
                    key={project._id}
                    project={project}
                    showPurchaseButton={!!user}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Specialization Details */}
          {teacher.specialization && (
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {language === "ar" ? "التخصص والخبرة" : "Specialization & Expertise"}
              </h3>

              <div className="space-y-4">
                <div className="flex items-center">
                  <AcademicCapIcon className="w-5 h-5 text-primary-600 dark:text-primary-400 mr-3 rtl:mr-0 rtl:ml-3" />
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">
                      {teacher.specialization}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {language === "ar" ? "التخصص الرئيسي" : "Primary Specialization"}
                    </div>
                  </div>
                </div>

                <div className="flex items-center">
                  <ClockIcon className="w-5 h-5 text-primary-600 dark:text-primary-400 mr-3 rtl:mr-0 rtl:ml-3" />
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">
                      {teacher.experience || 0} {language === "ar" ? "سنوات" : "years"}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {language === "ar" ? "سنوات الخبرة" : "Years of Experience"}
                    </div>
                  </div>
                </div>

                <div className="flex items-center">
                  <CalendarIcon className="w-5 h-5 text-primary-600 dark:text-primary-400 mr-3 rtl:mr-0 rtl:ml-3" />
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">
                      {formatDate(teacher.createdAt, { language, format: "short" })}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {language === "ar" ? "انضم للمنصة" : "Joined Platform"}
                    </div>
                  </div>
                </div>

                {teacher.isEmailVerified && (
                  <div className="flex items-center">
                    <CheckBadgeIcon className="w-5 h-5 text-green-500 mr-3 rtl:mr-0 rtl:ml-3" />
                    <div>
                      <div className="font-medium text-green-600 dark:text-green-400">
                        {language === "ar" ? "معلم موثق" : "Verified Teacher"}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {language === "ar" ? "تم التحقق من الهوية" : "Identity verified"}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Contact Actions */}
          {user && (
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {language === "ar" ? "التواصل مع المعلم" : "Contact Teacher"}
              </h3>

              <div className="space-y-3">
                {teacher.isAvailableForCalls ? (
                  <Link
                    to={`/schedule-call?teacher=${teacher._id}`}
                    className="w-full btn-primary flex items-center justify-center"
                  >
                    <PhoneIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                    {language === "ar" ? "حجز مكالمة فيديو" : "Book Video Call"}
                  </Link>
                ) : (
                  <div className="w-full bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 py-3 px-4 rounded-lg text-center text-sm">
                    {language === "ar"
                      ? "المعلم غير متاح للمكالمات حالياً"
                      : "Teacher is currently unavailable for calls"}
                  </div>
                )}

                <button
                  onClick={handleSendMessage}
                  className="w-full btn-outline flex items-center justify-center"
                >
                  <ChatBubbleLeftIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                  {language === "ar" ? "إرسال رسالة مباشرة" : "Send Direct Message"}
                </button>
              </div>

              {/* Call Pricing Info */}
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <h4 className="font-medium text-gray-900 dark:text-white mb-3">
                  {language === "ar" ? "أسعار المكالمات" : "Call Pricing"}
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">
                      {language === "ar" ? "مكالمة فردية:" : "One-to-One:"}
                    </span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      150 {language === "ar" ? "ر.س" : "SAR"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">
                      {language === "ar" ? "مكالمة جماعية:" : "Group Call:"}
                    </span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      100 {language === "ar" ? "ر.س" : "SAR"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Projects Section */}
          <div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
              {language === "ar" ? "المشاريع التعليمية" : "Educational Projects"}
            </h3>

            {projectsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="card animate-pulse">
                    <div className="w-full h-48 bg-gray-200 dark:bg-gray-700 rounded-t-xl"></div>
                    <div className="p-6 space-y-4">
                      <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                      <div className="space-y-2">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : teacherProjects.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <AcademicCapIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  {language === "ar" ? "لا توجد مشاريع" : "No Projects Yet"}
                </h4>
                <p className="text-gray-500 dark:text-gray-400">
                  {language === "ar"
                    ? "هذا المعلم لم ينشر أي مشاريع بعد"
                    : "This teacher hasn't published any projects yet"}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {teacherProjects.map((project) => (
                  <ProjectCard
                    key={project._id}
                    project={project}
                    showPurchaseButton={!!user}
                  />
                ))}
              </div>
            )}

            {teacherProjects.length > 6 && (
              <div className="text-center mt-8">
                <Link
                  to={`/projects?teacher=${teacher._id}`}
                  className="btn-outline"
                >
                  {language === "ar"
                    ? "عرض جميع المشاريع"
                    : "View All Projects"}
                </Link>
              </div>
            )}
          </div>

          {/* Teaching Philosophy */}
          {teacher.bio && (
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {language === "ar" ? "فلسفة التدريس" : "Teaching Philosophy"}
              </h3>
              <div className="prose dark:prose-invert max-w-none">
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                  {teacher.bio}
                </p>
              </div>
            </div>
          )}

          {/* Call to Action */}
          {user && teacher.isAvailableForCalls && (
            <div className="card p-6 bg-gradient-to-r from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20 border border-primary-200 dark:border-primary-800">
              <div className="text-center">
                <h3 className="text-lg font-semibold text-primary-800 dark:text-primary-200 mb-2">
                  {language === "ar"
                    ? "جاهز لبدء التعلم؟"
                    : "Ready to Start Learning?"}
                </h3>
                <p className="text-primary-700 dark:text-primary-300 mb-4">
                  {language === "ar"
                    ? "احجز مكالمة فيديو مع هذا المعلم المتميز"
                    : "Book a video call with this excellent teacher"}
                </p>
                <Link
                  to={`/schedule-call?teacher=${teacher._id}`}
                  className="btn-primary"
                >
                  <PhoneIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                  {language === "ar" ? "حجز مكالمة الآن" : "Book Call Now"}
                </Link>
              </div>
            </div>
          )}
        </div>

      {/* Message Teacher Modal */}
      {showMessageModal && (
        <MessageTeacherModal
          isOpen={showMessageModal}
          onClose={() => setShowMessageModal(false)}
          teacher={teacher}
          loading={false}
        />
      )}
      </div>
    </div>
  );
};

export default TeacherProfile;