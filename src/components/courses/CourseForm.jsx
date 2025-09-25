import React, { useState, useEffect } from "react";
import { useTheme } from "../../contexts/ThemeContext";
import { useNotification } from "../../contexts/NotificationContext";
import FormInput from "../common/FormInput";
import { ButtonLoader } from "../common/Loader";
import {
  AcademicCapIcon,
  DocumentTextIcon,
  TagIcon,
  CurrencyDollarIcon,
  PhotoIcon,
  XMarkIcon,
  PlusIcon,
  VideoCameraIcon,
} from "@heroicons/react/24/outline";
import { PROJECT_CATEGORIES, DIFFICULTY_LEVELS } from "../../utils/constants";

const CourseForm = ({
  initialData = null,
  onSubmit,
  onCancel,
  loading = false,
  mode = "create",
}) => {
  const { language } = useTheme();
  const { showError } = useNotification();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    difficulty: "Intermediate",
    pricePerSession: 100,
    tags: [],
    thumbnail: null,
  });

  const [errors, setErrors] = useState({});
  const [newTag, setNewTag] = useState("");
  const [thumbnailPreview, setThumbnailPreview] = useState(null);

  // Initialize form with existing data
  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || "",
        description: initialData.description || "",
        category: initialData.category || "",
        difficulty: initialData.difficulty || "Intermediate",
        pricePerSession: initialData.pricePerSession || 100,
        tags: initialData.tags || [],
        thumbnail: null,
      });

      if (initialData.thumbnail?.url) {
        setThumbnailPreview(initialData.thumbnail.url);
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

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title =
        language === "ar" ? "عنوان الدورة مطلوب" : "Course title is required";
    } else if (formData.title.length < 5) {
      newErrors.title =
        language === "ar"
          ? "العنوان يجب أن يكون 5 أحرف على الأقل"
          : "Title must be at least 5 characters";
    }

    if (!formData.description.trim()) {
      newErrors.description =
        language === "ar"
          ? "وصف الدورة مطلوب"
          : "Course description is required";
    } else if (formData.description.length < 20) {
      newErrors.description =
        language === "ar"
          ? "الوصف يجب أن يكون 20 حرف على الأقل"
          : "Description must be at least 20 characters";
    }

    if (!formData.category) {
      newErrors.category =
        language === "ar"
          ? "فئة الدورة مطلوبة"
          : "Course category is required";
    }

    if (!formData.pricePerSession || formData.pricePerSession < 50) {
      newErrors.pricePerSession =
        language === "ar"
          ? "السعر يجب أن يكون 50 ر.س على الأقل"
          : "Price must be at least 50 SAR";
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

  return (
    <div className="max-w-4xl mx-auto">
      <div className="card p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
              <VideoCameraIcon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {mode === "create"
                  ? language === "ar"
                    ? "إنشاء دورة جديدة"
                    : "Create New Course"
                  : language === "ar"
                  ? "تعديل الدورة"
                  : "Edit Course"}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {language === "ar"
                  ? "املأ المعلومات أدناه لإنشاء دورة تعليمية مع جلسات فيديو"
                  : "Fill in the information below to create an educational course with video sessions"}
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
              label={language === "ar" ? "عنوان الدورة" : "Course Title"}
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder={
                language === "ar" ? "أدخل عنوان الدورة" : "Enter course title"
              }
              error={errors.title}
              required
              leftIcon={<DocumentTextIcon className="w-5 h-5" />}
              disabled={loading}
            />

            <FormInput
              label={language === "ar" ? "وصف الدورة" : "Course Description"}
              type="textarea"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder={
                language === "ar"
                  ? "وصف تفصيلي للدورة وأهدافها"
                  : "Detailed description of the course and its objectives"
              }
              error={errors.description}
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
                  language === "ar" ? "السعر لكل جلسة" : "Price per Session"
                }
                type="number"
                name="pricePerSession"
                value={formData.pricePerSession}
                onChange={handleChange}
                placeholder="100"
                error={errors.pricePerSession}
                required
                min="50"
                max="500"
                leftIcon={<CurrencyDollarIcon className="w-5 h-5" />}
                disabled={loading}
                helperText={
                  language === "ar"
                    ? "السعر بالريال السعودي لكل طالب في الجلسة الواحدة"
                    : "Price in SAR per student per session"
                }
              />
            </div>
          </div>

          {/* Thumbnail */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
              {language === "ar" ? "صورة الدورة" : "Course Thumbnail"}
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
                    ? "اختر صورة للدورة (اختياري)"
                    : "Choose an image for the course (optional)"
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

          {/* Course Features Info */}
          <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-lg border border-blue-200 dark:border-blue-800">
            <h4 className="text-lg font-medium text-blue-800 dark:text-blue-200 mb-4">
              {language === "ar" ? "مميزات الدورة" : "Course Features"}
            </h4>
            <ul className="space-y-2 text-sm text-blue-700 dark:text-blue-300">
              <li className="flex items-center">
                <VideoCameraIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                {language === "ar" ? "جلسات فيديو مباشرة مع المعلم" : "Live video sessions with teacher"}
              </li>
              <li className="flex items-center">
                <AcademicCapIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                {language === "ar" ? "حتى 10 طلاب في الجلسة الواحدة" : "Up to 10 students per session"}
              </li>
              <li className="flex items-center">
                <DocumentTextIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                {language === "ar" ? "دردشة نصية أثناء الجلسة" : "Text chat during sessions"}
              </li>
              <li className="flex items-center">
                <CurrencyDollarIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                {language === "ar" ? "دفع آمن لكل جلسة" : "Secure payment per session"}
              </li>
            </ul>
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
                  ? "إنشاء الدورة"
                  : "Create Course"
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

export default CourseForm;