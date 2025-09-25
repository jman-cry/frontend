import React, { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { useAuth } from "../../contexts/AuthContext";
import { useNotification } from "../../contexts/NotificationContext";
import { studentApi } from "../../api/studentApi";
import TeacherCard, { TeacherCardSkeleton } from "../../components/teachers/TeacherCard";
import MessageTeacherModal from "../../components/teachers/MessageTeacherModal";
import Pagination from "../../components/common/Pagination";
import FormInput from "../../components/common/FormInput";
import {
  UserGroupIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  AcademicCapIcon,
  PhoneIcon,
  ChatBubbleLeftIcon,
} from "@heroicons/react/24/outline";

const BrowseTeachers = () => {
  const { language } = useTheme();
  const { user } = useAuth();
  const { showError } = useNotification();
  const [searchParams, setSearchParams] = useSearchParams();

  const [teachers, setTeachers] = useState([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pages: 1,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [messageModal, setMessageModal] = useState({
    show: false,
    teacher: null
  });

  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    specialization: searchParams.get("specialization") || "",
    experience: searchParams.get("experience") || "",
    sortBy: searchParams.get("sortBy") || "rating",
  });

  useEffect(() => {
    fetchTeachers();
  }, [searchParams]);

  const fetchTeachers = async (page = 1) => {
    try {
      setLoading(true);

      // For now, we'll use the existing API and implement client-side filtering
      // In a real app, you'd want server-side filtering
      const response = await studentApi.getAvailableTeachers();
      let teachersData = response.data || [];

      // Apply client-side filtering
      if (filters.search) {
        teachersData = teachersData.filter(
          (teacher) =>
            `${teacher.firstName} ${teacher.lastName}`
              .toLowerCase()
              .includes(filters.search.toLowerCase()) ||
            teacher.specialization
              ?.toLowerCase()
              .includes(filters.search.toLowerCase())
        );
      }

      if (filters.specialization) {
        teachersData = teachersData.filter((teacher) =>
          teacher.specialization
            ?.toLowerCase()
            .includes(filters.specialization.toLowerCase())
        );
      }

      if (filters.experience) {
        const minExperience = parseInt(filters.experience);
        teachersData = teachersData.filter(
          (teacher) => (teacher.experience || 0) >= minExperience
        );
      }

      // Apply sorting
      switch (filters.sortBy) {
        case "rating":
          teachersData.sort(
            (a, b) => (b.rating?.average || 0) - (a.rating?.average || 0)
          );
          break;
        case "experience":
          teachersData.sort((a, b) => (b.experience || 0) - (a.experience || 0));
          break;
        case "name":
          teachersData.sort((a, b) =>
            `${a.firstName} ${a.lastName}`.localeCompare(
              `${b.firstName} ${b.lastName}`
            )
          );
          break;
        default:
          break;
      }

      // Simple pagination (client-side)
      const limit = 12;
      const total = teachersData.length;
      const pages = Math.ceil(total / limit);
      const start = (page - 1) * limit;
      const paginatedTeachers = teachersData.slice(start, start + limit);

      setTeachers(paginatedTeachers);
      setPagination({
        current: page,
        pages,
        total,
        limit,
      });
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في تحميل المعلمين"
            : "Failed to load teachers")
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
      specialization: "",
      experience: "",
      sortBy: "rating",
    });
    setSearchParams({});
  };

  const handleSendMessage = (teacher) => {
    if (!user) {
      showError(
        language === "ar"
          ? "يجب تسجيل الدخول لإرسال رسالة"
          : "Please login to send a message"
      );
      return;
    }
    setMessageModal({ show: true, teacher });
  };
  const specializationOptions = [
    { value: "", label: language === "ar" ? "جميع التخصصات" : "All Specializations" },
    { value: "علوم الحاسوب", label: language === "ar" ? "علوم الحاسوب" : "Computer Science" },
    { value: "الهندسة", label: language === "ar" ? "الهندسة" : "Engineering" },
    { value: "إدارة الأعمال", label: language === "ar" ? "إدارة الأعمال" : "Business Management" },
    { value: "الطب", label: language === "ar" ? "الطب" : "Medicine" },
    { value: "الفنون", label: language === "ar" ? "الفنون" : "Arts" },
  ];

  const experienceOptions = [
    { value: "", label: language === "ar" ? "جميع المستويات" : "All Experience Levels" },
    { value: "1", label: language === "ar" ? "سنة واحدة فأكثر" : "1+ years" },
    { value: "3", label: language === "ar" ? "3 سنوات فأكثر" : "3+ years" },
    { value: "5", label: language === "ar" ? "5 سنوات فأكثر" : "5+ years" },
    { value: "10", label: language === "ar" ? "10 سنوات فأكثر" : "10+ years" },
  ];

  const sortOptions = [
    { value: "rating", label: language === "ar" ? "الأعلى تقييماً" : "Highest Rated" },
    { value: "experience", label: language === "ar" ? "الأكثر خبرة" : "Most Experienced" },
    { value: "name", label: language === "ar" ? "الاسم" : "Name" },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {language === "ar" ? "تصفح المعلمين" : "Browse Teachers"}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {language === "ar"
              ? "اكتشف أفضل المعلمين واحجز مكالمات معهم"
              : "Discover top teachers and book calls with them"}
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
              language === "ar"
                ? "البحث في المعلمين..."
                : "Search teachers..."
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
                label={language === "ar" ? "التخصص" : "Specialization"}
                type="select"
                name="specialization"
                value={filters.specialization}
                onChange={handleFilterChange}
                options={specializationOptions}
              />

              <FormInput
                label={language === "ar" ? "سنوات الخبرة" : "Experience"}
                type="select"
                name="experience"
                value={filters.experience}
                onChange={handleFilterChange}
                options={experienceOptions}
              />

              <FormInput
                label={language === "ar" ? "ترتيب حسب" : "Sort By"}
                type="select"
                name="sortBy"
                value={filters.sortBy}
                onChange={handleFilterChange}
                options={sortOptions}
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

      {/* Results Count */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === "ar"
            ? `${pagination.total} معلم موجود`
            : `${pagination.total} teachers found`}
        </p>
      </div>

      {/* Teachers Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <TeacherCardSkeleton key={index} />
          ))}
        </div>
      ) : teachers.length === 0 ? (
        <div className="text-center py-16">
          <UserGroupIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            {language === "ar" ? "لا توجد معلمين" : "No teachers found"}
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
          {teachers.map((teacher) => (
            <TeacherCard
              key={teacher._id}
              teacher={teacher}
              showCallButton={!!user}
              showMessageButton={!!user}
              onSendMessage={handleSendMessage}
            />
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
            onPageChange={(page) => fetchTeachers(page)}
          />
        </div>
      )}

      {/* Message Teacher Modal */}
      {messageModal.show && (
        <MessageTeacherModal
          isOpen={messageModal.show}
          onClose={() => setMessageModal({ show: false, teacher: null })}
          teacher={messageModal.teacher}
          loading={false}
        />
      )}
    </div>
  );
};

export default BrowseTeachers;