import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { useNotification } from "../../contexts/NotificationContext";
import { studentApi } from "../../api/studentApi";
import { courseApi } from "../../api/courseApi";
import StatsCard from "../../components/dashboard/StatsCard";
import RecentList, {
  RecentPurchases,
} from "../../components/dashboard/RecentList";
import Loader from "../../components/common/Loader";
import {
  AcademicCapIcon,
  VideoCameraIcon,
  PhoneIcon,
  UserGroupIcon,
  CreditCardIcon,
  PlusIcon,
  StarIcon,
  CalendarIcon,
  UsersIcon,
  PlayIcon
} from "@heroicons/react/24/outline";

const StudentDashboard = () => {
  const { language } = useTheme();
  const { showError } = useNotification();

  const [stats, setStats] = useState(null);
  const [recentPurchases, setRecentPurchases] = useState([]);
  const [enrolledSessions, setEnrolledSessions] = useState([]);
  const [upcomingSessions, setUpcomingSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [statsResponse, sessionsResponse] = await Promise.all([
        studentApi.getDashboard(),
        courseApi.getStudentSessions()
      ]);

      setStats(statsResponse.data);
      setRecentPurchases(statsResponse.data.recentPurchases || []);
      setEnrolledSessions(sessionsResponse.data || []);
      
      // Filter upcoming sessions
      const upcoming = sessionsResponse.data.filter(session => 
        new Date(session.scheduledAt) > new Date() && 
        ['scheduled', 'ongoing'].includes(session.status)
      ).sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt));
      
      setUpcomingSessions(upcoming.slice(0, 5));
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في تحميل البيانات"
            : "Failed to load dashboard data")
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Loader
          size="lg"
          text={
            language === "ar"
              ? "جاري تحميل لوحة التحكم..."
              : "Loading dashboard..."
          }
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {language === "ar" ? "لوحة تحكم الطالب" : "Student Dashboard"}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {language === "ar"
              ? "تتبع تقدمك ومشترياتك"
              : "Track your progress and purchases"}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4">
          <Link to="/schedule-call" className="btn-outline">
            <PhoneIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
            {language === "ar" ? "جدولة مكالمة" : "Schedule Call"}
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title={language === "ar" ? "المشاريع المشتراة" : "Purchased Projects"}
          value={stats?.purchases?.projects || 0}
          icon={AcademicCapIcon}
          color="primary"
          onClick={() => (window.location.href = "/projects?filter=purchased")}
        />

        <StatsCard
          title={language === "ar" ? "الجلسات المسجلة" : "Enrolled Sessions"}
          value={enrolledSessions?.length || 0}
          icon={VideoCameraIcon}
          color="info"
          onClick={() => (window.location.href = "/student/sessions")}
        />

        <StatsCard
          title={language === "ar" ? "المكالمات القادمة" : "Upcoming Calls"}
          value={stats?.calls?.upcoming || 0}
          icon={PhoneIcon}
          color="warning"
          onClick={() => (window.location.href = "/my-calls")}
        />

        <StatsCard
          title={language === "ar" ? "الأصدقاء" : "Friends"}
          value={stats?.friends || 0}
          icon={UserGroupIcon}
          color="success"
          onClick={() => (window.location.href = "/friends")}
        />
      </div>

      {/* Points Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {language === "ar" ? "نقاط المكالمات" : "Call Points"}
          </h3>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {language === "ar"
                    ? "نقاط المكالمات الفردية"
                    : "One-to-One Points"}
                </p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {stats?.points?.oneToOne || 0}
                </p>
              </div>
              <PhoneIcon className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>

            <div className="flex items-center justify-between p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {language === "ar"
                    ? "نقاط المكالمات الجماعية"
                    : "Group Call Points"}
                </p>
                <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                  {stats?.points?.group || 0}
                </p>
              </div>
              <UserGroupIcon className="w-8 h-8 text-purple-600 dark:text-purple-400" />
            </div>

            <Link to="/purchase-points" className="w-full btn-primary">
              <CreditCardIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
              {language === "ar" ? "شراء نقاط" : "Purchase Points"}
            </Link>
          </div>
        </div>

        {/* Course Progress */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {language === "ar" ? "تقدم الدورات" : "Course Progress"}
          </h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {language === "ar" ? "الجلسات المسجلة" : "Enrolled Sessions"}
              </span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {enrolledSessions?.length || 0}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {language === "ar" ? "الجلسات المكتملة" : "Completed Sessions"}
              </span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {enrolledSessions?.filter(session => session.status === 'completed').length || 0}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {language === "ar" ? "الجلسات القادمة" : "Upcoming Sessions"}
              </span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {upcomingSessions?.length || 0}
              </span>
            </div>

            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <Link
                to="/student/sessions"
                className="w-full btn-primary text-center"
              >
                {language === "ar" ? "عرض جميع الجلسات" : "View All Sessions"}
              </Link>
            </div>
          </div>
        </div>
        {/* Learning Progress */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {language === "ar" ? "تقدم التعلم" : "Learning Progress"}
          </h3>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {language === "ar" ? "المشاريع المكتملة" : "Completed Projects"}
              </span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {stats?.purchases?.projects || 0}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {language === "ar" ? "المكالمات المكتملة" : "Completed Calls"}
              </span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {stats?.calls?.completed || 0}
              </span>
            </div>

            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-center">
                <div className="flex items-center">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <StarIcon
                      key={index}
                      className={`w-5 h-5 ${
                        index < 4 ? "text-yellow-400" : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>
                <span className="ml-2 rtl:ml-0 rtl:mr-2 text-sm text-gray-600 dark:text-gray-400">
                  {language === "ar" ? "متوسط التقييم" : "Average Rating"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentPurchases purchases={recentPurchases} loading={false} />

        {/* Upcoming Sessions */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {language === "ar" ? "الجلسات القادمة" : "Upcoming Sessions"}
            </h3>
            <Link
              to="/student/sessions"
              className="text-sm text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 font-medium"
            >
              {language === "ar" ? "عرض الكل" : "View All"}
            </Link>
          </div>
          
          {upcomingSessions.length === 0 ? (
            <div className="text-center py-8">
              <VideoCameraIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                {language === "ar" ? "لا توجد جلسات قادمة" : "No upcoming sessions"}
              </p>
              <Link
                to="/courses"
                className="text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 text-sm font-medium mt-2 inline-block"
              >
                {language === "ar" ? "تصفح الدورات" : "Browse Courses"}
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingSessions.map((session) => {
                const canJoin = new Date(session.scheduledAt).getTime() - new Date().getTime() <= 15 * 60 * 1000; // 15 minutes before
                
                return (
                  <div key={session._id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="flex items-center space-x-3 rtl:space-x-reverse">
                      <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                        <VideoCameraIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {session.title}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {session.course.title}
                        </p>
                        <div className="flex items-center text-xs text-gray-400 dark:text-gray-500 mt-1">
                          <CalendarIcon className="w-3 h-3 mr-1 rtl:mr-0 rtl:ml-1" />
                          {new Date(session.scheduledAt).toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US')}
                        </div>
                      </div>
                    </div>
                    
                    {canJoin && session.status === 'ongoing' ? (
                      <Link
                        to={`/course-session/${session.course._id}/${session._id}`}
                        className="btn-primary btn-sm flex items-center"
                      >
                        <PlayIcon className="w-3 h-3 mr-1 rtl:mr-0 rtl:ml-1" />
                        {language === "ar" ? "انضمام" : "Join"}
                      </Link>
                    ) : (
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(session.scheduledAt).toLocaleTimeString(language === 'ar' ? 'ar-SA' : 'en-US', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {language === "ar" ? "إجراءات سريعة" : "Quick Actions"}
          </h3>

          <div className="grid grid-cols-2 gap-4">
            <Link
              to="/projects"
              className="flex flex-col items-center p-4 bg-primary-50 dark:bg-primary-900/20 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/40 transition-colors duration-200"
            >
              <AcademicCapIcon className="w-8 h-8 text-primary-600 dark:text-primary-400 mb-2" />
              <span className="text-sm font-medium text-gray-900 dark:text-white text-center">
                {language === "ar" ? "تصفح المشاريع" : "Browse Projects"}
              </span>
            </Link>

            <Link
              to="/schedule-call"
              className="flex flex-col items-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors duration-200"
            >
              <PhoneIcon className="w-8 h-8 text-green-600 dark:text-green-400 mb-2" />
              <span className="text-sm font-medium text-gray-900 dark:text-white text-center">
                {language === "ar" ? "جدولة مكالمة" : "Schedule Call"}
              </span>
            </Link>

            <Link
              to="/courses"
              className="flex flex-col items-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors duration-200"
            >
              <VideoCameraIcon className="w-8 h-8 text-blue-600 dark:text-blue-400 mb-2" />
              <span className="text-sm font-medium text-gray-900 dark:text-white text-center">
                {language === "ar" ? "تصفح الدورات" : "Browse Courses"}
              </span>
            </Link>

            <Link
              to="/friends"
              className="flex flex-col items-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg hover:bg-yellow-100 dark:hover:bg-yellow-900/40 transition-colors duration-200"
            >
              <UserGroupIcon className="w-8 h-8 text-yellow-600 dark:text-yellow-400 mb-2" />
              <span className="text-sm font-medium text-gray-900 dark:text-white text-center">
                {language === "ar" ? "الأصدقاء" : "Friends"}
              </span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
