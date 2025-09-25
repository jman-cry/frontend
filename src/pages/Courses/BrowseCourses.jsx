import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import { courseApi } from '../../api/courseApi';
import CourseCard, { CourseCardSkeleton } from '../../components/courses/CourseCard';
import PaymentForm from '../../components/payments/PaymentForm';
import Pagination from '../../components/common/Pagination';
import FormInput from '../../components/common/FormInput';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  AcademicCapIcon
} from '@heroicons/react/24/outline';
import { PROJECT_CATEGORIES, DIFFICULTY_LEVELS } from '../../utils/constants';

const BrowseCourses = () => {
  const { language } = useTheme();
  const { user } = useAuth();
  const { showError, showSuccess } = useNotification();
  const [searchParams, setSearchParams] = useSearchParams();

  const [courses, setCourses] = useState([]);
  const [pagination, setPagination] = useState({ current: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    difficulty: searchParams.get('difficulty') || '',
    sortBy: searchParams.get('sortBy') || 'createdAt'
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
        )
      };

      const response = await courseApi.getAllCourses(params);
      setCourses(response.data);
      setPagination(response.pagination);
    } catch (error) {
      showError(error.response?.data?.message || (language === 'ar' ? 'فشل في تحميل الدورات' : 'Failed to load courses'));
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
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
      search: '',
      category: '',
      difficulty: '',
      sortBy: 'createdAt'
    });
    setSearchParams({});
  };

  const handleEnrollInSession = (course, session) => {
    if (!user) {
      showError(language === 'ar' ? 'يجب تسجيل الدخول للتسجيل' : 'Please login to enroll');
      return;
    }
    setSelectedSession({ course, session });
    setShowPaymentModal(true);
  };

  const handlePaymentSubmit = async (paymentData) => {
    try {
      const response = await courseApi.enrollInSession(
        selectedSession.course._id, 
        selectedSession.session._id
      );
      
      if (response.data.redirectUrl) {
        // Redirect to Tap Payments hosted page
        window.location.href = response.data.redirectUrl;
      } else {
        showSuccess(language === 'ar' ? 'تم بدء عملية الدفع' : 'Payment process initiated');
        setShowPaymentModal(false);
        setSelectedSession(null);
      }
    } catch (error) {
      showError(error.response?.data?.message || (language === 'ar' ? 'فشل في عملية الدفع' : 'Payment failed'));
    }
  };

  const categoryOptions = [
    { value: '', label: language === 'ar' ? 'جميع الفئات' : 'All Categories' },
    ...PROJECT_CATEGORIES.map(cat => ({
      value: cat,
      label: language === 'ar' ? 
        (cat === 'Computer Science' ? 'علوم الحاسوب' :
         cat === 'Engineering' ? 'الهندسة' :
         cat === 'Business' ? 'الأعمال' :
         cat === 'Medicine' ? 'الطب' :
         cat === 'Arts' ? 'الفنون' : 'أخرى') : cat
    }))
  ];

  const difficultyOptions = [
    { value: '', label: language === 'ar' ? 'جميع المستويات' : 'All Levels' },
    ...DIFFICULTY_LEVELS.map(level => ({
      value: level,
      label: language === 'ar' ? 
        (level === 'Beginner' ? 'مبتدئ' :
         level === 'Intermediate' ? 'متوسط' : 'متقدم') : level
    }))
  ];

  const sortOptions = [
    { value: 'createdAt', label: language === 'ar' ? 'الأحدث' : 'Newest' },
    { value: 'rating', label: language === 'ar' ? 'الأعلى تقييماً' : 'Highest Rated' },
    { value: 'enrollments', label: language === 'ar' ? 'الأكثر تسجيلاً' : 'Most Popular' },
    { value: 'price', label: language === 'ar' ? 'السعر' : 'Price' }
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {language === 'ar' ? 'تصفح الدورات' : 'Browse Courses'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {language === 'ar' ? 'اكتشف دورات تفاعلية مع جلسات فيديو مباشرة' : 'Discover interactive courses with live video sessions'}
          </p>
        </div>
        
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="mt-4 sm:mt-0 btn-outline flex items-center"
        >
          <FunnelIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
          {language === 'ar' ? 'تصفية' : 'Filter'}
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
            placeholder={language === 'ar' ? 'البحث في الدورات...' : 'Search courses...'}
            className="form-input pl-10 rtl:pl-3 rtl:pr-10 w-full"
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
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
                label={language === 'ar' ? 'الفئة' : 'Category'}
                type="select"
                name="category"
                value={filters.category}
                onChange={handleFilterChange}
                options={categoryOptions}
              />

              <FormInput
                label={language === 'ar' ? 'مستوى الصعوبة' : 'Difficulty'}
                type="select"
                name="difficulty"
                value={filters.difficulty}
                onChange={handleFilterChange}
                options={difficultyOptions}
              />

              <FormInput
                label={language === 'ar' ? 'ترتيب حسب' : 'Sort By'}
                type="select"
                name="sortBy"
                value={filters.sortBy}
                onChange={handleFilterChange}
                options={sortOptions}
              />

              <div className="flex items-end space-x-2 rtl:space-x-reverse">
                <button
                  onClick={applyFilters}
                  className="btn-primary flex-1"
                >
                  {language === 'ar' ? 'تطبيق' : 'Apply'}
                </button>
                <button
                  onClick={clearFilters}
                  className="btn-outline px-3"
                >
                  {language === 'ar' ? 'مسح' : 'Clear'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'ar' 
            ? `${pagination.total} دورة موجودة`
            : `${pagination.total} courses found`
          }
        </p>
      </div>

      {/* Courses Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <CourseCardSkeleton key={index} />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="text-center py-16">
          <AcademicCapIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            {language === 'ar' ? 'لا توجد دورات' : 'No courses found'}
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            {language === 'ar' 
              ? 'جرب تغيير معايير البحث أو التصفية'
              : 'Try adjusting your search or filter criteria'
            }
          </p>
          <button
            onClick={clearFilters}
            className="btn-primary"
          >
            {language === 'ar' ? 'مسح التصفية' : 'Clear Filters'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <CourseCard
              key={course._id}
              course={course}
              onEnrollInSession={handleEnrollInSession}
              showEnrollButton={!!user}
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
            onPageChange={(page) => fetchCourses(page)}
          />
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && selectedSession && (
        <PaymentForm
          isOpen={showPaymentModal}
          onClose={() => {
            setShowPaymentModal(false);
            setSelectedSession(null);
          }}
          amount={selectedSession.course.pricePerSession}
          description={`${language === 'ar' ? 'التسجيل في جلسة:' : 'Enroll in session:'} ${selectedSession.session.title}`}
          onSubmit={handlePaymentSubmit}
          loading={false}
        />
      )}
    </div>
  );
};

export default BrowseCourses;