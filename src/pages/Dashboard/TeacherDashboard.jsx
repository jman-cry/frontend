import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { useNotification } from "../../contexts/NotificationContext";
import { teacherApi } from "../../api/teacherApi";
import { courseApi } from "../../api/courseApi";
import { messageApi } from "../../api/messageApi";
import StatsCard from "../../components/dashboard/StatsCard";
import RecentList, { RecentCalls } from "../../components/dashboard/RecentList";
import Loader from "../../components/common/Loader";
import {
  AcademicCapIcon,
  PhoneIcon,
  CurrencyDollarIcon,
  EnvelopeIcon,
  PlusIcon,
  ChartBarIcon,
  ClockIcon,
  VideoCameraIcon,
  UsersIcon,
  CalendarIcon,
} from "@heroicons/react/24/outline";

const TeacherDashboard = () => {
  const { language } = useTheme();
  const { showError } = useNotification();

  const [stats, setStats] = useState(null);
  const [recentCalls, setRecentCalls] = useState([]);
  const [earnings, setEarnings] = useState(null);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [courses, setCourses] = useState([]);
  const [upcomingSessions, setUpcomingSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [
        statsResponse,
        callsResponse,
        earningsResponse,
        messagesResponse,
        coursesResponse,
      ] = await Promise.all([
        teacherApi.getDashboard(),
        teacherApi.getMyCallHistory({ limit: 5 }),
        teacherApi.getEarnings(),
        messageApi.getUnreadCount(),
        courseApi.getTeacherCourses({ limit: 5 }),
      ]);

      setStats(statsResponse.data);
      setRecentCalls(callsResponse.data);
      setEarnings(earningsResponse.data);
      setUnreadMessages(messagesResponse.data.count);
      setCourses(coursesResponse.data);

      // Extract upcoming sessions from courses
      const allUpcomingSessions = [];
      coursesResponse.data.forEach((course) => {
        if (course.sessions) {
          course.sessions.forEach((session) => {
            if (
              new Date(session.scheduledAt) > new Date() &&
              session.status === "scheduled"
            ) {
              allUpcomingSessions.push({
                ...session,
                course: {
                  _id: course._id,
                  title: course.title,
                },
              });
            }
          });
        }
      });

      // Sort by scheduled time and take first 5
      allUpcomingSessions.sort(
        (a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt)
      );
      setUpcomingSessions(allUpcomingSessions.slice(0, 5));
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
            {language === "ar" ? "لوحة تحكم المعلم" : "Teacher Dashboard"}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {language === "ar"
              ? "إدارة مشاريعك ومكالماتك وأرباحك"
              : "Manage your projects, calls, and earnings"}
          </p>
        </div>

        <div className="mt-4 sm:mt-0 flex space-x-3 rtl:space-x-reverse">
          <Link to="/create-project" className="btn-primary">
            <PlusIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
            {language === "ar" ? "إنشاء مشروع" : "Create Project"}
          </Link>
          <Link to="/teacher/courses/create" className="btn-outline">
            <VideoCameraIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
            {language === "ar" ? "إنشاء دورة" : "Create Course"}
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title={language === "ar" ? "مشاريعي" : "My Projects"}
          value={stats?.projects?.total || 0}
          icon={AcademicCapIcon}
          color="primary"
          onClick={() => (window.location.href = "/my-projects")}
        />

        <StatsCard
          title={language === "ar" ? "دوراتي" : "My Courses"}
          value={courses?.length || 0}
          icon={VideoCameraIcon}
          color="info"
          onClick={() => (window.location.href = "/teacher/courses")}
        />

        <StatsCard
          title={language === "ar" ? "المشاريع المعتمدة" : "Approved Projects"}
          value={stats?.projects?.approved || 0}
          icon={AcademicCapIcon}
          color="success"
        />

        <StatsCard
          title={language === "ar" ? "المكالمات المكتملة" : "Completed Calls"}
          value={stats?.calls?.completed || 0}
          icon={PhoneIcon}
          color="info"
          onClick={() => (window.location.href = "/my-calls")}
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatsCard
          title={language === "ar" ? "الأرباح الشهرية" : "Monthly Earnings"}
          value={`${earnings?.summary?.thisMonth || 0} ${
            language === "ar" ? "ر.س" : "SAR"
          }`}
          icon={CurrencyDollarIcon}
          color="warning"
          onClick={() => (window.location.href = "/earnings")}
        />

        <StatsCard
          title={language === "ar" ? "رسائل غير مقروءة" : "Unread Messages"}
          value={unreadMessages}
          icon={EnvelopeIcon}
          color="info"
          onClick={() => (window.location.href = "/my-messages")}
        />

        <StatsCard
          title={language === "ar" ? "الجلسات القادمة" : "Upcoming Sessions"}
          value={upcomingSessions?.length || 0}
          icon={CalendarIcon}
          color="primary"
          onClick={() => (window.location.href = "/teacher/courses")}
        />
      </div>

      {/* Earnings Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {language === "ar" ? "نظرة عامة على الأرباح" : "Earnings Overview"}
          </h3>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {language === "ar" ? "إجمالي الأرباح" : "Total Earnings"}
                </p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {earnings?.summary?.totalEarnings || 0}{" "}
                  {language === "ar" ? "ر.س" : "SAR"}
                </p>
              </div>
              <ChartBarIcon className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {language === "ar" ? "من المشاريع" : "From Projects"}
                </p>
                <p className="text-lg font-semibold text-blue-600 dark:text-blue-400">
                  {earnings?.breakdown?.projects?.total || 0}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-500">
                  {earnings?.breakdown?.projects?.count || 0}{" "}
                  {language === "ar" ? "مشروع" : "projects"}
                </p>
              </div>

              <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {language === "ar" ? "من المكالمات" : "From Calls"}
                </p>
                <p className="text-lg font-semibold text-purple-600 dark:text-purple-400">
                  {(earnings?.breakdown?.calls?.oneToOne?.earnings || 0) +
                    (earnings?.breakdown?.calls?.group?.earnings || 0)}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-500">
                  {(earnings?.breakdown?.calls?.oneToOne?.count || 0) +
                    (earnings?.breakdown?.calls?.group?.count || 0)}{" "}
                  {language === "ar" ? "مكالمة" : "calls"}
                </p>
              </div>

              <div className="text-center p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {language === "ar" ? "من الدورات" : "From Courses"}
                </p>
                <p className="text-lg font-semibold text-orange-600 dark:text-orange-400">
                  {earnings?.breakdown?.courses?.total || 0}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-500">
                  {earnings?.breakdown?.courses?.count || 0}{" "}
                  {language === "ar" ? "جلسة" : "sessions"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="text-center p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {language === "ar" ? "أرباح معلقة" : "Pending Earnings"}
                </p>
                <p className="text-lg font-semibold text-yellow-600 dark:text-yellow-400">
                  {earnings?.summary?.pendingPayout || 0}{" "}
                  {language === "ar" ? "ر.س" : "SAR"}
                </p>
              </div>

              <div className="text-center p-3 bg-gray-50 dark:bg-gray-900/20 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {language === "ar" ? "أرباح مدفوعة" : "Paid Earnings"}
                </p>
                <p className="text-lg font-semibold text-gray-600 dark:text-gray-400">
                  {earnings?.summary?.paidOut || 0}{" "}
                  {language === "ar" ? "ر.س" : "SAR"}
                </p>
              </div>
            </div>

            <Link to="/payout-request" className="w-full btn-primary">
              {language === "ar" ? "طلب دفع الأرباح" : "Request Payout"}
            </Link>
          </div>
        </div>

        {/* Upcoming Sessions */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {language === "ar" ? "الجلسات القادمة" : "Upcoming Sessions"}
            </h3>
            <Link
              to="/teacher/courses"
              className="text-sm text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 font-medium"
            >
              {language === "ar" ? "عرض الكل" : "View All"}
            </Link>
          </div>

          {upcomingSessions.length === 0 ? (
            <div className="text-center py-8">
              <VideoCameraIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                {language === "ar"
                  ? "لا توجد جلسات مجدولة"
                  : "No sessions scheduled"}
              </p>
              <Link
                to="/teacher/courses/create"
                className="text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 text-sm font-medium mt-2 inline-block"
              >
                {language === "ar" ? "إنشاء دورة جديدة" : "Create New Course"}
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingSessions.map((session) => (
                <div
                  key={session._id}
                  className="flex items-center space-x-3 rtl:space-x-reverse p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                >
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
                      {new Date(session.scheduledAt).toLocaleDateString(
                        language === "ar" ? "ar-SA" : "en-US"
                      )}
                      <UsersIcon className="w-3 h-3 mr-1 rtl:mr-0 rtl:ml-1 ml-2 rtl:ml-0 rtl:mr-2" />
                      {session.enrolledStudents?.length || 0}/
                      {session.maxStudents}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Messages and Calls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {language === "ar" ? "الرسائل والمكالمات" : "Messages & Calls"}
          </h3>

          <div className="space-y-4">
            {/* Unread Messages */}
            <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="flex items-center">
                <EnvelopeIcon className="w-5 h-5 text-blue-600 dark:text-blue-400 mr-3 rtl:mr-0 rtl:ml-3" />
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {language === "ar" ? "رسائل غير مقروءة" : "Unread Messages"}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {language === "ar"
                      ? "رسائل من الطلاب"
                      : "Messages from students"}
                  </p>
                </div>
              </div>
              <span className="bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300 px-2 py-1 rounded-full text-sm font-medium">
                {unreadMessages}
              </span>
            </div>

            {/* Pending Calls */}
            <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <div className="flex items-center">
                <ClockIcon className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mr-3 rtl:mr-0 rtl:ml-3" />
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {language === "ar" ? "مكالمات معلقة" : "Pending Calls"}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {language === "ar" ? "تحتاج موافقة" : "Awaiting approval"}
                  </p>
                </div>
              </div>
              <span className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300 px-2 py-1 rounded-full text-sm font-medium">
                {stats?.calls?.pending || 0}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Link to="/my-messages" className="btn-primary text-center">
                {language === "ar" ? "عرض الرسائل" : "View Messages"}
              </Link>

              <Link
                to="/my-calls?status=pending"
                className="btn-outline text-center"
              >
                {language === "ar" ? "مراجعة المكالمات" : "Review Calls"}
              </Link>
            </div>
          </div>
        </div>

        {/* Recent Courses */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {language === "ar" ? "دوراتي الأخيرة" : "Recent Courses"}
            </h3>
            <Link
              to="/teacher/courses"
              className="text-sm text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 font-medium"
            >
              {language === "ar" ? "عرض الكل" : "View All"}
            </Link>
          </div>

          {courses.length === 0 ? (
            <div className="text-center py-8">
              <VideoCameraIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                {language === "ar" ? "لا توجد دورات" : "No courses yet"}
              </p>
              <Link
                to="/teacher/courses/create"
                className="text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 text-sm font-medium mt-2 inline-block"
              >
                {language === "ar" ? "إنشاء دورة" : "Create Course"}
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {courses.slice(0, 5).map((course) => (
                <Link
                  key={course._id}
                  to={`/courses/${course._id}`}
                  className="flex items-center space-x-3 rtl:space-x-reverse p-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors duration-200"
                >
                  <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
                    <VideoCameraIcon className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {course.title}
                    </p>
                    <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mt-1">
                      <VideoCameraIcon className="w-3 h-3 mr-1 rtl:mr-0 rtl:ml-1" />
                      {course.sessions?.length || 0}{" "}
                      {language === "ar" ? "جلسات" : "sessions"}
                      <UsersIcon className="w-3 h-3 mr-1 rtl:mr-0 rtl:ml-1 ml-2 rtl:ml-0 rtl:mr-2" />
                      {course.totalEnrollments || 0}{" "}
                      {language === "ar" ? "طلاب" : "students"}
                    </div>
                  </div>
                  <div className="text-xs text-gray-400 dark:text-gray-500">
                    {course.pricePerSession} {language === "ar" ? "ر.س" : "SAR"}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Calls */}
      <RecentCalls calls={recentCalls} loading={false} />
    </div>
  );
};

export default TeacherDashboard;
