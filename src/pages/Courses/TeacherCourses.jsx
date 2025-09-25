import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { useNotification } from '../../contexts/NotificationContext';
import { courseApi } from '../../api/courseApi';
import TeacherCourseCard from '../../components/courses/TeacherCourseCard';
import Pagination from '../../components/common/Pagination';
import {
  PlusIcon,
  AcademicCapIcon,
  VideoCameraIcon
} from '@heroicons/react/24/outline';

const TeacherCourses = () => {
  const { language } = useTheme();
  const { showError } = useNotification();

  const [courses, setCourses] = useState([]);
  const [pagination, setPagination] = useState({ current: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async (page = 1) => {
    try {
      setLoading(true);
      
      const params = {
        page,
        limit: 12
      };

      const response = await courseApi.getTeacherCourses(params);
      setCourses(response.data);
      setPagination(response.pagination);
    } catch (error) {
      showError(error.response?.data?.message || (language === 'ar' ? 'فشل في تحميل الدورات' : 'Failed to load courses'));
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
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
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {language === 'ar' ? 'دوراتي' : 'My Courses'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {language === 'ar' ? 'إدارة دوراتك وجلساتك التعليمية' : 'Manage your courses and teaching sessions'}
          </p>
        </div>
        
        <Link
          to="/teacher/courses/create"
          className="mt-4 sm:mt-0 btn-primary flex items-center"
        >
          <PlusIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
          {language === 'ar' ? 'إنشاء دورة جديدة' : 'Create New Course'}
        </Link>
      </div>

      {/* Courses Grid */}
      {courses.length === 0 ? (
        <div className="text-center py-16">
          <VideoCameraIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            {language === 'ar' ? 'لا توجد دورات' : 'No courses yet'}
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            {language === 'ar' 
              ? 'ابدأ بإنشاء دورتك التعليمية الأولى'
              : 'Start by creating your first teaching course'
            }
          </p>
          <Link
            to="/teacher/courses/create"
            className="btn-primary"
          >
            <PlusIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
            {language === 'ar' ? 'إنشاء دورة' : 'Create Course'}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <TeacherCourseCard
              key={course._id}
              course={course}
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
    </div>
  );
};

export default TeacherCourses;