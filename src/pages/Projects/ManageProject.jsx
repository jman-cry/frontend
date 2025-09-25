import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { useNotification } from '../../contexts/NotificationContext';
import { teacherApi } from '../../api/teacherApi';
import ProjectForm from '../../components/projects/ProjectForm';
import SectionEditor from '../../components/projects/SectionEditor';
import Loader from '../../components/common/Loader';
import ErrorMessage from '../../components/common/ErrorMessage';
import {
  AcademicCapIcon,
  DocumentTextIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

const ManageProject = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { language, direction } = useTheme();
  const { showError, showSuccess } = useNotification();

  const [project, setProject] = useState(null);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState('project'); // 'project' or 'sections'
  const [projectSubmitted, setProjectSubmitted] = useState(false);

  const isEditing = !!id;

  useEffect(() => {
    if (isEditing) {
      fetchProjectData();
    }
  }, [id]);

  const fetchProjectData = async () => {
    try {
      setLoading(true);
      const response = await teacherApi.getProjectById(id);
      setProject(response.data);
      setSections(response.data.sections || []);
      setProjectSubmitted(true);
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === 'ar'
            ? 'فشل في تحميل بيانات المشروع'
            : 'Failed to load project data')
      );
      navigate('/my-projects');
    } finally {
      setLoading(false);
    }
  };

  const handleProjectSubmit = async (projectData) => {
    try {
      let response;
      
      if (isEditing) {
        response = await teacherApi.updateProject(id, projectData);
        showSuccess(
          language === 'ar'
            ? 'تم تحديث المشروع بنجاح'
            : 'Project updated successfully'
        );
      } else {
        response = await teacherApi.createProject(projectData);
        showSuccess(
          language === 'ar'
            ? 'تم إنشاء المشروع بنجاح'
            : 'Project created successfully'
        );
        // Update the URL to include the new project ID
        navigate(`/my-projects/${response.data._id}/edit`, { replace: true });
      }
      
      setProject(response.data);
      setProjectSubmitted(true);
      setCurrentStep('sections');
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === 'ar'
            ? 'فشل في حفظ المشروع'
            : 'Failed to save project')
      );
    }
  };

  const handleSectionAdd = async (sectionData) => {
    try {
      const projectId = project?._id || id;
      const response = await teacherApi.addProjectSection(projectId, sectionData);
      setSections(prev => [...prev, response.data]);
      return response.data;
    } catch (error) {
      throw error;
    }
  };

  const handleSectionUpdate = async (sectionId, sectionData) => {
    try {
      const projectId = project?._id || id;
      const response = await teacherApi.updateProjectSection(projectId, sectionId, sectionData);
      setSections(prev => 
        prev.map(section => 
          section._id === sectionId ? response.data : section
        )
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  };

  const handleSectionDelete = async (sectionId) => {
    try {
      const projectId = project?._id || id;
      await teacherApi.deleteProjectSection(projectId, sectionId);
      setSections(prev => prev.filter(section => section._id !== sectionId));
    } catch (error) {
      throw error;
    }
  };

  const handleCancel = () => {
    navigate('/my-projects');
  };

  const handleFinish = () => {
    navigate('/my-projects');
  };

  const steps = [
    {
      id: 'project',
      title: language === 'ar' ? 'معلومات المشروع' : 'Project Information',
      description: language === 'ar' ? 'املأ التفاصيل الأساسية للمشروع' : 'Fill in the basic project details',
      icon: AcademicCapIcon,
      completed: projectSubmitted
    },
    {
      id: 'sections',
      title: language === 'ar' ? 'أقسام المشروع' : 'Project Sections',
      description: language === 'ar' ? 'أضف المحتوى والأقسام للمشروع' : 'Add content and sections to your project',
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
              ? 'جاري تحميل بيانات المشروع...'
              : 'Loading project data...'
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
            {isEditing
              ? language === 'ar'
                ? 'تعديل المشروع'
                : 'Edit Project'
              : language === 'ar'
              ? 'إنشاء مشروع جديد'
              : 'Create New Project'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {language === 'ar'
              ? 'قم بإنشاء مشروع تعليمي شامل مع المحتوى والأقسام'
              : 'Create a comprehensive educational project with content and sections'}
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
              const isAccessible = index === 0 || steps[index - 1].completed;

              return (
                <li key={step.id} className="flex items-center">
                  <button
                    onClick={() => isAccessible && setCurrentStep(step.id)}
                    disabled={!isAccessible}
                    className={`
                      flex items-center space-x-3 rtl:space-x-reverse p-3 rounded-lg transition-all duration-200
                      ${isActive 
                        ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300' 
                        : isCompleted
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-900/40'
                        : isAccessible
                        ? 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800'
                        : 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
                      }
                    `}
                  >
                    <div className={`
                      w-10 h-10 rounded-full flex items-center justify-center
                      ${isActive 
                        ? 'bg-primary-600 text-white' 
                        : isCompleted
                        ? 'bg-green-600 text-white'
                        : isAccessible
                        ? 'bg-gray-200 dark:bg-gray-700'
                        : 'bg-gray-100 dark:bg-gray-800'
                      }
                    `}>
                      {isCompleted ? (
                        <CheckCircleIcon className="w-6 h-6" />
                      ) : (
                        <Icon className="w-6 h-6" />
                      )}
                    </div>
                    <div className="text-left rtl:text-right">
                      <div className="font-medium">{step.title}</div>
                      <div className="text-sm opacity-75">{step.description}</div>
                    </div>
                  </button>
                  
                  {index < steps.length - 1 && (
                    <div className={`
                      w-16 h-0.5 mx-4
                      ${steps[index + 1].completed || isCompleted
                        ? 'bg-green-300 dark:bg-green-700'
                        : 'bg-gray-200 dark:bg-gray-700'
                      }
                    `} />
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      </div>

      {/* Content */}
      <div className="space-y-8">
        {currentStep === 'project' && (
          <ProjectForm
            initialData={project}
            onSubmit={handleProjectSubmit}
            onCancel={handleCancel}
            mode={isEditing ? 'edit' : 'create'}
          />
        )}

        {currentStep === 'sections' && (project || id) && (
          <div className="space-y-6">
            {/* Section Management */}
            <SectionEditor
              projectId={project?._id || id}
              sections={sections}
              onSectionAdd={handleSectionAdd}
              onSectionUpdate={handleSectionUpdate}
              onSectionDelete={handleSectionDelete}
            />

            {/* Navigation */}
            <div className="flex justify-between items-center pt-6 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setCurrentStep('project')}
                className="btn-outline flex items-center"
              >
                {direction === 'rtl' ? (
                  <ArrowRightIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                ) : (
                  <ArrowLeftIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                )}
                {language === 'ar' ? 'العودة للمشروع' : 'Back to Project'}
              </button>

              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  {language === 'ar'
                    ? `${sections.length} قسم تم إضافته`
                    : `${sections.length} sections added`}
                </p>
                {sections.length > 0 && (
                  <p className="text-xs text-green-600 dark:text-green-400">
                    {language === 'ar'
                      ? 'يمكنك إضافة المزيد من الأقسام أو إنهاء العملية'
                      : 'You can add more sections or finish'}
                  </p>
                )}
              </div>

              <button
                onClick={handleFinish}
                className="btn-primary flex items-center"
              >
                <CheckCircleIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                {language === 'ar' ? 'إنهاء' : 'Finish'}
              </button>
            </div>
          </div>
        )}

        {/* Project Not Ready for Sections */}
        {currentStep === 'sections' && !project && !id && (
          <ErrorMessage
            type="warning"
            title={language === 'ar' ? 'المشروع غير جاهز' : 'Project Not Ready'}
            message={
              language === 'ar'
                ? 'يجب حفظ المشروع أولاً قبل إضافة الأقسام'
                : 'You must save the project first before adding sections'
            }
            actions={
              <button
                onClick={() => setCurrentStep('project')}
                className="btn-primary"
              >
                {language === 'ar' ? 'العودة للمشروع' : 'Back to Project'}
              </button>
            }
          />
        )}
      </div>
    </div>
  );
};

export default ManageProject;