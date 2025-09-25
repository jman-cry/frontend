import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { useNotification } from "../../contexts/NotificationContext";
import { adminApi } from "../../api/adminApi";
import { studentApi } from "../../api/studentApi";
import ProjectForm from "../../components/projects/ProjectForm";
import AdminSectionManager from "../../components/projects/AdminSectionManager";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import {
  AcademicCapIcon,
  DocumentTextIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/outline";

const EditProject = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { language, direction } = useTheme();
  const { showError, showSuccess } = useNotification();

  const [project, setProject] = useState(null);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [teachers, setTeachers] = useState([]);
  const [loadingTeachers, setLoadingTeachers] = useState(true);
  const [currentStep, setCurrentStep] = useState("project");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchProjectData();
    fetchTeachers();
  }, [id]);

  const fetchProjectData = async () => {
    try {
      setLoading(true);
      const response = await adminApi.getProjectById(id);
      setProject(response.data);
      setSections(response.data.sections || []);
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في تحميل بيانات المشروع"
            : "Failed to load project data")
      );
      navigate("/admin/projects");
    } finally {
      setLoading(false);
    }
  };

  const fetchTeachers = async () => {
    try {
      setLoadingTeachers(true);
      const response = await studentApi.getAvailableTeachers();
      setTeachers(response.data || []);
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في تحميل قائمة المعلمين"
            : "Failed to load teachers list")
      );
    } finally {
      setLoadingTeachers(false);
    }
  };

  const handleProjectUpdate = async (projectData) => {
    try {
      setUpdating(true);
      const response = await adminApi.updateProject(id, projectData);
      setProject(response.data);
      showSuccess(
        language === "ar"
          ? "تم تحديث المشروع بنجاح"
          : "Project updated successfully"
      );
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في تحديث المشروع"
            : "Failed to update project")
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleSectionAdd = async (sectionData) => {
    try {
      const response = await adminApi.addProjectSection(id, sectionData);
      setSections((prev) => [...prev, response.data]);
      return response.data;
    } catch (error) {
      throw error;
    }
  };

  const handleSectionUpdate = async (sectionId, sectionData) => {
    try {
      const response = await adminApi.updateProjectSection(
        id,
        sectionId,
        sectionData
      );
      setSections((prev) =>
        prev.map((section) =>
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
      await adminApi.deleteProjectSection(id, sectionId);
      setSections((prev) =>
        prev.filter((section) => section._id !== sectionId)
      );
    } catch (error) {
      throw error;
    }
  };

  const handleCancel = () => {
    navigate("/admin/projects");
  };

  const steps = [
    {
      id: "project",
      title: language === "ar" ? "معلومات المشروع" : "Project Information",
      description:
        language === "ar"
          ? "تعديل التفاصيل الأساسية للمشروع"
          : "Edit basic project details",
      icon: AcademicCapIcon,
      completed: true,
    },
    {
      id: "sections",
      title: language === "ar" ? "أقسام المشروع" : "Project Sections",
      description:
        language === "ar"
          ? "إدارة المحتوى والأقسام"
          : "Manage content and sections",
      icon: DocumentTextIcon,
      completed: false,
    },
  ];

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Loader
          size="lg"
          text={
            language === "ar"
              ? "جاري تحميل بيانات المشروع..."
              : "Loading project data..."
          }
        />
      </div>
    );
  }

  if (loadingTeachers) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Loader
          size="lg"
          text={
            language === "ar" ? "جاري تحميل البيانات..." : "Loading data..."
          }
        />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="container mx-auto px-4 py-8">
        <ErrorMessage
          type="error"
          title={language === "ar" ? "المشروع غير موجود" : "Project Not Found"}
          message={
            language === "ar"
              ? "المشروع المطلوب غير موجود"
              : "The requested project was not found"
          }
          actions={
            <button
              onClick={() => navigate("/admin/projects")}
              className="btn-primary"
            >
              {language === "ar" ? "العودة للمشاريع" : "Back to Projects"}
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
          {direction === "rtl" ? (
            <ArrowRightIcon className="w-6 h-6" />
          ) : (
            <ArrowLeftIcon className="w-6 h-6" />
          )}
        </button>

        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {language === "ar" ? "تعديل المشروع" : "Edit Project"}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {language === "ar"
              ? "تعديل المشروع التعليمي وإدارة أقسامه"
              : "Edit educational project and manage its sections"}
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
                      ${
                        isActive
                          ? "bg-primary-100 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300"
                          : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
                      }
                    `}
                  >
                    <div
                      className={`
                      w-10 h-10 rounded-full flex items-center justify-center
                      ${
                        isActive
                          ? "bg-primary-600 text-white"
                          : "bg-gray-200 dark:bg-gray-700"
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
        {currentStep === "project" && (
          <ProjectForm
            initialData={project}
            onSubmit={handleProjectUpdate}
            onCancel={handleCancel}
            loading={updating}
            mode="edit"
            teachers={teachers}
            isAdmin={true}
          />
        )}

        {currentStep === "sections" && (
          <div className="space-y-6">
            <AdminSectionManager
              projectId={id}
              sections={sections}
              onSectionAdd={handleSectionAdd}
              onSectionUpdate={handleSectionUpdate}
              onSectionDelete={handleSectionDelete}
            />

            <div className="flex justify-between items-center pt-6 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setCurrentStep("project")}
                className="btn-outline flex items-center"
              >
                {direction === "rtl" ? (
                  <ArrowRightIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                ) : (
                  <ArrowLeftIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                )}
                {language === "ar" ? "العودة للمشروع" : "Back to Project"}
              </button>

              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  {language === "ar"
                    ? `${sections.length} قسم`
                    : `${sections.length} sections`}
                </p>
              </div>

              <button
                onClick={handleCancel}
                className="btn-primary flex items-center"
              >
                <CheckCircleIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                {language === "ar" ? "إنهاء" : "Finish"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EditProject;
