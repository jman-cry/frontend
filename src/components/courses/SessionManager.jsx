import React, { useState } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { useNotification } from '../../contexts/NotificationContext';
import { courseApi } from '../../api/courseApi';
import FormInput from '../common/FormInput';
import { ButtonLoader } from '../common/Loader';
import Modal, { ConfirmModal } from '../common/Modal';
import {
  CalendarIcon,
  ClockIcon,
  UsersIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  VideoCameraIcon,
  PlayIcon,
  StopIcon
} from '@heroicons/react/24/outline';
import { formatDate, formatTime } from '../../utils/formatDate';

const SessionManager = ({ courseId, course, onSessionUpdate }) => {
  const { language } = useTheme();
  const { showError, showSuccess } = useNotification();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [deleteModal, setDeleteModal] = useState({
    show: false,
    session: null
  });

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    scheduledAt: '',
    duration: 60,
    maxStudents: 10
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      scheduledAt: '',
      duration: 60,
      maxStudents: 10
    });
    setErrors({});
    setEditingSession(null);
  };

  const openCreateModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (session) => {
    setEditingSession(session);
    setFormData({
      title: session.title || '',
      description: session.description || '',
      scheduledAt: new Date(session.scheduledAt).toISOString().slice(0, 16),
      duration: session.duration || 60,
      maxStudents: session.maxStudents || 10
    });
    setIsModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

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
      newErrors.title = language === 'ar' ? 'عنوان الجلسة مطلوب' : 'Session title is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = language === 'ar' ? 'وصف الجلسة مطلوب' : 'Session description is required';
    }

    if (!formData.scheduledAt) {
      newErrors.scheduledAt = language === 'ar' ? 'وقت الجلسة مطلوب' : 'Session time is required';
    } else {
      const scheduledDate = new Date(formData.scheduledAt);
      if (scheduledDate <= new Date()) {
        newErrors.scheduledAt = language === 'ar' ? 'وقت الجلسة يجب أن يكون في المستقبل' : 'Session time must be in the future';
      }
    }

    if (!formData.duration || formData.duration < 30) {
      newErrors.duration = language === 'ar' ? 'مدة الجلسة يجب أن تكون 30 دقيقة على الأقل' : 'Session duration must be at least 30 minutes';
    }

    if (!formData.maxStudents || formData.maxStudents < 1 || formData.maxStudents > 10) {
      newErrors.maxStudents = language === 'ar' ? 'عدد الطلاب يجب أن يكون بين 1 و 10' : 'Max students must be between 1 and 10';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      showError(
        language === 'ar'
          ? 'يرجى تصحيح الأخطاء في النموذج'
          : 'Please fix the errors in the form'
      );
      return;
    }

    try {
      setIsSubmitting(true);

      if (editingSession) {
        await courseApi.updateSession(courseId, editingSession._id, formData);
        showSuccess(
          language === 'ar'
            ? 'تم تحديث الجلسة بنجاح'
            : 'Session updated successfully'
        );
      } else {
        await courseApi.addSession(courseId, formData);
        showSuccess(
          language === 'ar'
            ? 'تم إضافة الجلسة بنجاح'
            : 'Session added successfully'
        );
      }

      setIsModalOpen(false);
      resetForm();
      onSessionUpdate();
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === 'ar' ? 'فشل في حفظ الجلسة' : 'Failed to save session')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      await courseApi.deleteSession(courseId, deleteModal.session._id);
      showSuccess(
        language === 'ar'
          ? 'تم حذف الجلسة بنجاح'
          : 'Session deleted successfully'
      );
      setDeleteModal({ show: false, session: null });
      onSessionUpdate();
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === 'ar' ? 'فشل في حذف الجلسة' : 'Failed to delete session')
      );
    }
  };

  const getSessionStatus = (session) => {
    const now = new Date();
    const sessionTime = new Date(session.scheduledAt);
    
    if (session.status === 'completed') {
      return { text: language === 'ar' ? 'مكتملة' : 'Completed', color: 'text-gray-500' };
    } else if (session.status === 'ongoing') {
      return { text: language === 'ar' ? 'جارية الآن' : 'Live Now', color: 'text-red-500' };
    } else if (sessionTime < now) {
      return { text: language === 'ar' ? 'فائتة' : 'Missed', color: 'text-red-500' };
    } else {
      return { text: language === 'ar' ? 'مجدولة' : 'Scheduled', color: 'text-blue-500' };
    }
  };

  const canEditSession = (session) => {
    return session.status === 'scheduled' && session.enrolledStudents.length === 0;
  };

  const canDeleteSession = (session) => {
    return session.status === 'scheduled' && session.enrolledStudents.length === 0;
  };

  const getMinDateTime = () => {
    const now = new Date();
    now.setHours(now.getHours() + 1);
    return now.toISOString().slice(0, 16);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {language === 'ar' ? 'جلسات الدورة' : 'Course Sessions'}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {language === 'ar' ? 'إدارة جلسات الدورة التعليمية' : 'Manage your course sessions'}
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="btn-primary flex items-center"
        >
          <PlusIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
          {language === 'ar' ? 'إضافة جلسة' : 'Add Session'}
        </button>
      </div>

      {/* Sessions List */}
      {!course.sessions || course.sessions.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <VideoCameraIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            {language === 'ar' ? 'لا توجد جلسات' : 'No sessions yet'}
          </h4>
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            {language === 'ar'
              ? 'ابدأ بإضافة أول جلسة للدورة'
              : 'Start by adding the first session to your course'}
          </p>
          <button onClick={openCreateModal} className="btn-primary">
            {language === 'ar' ? 'إضافة جلسة' : 'Add Session'}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {course.sessions
            .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))
            .map((session) => {
              const status = getSessionStatus(session);
              
              return (
                <div
                  key={session._id}
                  className="card p-6 hover:shadow-md transition-shadow duration-200"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 rtl:space-x-reverse mb-2">
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {session.title}
                        </h4>
                        <span className={`text-sm font-medium ${status.color}`}>
                          {status.text}
                        </span>
                      </div>

                      <p className="text-gray-600 dark:text-gray-400 mb-3">
                        {session.description}
                      </p>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div className="flex items-center text-gray-500 dark:text-gray-400">
                          <CalendarIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
                          {formatDate(session.scheduledAt, { language, format: 'short' })}
                        </div>
                        
                        <div className="flex items-center text-gray-500 dark:text-gray-400">
                          <ClockIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
                          {formatTime(session.scheduledAt, language)}
                        </div>
                        
                        <div className="flex items-center text-gray-500 dark:text-gray-400">
                          <ClockIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
                          {session.duration} {language === 'ar' ? 'دقيقة' : 'min'}
                        </div>
                        
                        <div className="flex items-center text-gray-500 dark:text-gray-400">
                          <UsersIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
                          {session.enrolledStudents.length}/{session.maxStudents}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-2 rtl:space-x-reverse ml-4 rtl:ml-0 rtl:mr-4">
                      {session.status === 'scheduled' && (
                        <button
                          onClick={() => courseApi.startSession(courseId, session._id).then(onSessionUpdate)}
                          className="p-2 text-gray-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors duration-200"
                          title={language === 'ar' ? 'بدء الجلسة' : 'Start Session'}
                        >
                          <PlayIcon className="w-4 h-4" />
                        </button>
                      )}

                      {session.status === 'ongoing' && (
                        <button
                          onClick={() => courseApi.endSession(courseId, session._id).then(onSessionUpdate)}
                          className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors duration-200"
                          title={language === 'ar' ? 'إنهاء الجلسة' : 'End Session'}
                        >
                          <StopIcon className="w-4 h-4" />
                        </button>
                      )}

                      {canEditSession(session) && (
                        <button
                          onClick={() => openEditModal(session)}
                          className="p-2 text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors duration-200"
                          title={language === 'ar' ? 'تعديل' : 'Edit'}
                        >
                          <PencilIcon className="w-4 h-4" />
                        </button>
                      )}

                      {canDeleteSession(session) && (
                        <button
                          onClick={() => setDeleteModal({ show: true, session })}
                          className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors duration-200"
                          title={language === 'ar' ? 'حذف' : 'Delete'}
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      )}

      {/* Session Form Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          resetForm();
        }}
        title={
          editingSession
            ? language === 'ar' ? 'تعديل الجلسة' : 'Edit Session'
            : language === 'ar' ? 'إضافة جلسة جديدة' : 'Add New Session'
        }
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <FormInput
            label={language === 'ar' ? 'عنوان الجلسة' : 'Session Title'}
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder={language === 'ar' ? 'أدخل عنوان الجلسة' : 'Enter session title'}
            error={errors.title}
            required
            disabled={isSubmitting}
          />

          <FormInput
            label={language === 'ar' ? 'وصف الجلسة' : 'Session Description'}
            type="textarea"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder={language === 'ar' ? 'وصف مختصر للجلسة' : 'Brief description of the session'}
            error={errors.description}
            required
            rows={3}
            disabled={isSubmitting}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormInput
              label={language === 'ar' ? 'وقت الجلسة' : 'Session Time'}
              type="datetime-local"
              name="scheduledAt"
              value={formData.scheduledAt}
              onChange={handleChange}
              error={errors.scheduledAt}
              required
              min={getMinDateTime()}
              leftIcon={<CalendarIcon className="w-5 h-5" />}
              disabled={isSubmitting}
            />

            <FormInput
              label={language === 'ar' ? 'المدة (دقيقة)' : 'Duration (minutes)'}
              type="number"
              name="duration"
              value={formData.duration}
              onChange={handleChange}
              placeholder="60"
              error={errors.duration}
              required
              min="30"
              max="180"
              leftIcon={<ClockIcon className="w-5 h-5" />}
              disabled={isSubmitting}
            />

            <FormInput
              label={language === 'ar' ? 'عدد الطلاب الأقصى' : 'Max Students'}
              type="number"
              name="maxStudents"
              value={formData.maxStudents}
              onChange={handleChange}
              placeholder="10"
              error={errors.maxStudents}
              required
              min="1"
              max="10"
              leftIcon={<UsersIcon className="w-5 h-5" />}
              disabled={isSubmitting}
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
              {language === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary flex items-center"
            >
              {isSubmitting && <ButtonLoader />}
              {editingSession
                ? language === 'ar' ? 'حفظ التغييرات' : 'Save Changes'
                : language === 'ar' ? 'إضافة الجلسة' : 'Add Session'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModal.show}
        onClose={() => setDeleteModal({ show: false, session: null })}
        onConfirm={handleDelete}
        title={language === 'ar' ? 'تأكيد الحذف' : 'Confirm Delete'}
        message={
          language === 'ar'
            ? `هل أنت متأكد من حذف الجلسة "${deleteModal.session?.title}"؟`
            : `Are you sure you want to delete the session "${deleteModal.session?.title}"?`
        }
        confirmText={language === 'ar' ? 'حذف' : 'Delete'}
        type="danger"
      />
    </div>
  );
};

export default SessionManager;