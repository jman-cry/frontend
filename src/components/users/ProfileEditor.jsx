import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useNotification } from '../../contexts/NotificationContext';
import FormInput from '../common/FormInput';
import { ButtonLoader } from '../common/Loader';
import {
  UserIcon,
  EnvelopeIcon,
  PhoneIcon,
  DocumentTextIcon,
  AcademicCapIcon,
  PhotoIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { USER_ROLES } from '../../utils/constants';

const ProfileEditor = ({
  onSubmit,
  onCancel,
  loading = false
}) => {
  const { user, updateProfile } = useAuth();
  const { language } = useTheme();
  const { showError, showSuccess } = useNotification();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phoneNumber: '',
    bio: '',
    specialization: '',
    experience: '',
    isAvailableForCalls: true,
    profileImage: null
  });

  const [errors, setErrors] = useState({});
  const [imagePreview, setImagePreview] = useState(null);

  // Initialize form with user data
  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phoneNumber: user.phoneNumber || '',
        bio: user.bio || '',
        specialization: user.specialization || '',
        experience: user.experience || '',
        isAvailableForCalls: user.isAvailableForCalls !== false,
        profileImage: null
      });

      if (user.profileImage) {
        setImagePreview(user.profileImage);
      }
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    
    if (type === 'file') {
      const file = files[0];
      setFormData(prev => ({
        ...prev,
        [name]: file
      }));

      // Create preview for profile image
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => setImagePreview(e.target.result);
        reader.readAsDataURL(file);
      }
    } else if (type === 'checkbox') {
      setFormData(prev => ({
        ...prev,
        [name]: checked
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

  const removeImage = () => {
    setImagePreview(null);
    setFormData(prev => ({
      ...prev,
      profileImage: null
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = language === 'ar' ? 'الاسم الأول مطلوب' : 'First name is required';
    } else if (formData.firstName.length < 2) {
      newErrors.firstName = language === 'ar' ? 'الاسم يجب أن يكون حرفين على الأقل' : 'Name must be at least 2 characters';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = language === 'ar' ? 'اسم العائلة مطلوب' : 'Last name is required';
    } else if (formData.lastName.length < 2) {
      newErrors.lastName = language === 'ar' ? 'اسم العائلة يجب أن يكون حرفين على الأقل' : 'Last name must be at least 2 characters';
    }

    // Teacher-specific validation
    if (user?.role === USER_ROLES.TEACHER) {
      if (!formData.specialization.trim()) {
        newErrors.specialization = language === 'ar' ? 'التخصص مطلوب للمعلمين' : 'Specialization is required for teachers';
      }

      if (formData.experience === '' || formData.experience < 0) {
        newErrors.experience = language === 'ar' ? 'سنوات الخبرة يجب أن تكون رقم موجب' : 'Experience must be a positive number';
      }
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

    try {
      await updateProfile(formData);
      showSuccess(language === 'ar' ? 'تم تحديث الملف الشخصي بنجاح' : 'Profile updated successfully');
      if (onSubmit) onSubmit();
    } catch (error) {
      showError(error.response?.data?.message || (language === 'ar' ? 'فشل في تحديث الملف الشخصي' : 'Failed to update profile'));
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card p-6">
        {/* Header */}
        <div className="flex items-center space-x-3 rtl:space-x-reverse mb-6">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
            <UserIcon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {language === 'ar' ? 'تعديل الملف الشخصي' : 'Edit Profile'}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {language === 'ar' ? 'قم بتحديث معلوماتك الشخصية' : 'Update your personal information'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Profile Image */}
          <div className="space-y-4">
            <label className="form-label">
              {language === 'ar' ? 'الصورة الشخصية' : 'Profile Picture'}
            </label>
            
            <div className="flex items-center space-x-6 rtl:space-x-reverse">
              {/* Current/Preview Image */}
              <div className="relative">
                {imagePreview ? (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Profile preview"
                      className="w-24 h-24 rounded-full object-cover border-4 border-gray-200 dark:border-gray-700"
                    />
                    <button
                      type="button"
                      onClick={removeImage}
                      className="absolute -top-2 -right-2 rtl:-right-auto rtl:-left-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors duration-200"
                    >
                      <XMarkIcon className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="w-24 h-24 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center border-4 border-gray-200 dark:border-gray-700">
                    <UserIcon className="w-12 h-12 text-gray-400" />
                  </div>
                )}
              </div>

              {/* Upload Button */}
              <div>
                <FormInput
                  type="file"
                  name="profileImage"
                  onChange={handleChange}
                  accept="image/*"
                  disabled={loading}
                  className="hidden"
                  id="profile-image-upload"
                />
                <label
                  htmlFor="profile-image-upload"
                  className="btn-outline cursor-pointer inline-flex items-center"
                >
                  <PhotoIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                  {language === 'ar' ? 'اختر صورة' : 'Choose Image'}
                </label>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {language === 'ar' ? 'PNG, JPG حتى 5MB' : 'PNG, JPG up to 5MB'}
                </p>
              </div>
            </div>
          </div>

          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label={language === 'ar' ? 'الاسم الأول' : 'First Name'}
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              placeholder={language === 'ar' ? 'أدخل اسمك الأول' : 'Enter your first name'}
              error={errors.firstName}
              required
              leftIcon={<UserIcon className="w-5 h-5" />}
              disabled={loading}
            />

            <FormInput
              label={language === 'ar' ? 'اسم العائلة' : 'Last Name'}
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              placeholder={language === 'ar' ? 'أدخل اسم العائلة' : 'Enter your last name'}
              error={errors.lastName}
              required
              leftIcon={<UserIcon className="w-5 h-5" />}
              disabled={loading}
            />
          </div>

          {/* Contact Information */}
          <FormInput
            label={language === 'ar' ? 'رقم الهاتف' : 'Phone Number'}
            type="tel"
            name="phoneNumber"
            value={formData.phoneNumber}
            onChange={handleChange}
            placeholder="+966 5X XXX XXXX"
            error={errors.phoneNumber}
            leftIcon={<PhoneIcon className="w-5 h-5" />}
            disabled={loading}
          />

          {/* Bio */}
          <FormInput
            label={language === 'ar' ? 'نبذة شخصية' : 'Bio'}
            type="textarea"
            name="bio"
            value={formData.bio}
            onChange={handleChange}
            placeholder={language === 'ar' ? 'اكتب نبذة عن نفسك...' : 'Tell us about yourself...'}
            error={errors.bio}
            rows={4}
            leftIcon={<DocumentTextIcon className="w-5 h-5" />}
            disabled={loading}
            helperText={language === 'ar' ? 'نبذة مختصرة عنك (اختياري)' : 'A brief description about yourself (optional)'}
          />

          {/* Teacher-specific fields */}
          {user?.role === USER_ROLES.TEACHER && (
            <div className="space-y-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <h3 className="text-lg font-medium text-blue-800 dark:text-blue-200">
                {language === 'ar' ? 'معلومات المعلم' : 'Teacher Information'}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormInput
                  label={language === 'ar' ? 'التخصص' : 'Specialization'}
                  type="text"
                  name="specialization"
                  value={formData.specialization}
                  onChange={handleChange}
                  placeholder={language === 'ar' ? 'مثال: علوم الحاسوب' : 'e.g., Computer Science'}
                  error={errors.specialization}
                  required
                  leftIcon={<AcademicCapIcon className="w-5 h-5" />}
                  disabled={loading}
                />

                <FormInput
                  label={language === 'ar' ? 'سنوات الخبرة' : 'Years of Experience'}
                  type="number"
                  name="experience"
                  value={formData.experience}
                  onChange={handleChange}
                  placeholder="0"
                  error={errors.experience}
                  required
                  min="0"
                  disabled={loading}
                />
              </div>

              {/* Availability Toggle */}
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="isAvailableForCalls"
                  checked={formData.isAvailableForCalls}
                  onChange={handleChange}
                  disabled={loading}
                  className="form-checkbox text-primary-600 focus:ring-primary-500"
                />
                <span className="ml-2 rtl:ml-0 rtl:mr-2 text-sm text-gray-700 dark:text-gray-300">
                  {language === 'ar' ? 'متاح لاستقبال المكالمات' : 'Available for video calls'}
                </span>
              </label>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end space-x-4 rtl:space-x-reverse pt-6 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="btn-outline"
            >
              {language === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex items-center"
            >
              {loading && <ButtonLoader />}
              {language === 'ar' ? 'حفظ التغييرات' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfileEditor;