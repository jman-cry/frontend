import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { useNotification } from '../../contexts/NotificationContext';
import { courseApi } from '../../api/courseApi';
import CourseForm from '../../components/courses/CourseForm';
import { ArrowLeftIcon, ArrowRightIcon } from '@heroicons/react/24/outline';

const CreateCourse = () => {
  const navigate = useNavigate();
  const { language, direction } = useTheme();
  const { showError, showSuccess } = useNotification();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (courseData) => {
    try {
      setLoading(true);

      const response = await courseApi.createCourse(courseData);
      showSuccess(
        language === 'ar'
          ? 'تم إنشاء الدورة بنجاح'
          : 'Course created successfully'
      );

      // Navigate to course details to add sessions
      navigate(`/courses/${response.data._id}`);
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === 'ar'
            ? 'فشل في إنشاء الدورة'
            : 'Failed to create course')
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/teacher/courses');
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center space-x-4 rtl:space-x-reverse mb-8">
        <button
          onClick={handleCancel}
          className="p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200"
        >
          {direction === 'rtl' ? (
            <ArrowRightIcon className="w-6 h-6" />
          ) : (
            <ArrowLeftIcon className="w-6 h-6" />
          )}
        </button>

        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {language === 'ar' ? 'إنشاء دورة جديدة' : 'Create New Course'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {language === 'ar'
              ? 'إنشاء دورة تعليمية مع جلسات فيديو مباشرة'
              : 'Create an educational course with live video sessions'}
          </p>
        </div>
      </div>

      <CourseForm
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        loading={loading}
        mode="create"
      />
    </div>
  );
};

export default CreateCourse;