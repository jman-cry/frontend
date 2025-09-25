import React, { useState } from "react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { useNotification } from "../../contexts/NotificationContext";
import { adminApi } from "../../api/adminApi";
import { studentApi } from "../../api/studentApi";
import ProjectForm from "../../components/projects/ProjectForm";
import Loader from "../../components/common/Loader";
import { ArrowLeftIcon, ArrowRightIcon } from "@heroicons/react/24/outline";

const CreateProject = () => {
  const navigate = useNavigate();
  const { language, direction } = useTheme();
  const { showError, showSuccess } = useNotification();
  const [loading, setLoading] = useState(false);
  const [teachers, setTeachers] = useState([]);
  const [loadingTeachers, setLoadingTeachers] = useState(true);

  useEffect(() => {
    fetchTeachers();
  }, []);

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

  const handleSubmit = async (projectData) => {
    try {
      setLoading(true);

      const response = await adminApi.createProject(projectData);
      showSuccess(
        language === "ar"
          ? "تم إنشاء المشروع بنجاح"
          : "Project created successfully"
      );

      // Navigate to edit page to add sections
      navigate(`/admin/projects/${response.data._id}/edit`);
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في إنشاء المشروع"
            : "Failed to create project")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/admin/projects");
  };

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

  return (
    <div className="container mx-auto px-4 py-8">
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
            {language === "ar"
              ? "إنشاء مشروع جديد (مدير)"
              : "Create New Project (Admin)"}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {language === "ar"
              ? "إنشاء مشروع تعليمي جديد كمدير"
              : "Create a new educational project as admin"}
          </p>
        </div>
      </div>

      <ProjectForm
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        loading={loading}
        mode="create"
        teachers={teachers}
        isAdmin={true}
      />
    </div>
  );
};

export default CreateProject;
