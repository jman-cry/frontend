import React, { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { useNotification } from "../../contexts/NotificationContext";
import { adminApi } from "../../api/adminApi";
import CourseCard from "../../components/courses/CourseCard";
import Pagination from "../../components/common/Pagination";
import FormInput from "../../components/common/FormInput";
import { ConfirmModal } from "../../components/common/Modal";
import {
  VideoCameraIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  CheckBadgeIcon,
  XCircleIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { PROJECT_CATEGORIES, DIFFICULTY_LEVELS } from "../../utils/constants";

const ManageCourses = () => {
  const { language } = useTheme();
  const { showError, showSuccess } = useNotification();
  const [searchParams, setSearchParams] = useSearchParams();

  const [courses, setCourses] = useState([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pages: 1,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [actionModal, setActionModal] = useState({
    show: false,
    type: "",
    course: null,
  });

  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    category: searchParams.get("category") || "",
    difficulty: searchParams.get("difficulty") || "",
    isApproved: searchParams.get("isApproved") || "",
  });

  useEffect(() => {
    fetchCourses();
  }, [searchParams]);

  const fetchCourses = async (page = 1) => {
    try {
      setLoading(true);

      const params = {
        page,
        limit: 12,
        ...Object.fromEntries(
          Object.entries(filters).filter(([_, value]) => value)
        ),
      };

      const response = await adminApi.getAllCourses(params);
      setCourses(response.data);
      setPagination(response.pagination);
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في تحميل الدورات"
            : "Failed to load courses")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const applyFilters = () => {
    const newSearchParams = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) newSearchParams.set(key, value);
    });
    setSearchParams(newSearchParams);
  };

  const clearFilters = () => {
    setFilters({
      search: "",
      category: "",
      difficulty: "",
      isApproved: "",
    });
    setSearchParams({});
  };

  const handleApprove = (course) => {
    setActionModal({
      show: true,
      type: "approve",
      course,
    });
  };

  const handleReject = (course) => {
    setActionModal({
      show: true,
      type: "reject",
      course,
    });
  };

  const handleDelete = (course) => {
    setActionModal({
      show: true,
      type: "delete",
      course,
    });
  };

  const executeAction = async () => {
    try {
      const { type, course } = actionModal;

      if (type === "approve") {
        await adminApi.approveCourse(course._id);
        showSuccess(
          language === "ar"
            ? "تم اعتماد الدورة بنجاح"
            : "Course approved successfully"
        );
      } else if (type === "reject") {
        await adminApi.rejectCourse(course._id, "Quality standards not met");
        showSuccess(
          language === "ar"
            ? "تم رفض الدورة بنجاح"
            : "Course rejected successfully"
        );
      } else if (type === "delete") {
        await adminApi.deleteCourse(course._id);
        showSuccess(
          language === "ar"
            ? "تم حذف الدورة بنجاح"
            : "Course deleted successfully"
        );
      }

      setActionModal({ show: false, type: "", course: null });
      fetchCourses(pagination.current);
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في تنفيذ العملية"
            : "Failed to execute action")
      );
    }
  };

  const categoryOptions = [
    { value: "", label: language === "ar" ? "جميع الفئات" : "All Categories" },
    ...PROJECT_CATEGORIES.map((cat) => ({
      value: cat,
      label:
        language === "ar"
          ? cat === "Computer Science"
            ? "علوم الحاسوب"
            : cat === "Engineering"
            ? "الهندسة"
            : cat === "Business"
            ? "الأعمال"
            : cat === "Medicine"
            ? "الطب"
            : cat === "Arts"
            ? "الفنون"
            : "أخرى"
          : cat,
    })),
  ];

  const difficultyOptions = [
    { value: "", label: language === "ar" ? "جميع المستويات" : "All Levels" },
    ...DIFFICULTY_LEVELS.map((level) => ({
      value: level,
      label:
        language === "ar"
          ? level === "Beginner"
            ? "مبتدئ"
            : level === "Intermediate"
            ? "متوسط"
            : "متقدم"
          : level,
    })),
  ];

  const approvalOptions = [
    { value: "", label: language === "ar" ? "جميع الدورات" : "All Courses" },
    { value: "true", label: language === "ar" ? "معتمدة" : "Approved" },
    {
      value: "false",
      label: language === "ar" ? "قيد المراجعة" : "Pending Review",
    },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {language === "ar" ? "إدارة الدورات" : "Manage Courses"}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {language === "ar"
              ? "مراجعة واعتماد الدورات التعليمية"
              : "Review and approve educational courses"}
          </p>
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className="mt-4 sm:mt-0 btn-outline flex items-center"
        >
          <FunnelIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
          {language === "ar" ? "تصفية" : "Filter"}
        </button>
      </div>

      {/* Search and Filters */}
      <div className="space-y-4 mb-8">
        {/* Search Bar */}
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 rtl:left-auto rtl:right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            name="search"
            value={filters.search}
            onChange={handleFilterChange}
            placeholder={
              language === "ar" ? "البحث في الدورات..." : "Search courses..."
            }
            className="form-input pl-10 rtl:pl-3 rtl:pr-10 w-full"
            onKeyPress={(e) => {
              if (e.key === "Enter") {
                applyFilters();
              }
            }}
          />
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="card p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              <FormInput
                label={language === "ar" ? "الفئة" : "Category"}
                type="select"
                name="category"
                value={filters.category}
                onChange={handleFilterChange}
                options={categoryOptions}
              />

              <FormInput
                label={language === "ar" ? "مستوى الصعوبة" : "Difficulty"}
                type="select"
                name="difficulty"
                value={filters.difficulty}
                onChange={handleFilterChange}
                options={difficultyOptions}
              />

              <FormInput
                label={language === "ar" ? "حالة الاعتماد" : "Approval Status"}
                type="select"
                name="isApproved"
                value={filters.isApproved}
                onChange={handleFilterChange}
                options={approvalOptions}
              />

              <div className="flex items-end space-x-2 rtl:space-x-reverse">
                <button onClick={applyFilters} className="btn-primary flex-1">
                  {language === "ar" ? "تطبيق" : "Apply"}
                </button>
                <button onClick={clearFilters} className="btn-outline px-3">
                  {language === "ar" ? "مسح" : "Clear"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Courses Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, index) => (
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
      ) : courses.length === 0 ? (
        <div className="text-center py-16">
          <VideoCameraIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            {language === "ar" ? "لا توجد دورات" : "No courses found"}
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            {language === "ar"
              ? "جرب تغيير معايير البحث أو التصفية"
              : "Try adjusting your search or filter criteria"}
          </p>
          <button onClick={clearFilters} className="btn-primary">
            {language === "ar" ? "مسح التصفية" : "Clear Filters"}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div key={course._id} className="relative">
              <CourseCard course={course} showEnrollButton={false} />
              
              {/* Admin Actions */}
              <div className="absolute top-4 right-4 rtl:right-auto rtl:left-4 flex space-x-2 rtl:space-x-reverse">
                {!course.isApproved && (
                  <button
                    onClick={() => handleApprove(course)}
                    className="p-2 bg-white dark:bg-gray-800 text-green-600 dark:text-green-400 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200"
                    title={language === "ar" ? "اعتماد" : "Approve"}
                  >
                    <CheckBadgeIcon className="w-4 h-4" />
                  </button>
                )}

                {!course.isApproved && (
                  <button
                    onClick={() => handleReject(course)}
                    className="p-2 bg-white dark:bg-gray-800 text-red-600 dark:text-red-400 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200"
                    title={language === "ar" ? "رفض" : "Reject"}
                  >
                    <XCircleIcon className="w-4 h-4" />
                  </button>
                )}

                <button
                  onClick={() => handleDelete(course)}
                  className="p-2 bg-white dark:bg-gray-800 text-red-600 dark:text-red-400 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200"
                  title={language === "ar" ? "حذف" : "Delete"}
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="mt-8">
          <Pagination
            currentPage={pagination.current}
            totalPages={pagination.pages}
            totalItems={pagination.total}
            itemsPerPage={12}
            onPageChange={(page) => fetchCourses(page)}
          />
        </div>
      )}

      {/* Action Confirmation Modal */}
      <ConfirmModal
        isOpen={actionModal.show}
        onClose={() => setActionModal({ show: false, type: "", course: null })}
        onConfirm={executeAction}
        title={
          actionModal.type === "approve"
            ? language === "ar"
              ? "تأكيد الاعتماد"
              : "Confirm Approval"
            : actionModal.type === "reject"
            ? language === "ar"
              ? "تأكيد الرفض"
              : "Confirm Rejection"
            : language === "ar"
            ? "تأكيد الحذف"
            : "Confirm Delete"
        }
        message={
          actionModal.type === "approve"
            ? language === "ar"
              ? `هل أنت متأكد من اعتماد الدورة "${actionModal.course?.title}"؟`
              : `Are you sure you want to approve the course "${actionModal.course?.title}"?`
            : actionModal.type === "reject"
            ? language === "ar"
              ? `هل أنت متأكد من رفض الدورة "${actionModal.course?.title}"؟`
              : `Are you sure you want to reject the course "${actionModal.course?.title}"?`
            : language === "ar"
            ? `هل أنت متأكد من حذف الدورة "${actionModal.course?.title}"؟`
            : `Are you sure you want to delete the course "${actionModal.course?.title}"?`
        }
        confirmText={
          actionModal.type === "approve"
            ? language === "ar"
              ? "اعتماد"
              : "Approve"
            : actionModal.type === "reject"
            ? language === "ar"
              ? "رفض"
              : "Reject"
            : language === "ar"
            ? "حذف"
            : "Delete"
        }
        type={actionModal.type === "approve" ? "success" : "danger"}
      />
    </div>
  );
};

export default ManageCourses;