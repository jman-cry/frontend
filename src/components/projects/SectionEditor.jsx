import React, { useState, useEffect } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { useNotification } from '../../contexts/NotificationContext';
import FormInput from '../common/FormInput';
import { ButtonLoader } from '../common/Loader';
import Modal from '../common/Modal';
import {
  DocumentTextIcon,
  DocumentArrowUpIcon,
  XMarkIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline';

const SectionEditor = ({
  projectId,
  sections = [],
  onSectionAdd,
  onSectionUpdate,
  onSectionDelete,
  loading = false
}) => {
  const { language } = useTheme();
  const { showError, showSuccess } = useNotification();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSection, setEditingSection] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    content: '',
    order: 1,
    pdfFile: null,
    optionalPdfFile: null
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset form when modal opens/closes
  useEffect(() => {
    if (!isModalOpen) {
      setEditingSection(null);
      setFormData({
        title: '',
        description: '',
        content: '',
        order: sections.length + 1,
        pdfFile: null,
        optionalPdfFile: null
      });
      setErrors({});
    }
  }, [isModalOpen, sections.length]);

  // Populate form when editing
  useEffect(() => {
    if (editingSection) {
      setFormData({
        title: editingSection.title || '',
        description: editingSection.description || '',
        content: editingSection.content || '',
        order: editingSection.order || 1,
        pdfFile: null,
        optionalPdfFile: null
      });
    }
  }, [editingSection]);

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    
    if (type === 'file') {
      setFormData(prev => ({
        ...prev,
        [name]: files[0]
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = language === 'ar' ? 'عنوان القسم مطلوب' : 'Section title is required';
    } else if (formData.title.length < 3) {
      newErrors.title = language === 'ar' ? 'العنوان يجب أن يكون 3 أحرف على الأقل' : 'Title must be at least 3 characters';
    }

    if (!formData.description.trim()) {
      newErrors.description = language === 'ar' ? 'وصف القسم مطلوب' : 'Section description is required';
    } else if (formData.description.length < 10) {
      newErrors.description = language === 'ar' ? 'الوصف يجب أن يكون 10 أحرف على الأقل' : 'Description must be at least 10 characters';
    }

    if (!formData.content.trim()) {
      newErrors.content = language === 'ar' ? 'محتوى القسم مطلوب' : 'Section content is required';
    } else if (formData.content.length < 20) {
      newErrors.content = language === 'ar' ? 'المحتوى يجب أن يكون 20 حرف على الأقل' : 'Content must be at least 20 characters';
    }

    if (!formData.order || formData.order < 1) {
      newErrors.order = language === 'ar' ? 'ترتيب القسم يجب أن يكون رقم موجب' : 'Section order must be a positive number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      showError(language === 'ar' ? 'يرجى تصحيح الأخطاء في النموذج' : 'Please fix the errors in the form');
      return;
    }

    setIsSubmitting(true);

    try {
      if (editingSection) {
        await onSectionUpdate(editingSection._id, formData);
        showSuccess(language === 'ar' ? 'تم تحديث القسم بنجاح' : 'Section updated successfully');
      } else {
        await onSectionAdd(formData);
        showSuccess(language === 'ar' ? 'تم إضافة القسم بنجاح' : 'Section added successfully');
      }
      setIsModalOpen(false);
    } catch (error) {
      showError(error.response?.data?.message || (language === 'ar' ? 'فشل في حفظ القسم' : 'Failed to save section'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (section) => {
    setEditingSection(section);
    setIsModalOpen(true);
  };

  const handleDelete = async (sectionId) => {
    if (window.confirm(language === 'ar' ? 'هل أنت متأكد من حذف هذا القسم؟' : 'Are you sure you want to delete this section?')) {
      try {
        await onSectionDelete(sectionId);
        showSuccess(language === 'ar' ? 'تم حذف القسم بنجاح' : 'Section deleted successfully');
      } catch (error) {
        showError(error.response?.data?.message || (language === 'ar' ? 'فشل في حذف القسم' : 'Failed to delete section'));
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {language === 'ar' ? 'أقسام المشروع' : 'Project Sections'}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {language === 'ar' ? 'أضف وأدر أقسام المشروع' : 'Add and manage project sections'}
          </p>
        </div>
        
        <button
          onClick={() => setIsModalOpen(true)}
          disabled={loading}
          className="btn-primary flex items-center"
        >
          <PlusIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
          {language === 'ar' ? 'إضافة قسم' : 'Add Section'}
        </button>
      </div>

      {/* Sections List */}
      {sections.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <DocumentTextIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            {language === 'ar' ? 'لا توجد أقسام' : 'No sections yet'}
          </h4>
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            {language === 'ar' ? 'ابدأ بإضافة أول قسم للمشروع' : 'Start by adding the first section to your project'}
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="btn-primary"
          >
            {language === 'ar' ? 'إضافة قسم' : 'Add Section'}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {sections
            .sort((a, b) => a.order - b.order)
            .map((section, index) => (
              <div
                key={section._id}
                className="card p-6 hover:shadow-md transition-shadow duration-200"
              >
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
                    
                    <div className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                      {section.content.length > 100 
                        ? `${section.content.substring(0, 100)}...`
                        : section.content
                      }
                    </div>

                    {/* Files */}
                    {(section.pdfFile || section.optionalPdfFile) && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {section.pdfFile && (
                          <span className="inline-flex items-center px-2 py-1 bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300 rounded text-xs">
                            <DocumentArrowUpIcon className="w-3 h-3 mr-1 rtl:mr-0 rtl:ml-1" />
                            {section.pdfFile.originalName || 'PDF'}
                          </span>
                        )}
                        {section.optionalPdfFile && (
                          <span className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300 rounded text-xs">
                            <DocumentArrowUpIcon className="w-3 h-3 mr-1 rtl:mr-0 rtl:ml-1" />
                            {section.optionalPdfFile.originalName || 'Additional PDF'}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-2 rtl:space-x-reverse ml-4 rtl:ml-0 rtl:mr-4">
                    <button
                      onClick={() => handleEdit(section)}
                      disabled={loading}
                      className="p-2 text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors duration-200"
                      title={language === 'ar' ? 'تعديل' : 'Edit'}
                    >
                      <PencilIcon className="w-4 h-4" />
                    </button>
                    
                    <button
                      onClick={() => handleDelete(section._id)}
                      disabled={loading}
                      className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors duration-200"
                      title={language === 'ar' ? 'حذف' : 'Delete'}
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* Section Form Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingSection 
          ? (language === 'ar' ? 'تعديل القسم' : 'Edit Section')
          : (language === 'ar' ? 'إضافة قسم جديد' : 'Add New Section')
        }
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label={language === 'ar' ? 'عنوان القسم' : 'Section Title'}
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder={language === 'ar' ? 'أدخل عنوان القسم' : 'Enter section title'}
              error={errors.title}
              required
              leftIcon={<DocumentTextIcon className="w-5 h-5" />}
              disabled={isSubmitting}
            />

            <FormInput
              label={language === 'ar' ? 'الترتيب' : 'Order'}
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
            label={language === 'ar' ? 'وصف القسم' : 'Section Description'}
            type="textarea"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder={language === 'ar' ? 'وصف مختصر للقسم' : 'Brief description of the section'}
            error={errors.description}
            required
            rows={3}
            disabled={isSubmitting}
          />

          <FormInput
            label={language === 'ar' ? 'محتوى القسم' : 'Section Content'}
            type="textarea"
            name="content"
            value={formData.content}
            onChange={handleChange}
            placeholder={language === 'ar' ? 'المحتوى التفصيلي للقسم' : 'Detailed content of the section'}
            error={errors.content}
            required
            rows={6}
            disabled={isSubmitting}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label={language === 'ar' ? 'ملف PDF رئيسي' : 'Main PDF File'}
              type="file"
              name="pdfFile"
              onChange={handleChange}
              accept=".pdf"
              error={errors.pdfFile}
              disabled={isSubmitting}
              helperText={language === 'ar' ? 'اختر ملف PDF للقسم (اختياري)' : 'Choose a PDF file for the section (optional)'}
            />

            <FormInput
              label={language === 'ar' ? 'ملف PDF إضافي' : 'Additional PDF File'}
              type="file"
              name="optionalPdfFile"
              onChange={handleChange}
              accept=".pdf"
              error={errors.optionalPdfFile}
              disabled={isSubmitting}
              helperText={language === 'ar' ? 'ملف PDF إضافي (اختياري)' : 'Additional PDF file (optional)'}
            />
          </div>

          <div className="flex justify-end space-x-4 rtl:space-x-reverse pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              disabled={isSubmitting}
              className="btn-outline"
            >
              {language === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary flex items-center"
            >
              {isSubmitting && <ButtonLoader />}
              {editingSection 
                ? (language === 'ar' ? 'حفظ التغييرات' : 'Save Changes')
                : (language === 'ar' ? 'إضافة القسم' : 'Add Section')
              }
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default SectionEditor;