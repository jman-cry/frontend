import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { useNotification } from "../../contexts/NotificationContext";
import { adminApi } from "../../api/adminApi";
import UserCard, { UserCardSkeleton } from "../../components/users/UserCard";
import Pagination from "../../components/common/Pagination";
import FormInput from "../../components/common/FormInput";
import { ConfirmModal } from "../../components/common/Modal";
import {
  UserGroupIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  ArrowDownTrayIcon,
  TrashIcon,
  CheckIcon,
} from "@heroicons/react/24/outline";
import { USER_ROLES } from "../../utils/constants";

const ManageUsers = () => {
  const { language } = useTheme();
  const { showError, showSuccess } = useNotification();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pages: 1,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [actionModal, setActionModal] = useState({
    show: false,
    type: "",
    user: null,
  });
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [bulkActionModal, setBulkActionModal] = useState({
    show: false,
    type: "",
    users: [],
  });
  const [exporting, setExporting] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    role: searchParams.get("role") || "",
    isActive: searchParams.get("isActive") || "",
  });

  useEffect(() => {
    fetchUsers();
  }, [searchParams]);

  const fetchUsers = async (page = 1) => {
    try {
      setLoading(true);

      const params = {
        page,
        limit: 10,
        ...Object.fromEntries(
          Object.entries(filters).filter(([_, value]) => value)
        ),
      };

      const response = await adminApi.getAllUsers(params);
      setUsers(response.data);
      setPagination(response.pagination);
      setSelectedUsers([]); // Clear selection when data changes
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في تحميل المستخدمين"
            : "Failed to load users")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const applyFilters = () => {
    const newSearchParams = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) newSearchParams.set(key, value);
    });
    setSearchParams(newSearchParams);
  };

  const clearFilters = () => {
    setFilters({
      search: "",
      role: "",
      isActive: "",
    });
    setSearchParams({});
  };

  const handleEdit = (user) => {
    navigate(`/admin/users/${user._id}`);
  };

  const handleToggleStatus = (user) => {
    setActionModal({
      show: true,
      type: "toggle_status",
      user,
    });
  };

  const handleDelete = (user) => {
    setActionModal({
      show: true,
      type: "delete",
      user,
    });
  };

  const handleSelectUser = (userId) => {
    setSelectedUsers((prev) => {
      if (prev.includes(userId)) {
        return prev.filter((id) => id !== userId);
      } else {
        return [...prev, userId];
      }
    });
  };

  const handleSelectAll = () => {
    if (selectedUsers.length === users.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(users.map((user) => user._id));
    }
  };

  const handleBulkAction = (type) => {
    if (selectedUsers.length === 0) {
      showError(
        language === "ar"
          ? "يرجى اختيار مستخدمين أولاً"
          : "Please select users first"
      );
      return;
    }

    const selectedUserData = users.filter((user) =>
      selectedUsers.includes(user._id)
    );
    setBulkActionModal({
      show: true,
      type,
      users: selectedUserData,
    });
  };

  const executeBulkAction = async () => {
    try {
      const { type, users: selectedUserData } = bulkActionModal;

      if (type === "activate") {
        await adminApi.bulkUpdateUsers(selectedUsers, { isActive: true });
        showSuccess(
          language === "ar"
            ? "تم تفعيل المستخدمين بنجاح"
            : "Users activated successfully"
        );
      } else if (type === "deactivate") {
        await adminApi.bulkUpdateUsers(selectedUsers, { isActive: false });
        showSuccess(
          language === "ar"
            ? "تم إلغاء تفعيل المستخدمين بنجاح"
            : "Users deactivated successfully"
        );
      } else if (type === "delete") {
        await adminApi.bulkDeleteUsers(selectedUsers);
        showSuccess(
          language === "ar"
            ? "تم حذف المستخدمين بنجاح"
            : "Users deleted successfully"
        );
      }

      setBulkActionModal({ show: false, type: "", users: [] });
      setSelectedUsers([]);
      fetchUsers(pagination.current);
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في تنفيذ العملية"
            : "Failed to execute action")
      );
    }
  };

  const handleExport = async () => {
    try {
      setExporting(true);

      const blob = await adminApi.exportUsers(filters);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `users-export-${
        new Date().toISOString().split("T")[0]
      }.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      showSuccess(
        language === "ar"
          ? "تم تصدير البيانات بنجاح"
          : "Data exported successfully"
      );
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في تصدير البيانات"
            : "Failed to export data")
      );
    } finally {
      setExporting(false);
    }
  };

  const executeAction = async () => {
    try {
      const { type, user } = actionModal;

      if (type === "toggle_status") {
        await adminApi.updateUser(user._id, { isActive: !user.isActive });
        showSuccess(
          language === "ar"
            ? `تم ${user.isActive ? "إلغاء تفعيل" : "تفعيل"} المستخدم بنجاح`
            : `User ${user.isActive ? "deactivated" : "activated"} successfully`
        );
      } else if (type === "delete") {
        await adminApi.deleteUser(user._id);
        showSuccess(
          language === "ar"
            ? "تم حذف المستخدم بنجاح"
            : "User deleted successfully"
        );
      }

      setActionModal({ show: false, type: "", user: null });
      fetchUsers(pagination.current);
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في تنفيذ العملية"
            : "Failed to execute action")
      );
    }
  };

  const roleOptions = [
    { value: "", label: language === "ar" ? "جميع الأدوار" : "All Roles" },
    { value: "student", label: language === "ar" ? "طلاب" : "Students" },
    { value: "teacher", label: language === "ar" ? "معلمين" : "Teachers" },
    { value: "admin", label: language === "ar" ? "مديرين" : "Admins" },
  ];

  const statusOptions = [
    { value: "", label: language === "ar" ? "جميع الحالات" : "All Statuses" },
    { value: "true", label: language === "ar" ? "نشط" : "Active" },
    { value: "false", label: language === "ar" ? "غير نشط" : "Inactive" },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {language === "ar" ? "إدارة المستخدمين" : "Manage Users"}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {language === "ar"
              ? "عرض وإدارة جميع مستخدمي المنصة"
              : "View and manage all platform users"}
          </p>
        </div>

        <div className="mt-4 sm:mt-0 flex space-x-3 rtl:space-x-reverse">
          <button
            onClick={handleExport}
            disabled={exporting}
            className="btn-outline flex items-center"
          >
            {exporting ? (
              <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin mr-2 rtl:mr-0 rtl:ml-2"></div>
            ) : (
              <ArrowDownTrayIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
            )}
            {language === "ar" ? "تصدير" : "Export"}
          </button>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn-outline flex items-center"
          >
            <FunnelIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
            {language === "ar" ? "تصفية" : "Filter"}
          </button>
          <button
            onClick={() => navigate("/admin/users/create")}
            className="btn-primary flex items-center"
          >
            <PlusIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
            {language === "ar" ? "إضافة مستخدم" : "Add User"}
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="space-y-4 mb-8">
        {/* Search Bar */}
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 rtl:left-auto rtl:right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            name="search"
            value={filters.search}
            onChange={handleFilterChange}
            placeholder={
              language === "ar" ? "البحث في المستخدمين..." : "Search users..."
            }
            className="form-input pl-10 rtl:pl-3 rtl:pr-10 w-full"
            onKeyPress={(e) => {
              if (e.key === "Enter") {
                applyFilters();
              }
            }}
          />
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="card p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <FormInput
                label={language === "ar" ? "الدور" : "Role"}
                type="select"
                name="role"
                value={filters.role}
                onChange={handleFilterChange}
                options={roleOptions}
              />

              <FormInput
                label={language === "ar" ? "الحالة" : "Status"}
                type="select"
                name="isActive"
                value={filters.isActive}
                onChange={handleFilterChange}
                options={statusOptions}
              />

              <div className="flex items-end space-x-2 rtl:space-x-reverse">
                <button onClick={applyFilters} className="btn-primary flex-1">
                  {language === "ar" ? "تطبيق" : "Apply"}
                </button>
                <button onClick={clearFilters} className="btn-outline px-3">
                  {language === "ar" ? "مسح" : "Clear"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {language === "ar"
            ? `${pagination.total} مستخدم موجود`
            : `${pagination.total} users found`}
          {selectedUsers.length > 0 && (
            <span className="ml-2 rtl:ml-0 rtl:mr-2 text-primary-600 dark:text-primary-400">
              ({selectedUsers.length} {language === "ar" ? "محدد" : "selected"})
            </span>
          )}
        </p>

        {/* Bulk Actions */}
        {selectedUsers.length > 0 && (
          <div className="flex space-x-2 rtl:space-x-reverse">
            <button
              onClick={() => handleBulkAction("activate")}
              className="btn-success btn-sm flex items-center"
            >
              <CheckIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
              {language === "ar" ? "تفعيل" : "Activate"}
            </button>
            <button
              onClick={() => handleBulkAction("deactivate")}
              className="btn-outline btn-sm"
            >
              {language === "ar" ? "إلغاء تفعيل" : "Deactivate"}
            </button>
            <button
              onClick={() => handleBulkAction("delete")}
              className="btn-danger btn-sm flex items-center"
            >
              <TrashIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
              {language === "ar" ? "حذف" : "Delete"}
            </button>
          </div>
        )}
      </div>

      {/* Select All Checkbox */}
      {users.length > 0 && (
        <div className="mb-4">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={selectedUsers.length === users.length}
              onChange={handleSelectAll}
              className="form-checkbox text-primary-600 focus:ring-primary-500"
            />
            <span className="ml-2 rtl:ml-0 rtl:mr-2 text-sm text-gray-700 dark:text-gray-300">
              {language === "ar" ? "تحديد الكل" : "Select All"}
            </span>
          </label>
        </div>
      )}

      {/* Users Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <UserCardSkeleton key={index} />
          ))}
        </div>
      ) : users.length === 0 ? (
        <div className="text-center py-16">
          <UserGroupIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            {language === "ar" ? "لا توجد مستخدمين" : "No users found"}
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            {language === "ar"
              ? "جرب تغيير معايير البحث أو التصفية"
              : "Try adjusting your search or filter criteria"}
          </p>
          <button onClick={clearFilters} className="btn-primary">
            {language === "ar" ? "مسح التصفية" : "Clear Filters"}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {users.map((user) => (
            <div key={user._id} className="relative">
              <UserCard
                user={user}
                showActions={true}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onToggleStatus={handleToggleStatus}
                isSelected={selectedUsers.includes(user._id)}
                onSelect={() => handleSelectUser(user._id)}
              />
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
            itemsPerPage={10}
            onPageChange={(page) => fetchUsers(page)}
          />
        </div>
      )}

      {/* Action Confirmation Modal */}
      <ConfirmModal
        isOpen={actionModal.show}
        onClose={() => setActionModal({ show: false, type: "", user: null })}
        onConfirm={executeAction}
        title={
          actionModal.type === "delete"
            ? language === "ar"
              ? "تأكيد الحذف"
              : "Confirm Delete"
            : language === "ar"
            ? "تأكيد تغيير الحالة"
            : "Confirm Status Change"
        }
        message={
          actionModal.type === "delete"
            ? language === "ar"
              ? `هل أنت متأكد من حذف المستخدم "${actionModal.user?.firstName} ${actionModal.user?.lastName}"؟`
              : `Are you sure you want to delete user "${actionModal.user?.firstName} ${actionModal.user?.lastName}"?`
            : language === "ar"
            ? `هل أنت متأكد من ${
                actionModal.user?.isActive ? "إلغاء تفعيل" : "تفعيل"
              } المستخدم "${actionModal.user?.firstName} ${
                actionModal.user?.lastName
              }"؟`
            : `Are you sure you want to ${
                actionModal.user?.isActive ? "deactivate" : "activate"
              } user "${actionModal.user?.firstName} ${
                actionModal.user?.lastName
              }"?`
        }
        confirmText={
          actionModal.type === "delete"
            ? language === "ar"
              ? "حذف"
              : "Delete"
            : language === "ar"
            ? "تأكيد"
            : "Confirm"
        }
        type={actionModal.type === "delete" ? "danger" : "warning"}
      />

      {/* Bulk Action Confirmation Modal */}
      <ConfirmModal
        isOpen={bulkActionModal.show}
        onClose={() => setBulkActionModal({ show: false, type: "", users: [] })}
        onConfirm={executeBulkAction}
        title={
          bulkActionModal.type === "delete"
            ? language === "ar"
              ? "تأكيد الحذف الجماعي"
              : "Confirm Bulk Delete"
            : bulkActionModal.type === "activate"
            ? language === "ar"
              ? "تأكيد التفعيل الجماعي"
              : "Confirm Bulk Activation"
            : language === "ar"
            ? "تأكيد إلغاء التفعيل الجماعي"
            : "Confirm Bulk Deactivation"
        }
        message={
          bulkActionModal.type === "delete"
            ? language === "ar"
              ? `هل أنت متأكد من حذف ${selectedUsers.length} مستخدم؟`
              : `Are you sure you want to delete ${selectedUsers.length} users?`
            : bulkActionModal.type === "activate"
            ? language === "ar"
              ? `هل أنت متأكد من تفعيل ${selectedUsers.length} مستخدم؟`
              : `Are you sure you want to activate ${selectedUsers.length} users?`
            : language === "ar"
            ? `هل أنت متأكد من إلغاء تفعيل ${selectedUsers.length} مستخدم؟`
            : `Are you sure you want to deactivate ${selectedUsers.length} users?`
        }
        confirmText={
          bulkActionModal.type === "delete"
            ? language === "ar"
              ? "حذف"
              : "Delete"
            : bulkActionModal.type === "activate"
            ? language === "ar"
              ? "تفعيل"
              : "Activate"
            : language === "ar"
            ? "إلغاء تفعيل"
            : "Deactivate"
        }
        type={bulkActionModal.type === "delete" ? "danger" : "warning"}
      />
    </div>
  );
};

export default ManageUsers;
