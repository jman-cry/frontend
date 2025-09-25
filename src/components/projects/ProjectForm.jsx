import React, { useState, useEffect } from "react";
import { useTheme } from "../../contexts/ThemeContext";
import { useNotification } from "../../contexts/NotificationContext";
import FormInput from "../common/FormInput";
import { ButtonLoader } from "../common/Loader";
import Loader from "../common/Loader";
import {
  AcademicCapIcon,
  DocumentTextIcon,
  TagIcon,
  ClockIcon,
  PhotoIcon,
  XMarkIcon,
  PlusIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import { PROJECT_CATEGORIES, DIFFICULTY_LEVELS } from "../../utils/constants";

const ProjectForm = ({
  initialData = null,
  onSubmit,
  onCancel,
  loading = false,
  mode = "create", // 'create' or 'edit'
  teachers = [],
  isAdmin = false,
}) => {
  const { language } = useTheme();
  const { showError } = useNotification();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    fullDescription: "",
    category: "",
    difficulty: "Intermediate",
    estimatedHours: "",
    teacher: "",
    tags: [],
    prerequisites: [],
    learningOutcomes: [],
    thumbnail: null,
  });

  const [errors, setErrors] = useState({});
  const [newTag, setNewTag] = useState("");
  const [newPrerequisite, setNewPrerequisite] = useState("");
  const [newOutcome, setNewOutcome] = useState("");
  const [thumbnailPreview, setThumbnailPreview] = useState(null);

  // Initialize form with existing data
  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || "",
        description: initialData.description || "",
        fullDescription: initialData.fullDescription || "",
        category: initialData.category || "",
        difficulty: initialData.difficulty || "Intermediate",
        estimatedHours: initialData.estimatedHours || "",
        teacher: initialData.teacher?._id || initialData.teacher || "",
        tags: initialData.tags || [],
        prerequisites: initialData.prerequisites || [],
        learningOutcomes: initialData.learningOutcomes || [],
        thumbnail: null,
      });

      if (initialData.thumbnail?.path) {
        setThumbnailPreview(initialData.thumbnail.path);
      }
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;

    if (type === "file") {
      const file = files[0];
      setFormData((prev) => ({
        ...prev,
        [name]: file,
      }));

      // Create preview for thumbnail
      if (file && name === "thumbnail") {
        const reader = new FileReader();
        reader.onload = (e) => setThumbnailPreview(e.target.result);
        reader.readAsDataURL(file);
      }
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData((prev) => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()],
      }));
      setNewTag("");
    }
  };

  const removeTag = (tagToRemove) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  const addPrerequisite = () => {
    if (newPrerequisite.trim()) {
      setFormData((prev) => ({
        ...prev,
        prerequisites: [...prev.prerequisites, newPrerequisite.trim()],
      }));
      setNewPrerequisite("");
    }
  };

  const removePrerequisite = (index) => {
    setFormData((prev) => ({
      ...prev,
      prerequisites: prev.prerequisites.filter((_, i) => i !== index),
    }));
  };

  const addOutcome = () => {
    if (newOutcome.trim()) {
      setFormData((prev) => ({
        ...prev,
        learningOutcomes: [...prev.learningOutcomes, newOutcome.trim()],
      }));
      setNewOutcome("");
    }
  };

  const removeOutcome = (index) => {
    setFormData((prev) => ({
      ...prev,
      learningOutcomes: prev.learningOutcomes.filter((_, i) => i !== index),
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title =
        language === "ar" ? "عنوان المشروع مطلوب" : "Project title is required";
    } else if (formData.title.length < 5) {
      newErrors.title =
        language === "ar"
          ? "العنوان يجب أن يكون 5 أحرف على الأقل"
          : "Title must be at least 5 characters";
    }

    if (!formData.description.trim()) {
      newErrors.description =
        language === "ar"
          ? "وصف المشروع مطلوب"
          : "Project description is required";
    } else if (formData.description.length < 10) {
      newErrors.description =
        language === "ar"
          ? "الوصف يجب أن يكون 10 أحرف على الأقل"
          : "Description must be at least 10 characters";
    }

    if (!formData.fullDescription.trim()) {
      newErrors.fullDescription =
        language === "ar"
          ? "الوصف الكامل مطلوب"
          : "Full description is required";
    } else if (formData.fullDescription.length < 50) {
      newErrors.fullDescription =
        language === "ar"
          ? "الوصف الكامل يجب أن يكون 50 حرف على الأقل"
          : "Full description must be at least 50 characters";
    }

    if (!formData.category) {
      newErrors.category =
        language === "ar"
          ? "فئة المشروع مطلوبة"
          : "Project category is required";
    }

    if (!formData.estimatedHours || formData.estimatedHours < 1) {
      newErrors.estimatedHours =
        language === "ar"
          ? "الساعات المقدرة يجب أن تكون رقم موجب"
          : "Estimated hours must be a positive number";
    }

    if (isAdmin && !formData.teacher) {
      newErrors.teacher =
        language === "ar" ? "يجب اختيار معلم" : "Teacher selection is required";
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
      await onSubmit(formData);
    } catch (error) {
      console.error("Form submission error:", error);
    }
  };

  const categoryOptions = PROJECT_CATEGORIES.map((category) => ({
    value: category,
    label:
      language === "ar"
        ? category === "Computer Science"
          ? "علوم الحاسوب"
          : category === "Engineering"
          ? "الهندسة"
          : category === "Business"
          ? "الأعمال"
          : category === "Medicine"
          ? "الطب"
          : category === "Arts"
          ? "الفنون"
          : "أخرى"
        : category,
  }));

  const difficultyOptions = DIFFICULTY_LEVELS.map((level) => ({
    value: level,
    label:
      language === "ar"
        ? level === "Beginner"
          ? "مبتدئ"
          : level === "Intermediate"
          ? "متوسط"
          : "متقدم"
        : level,
  }));

  const teacherOptions = teachers.map((teacher) => ({
    value: teacher._id,
    label: `${teacher.firstName} ${teacher.lastName}${
      teacher.specialization ? ` - ${teacher.specialization}` : ""
    }`,
  }));
  return (
    <div className="max-w-4xl mx-auto">
      <div className="card p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
              <AcademicCapIcon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {mode === "create"
                  ? language === "ar"
                    ? "إنشاء مشروع جديد"
                    : "Create New Project"
                  : language === "ar"
                  ? "تعديل المشروع"
                  : "Edit Project"}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {language === "ar"
                  ? "املأ المعلومات أدناه لإنشاء مشروع تعليمي"
                  : "Fill in the information below to create an educational project"}
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
              {language === "ar" ? "المعلومات الأساسية" : "Basic Information"}
            </h3>

            <FormInput
              label={language === "ar" ? "عنوان المشروع" : "Project Title"}
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder={
                language === "ar" ? "أدخل عنوان المشروع" : "Enter project title"
              }
              error={errors.title}
              required
              leftIcon={<DocumentTextIcon className="w-5 h-5" />}
              disabled={loading}
            />

            <FormInput
              label={language === "ar" ? "وصف مختصر" : "Short Description"}
              type="textarea"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder={
                language === "ar"
                  ? "وصف مختصر للمشروع (سيظهر في البطاقة)"
                  : "Brief description of the project (will appear on card)"
              }
              error={errors.description}
              required
              rows={3}
              disabled={loading}
            />

            <FormInput
              label={language === "ar" ? "الوصف الكامل" : "Full Description"}
              type="textarea"
              name="fullDescription"
              value={formData.fullDescription}
              onChange={handleChange}
              placeholder={
                language === "ar"
                  ? "وصف تفصيلي للمشروع وأهدافه"
                  : "Detailed description of the project and its objectives"
              }
              error={errors.fullDescription}
              required
              rows={6}
              disabled={loading}
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <FormInput
                label={language === "ar" ? "الفئة" : "Category"}
                type="select"
                name="category"
                value={formData.category}
                onChange={handleChange}
                options={categoryOptions}
                error={errors.category}
                required
                disabled={loading}
                placeholder={
                  language === "ar" ? "اختر الفئة" : "Select category"
                }
              />

              <FormInput
                label={language === "ar" ? "مستوى الصعوبة" : "Difficulty Level"}
                type="select"
                name="difficulty"
                value={formData.difficulty}
                onChange={handleChange}
                options={difficultyOptions}
                error={errors.difficulty}
                required
                disabled={loading}
              />

              <FormInput
                label={
                  language === "ar" ? "الساعات المقدرة" : "Estimated Hours"
                }
                type="number"
                name="estimatedHours"
                value={formData.estimatedHours}
                onChange={handleChange}
                placeholder="0"
                error={errors.estimatedHours}
                required
                min="1"
                leftIcon={<ClockIcon className="w-5 h-5" />}
                disabled={loading}
              />
            </div>

            {/* Teacher Selection (Admin only) */}
            {isAdmin && (
              <FormInput
                label={language === "ar" ? "المعلم" : "Teacher"}
                type="select"
                name="teacher"
                value={formData.teacher}
                onChange={handleChange}
                options={teacherOptions}
                error={errors.teacher}
                required
                placeholder={
                  language === "ar" ? "اختر المعلم" : "Select teacher"
                }
                disabled={loading}
              />
            )}
          </div>

          {/* Thumbnail */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
              {language === "ar" ? "صورة المشروع" : "Project Thumbnail"}
            </h3>

            <div className="space-y-4">
              <FormInput
                label={language === "ar" ? "صورة مصغرة" : "Thumbnail Image"}
                type="file"
                name="thumbnail"
                onChange={handleChange}
                accept="image/*"
                error={errors.thumbnail}
                disabled={loading}
                helperText={
                  language === "ar"
                    ? "اختر صورة للمشروع (اختياري)"
                    : "Choose an image for the project (optional)"
                }
              />

              {thumbnailPreview && (
                <div className="relative inline-block">
                  <img
                    src={thumbnailPreview}
                    alt="Thumbnail preview"
                    className="w-32 h-32 object-cover rounded-lg border border-gray-200 dark:border-gray-700"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setThumbnailPreview(null);
                      setFormData((prev) => ({ ...prev, thumbnail: null }));
                    }}
                    className="absolute -top-2 -right-2 rtl:-right-auto rtl:-left-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors duration-200"
                  >
                    <XMarkIcon className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
              {language === "ar" ? "العلامات" : "Tags"}
            </h3>

            <div className="space-y-4">
              <div className="flex space-x-2 rtl:space-x-reverse">
                <FormInput
                  type="text"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder={language === "ar" ? "أضف علامة" : "Add a tag"}
                  leftIcon={<TagIcon className="w-5 h-5" />}
                  disabled={loading}
                  className="flex-1"
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTag();
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={addTag}
                  disabled={!newTag.trim() || loading}
                  className="btn-outline px-3"
                >
                  <PlusIcon className="w-5 h-5" />
                </button>
              </div>

              {formData.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {formData.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800 dark:bg-primary-900/20 dark:text-primary-300"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        disabled={loading}
                        className="ml-2 rtl:ml-0 rtl:mr-2 text-primary-600 hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-200"
                      >
                        <XMarkIcon className="w-4 h-4" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Prerequisites */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
              {language === "ar" ? "المتطلبات المسبقة" : "Prerequisites"}
            </h3>

            <div className="space-y-4">
              <div className="flex space-x-2 rtl:space-x-reverse">
                <FormInput
                  type="text"
                  value={newPrerequisite}
                  onChange={(e) => setNewPrerequisite(e.target.value)}
                  placeholder={
                    language === "ar" ? "أضف متطلب مسبق" : "Add a prerequisite"
                  }
                  disabled={loading}
                  className="flex-1"
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addPrerequisite();
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={addPrerequisite}
                  disabled={!newPrerequisite.trim() || loading}
                  className="btn-outline px-3"
                >
                  <PlusIcon className="w-5 h-5" />
                </button>
              </div>

              {formData.prerequisites.length > 0 && (
                <ul className="space-y-2">
                  {formData.prerequisites.map((prerequisite, index) => (
                    <li
                      key={index}
                      className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                    >
                      <span className="text-gray-700 dark:text-gray-300">
                        {prerequisite}
                      </span>
                      <button
                        type="button"
                        onClick={() => removePrerequisite(index)}
                        disabled={loading}
                        className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                      >
                        <XMarkIcon className="w-5 h-5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Learning Outcomes */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
              {language === "ar" ? "مخرجات التعلم" : "Learning Outcomes"}
            </h3>

            <div className="space-y-4">
              <div className="flex space-x-2 rtl:space-x-reverse">
                <FormInput
                  type="text"
                  value={newOutcome}
                  onChange={(e) => setNewOutcome(e.target.value)}
                  placeholder={
                    language === "ar"
                      ? "أضف مخرج تعلم"
                      : "Add a learning outcome"
                  }
                  disabled={loading}
                  className="flex-1"
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addOutcome();
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={addOutcome}
                  disabled={!newOutcome.trim() || loading}
                  className="btn-outline px-3"
                >
                  <PlusIcon className="w-5 h-5" />
                </button>
              </div>

              {formData.learningOutcomes.length > 0 && (
                <ul className="space-y-2">
                  {formData.learningOutcomes.map((outcome, index) => (
                    <li
                      key={index}
                      className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                    >
                      <span className="text-gray-700 dark:text-gray-300">
                        {outcome}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeOutcome(index)}
                        disabled={loading}
                        className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                      >
                        <XMarkIcon className="w-5 h-5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-4 rtl:space-x-reverse pt-6 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="btn-outline"
            >
              {language === "ar" ? "إلغاء" : "Cancel"}
            </button>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex items-center"
            >
              {loading && <ButtonLoader />}
              {mode === "create"
                ? language === "ar"
                  ? "إنشاء المشروع"
                  : "Create Project"
                : language === "ar"
                ? "حفظ التغييرات"
                : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectForm;
