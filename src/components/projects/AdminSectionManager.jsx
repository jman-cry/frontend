import React, { useState } from "react";
import { useTheme } from "../../contexts/ThemeContext";
import { useNotification } from "../../contexts/NotificationContext";
import FormInput from "../common/FormInput";
import { ButtonLoader } from "../common/Loader";
import Modal, { ConfirmModal } from "../common/Modal";
import {
  DocumentTextIcon,
  DocumentArrowUpIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from "@heroicons/react/24/outline";

const AdminSectionManager = ({
  projectId,
  sections = [],
  onSectionAdd,
  onSectionUpdate,
  onSectionDelete,
  loading = false,
}) => {
  const { language } = useTheme();
  const { showError, showSuccess } = useNotification();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSection, setEditingSection] = useState(null);
  const [expandedSections, setExpandedSections] = useState({});
  const [deleteModal, setDeleteModal] = useState({
    show: false,
    section: null,
  });

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    content: "",
    order: 1,
    pdfFile: null,
    optionalPdfFile: null,
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      content: "",
      order: sections.length + 1,
      pdfFile: null,
      optionalPdfFile: null,
    });
    setErrors({});
    setEditingSection(null);
  };

  const openCreateModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (section) => {
    setEditingSection(section);
    setFormData({
      title: section.title || "",
      description: section.description || "",
      content: section.content || "",
      order: section.order || 1,
      pdfFile: null,
      optionalPdfFile: null,
    });
    setIsModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;

    if (type === "file") {
      setFormData((prev) => ({
        ...prev,
        [name]: files[0],
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title =
        language === "ar" ? "عنوان القسم مطلوب" : "Section title is required";
    }

    if (!formData.description.trim()) {
      newErrors.description =
        language === "ar"
          ? "وصف القسم مطلوب"
          : "Section description is required";
    }

    if (!formData.content.trim()) {
      newErrors.content =
        language === "ar" ? "محتوى القسم مطلوب" : "Section content is required";
    }

    if (!formData.order || formData.order < 1) {
      newErrors.order =
        language === "ar"
          ? "ترتيب القسم يجب أن يكون رقم موجب"
          : "Section order must be a positive number";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      showError(
        language === "ar"
          ? "يرجى تصحيح الأخطاء في النموذج"
          : "Please fix the errors in the form"
      );
      return;
    }

    try {
      setIsSubmitting(true);

      if (editingSection) {
        await onSectionUpdate(editingSection._id, formData);
        showSuccess(
          language === "ar"
            ? "تم تحديث القسم بنجاح"
            : "Section updated successfully"
        );
      } else {
        await onSectionAdd(formData);
        showSuccess(
          language === "ar"
            ? "تم إضافة القسم بنجاح"
            : "Section added successfully"
        );
      }

      setIsModalOpen(false);
      resetForm();
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar" ? "فشل في حفظ القسم" : "Failed to save section")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      await onSectionDelete(deleteModal.section._id);
      showSuccess(
        language === "ar"
          ? "تم حذف القسم بنجاح"
          : "Section deleted successfully"
      );
      setDeleteModal({ show: false, section: null });
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar" ? "فشل في حذف القسم" : "Failed to delete section")
      );
    }
  };

  const toggleSection = (sectionId) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {language === "ar" ? "أقسام المشروع" : "Project Sections"}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {language === "ar"
              ? "إدارة محتوى وأقسام المشروع"
              : "Manage project content and sections"}
          </p>
        </div>

        <button
          onClick={openCreateModal}
          disabled={loading}
          className="btn-primary flex items-center"
        >
          <PlusIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
          {language === "ar" ? "إضافة قسم" : "Add Section"}
        </button>
      </div>

      {/* Sections List */}
      {sections.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <DocumentTextIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            {language === "ar" ? "لا توجد أقسام" : "No sections yet"}
          </h4>
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            {language === "ar"
              ? "ابدأ بإضافة أول قسم للمشروع"
              : "Start by adding the first section to the project"}
          </p>
          <button onClick={openCreateModal} className="btn-primary">
            {language === "ar" ? "إضافة قسم" : "Add Section"}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {sections
            .sort((a, b) => a.order - b.order)
            .map((section, index) => (
              <div
                key={section._id}
                className="card hover:shadow-md transition-shadow duration-200"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 rtl:space-x-reverse mb-2">
                        <span className="inline-flex items-center justify-center w-6 h-6 bg-primary-100 text-primary-800 dark:bg-primary-900/20 dark:text-primary-300 rounded-full text-sm font-medium">
                          {section.order}
                        </span>
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {section.title}
                        </h4>
                      </div>

                      <p className="text-gray-600 dark:text-gray-400 mb-3">
                        {section.description}
                      </p>

                      <button
                        onClick={() => toggleSection(section._id)}
                        className="text-primary-600 dark:text-primary-400 text-sm font-medium hover:underline flex items-center"
                      >
                        {expandedSections[section._id] ? (
                          <>
                            {language === "ar"
                              ? "إخفاء المحتوى"
                              : "Hide Content"}
                            <ChevronUpIcon className="w-4 h-4 ml-1 rtl:ml-0 rtl:mr-1" />
                          </>
                        ) : (
                          <>
                            {language === "ar" ? "عرض المحتوى" : "Show Content"}
                            <ChevronDownIcon className="w-4 h-4 ml-1 rtl:ml-0 rtl:mr-1" />
                          </>
                        )}
                      </button>

                      {expandedSections[section._id] && (
                        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                          <div className="prose dark:prose-invert max-w-none text-sm mb-3">
                            <p>{section.content}</p>
                          </div>

                          {/* Files */}
                          {(section.pdfFile || section.optionalPdfFile) && (
                            <div className="flex flex-wrap gap-2">
                              {section.pdfFile && (
                                <span className="inline-flex items-center px-2 py-1 bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300 rounded text-xs">
                                  <DocumentArrowUpIcon className="w-3 h-3 mr-1 rtl:mr-0 rtl:ml-1" />
                                  {section.pdfFile.originalName || "PDF"}
                                </span>
                              )}
                              {section.optionalPdfFile && (
                                <span className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300 rounded text-xs">
                                  <DocumentArrowUpIcon className="w-3 h-3 mr-1 rtl:mr-0 rtl:ml-1" />
                                  {section.optionalPdfFile.originalName ||
                                    "Additional PDF"}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-2 rtl:space-x-reverse ml-4 rtl:ml-0 rtl:mr-4">
                      <button
                        onClick={() => openEditModal(section)}
                        disabled={loading}
                        className="p-2 text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors duration-200"
                        title={language === "ar" ? "تعديل" : "Edit"}
                      >
                        <PencilIcon className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => setDeleteModal({ show: true, section })}
                        disabled={loading}
                        className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors duration-200"
                        title={language === "ar" ? "حذف" : "Delete"}
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* Section Form Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          resetForm();
        }}
        title={
          editingSection
            ? language === "ar"
              ? "تعديل القسم"
              : "Edit Section"
            : language === "ar"
            ? "إضافة قسم جديد"
            : "Add New Section"
        }
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label={language === "ar" ? "عنوان القسم" : "Section Title"}
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder={
                language === "ar" ? "أدخل عنوان القسم" : "Enter section title"
              }
              error={errors.title}
              required
              leftIcon={<DocumentTextIcon className="w-5 h-5" />}
              disabled={isSubmitting}
            />

            <FormInput
              label={language === "ar" ? "الترتيب" : "Order"}
              type="number"
              name="order"
              value={formData.order}
              onChange={handleChange}
              placeholder="1"
              error={errors.order}
              required
              min="1"
              disabled={isSubmitting}
            />
          </div>

          <FormInput
            label={language === "ar" ? "وصف القسم" : "Section Description"}
            type="textarea"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder={
              language === "ar"
                ? "وصف مختصر للقسم"
                : "Brief description of the section"
            }
            error={errors.description}
            required
            rows={3}
            disabled={isSubmitting}
          />

          <FormInput
            label={language === "ar" ? "محتوى القسم" : "Section Content"}
            type="textarea"
            name="content"
            value={formData.content}
            onChange={handleChange}
            placeholder={
              language === "ar"
                ? "المحتوى التفصيلي للقسم"
                : "Detailed content of the section"
            }
            error={errors.content}
            required
            rows={6}
            disabled={isSubmitting}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label={language === "ar" ? "ملف PDF رئيسي" : "Main PDF File"}
              type="file"
              name="pdfFile"
              onChange={handleChange}
              accept=".pdf"
              error={errors.pdfFile}
              disabled={isSubmitting}
              helperText={
                language === "ar"
                  ? "اختر ملف PDF للقسم (اختياري)"
                  : "Choose a PDF file for the section (optional)"
              }
            />

            <FormInput
              label={
                language === "ar" ? "ملف PDF إضافي" : "Additional PDF File"
              }
              type="file"
              name="optionalPdfFile"
              onChange={handleChange}
              accept=".pdf"
              error={errors.optionalPdfFile}
              disabled={isSubmitting}
              helperText={
                language === "ar"
                  ? "ملف PDF إضافي (اختياري)"
                  : "Additional PDF file (optional)"
              }
            />
          </div>

          <div className="flex justify-end space-x-4 rtl:space-x-reverse pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={() => {
                setIsModalOpen(false);
                resetForm();
              }}
              disabled={isSubmitting}
              className="btn-outline"
            >
              {language === "ar" ? "إلغاء" : "Cancel"}
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary flex items-center"
            >
              {isSubmitting && <ButtonLoader />}
              {editingSection
                ? language === "ar"
                  ? "حفظ التغييرات"
                  : "Save Changes"
                : language === "ar"
                ? "إضافة القسم"
                : "Add Section"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModal.show}
        onClose={() => setDeleteModal({ show: false, section: null })}
        onConfirm={handleDelete}
        title={language === "ar" ? "تأكيد الحذف" : "Confirm Delete"}
        message={
          language === "ar"
            ? `هل أنت متأكد من حذف القسم "${deleteModal.section?.title}"؟`
            : `Are you sure you want to delete the section "${deleteModal.section?.title}"?`
        }
        confirmText={language === "ar" ? "حذف" : "Delete"}
        type="danger"
      />
    </div>
  );
};

export default AdminSectionManager;
