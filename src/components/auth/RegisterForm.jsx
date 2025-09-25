import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useTheme } from "../../contexts/ThemeContext";
import { useNotification } from "../../contexts/NotificationContext";
import FormInput from "../common/FormInput";
import { ButtonLoader } from "../common/Loader";
import {
  UserIcon,
  EnvelopeIcon,
  LockClosedIcon,
  PhoneIcon,
  AcademicCapIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";
import { USER_ROLES } from "../../utils/constants";

const RegisterForm = ({ onSuccess }) => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "student",
    phoneNumber: "",
    specialization: "",
    experience: "",
    bio: "",
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const { register } = useAuth();
  const { language } = useTheme();
  const { showError, showSuccess } = useNotification();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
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

    // Basic validation
    if (!formData.firstName.trim()) {
      newErrors.firstName =
        language === "ar" ? "الاسم الأول مطلوب" : "First name is required";
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName =
        language === "ar" ? "اسم العائلة مطلوب" : "Last name is required";
    }

    if (!formData.email) {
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
    if (formData.role === "teacher") {
      if (!formData.specialization.trim()) {
        newErrors.specialization =
          language === "ar"
            ? "التخصص مطلوب للمعلمين"
            : "Specialization is required for teachers";
      }

      if (!formData.experience) {
        newErrors.experience =
          language === "ar"
            ? "سنوات الخبرة مطلوبة للمعلمين"
            : "Experience is required for teachers";
      } else if (formData.experience < 0) {
        newErrors.experience =
          language === "ar"
            ? "سنوات الخبرة يجب أن تكون رقم موجب"
            : "Experience must be a positive number";
      }
    }

    // Terms of Service validation
    if (!agreedToTerms) {
      newErrors.agreedToTerms =
        language === "ar"
          ? "يجب الموافقة على شروط الخدمة"
          : "You must agree to the Terms of Service";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);

    try {
      const registrationData = { ...formData };
      delete registrationData.confirmPassword;

      await register(registrationData);
      showSuccess(
        language === "ar"
          ? "تم إنشاء الحساب بنجاح"
          : "Account created successfully"
      );
      if (onSuccess) onSuccess();
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar" ? "فشل إنشاء الحساب" : "Registration failed")
      );
    } finally {
      setIsLoading(false);
    }
  };

  const roleOptions = [
    { value: "student", label: language === "ar" ? "طالب" : "Student" },
    { value: "teacher", label: language === "ar" ? "معلم" : "Teacher" },
  ];

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center mx-auto mb-4">
          <span className="text-white font-bold text-2xl">LMS</span>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          {language === "ar" ? "إنشاء حساب جديد" : "Create Account"}
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          {language === "ar"
            ? "انضم إلى منصة التعلم الإلكتروني"
            : "Join our learning community"}
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Role Selection */}
        <FormInput
          label={language === "ar" ? "نوع الحساب" : "Account Type"}
          type="select"
          name="role"
          value={formData.role}
          onChange={handleChange}
          options={roleOptions}
          error={errors.role}
          required
          disabled={isLoading}
        />

        {/* Personal Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormInput
            label={language === "ar" ? "الاسم الأول" : "First Name"}
            type="text"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            placeholder={
              language === "ar" ? "أدخل اسمك الأول" : "Enter your first name"
            }
            error={errors.firstName}
            required
            leftIcon={<UserIcon className="w-5 h-5" />}
            disabled={isLoading}
          />

          <FormInput
            label={language === "ar" ? "اسم العائلة" : "Last Name"}
            type="text"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            placeholder={
              language === "ar" ? "أدخل اسم العائلة" : "Enter your last name"
            }
            error={errors.lastName}
            required
            leftIcon={<UserIcon className="w-5 h-5" />}
            disabled={isLoading}
          />
        </div>

        <FormInput
          label={language === "ar" ? "البريد الإلكتروني" : "Email Address"}
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder={
            language === "ar" ? "أدخل بريدك الإلكتروني" : "Enter your email"
          }
          error={errors.email}
          required
          leftIcon={<EnvelopeIcon className="w-5 h-5" />}
          disabled={isLoading}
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
          disabled={isLoading}
        />

        {/* Password Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormInput
            label={language === "ar" ? "كلمة المرور" : "Password"}
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder={
              language === "ar" ? "أدخل كلمة المرور" : "Enter your password"
            }
            error={errors.password}
            required
            leftIcon={<LockClosedIcon className="w-5 h-5" />}
            showPasswordToggle
            disabled={isLoading}
          />

          <FormInput
            label={language === "ar" ? "تأكيد كلمة المرور" : "Confirm Password"}
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder={
              language === "ar"
                ? "أعد إدخال كلمة المرور"
                : "Re-enter your password"
            }
            error={errors.confirmPassword}
            required
            leftIcon={<LockClosedIcon className="w-5 h-5" />}
            showPasswordToggle
            disabled={isLoading}
          />
        </div>

        {/* Teacher-specific fields */}
        {formData.role === "teacher" && (
          <div className="space-y-6 p-4 bg-primary-50 dark:bg-primary-900/20 rounded-lg border border-primary-200 dark:border-primary-800">
            <h3 className="text-lg font-medium text-primary-800 dark:text-primary-200">
              {language === "ar" ? "معلومات المعلم" : "Teacher Information"}
            </h3>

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
              disabled={isLoading}
            />

            <FormInput
              label={language === "ar" ? "سنوات الخبرة" : "Years of Experience"}
              type="number"
              name="experience"
              value={formData.experience}
              onChange={handleChange}
              placeholder="0"
              error={errors.experience}
              required
              min="0"
              disabled={isLoading}
            />

            <FormInput
              label={
                language === "ar" ? "نبذة شخصية (اختياري)" : "Bio (Optional)"
              }
              type="textarea"
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              placeholder={
                language === "ar"
                  ? "اكتب نبذة عن خبرتك وتخصصك"
                  : "Tell us about your experience and expertise"
              }
              error={errors.bio}
              rows={4}
              leftIcon={<DocumentTextIcon className="w-5 h-5" />}
              disabled={isLoading}
            />
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full btn-primary flex items-center justify-center"
        >
          {isLoading && <ButtonLoader />}
          {language === "ar" ? "إنشاء الحساب" : "Create Account"}
        </button>
      </form>

      {/* Sign In Link */}
      <div className="mt-6 text-center">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {/* Terms of Service */}
          <div className="space-y-2">
            <label className="flex items-start">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                disabled={isLoading}
                className="form-checkbox text-primary-600 focus:ring-primary-500 mt-1"
              />
              <span className="ml-2 rtl:ml-0 rtl:mr-2 text-sm text-gray-700 dark:text-gray-300">
                {language === "ar" ? (
                  <>
                    أوافق على{" "}
                    <Link
                      to="/terms"
                      className="text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 font-medium"
                      target="_blank"
                    >
                      شروط الخدمة
                    </Link>
                  </>
                ) : (
                  <>
                    I agree to the{" "}
                    <Link
                      to="/terms"
                      className="text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 font-medium"
                      target="_blank"
                    >
                      Terms of Service
                    </Link>
                  </>
                )}
              </span>
            </label>
            {errors.agreedToTerms && (
              <p className="form-error">{errors.agreedToTerms}</p>
            )}
          </div>
          {/* Submit Button */}
          {language === "ar"
            ? "لديك حساب بالفعل؟"
            : "Already have an account?"}{" "}
          <Link
            disabled={isLoading || !agreedToTerms}
            className="font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300"
          >
            {language === "ar" ? "تسجيل الدخول" : "Sign in"}
          </Link>
        </p>
      </div>

      {/* Saudi Branding */}
      <div className="mt-8 text-center">
        <div className="flex items-center justify-center space-x-2 rtl:space-x-reverse text-sm text-gray-500 dark:text-gray-400">
          <div className="w-4 h-3 bg-green-600 rounded-sm"></div>
          <div className="w-4 h-3 bg-white border border-gray-300 rounded-sm"></div>
          <span>{language === "ar" ? "منصة سعودية" : "Saudi Platform"}</span>
        </div>
      </div>
    </div>
  );
};

export default RegisterForm;
