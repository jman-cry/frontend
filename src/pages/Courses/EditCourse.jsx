import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { useNotification } from '../../contexts/NotificationContext';
import { courseApi } from '../../api/courseApi';
import CourseForm from '../../components/courses/CourseForm';
import SessionManager from '../../components/courses/SessionManager';
import Loader from '../../components/common/Loader';
import ErrorMessage from '../../components/common/ErrorMessage';
import {
  VideoCameraIcon,
  DocumentTextIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

const EditCourse = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { language, direction } = useTheme();
  const { showError, showSuccess } = useNotification();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState('course');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchCourseData();
  }, [id]);

  const fetchCourseData = async () => {
    try {
      setLoading(true);
      const response = await courseApi.getCourseById(id);
      setCourse(response.data);
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === 'ar'
            ? 'فشل في تحميل بيانات الدورة'
            : 'Failed to load course data')
      );
      navigate('/teacher/courses');
    } finally {
      setLoading(false);
    }
  };

  const handleCourseUpdate = async (courseData) => {
    try {
      setUpdating(true);
      const response = await courseApi.updateCourse(id, courseData);
      setCourse(response.data);
      showSuccess(
        language === 'ar'
          ? 'تم تحديث الدورة بنجاح'
          : 'Course updated successfully'
      );
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === 'ar'
            ? 'فشل في تحديث الدورة'
            : 'Failed to update course')
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleCancel = () => {
    navigate('/teacher/courses');
  };

  const steps = [
    {
      id: 'course',
      title: language === 'ar' ? 'معلومات الدورة' : 'Course Information',
      description: language === 'ar' ? 'تعديل التفاصيل الأساسية للدورة' : 'Edit basic course details',
      icon: VideoCameraIcon,
      completed: true
    },
    {
      id: 'sessions',
      title: language === 'ar' ? 'إدارة الجلسات' : 'Session Management',
      description: language === 'ar' ? 'إدارة جلسات الدورة' : 'Manage course sessions',
      icon: DocumentTextIcon,
      completed: false
    }
  ];

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Loader
          size="lg"
          text={
            language === 'ar'
              ? 'جاري تحميل بيانات الدورة...'
              : 'Loading course data...'
          }
        />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="container mx-auto px-4 py-8">
        <ErrorMessage
          type="error"
          title={language === 'ar' ? 'الدورة غير موجودة' : 'Course Not Found'}
          message={
            language === 'ar'
              ? 'الدورة المطلوبة غير موجودة'
              : 'The requested course was not found'
          }
          actions={
            <button
              onClick={() => navigate('/teacher/courses')}
              className="btn-primary"
            >
              {language === 'ar' ? 'العودة للدورات' : 'Back to Courses'}
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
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
            {language === 'ar' ? 'تعديل الدورة' : 'Edit Course'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {language === 'ar'
              ? 'تعديل الدورة التعليمية وإدارة جلساتها'
              : 'Edit educational course and manage its sessions'}
          </p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="mb-8">
        <nav aria-label="Progress">
          <ol className="flex items-center justify-center space-x-8 rtl:space-x-reverse">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = currentStep === step.id;
              const isCompleted = step.completed;

              return (
                <li key={step.id} className="flex items-center">
                  <button
                    onClick={() => setCurrentStep(step.id)}
                    className={`
                      flex items-center space-x-3 rtl:space-x-reverse p-3 rounded-lg transition-all duration-200
                      ${isActive
                        ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300'
                        : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800'
                      }
                    `}
                  >
                    <div
                      className={`
                      w-10 h-10 rounded-full flex items-center justify-center
                      ${isActive
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-200 dark:bg-gray-700'
                      }
                    `}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="text-left rtl:text-right">
                      <div className="font-medium">{step.title}</div>
                      <div className="text-sm opacity-75">
                        {step.description}
                      </div>
                    </div>
                  </button>

                  {index < steps.length - 1 && (
                    <div className="w-16 h-0.5 mx-4 bg-gray-200 dark:bg-gray-700" />
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      </div>

      {/* Content */}
      <div className="space-y-8">
        {currentStep === 'course' && (
          <CourseForm
            initialData={course}
            onSubmit={handleCourseUpdate}
            onCancel={handleCancel}
            loading={updating}
            mode="edit"
          />
        )}

        {currentStep === 'sessions' && (
          <div className="space-y-6">
            <SessionManager
              courseId={id}
              course={course}
              onSessionUpdate={fetchCourseData}
            />

            <div className="flex justify-between items-center pt-6 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setCurrentStep('course')}
                className="btn-outline flex items-center"
              >
                {direction === 'rtl' ? (
                  <ArrowRightIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                ) : (
                  <ArrowLeftIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                )}
                {language === 'ar' ? 'العودة للدورة' : 'Back to Course'}
              </button>

              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  {language === 'ar'
                    ? `${course.sessions?.length || 0} جلسة`
                    : `${course.sessions?.length || 0} sessions`}
                </p>
              </div>

              <button
                onClick={handleCancel}
                className="btn-primary flex items-center"
              >
                <CheckCircleIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                {language === 'ar' ? 'إنهاء' : 'Finish'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EditCourse;