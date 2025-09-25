import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { useNotification } from "../../contexts/NotificationContext";
import { adminApi } from "../../api/adminApi";
import StatsCard, {
  RevenueCard,
  UsersCard,
  ProjectsCard,
  CallsCard,
} from "../../components/dashboard/StatsCard";
import RecentList, {
  RecentUsers,
  RecentProjects,
} from "../../components/dashboard/RecentList";
import Loader from "../../components/common/Loader";
import {
  UserGroupIcon,
  AcademicCapIcon,
  VideoCameraIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  CogIcon,
  EnvelopeIcon,
} from "@heroicons/react/24/outline";

const AdminDashboard = () => {
  const { language } = useTheme();
  const { showError } = useNotification();

  const [stats, setStats] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentProjects, setRecentProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [statsResponse, usersResponse, projectsResponse] =
        await Promise.all([
          adminApi.getDashboardStats(),
          adminApi.getAllUsers({ limit: 5, sortBy: "createdAt" }),
          adminApi.getAllProjects({ limit: 5, sortBy: "createdAt" }),
        ]);

      setStats(statsResponse.data);
      setRecentUsers(usersResponse.data);
      setRecentProjects(projectsResponse.data);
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
            {language === "ar" ? "لوحة تحكم المدير" : "Admin Dashboard"}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {language === "ar"
              ? "نظرة عامة على المنصة والإحصائيات"
              : "Platform overview and statistics"}
          </p>
        </div>

        <div className="mt-4 sm:mt-0 flex space-x-3 rtl:space-x-reverse">
          <Link to="/admin/users" className="btn-primary">
            <UserGroupIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
            {language === "ar" ? "إدارة المستخدمين" : "Manage Users"}
          </Link>
          <Link to="/admin/projects" className="btn-outline">
            <AcademicCapIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
            {language === "ar" ? "إدارة المشاريع" : "Manage Projects"}
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <UsersCard
          value={stats?.users?.total || 0}
          change={12}
          loading={false}
          onClick={() => (window.location.href = "/admin/users")}
        />

        <ProjectsCard
          value={stats?.projects?.total || 0}
          change={8}
          loading={false}
          onClick={() => (window.location.href = "/admin/projects")}
        />

        <CallsCard
          value={0}
          change={15}
          loading={false}
        />

        <RevenueCard
          value={stats?.revenue?.total || 0}
          change={stats?.revenue?.thisMonth || 0}
          loading={false}
          onClick={() => (window.location.href = "/admin/payments")}
        />
      </div>

      {/* Detailed Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User Breakdown */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {language === "ar" ? "توزيع المستخدمين" : "User Distribution"}
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-blue-500 rounded-full mr-2 rtl:mr-0 rtl:ml-2"></div>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {language === "ar" ? "طلاب" : "Students"}
                </span>
              </div>
              <span className="font-semibold text-gray-900 dark:text-white">
                {stats?.users?.students || 0}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-2 rtl:mr-0 rtl:ml-2"></div>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {language === "ar" ? "معلمين" : "Teachers"}
                </span>
              </div>
              <span className="font-semibold text-gray-900 dark:text-white">
                {stats?.users?.teachers || 0}
              </span>
            </div>
          </div>
        </div>

        {/* Project Status */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {language === "ar" ? "حالة المشاريع" : "Project Status"}
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-2 rtl:mr-0 rtl:ml-2"></div>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {language === "ar" ? "معتمدة" : "Approved"}
                </span>
              </div>
              <span className="font-semibold text-gray-900 dark:text-white">
                {stats?.projects?.approved || 0}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2 rtl:mr-0 rtl:ml-2"></div>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {language === "ar" ? "قيد المراجعة" : "Pending"}
                </span>
              </div>
              <span className="font-semibold text-gray-900 dark:text-white">
                {stats?.projects?.pending || 0}
              </span>
            </div>
          </div>
        </div>

        {/* Revenue Breakdown */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {language === "ar" ? "الإيرادات الشهرية" : "Monthly Revenue"}
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {language === "ar" ? "هذا الشهر" : "This Month"}
              </span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {stats?.revenue?.thisMonth || 0}{" "}
                {language === "ar" ? "ر.س" : "SAR"}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {language === "ar" ? "الإجمالي" : "Total"}
              </span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {stats?.revenue?.total || 0} {language === "ar" ? "ر.س" : "SAR"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentUsers users={recentUsers} loading={false} />

        <RecentProjects projects={recentProjects} loading={false} />
      </div>

      {/* Quick Actions */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          {language === "ar" ? "إجراءات سريعة" : "Quick Actions"}
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link
            to="/admin/users"
            className="flex flex-col items-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors duration-200"
          >
            <UserGroupIcon className="w-8 h-8 text-blue-600 dark:text-blue-400 mb-2" />
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {language === "ar" ? "المستخدمين" : "Users"}
            </span>
          </Link>

          <Link
            to="/admin/projects"
            className="flex flex-col items-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors duration-200"
          >
            <AcademicCapIcon className="w-8 h-8 text-green-600 dark:text-green-400 mb-2" />
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {language === "ar" ? "المشاريع" : "Projects"}
            </span>
          </Link>


          <Link
            to="/admin/payments"
            className="flex flex-col items-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg hover:bg-yellow-100 dark:hover:bg-yellow-900/40 transition-colors duration-200"
          >
            <CurrencyDollarIcon className="w-8 h-8 text-yellow-600 dark:text-yellow-400 mb-2" />
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {language === "ar" ? "المدفوعات" : "Payments"}
            </span>
          </Link>

          <Link
            to="/admin/contacts"
            className="flex flex-col items-center p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors duration-200"
          >
            <EnvelopeIcon className="w-8 h-8 text-indigo-600 dark:text-indigo-400 mb-2" />
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {language === "ar" ? "رسائل الاتصال" : "Contact Messages"}
            </span>
          </Link>

          <Link
            to="/admin/projects/create"
            className="flex flex-col items-center p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors duration-200"
          >
            <AcademicCapIcon className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mb-2" />
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {language === "ar" ? "إنشاء مشروع" : "Create Project"}
            </span>
          </Link>

          <Link
            to="/admin/courses"
            className="flex flex-col items-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/40 transition-colors duration-200"
          >
            <VideoCameraIcon className="w-8 h-8 text-purple-600 dark:text-purple-400 mb-2" />
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {language === "ar" ? "إدارة الدورات" : "Manage Courses"}
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
