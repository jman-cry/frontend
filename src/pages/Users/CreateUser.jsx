import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { useNotification } from "../../contexts/NotificationContext";
import { adminApi } from "../../api/adminApi";
import FormInput from "../../components/common/FormInput";
import { ButtonLoader } from "../../components/common/Loader";
import {
  UserIcon,
  EnvelopeIcon,
  LockClosedIcon,
  PhoneIcon,
  AcademicCapIcon,
  DocumentTextIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
} from "@heroicons/react/24/outline";
import { USER_ROLES } from "../../utils/constants";

const CreateUser = () => {
  const navigate = useNavigate();
  const { language, direction } = useTheme();
  const { showError, showSuccess } = useNotification();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phoneNumber: "",
    role: "student",
    bio: "",
    specialization: "",
    experience: "",
    isActive: true,
    isEmailVerified: false,
    isAvailableForCalls: true,
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName =
        language === "ar" ? "الاسم الأول مطلوب" : "First name is required";
    } else if (formData.firstName.length < 2) {
      newErrors.firstName =
        language === "ar"
          ? "الاسم يجب أن يكون حرفين على الأقل"
          : "Name must be at least 2 characters";
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName =
        language === "ar" ? "اسم العائلة مطلوب" : "Last name is required";
    } else if (formData.lastName.length < 2) {
      newErrors.lastName =
        language === "ar"
          ? "اسم العائلة يجب أن يكون حرفين على الأقل"
          : "Last name must be at least 2 characters";
    }

    if (!formData.email.trim()) {
      newErrors.email =
        language === "ar" ? "البريد الإلكتروني مطلوب" : "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email =
        language === "ar" ? "البريد الإلكتروني غير صحيح" : "Email is invalid";
    }

    if (!formData.password) {
      newErrors.password =
        language === "ar" ? "كلمة المرور مطلوبة" : "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password =
        language === "ar"
          ? "كلمة المرور يجب أن تكون 6 أحرف على الأقل"
          : "Password must be at least 6 characters";
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword =
        language === "ar"
          ? "كلمات المرور غير متطابقة"
          : "Passwords do not match";
    }

    // Teacher-specific validation
    if (formData.role === USER_ROLES.TEACHER) {
      if (!formData.specialization.trim()) {
        newErrors.specialization =
          language === "ar"
            ? "التخصص مطلوب للمعلمين"
            : "Specialization is required for teachers";
      }

      if (formData.experience === "" || formData.experience < 0) {
        newErrors.experience =
          language === "ar"
            ? "سنوات الخبرة يجب أن تكون رقم موجب"
            : "Experience must be a positive number";
      }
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
      setSubmitting(true);

      const userData = { ...formData };
      delete userData.confirmPassword;

      await adminApi.createUser(userData);
      showSuccess(
        language === "ar"
          ? "تم إنشاء المستخدم بنجاح"
          : "User created successfully"
      );
      navigate("/admin/users");
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في إنشاء المستخدم"
            : "Failed to create user")
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate("/admin/users");
  };

  const roleOptions = [
    { value: "student", label: language === "ar" ? "طالب" : "Student" },
    { value: "teacher", label: language === "ar" ? "معلم" : "Teacher" },
    { value: "admin", label: language === "ar" ? "مدير" : "Admin" },
  ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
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
            {language === "ar" ? "إنشاء مستخدم جديد" : "Create New User"}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {language === "ar"
              ? "إضافة مستخدم جديد للمنصة"
              : "Add a new user to the platform"}
          </p>
        </div>
      </div>

      <div className="card p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
              {language === "ar" ? "المعلومات الأساسية" : "Basic Information"}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormInput
                label={language === "ar" ? "الاسم الأول" : "First Name"}
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder={
                  language === "ar" ? "أدخل الاسم الأول" : "Enter first name"
                }
                error={errors.firstName}
                required
                leftIcon={<UserIcon className="w-5 h-5" />}
                disabled={submitting}
              />

              <FormInput
                label={language === "ar" ? "اسم العائلة" : "Last Name"}
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder={
                  language === "ar" ? "أدخل اسم العائلة" : "Enter last name"
                }
                error={errors.lastName}
                required
                leftIcon={<UserIcon className="w-5 h-5" />}
                disabled={submitting}
              />
            </div>

            <FormInput
              label={language === "ar" ? "البريد الإلكتروني" : "Email Address"}
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder={
                language === "ar"
                  ? "أدخل البريد الإلكتروني"
                  : "Enter email address"
              }
              error={errors.email}
              required
              leftIcon={<EnvelopeIcon className="w-5 h-5" />}
              disabled={submitting}
            />

            <FormInput
              label={language === "ar" ? "رقم الهاتف" : "Phone Number"}
              type="tel"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              placeholder="+966 5X XXX XXXX"
              error={errors.phoneNumber}
              leftIcon={<PhoneIcon className="w-5 h-5" />}
              disabled={submitting}
            />

            <FormInput
              label={language === "ar" ? "الدور" : "Role"}
              type="select"
              name="role"
              value={formData.role}
              onChange={handleChange}
              options={roleOptions}
              error={errors.role}
              required
              disabled={submitting}
            />
          </div>

          {/* Password Fields */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
              {language === "ar" ? "كلمة المرور" : "Password"}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormInput
                label={language === "ar" ? "كلمة المرور" : "Password"}
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder={
                  language === "ar" ? "أدخل كلمة المرور" : "Enter password"
                }
                error={errors.password}
                required
                leftIcon={<LockClosedIcon className="w-5 h-5" />}
                showPasswordToggle
                disabled={submitting}
              />

              <FormInput
                label={
                  language === "ar" ? "تأكيد كلمة المرور" : "Confirm Password"
                }
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder={
                  language === "ar"
                    ? "أعد إدخال كلمة المرور"
                    : "Re-enter password"
                }
                error={errors.confirmPassword}
                required
                leftIcon={<LockClosedIcon className="w-5 h-5" />}
                showPasswordToggle
                disabled={submitting}
              />
            </div>
          </div>

          {/* Teacher-specific fields */}
          {formData.role === USER_ROLES.TEACHER && (
            <div className="space-y-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <h3 className="text-lg font-medium text-blue-800 dark:text-blue-200">
                {language === "ar" ? "معلومات المعلم" : "Teacher Information"}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormInput
                  label={language === "ar" ? "التخصص" : "Specialization"}
                  type="text"
                  name="specialization"
                  value={formData.specialization}
                  onChange={handleChange}
                  placeholder={
                    language === "ar"
                      ? "مثال: علوم الحاسوب"
                      : "e.g., Computer Science"
                  }
                  error={errors.specialization}
                  required
                  leftIcon={<AcademicCapIcon className="w-5 h-5" />}
                  disabled={submitting}
                />

                <FormInput
                  label={
                    language === "ar" ? "سنوات الخبرة" : "Years of Experience"
                  }
                  type="number"
                  name="experience"
                  value={formData.experience}
                  onChange={handleChange}
                  placeholder="0"
                  error={errors.experience}
                  required
                  min="0"
                  disabled={submitting}
                />
              </div>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="isAvailableForCalls"
                  checked={formData.isAvailableForCalls}
                  onChange={handleChange}
                  disabled={submitting}
                  className="form-checkbox text-primary-600 focus:ring-primary-500"
                />
                <span className="ml-2 rtl:ml-0 rtl:mr-2 text-sm text-gray-700 dark:text-gray-300">
                  {language === "ar"
                    ? "متاح لاستقبال المكالمات"
                    : "Available for video calls"}
                </span>
              </label>
            </div>
          )}

          {/* Bio */}
          <FormInput
            label={language === "ar" ? "نبذة شخصية" : "Bio"}
            type="textarea"
            name="bio"
            value={formData.bio}
            onChange={handleChange}
            placeholder={
              language === "ar" ? "نبذة عن المستخدم..." : "About the user..."
            }
            error={errors.bio}
            rows={4}
            leftIcon={<DocumentTextIcon className="w-5 h-5" />}
            disabled={submitting}
          />

          {/* Account Status */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
              {language === "ar" ? "حالة الحساب" : "Account Status"}
            </h3>

            <div className="space-y-3">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  disabled={submitting}
                  className="form-checkbox text-primary-600 focus:ring-primary-500"
                />
                <span className="ml-2 rtl:ml-0 rtl:mr-2 text-sm text-gray-700 dark:text-gray-300">
                  {language === "ar" ? "الحساب نشط" : "Account is active"}
                </span>
              </label>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="isEmailVerified"
                  checked={formData.isEmailVerified}
                  onChange={handleChange}
                  disabled={submitting}
                  className="form-checkbox text-primary-600 focus:ring-primary-500"
                />
                <span className="ml-2 rtl:ml-0 rtl:mr-2 text-sm text-gray-700 dark:text-gray-300">
                  {language === "ar"
                    ? "البريد الإلكتروني مؤكد"
                    : "Email is verified"}
                </span>
              </label>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-4 rtl:space-x-reverse pt-6 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={() => navigate("/admin/users")}
              disabled={submitting}
              className="btn-outline"
            >
              {language === "ar" ? "إلغاء" : "Cancel"}
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary flex items-center"
            >
              {submitting && <ButtonLoader />}
              {language === "ar" ? "إنشاء المستخدم" : "Create User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateUser;
