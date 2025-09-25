import React, { useState } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import ProfileEditor from '../../components/users/ProfileEditor';
import {
  UserIcon,
  PencilIcon,
  EnvelopeIcon,
  PhoneIcon,
  CalendarIcon,
  AcademicCapIcon,
  StarIcon
} from '@heroicons/react/24/outline';
import { formatDate } from '../../utils/formatDate';
import { USER_ROLES } from '../../utils/constants';

const Profile = () => {
  const { language } = useTheme();
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);

  const handleEditSuccess = () => {
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="container mx-auto px-4 py-8">
        <ProfileEditor
          onSubmit={handleEditSuccess}
          onCancel={handleCancel}
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {language === 'ar' ? 'الملف الشخصي' : 'Profile'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {language === 'ar' ? 'عرض وتعديل معلوماتك الشخصية' : 'View and edit your personal information'}
          </p>
        </div>
        
        <button
          onClick={() => setIsEditing(true)}
          className="mt-4 sm:mt-0 btn-primary flex items-center"
        >
          <PencilIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
          {language === 'ar' ? 'تعديل الملف الشخصي' : 'Edit Profile'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <div className="card p-6 text-center">
            {/* Profile Image */}
            <div className="mb-6">
              {user?.profileImage ? (
                <img
                  src={user.profileImage}
                  alt={`${user.firstName} ${user.lastName}`}
                  className="w-32 h-32 rounded-full object-cover mx-auto border-4 border-gray-200 dark:border-gray-700"
                />
              ) : (
                <div className="w-32 h-32 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto border-4 border-gray-200 dark:border-gray-700">
                  <UserIcon className="w-16 h-16 text-gray-400" />
                </div>
              )}
            </div>

            {/* Basic Info */}
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              {user?.firstName} {user?.lastName}
            </h2>
            
            <div className="space-y-2 mb-6">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                user?.role === USER_ROLES.ADMIN 
                  ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300'
                  : user?.role === USER_ROLES.TEACHER
                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300'
                  : 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
              }`}>
                {user?.role === USER_ROLES.ADMIN && (language === 'ar' ? 'مدير' : 'Admin')}
                {user?.role === USER_ROLES.TEACHER && (language === 'ar' ? 'معلم' : 'Teacher')}
                {user?.role === USER_ROLES.STUDENT && (language === 'ar' ? 'طالب' : 'Student')}
              </span>
              
              {user?.isEmailVerified && (
                <div className="flex items-center justify-center text-green-600 dark:text-green-400 text-sm">
                  <svg className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {language === 'ar' ? 'البريد مؤكد' : 'Email Verified'}
                </div>
              )}
            </div>

            {/* Bio */}
            {user?.bio && (
              <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                {user.bio}
              </p>
            )}
          </div>
        </div>

        {/* Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Contact Information */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {language === 'ar' ? 'معلومات الاتصال' : 'Contact Information'}
            </h3>
            
            <div className="space-y-4">
              <div className="flex items-center">
                <EnvelopeIcon className="w-5 h-5 text-gray-400 mr-3 rtl:mr-0 rtl:ml-3" />
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    {user?.email}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {language === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}
                  </div>
                </div>
              </div>

              {user?.phoneNumber && (
                <div className="flex items-center">
                  <PhoneIcon className="w-5 h-5 text-gray-400 mr-3 rtl:mr-0 rtl:ml-3" />
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">
                      {user.phoneNumber}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {language === 'ar' ? 'رقم الهاتف' : 'Phone Number'}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center">
                <CalendarIcon className="w-5 h-5 text-gray-400 mr-3 rtl:mr-0 rtl:ml-3" />
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    {formatDate(user?.createdAt, { language, format: 'full' })}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {language === 'ar' ? 'تاريخ الانضمام' : 'Member Since'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Teacher-specific Information */}
          {user?.role === USER_ROLES.TEACHER && (
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {language === 'ar' ? 'معلومات المعلم' : 'Teacher Information'}
              </h3>
              
              <div className="space-y-4">
                {user.specialization && (
                  <div className="flex items-center">
                    <AcademicCapIcon className="w-5 h-5 text-gray-400 mr-3 rtl:mr-0 rtl:ml-3" />
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">
                        {user.specialization}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {language === 'ar' ? 'التخصص' : 'Specialization'}
                      </div>
                    </div>
                  </div>
                )}

                {user.experience !== undefined && (
                  <div className="flex items-center">
                    <StarIcon className="w-5 h-5 text-gray-400 mr-3 rtl:mr-0 rtl:ml-3" />
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">
                        {user.experience} {language === 'ar' ? 'سنوات' : 'years'}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {language === 'ar' ? 'سنوات الخبرة' : 'Years of Experience'}
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center">
                  <div className={`w-3 h-3 rounded-full mr-3 rtl:mr-0 rtl:ml-3 ${
                    user.isAvailableForCalls ? 'bg-green-500' : 'bg-red-500'
                  }`}></div>
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">
                      {user.isAvailableForCalls 
                        ? (language === 'ar' ? 'متاح للمكالمات' : 'Available for Calls')
                        : (language === 'ar' ? 'غير متاح للمكالمات' : 'Not Available for Calls')
                      }
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {language === 'ar' ? 'حالة التوفر' : 'Availability Status'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Student-specific Information */}
          {user?.role === USER_ROLES.STUDENT && (
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {language === 'ar' ? 'إحصائيات الطالب' : 'Student Statistics'}
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-1">
                    {user.purchasedProjects?.length || 0}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {language === 'ar' ? 'مشاريع' : 'Projects'}
                  </div>
                </div>


                <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400 mb-1">
                    {user.oneToOneCallPoints || 0}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {language === 'ar' ? 'نقاط فردية' : '1-on-1 Points'}
                  </div>
                </div>

                <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                  <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400 mb-1">
                    {user.groupCallPoints || 0}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {language === 'ar' ? 'نقاط جماعية' : 'Group Points'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Account Settings */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {language === 'ar' ? 'إعدادات الحساب' : 'Account Settings'}
            </h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    {language === 'ar' ? 'تغيير كلمة المرور' : 'Change Password'}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {language === 'ar' ? 'تحديث كلمة المرور الخاصة بك' : 'Update your account password'}
                  </div>
                </div>
                <button className="btn-outline btn-sm">
                  {language === 'ar' ? 'تغيير' : 'Change'}
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    {language === 'ar' ? 'الإشعارات' : 'Notifications'}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {language === 'ar' ? 'إدارة تفضيلات الإشعارات' : 'Manage notification preferences'}
                  </div>
                </div>
                <button className="btn-outline btn-sm">
                  {language === 'ar' ? 'إدارة' : 'Manage'}
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                <div>
                  <div className="font-medium text-red-800 dark:text-red-200">
                    {language === 'ar' ? 'حذف الحساب' : 'Delete Account'}
                  </div>
                  <div className="text-sm text-red-600 dark:text-red-400">
                    {language === 'ar' ? 'حذف حسابك نهائياً' : 'Permanently delete your account'}
                  </div>
                </div>
                <button className="btn-danger btn-sm">
                  {language === 'ar' ? 'حذف' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;