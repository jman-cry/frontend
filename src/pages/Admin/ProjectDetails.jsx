import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { useNotification } from "../../contexts/NotificationContext";
import { adminApi } from "../../api/adminApi";
import { ConfirmModal } from "../../components/common/Modal";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import {
  AcademicCapIcon,
  UserIcon,
  ClockIcon,
  StarIcon,
  CheckBadgeIcon,
  XCircleIcon,
  PencilIcon,
  TrashIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  DocumentArrowDownIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from "@heroicons/react/24/outline";
import { StarIcon as StarIconSolid } from "@heroicons/react/24/solid";
import {
  DIFFICULTY_LABELS,
  PROJECT_CATEGORY_LABELS,
} from "../../utils/constants";
import { formatDate } from "../../utils/formatDate";

const ProjectDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { language, direction } = useTheme();
  const { showError, showSuccess } = useNotification();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedSections, setExpandedSections] = useState({});
  const [actionModal, setActionModal] = useState({
    show: false,
    type: "",
    data: null,
  });

  useEffect(() => {
    fetchProjectDetails();
  }, [id]);

  const fetchProjectDetails = async () => {
    try {
      setLoading(true);
      const response = await adminApi.getProjectById(id);
      setProject(response.data);
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في تحميل تفاصيل المشروع"
            : "Failed to load project details")
      );
      navigate("/admin/projects");
    } finally {
      setLoading(false);
    }
  };

  const toggleSection = (sectionId) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  };

  const handleApprove = () => {
    setActionModal({
      show: true,
      type: "approve",
      data: project,
    });
  };

  const handleDelete = () => {
    setActionModal({
      show: true,
      type: "delete",
      data: project,
    });
  };

  const executeAction = async () => {
    try {
      const { type } = actionModal;

      if (type === "approve") {
        await adminApi.approveProject(id);
        showSuccess(
          language === "ar"
            ? "تم اعتماد المشروع بنجاح"
            : "Project approved successfully"
        );
        fetchProjectDetails();
      } else if (type === "delete") {
        await adminApi.deleteProject(id);
        showSuccess(
          language === "ar"
            ? "تم حذف المشروع بنجاح"
            : "Project deleted successfully"
        );
        navigate("/admin/projects");
      }

      setActionModal({ show: false, type: "", data: null });
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في تنفيذ العملية"
            : "Failed to execute action")
      );
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case "Beginner":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300";
      case "Intermediate":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300";
      case "Advanced":
        return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300";
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(
          <StarIconSolid key={i} className="w-5 h-5 text-yellow-400" />
        );
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <div key={i} className="relative">
            <StarIcon className="w-5 h-5 text-gray-300" />
            <div className="absolute inset-0 overflow-hidden w-1/2">
              <StarIconSolid className="w-5 h-5 text-yellow-400" />
            </div>
          </div>
        );
      } else {
        stars.push(<StarIcon key={i} className="w-5 h-5 text-gray-300" />);
      }
    }

    return stars;
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Loader
          size="lg"
          text={
            language === "ar"
              ? "جاري تحميل تفاصيل المشروع..."
              : "Loading project details..."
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
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4 rtl:space-x-reverse">
          <button
            onClick={() => navigate("/admin/projects")}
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
              {project.title}
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              {language === "ar" ? "تفاصيل المشروع" : "Project Details"}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3 rtl:space-x-reverse">
          {!project.isApproved && (
            <button
              onClick={handleApprove}
              className="btn-success flex items-center"
            >
              <CheckBadgeIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
              {language === "ar" ? "اعتماد" : "Approve"}
            </button>
          )}

          <Link
            to={`/admin/projects/${id}/edit`}
            className="btn-primary flex items-center"
          >
            <PencilIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
            {language === "ar" ? "تعديل" : "Edit"}
          </Link>

          <button
            onClick={handleDelete}
            className="btn-danger flex items-center"
          >
            <TrashIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
            {language === "ar" ? "حذف" : "Delete"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Project Header */}
          <div className="relative">
            {project.thumbnail?.url ? (
              <div className="relative h-64 md:h-80 rounded-xl overflow-hidden">
                <img
                  src={project.thumbnail.url}
                  alt={project.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black bg-opacity-40"></div>
                <div className="absolute bottom-6 left-6 rtl:left-auto rtl:right-6 text-white">
                  <div className="flex items-center space-x-2 rtl:space-x-reverse mb-2">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(
                        project.difficulty
                      )}`}
                    >
                      {DIFFICULTY_LABELS[language][project.difficulty] ||
                        project.difficulty}
                    </span>
                    {project.isApproved ? (
                      <div className="flex items-center bg-green-500 text-white px-2 py-1 rounded-full text-sm">
                        <CheckBadgeIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
                        {language === "ar" ? "معتمد" : "Approved"}
                      </div>
                    ) : (
                      <div className="flex items-center bg-yellow-500 text-white px-2 py-1 rounded-full text-sm">
                        <ClockIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
                        {language === "ar" ? "قيد المراجعة" : "Pending Review"}
                      </div>
                    )}
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold mb-2">
                    {project.title}
                  </h2>
                  <p className="text-lg opacity-90">{project.description}</p>
                </div>
              </div>
            ) : (
              <div className="h-64 md:h-80 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
                <div className="text-center text-white">
                  <AcademicCapIcon className="w-20 h-20 mx-auto mb-4 opacity-80" />
                  <h2 className="text-2xl md:text-3xl font-bold mb-2">
                    {project.title}
                  </h2>
                  <p className="text-lg opacity-90">{project.description}</p>
                </div>
              </div>
            )}
          </div>

          {/* Project Details */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4 rtl:space-x-reverse">
                {project.teacher?.profileImage ? (
                  <img
                    src={project.teacher.profileImage}
                    alt={`${project.teacher.firstName} ${project.teacher.lastName}`}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                    <UserIcon className="w-6 h-6 text-gray-400" />
                  </div>
                )}

                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {project.teacher?.firstName} {project.teacher?.lastName}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {project.teacher?.specialization}
                  </p>
                </div>
              </div>

              <div className="text-right rtl:text-left">
                <div className="flex items-center justify-end rtl:justify-start mb-1">
                  {renderStars(project.rating?.average || 0)}
                  <span className="ml-2 rtl:ml-0 rtl:mr-2 text-sm font-medium text-gray-900 dark:text-white">
                    {project.rating?.average?.toFixed(1) || "0.0"}
                  </span>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  ({project.rating?.count || 0}{" "}
                  {language === "ar" ? "تقييم" : "reviews"})
                </p>
              </div>
            </div>

            <div className="prose dark:prose-invert max-w-none">
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                {project.fullDescription || project.description}
              </p>
            </div>
          </div>

          {/* Project Sections */}
          {project.sections && project.sections.length > 0 && (
            <div className="card p-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {language === "ar" ? "محتوى المشروع" : "Project Content"}
              </h4>
              <div className="space-y-3">
                {project.sections.map((section, index) => (
                  <div
                    key={section._id}
                    className="border border-gray-200 dark:border-gray-700 rounded-lg"
                  >
                    <button
                      onClick={() => toggleSection(section._id)}
                      className="w-full px-4 py-3 text-left rtl:text-right flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200"
                    >
                      <div className="flex items-center">
                        <span className="text-sm font-medium text-gray-500 dark:text-gray-400 mr-3 rtl:mr-0 rtl:ml-3">
                          {index + 1}.
                        </span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {section.title}
                        </span>
                      </div>
                      {expandedSections[section._id] ? (
                        <ChevronUpIcon className="w-5 h-5 text-gray-400" />
                      ) : (
                        <ChevronDownIcon className="w-5 h-5 text-gray-400" />
                      )}
                    </button>

                    {expandedSections[section._id] && (
                      <div className="px-4 pb-4 border-t border-gray-200 dark:border-gray-700">
                        <p className="text-gray-600 dark:text-gray-400 mb-3">
                          {section.description}
                        </p>

                        <div className="prose dark:prose-invert max-w-none text-sm mb-3">
                          <p>{section.content}</p>
                        </div>

                        {/* Files */}
                        <div className="flex flex-wrap gap-2">
                          {section.pdfFile && (
                            <a
                              href={section.pdfFile.url}
                              download
                              className="inline-flex items-center px-3 py-1 bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300 rounded-full text-sm hover:bg-red-200 dark:hover:bg-red-900/40 transition-colors duration-200"
                            >
                              <DocumentArrowDownIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
                              {section.pdfFile.originalName || "PDF"}
                            </a>
                          )}
                          {section.optionalPdfFile && (
                            <a
                              href={section.optionalPdfFile.url}
                              download
                              className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300 rounded-full text-sm hover:bg-blue-200 dark:hover:bg-blue-900/40 transition-colors duration-200"
                            >
                              <DocumentArrowDownIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
                              {section.optionalPdfFile.originalName ||
                                "Additional PDF"}
                            </a>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Project Info */}
          <div className="card p-6">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {language === "ar" ? "معلومات المشروع" : "Project Information"}
            </h4>

            <div className="space-y-4">
              <div>
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  {language === "ar" ? "الفئة:" : "Category:"}
                </span>
                <p className="text-gray-900 dark:text-white">
                  {PROJECT_CATEGORY_LABELS[language][project.category] ||
                    project.category}
                </p>
              </div>

              <div>
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  {language === "ar" ? "مستوى الصعوبة:" : "Difficulty:"}
                </span>
                <p className="text-gray-900 dark:text-white">
                  {DIFFICULTY_LABELS[language][project.difficulty] ||
                    project.difficulty}
                </p>
              </div>

              <div>
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  {language === "ar" ? "الساعات المقدرة:" : "Estimated Hours:"}
                </span>
                <p className="text-gray-900 dark:text-white">
                  {project.estimatedHours}{" "}
                  {language === "ar" ? "ساعة" : "hours"}
                </p>
              </div>

              <div>
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  {language === "ar" ? "السعر:" : "Price:"}
                </span>
                <p className="text-gray-900 dark:text-white">
                  {project.price} {language === "ar" ? "ر.س" : "SAR"}
                </p>
              </div>

              <div>
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  {language === "ar" ? "عدد الطلاب:" : "Enrollments:"}
                </span>
                <p className="text-gray-900 dark:text-white">
                  {project.totalEnrollments || 0}
                </p>
              </div>

              <div>
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  {language === "ar" ? "تاريخ الإنشاء:" : "Created:"}
                </span>
                <p className="text-gray-900 dark:text-white">
                  {formatDate(project.createdAt, { language, format: "short" })}
                </p>
              </div>

              {project.approvedAt && (
                <div>
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    {language === "ar" ? "تاريخ الاعتماد:" : "Approved:"}
                  </span>
                  <p className="text-gray-900 dark:text-white">
                    {formatDate(project.approvedAt, {
                      language,
                      format: "short",
                    })}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Tags */}
          {project.tags && project.tags.length > 0 && (
            <div className="card p-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {language === "ar" ? "العلامات" : "Tags"}
              </h4>
              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800 dark:bg-primary-900/20 dark:text-primary-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Prerequisites */}
          {project.prerequisites && project.prerequisites.length > 0 && (
            <div className="card p-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {language === "ar" ? "المتطلبات المسبقة" : "Prerequisites"}
              </h4>
              <ul className="space-y-2">
                {project.prerequisites.map((prerequisite, index) => (
                  <li key={index} className="flex items-start">
                    <CheckBadgeIcon className="w-5 h-5 text-green-500 mt-0.5 mr-2 rtl:mr-0 rtl:ml-2 flex-shrink-0" />
                    <span className="text-gray-600 dark:text-gray-400">
                      {prerequisite}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Learning Outcomes */}
          {project.learningOutcomes && project.learningOutcomes.length > 0 && (
            <div className="card p-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {language === "ar" ? "مخرجات التعلم" : "Learning Outcomes"}
              </h4>
              <ul className="space-y-2">
                {project.learningOutcomes.map((outcome, index) => (
                  <li key={index} className="flex items-start">
                    <CheckBadgeIcon className="w-5 h-5 text-primary-500 mt-0.5 mr-2 rtl:mr-0 rtl:ml-2 flex-shrink-0" />
                    <span className="text-gray-600 dark:text-gray-400">
                      {outcome}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Action Confirmation Modal */}
      <ConfirmModal
        isOpen={actionModal.show}
        onClose={() => setActionModal({ show: false, type: "", data: null })}
        onConfirm={executeAction}
        title={
          actionModal.type === "approve"
            ? language === "ar"
              ? "تأكيد الاعتماد"
              : "Confirm Approval"
            : language === "ar"
            ? "تأكيد الحذف"
            : "Confirm Delete"
        }
        message={
          actionModal.type === "approve"
            ? language === "ar"
              ? `هل أنت متأكد من اعتماد المشروع "${project.title}"؟`
              : `Are you sure you want to approve the project "${project.title}"?`
            : language === "ar"
            ? `هل أنت متأكد من حذف المشروع "${project.title}"؟ هذا الإجراء لا يمكن التراجع عنه.`
            : `Are you sure you want to delete the project "${project.title}"? This action cannot be undone.`
        }
        confirmText={
          actionModal.type === "approve"
            ? language === "ar"
              ? "اعتماد"
              : "Approve"
            : language === "ar"
            ? "حذف"
            : "Delete"
        }
        type={actionModal.type === "approve" ? "success" : "danger"}
      />
    </div>
  );
};

export default ProjectDetails;
