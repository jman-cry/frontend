import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { useNotification } from '../../contexts/NotificationContext';
import { teacherApi } from '../../api/teacherApi';
import ProjectCard, { ProjectCardSkeleton } from '../../components/projects/ProjectCard';
import Pagination from '../../components/common/Pagination';
import { ConfirmModal } from '../../components/common/Modal';
import {
  PlusIcon,
  AcademicCapIcon,
  FunnelIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline';

const MyProjects = () => {
  const { language } = useTheme();
  const { showError, showSuccess } = useNotification();

  const [projects, setProjects] = useState([]);
  const [pagination, setPagination] = useState({ current: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [deleteModal, setDeleteModal] = useState({ show: false, project: null });

  useEffect(() => {
    fetchProjects();
  }, [filter]);

  const fetchProjects = async (page = 1) => {
    try {
      setLoading(true);
      
      const params = {
        page,
        limit: 12
      };

      if (filter === 'approved') {
        params.isApproved = true;
      } else if (filter === 'pending') {
        params.isApproved = false;
      }

      const response = await teacherApi.getMyProjects(params);
      setProjects(response.data);
      setPagination(response.pagination);
    } catch (error) {
      showError(error.response?.data?.message || (language === 'ar' ? 'فشل في تحميل المشاريع' : 'Failed to load projects'));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await teacherApi.deleteProject(deleteModal.project._id);
      showSuccess(language === 'ar' ? 'تم حذف المشروع بنجاح' : 'Project deleted successfully');
      setDeleteModal({ show: false, project: null });
      fetchProjects(pagination.current);
    } catch (error) {
      showError(error.response?.data?.message || (language === 'ar' ? 'فشل في حذف المشروع' : 'Failed to delete project'));
    }
  };

  const filterOptions = [
    { value: 'all', label: language === 'ar' ? 'جميع المشاريع' : 'All Projects' },
    { value: 'approved', label: language === 'ar' ? 'المعتمدة' : 'Approved' },
    { value: 'pending', label: language === 'ar' ? 'قيد المراجعة' : 'Pending Review' }
  ];

  const getStatusBadge = (project) => {
    if (project.isApproved) {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300">
          {language === 'ar' ? 'معتمد' : 'Approved'}
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300">
          {language === 'ar' ? 'قيد المراجعة' : 'Pending Review'}
        </span>
      );
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {language === 'ar' ? 'مشاريعي' : 'My Projects'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {language === 'ar' ? 'إدارة وتتبع مشاريعك التعليمية' : 'Manage and track your educational projects'}
          </p>
        </div>
        
        <Link
          to="/create-project"
          className="mt-4 sm:mt-0 btn-primary flex items-center"
        >
          <PlusIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
          {language === 'ar' ? 'إنشاء مشروع جديد' : 'Create New Project'}
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {filterOptions.map((option) => (
          <button
            key={option.value}
            onClick={() => setFilter(option.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
              filter === option.value
                ? 'bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === 'ar' 
            ? `${pagination.total} مشروع`
            : `${pagination.total} projects`
          }
        </p>
      </div>

      {/* Projects Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <ProjectCardSkeleton key={index} />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="text-center py-16">
          <AcademicCapIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            {language === 'ar' ? 'لا توجد مشاريع' : 'No projects yet'}
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            {language === 'ar' 
              ? 'ابدأ بإنشاء مشروعك التعليمي الأول'
              : 'Start by creating your first educational project'
            }
          </p>
          <Link
            to="/create-project"
            className="btn-primary"
          >
            <PlusIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
            {language === 'ar' ? 'إنشاء مشروع' : 'Create Project'}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div key={project._id} className="relative">
              <ProjectCard
                project={project}
                showPurchaseButton={false}
              />
              
              {/* Project Actions */}
              <div className="absolute top-4 right-4 rtl:right-auto rtl:left-4 flex space-x-2 rtl:space-x-reverse">
                {getStatusBadge(project)}
              </div>
              
              <div className="absolute bottom-4 right-4 rtl:right-auto rtl:left-4 flex space-x-2 rtl:space-x-reverse">
                <Link
                  to={`/my-projects/${project._id}/edit`}
                  className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200"
                  title={language === 'ar' ? 'تعديل' : 'Edit'}
                >
                  <PencilIcon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </Link>
                
                <button
                  onClick={() => setDeleteModal({ show: true, project })}
                  className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200"
                  title={language === 'ar' ? 'حذف' : 'Delete'}
                >
                  <TrashIcon className="w-4 h-4 text-red-600 dark:text-red-400" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="mt-8">
          <Pagination
            currentPage={pagination.current}
            totalPages={pagination.pages}
            totalItems={pagination.total}
            itemsPerPage={12}
            onPageChange={(page) => fetchProjects(page)}
          />
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModal.show}
        onClose={() => setDeleteModal({ show: false, project: null })}
        onConfirm={handleDelete}
        title={language === 'ar' ? 'تأكيد الحذف' : 'Confirm Delete'}
        message={language === 'ar' 
          ? `هل أنت متأكد من حذف المشروع "${deleteModal.project?.title}"؟`
          : `Are you sure you want to delete the project "${deleteModal.project?.title}"?`
        }
        confirmText={language === 'ar' ? 'حذف' : 'Delete'}
        type="danger"
      />
    </div>
  );
};

export default MyProjects;