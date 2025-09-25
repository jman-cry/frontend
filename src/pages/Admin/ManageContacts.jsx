import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { useNotification } from "../../contexts/NotificationContext";
import { contactApi } from "../../api/contactApi";
import { formatDate } from "../../utils/formatDate";
import Pagination from "../../components/common/Pagination";
import FormInput from "../../components/common/FormInput";
import Modal from "../../components/common/Modal";
import { SkeletonLoader } from "../../components/common/Loader";
import {
  EnvelopeIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  EyeIcon,
  ChatBubbleLeftRightIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";

const ManageContacts = () => {
  const { language } = useTheme();
  const { showError, showSuccess } = useNotification();
  const [searchParams, setSearchParams] = useSearchParams();

  const [messages, setMessages] = useState([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pages: 1,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [showResponseModal, setShowResponseModal] = useState(false);
  const [responseText, setResponseText] = useState("");
  const [responding, setResponding] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    status: searchParams.get("status") || "",
    category: searchParams.get("category") || "",
    priority: searchParams.get("priority") || "",
    isRead: searchParams.get("isRead") || "",
  });

  useEffect(() => {
    fetchMessages();
  }, [searchParams]);

  const fetchMessages = async (page = 1) => {
    try {
      setLoading(true);

      const params = {
        page,
        limit: 15,
        ...Object.fromEntries(
          Object.entries(filters).filter(([_, value]) => value)
        ),
      };

      const response = await contactApi.getAllMessages(params);
      setMessages(response.data);
      setPagination(response.pagination);
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في تحميل الرسائل"
            : "Failed to load messages")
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
      status: "",
      category: "",
      priority: "",
      isRead: "",
    });
    setSearchParams({});
  };

  const handleViewMessage = async (message) => {
    try {
      const response = await contactApi.getMessageById(message._id);
      setSelectedMessage(response.data);
      setShowMessageModal(true);
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في تحميل الرسالة"
            : "Failed to load message")
      );
    }
  };

  const handleRespond = (message) => {
    setSelectedMessage(message);
    setResponseText("");
    setShowResponseModal(true);
  };

  const handleSubmitResponse = async () => {
    if (!responseText.trim()) {
      showError(
        language === "ar" ? "يرجى كتابة رد" : "Please write a response"
      );
      return;
    }

    try {
      setResponding(true);
      await contactApi.respondToMessage(selectedMessage._id, responseText);
      showSuccess(
        language === "ar" ? "تم إرسال الرد بنجاح" : "Response sent successfully"
      );
      setShowResponseModal(false);
      setSelectedMessage(null);
      setResponseText("");
      fetchMessages(pagination.current);
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar" ? "فشل في إرسال الرد" : "Failed to send response")
      );
    } finally {
      setResponding(false);
    }
  };

  const handleUpdateStatus = async (messageId, status) => {
    try {
      await contactApi.updateMessageStatus(messageId, status);
      showSuccess(
        language === "ar"
          ? "تم تحديث الحالة بنجاح"
          : "Status updated successfully"
      );
      fetchMessages(pagination.current);
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في تحديث الحالة"
            : "Failed to update status")
      );
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "new":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300";
      case "in_progress":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300";
      case "resolved":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300";
      case "closed":
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300";
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "urgent":
        return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300";
      case "high":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300";
      case "medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300";
      case "low":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300";
    }
  };

  const statusOptions = [
    { value: "", label: language === "ar" ? "جميع الحالات" : "All Statuses" },
    { value: "new", label: language === "ar" ? "جديدة" : "New" },
    {
      value: "in_progress",
      label: language === "ar" ? "قيد المعالجة" : "In Progress",
    },
    { value: "resolved", label: language === "ar" ? "محلولة" : "Resolved" },
    { value: "closed", label: language === "ar" ? "مغلقة" : "Closed" },
  ];

  const categoryOptions = [
    { value: "", label: language === "ar" ? "جميع الفئات" : "All Categories" },
    { value: "general", label: language === "ar" ? "عام" : "General" },
    {
      value: "technical",
      label: language === "ar" ? "دعم فني" : "Technical Support",
    },
    {
      value: "billing",
      label: language === "ar" ? "الفواتير والمدفوعات" : "Billing & Payments",
    },
    {
      value: "feedback",
      label: language === "ar" ? "ملاحظات واقتراحات" : "Feedback & Suggestions",
    },
    { value: "other", label: language === "ar" ? "أخرى" : "Other" },
  ];

  const priorityOptions = [
    {
      value: "",
      label: language === "ar" ? "جميع الأولويات" : "All Priorities",
    },
    { value: "low", label: language === "ar" ? "منخفضة" : "Low" },
    { value: "medium", label: language === "ar" ? "متوسطة" : "Medium" },
    { value: "high", label: language === "ar" ? "عالية" : "High" },
    { value: "urgent", label: language === "ar" ? "عاجلة" : "Urgent" },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {language === "ar"
              ? "إدارة رسائل الاتصال"
              : "Manage Contact Messages"}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {language === "ar"
              ? "عرض والرد على رسائل العملاء"
              : "View and respond to customer messages"}
          </p>
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className="mt-4 sm:mt-0 btn-outline flex items-center"
        >
          <FunnelIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
          {language === "ar" ? "تصفية" : "Filter"}
        </button>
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
              language === "ar" ? "البحث في الرسائل..." : "Search messages..."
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
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4">
              <FormInput
                label={language === "ar" ? "الحالة" : "Status"}
                type="select"
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
                options={statusOptions}
              />

              <FormInput
                label={language === "ar" ? "الفئة" : "Category"}
                type="select"
                name="category"
                value={filters.category}
                onChange={handleFilterChange}
                options={categoryOptions}
              />

              <FormInput
                label={language === "ar" ? "الأولوية" : "Priority"}
                type="select"
                name="priority"
                value={filters.priority}
                onChange={handleFilterChange}
                options={priorityOptions}
              />

              <FormInput
                label={language === "ar" ? "حالة القراءة" : "Read Status"}
                type="select"
                name="isRead"
                value={filters.isRead}
                onChange={handleFilterChange}
                options={[
                  { value: "", label: language === "ar" ? "الكل" : "All" },
                  {
                    value: "true",
                    label: language === "ar" ? "مقروءة" : "Read",
                  },
                  {
                    value: "false",
                    label: language === "ar" ? "غير مقروءة" : "Unread",
                  },
                ]}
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

      {/* Messages List */}
      <div className="card">
        {loading ? (
          <div className="p-6 space-y-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <SkeletonLoader key={index} lines={3} />
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-12">
            <EnvelopeIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              {language === "ar" ? "لا توجد رسائل" : "No messages found"}
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              {language === "ar"
                ? "لم يتم العثور على رسائل تطابق معايير البحث"
                : "No messages found matching your search criteria"}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {messages.map((message) => (
              <div
                key={message._id}
                className={`p-6 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200 ${
                  !message.isRead ? "bg-blue-50 dark:bg-blue-900/10" : ""
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 rtl:space-x-reverse mb-2">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                        {message.subject}
                      </h3>
                      {!message.isRead && (
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      )}
                    </div>

                    <div className="flex items-center space-x-4 rtl:space-x-reverse mb-2">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        <strong>{language === "ar" ? "من:" : "From:"}</strong>{" "}
                        {message.name} ({message.email})
                      </span>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                          message.status
                        )}`}
                      >
                        {statusOptions.find(
                          (opt) => opt.value === message.status
                        )?.label || message.status}
                      </span>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(
                          message.priority
                        )}`}
                      >
                        {priorityOptions.find(
                          (opt) => opt.value === message.priority
                        )?.label || message.priority}
                      </span>
                    </div>

                    <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2 mb-2">
                      {message.message}
                    </p>

                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {formatDate(message.createdAt, {
                        language,
                        format: "datetime",
                      })}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 rtl:space-x-reverse ml-4 rtl:ml-0 rtl:mr-4">
                    <button
                      onClick={() => handleViewMessage(message)}
                      className="p-2 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors duration-200"
                      title={language === "ar" ? "عرض" : "View"}
                    >
                      <EyeIcon className="w-4 h-4" />
                    </button>

                    {message.status !== "resolved" && (
                      <button
                        onClick={() => handleRespond(message)}
                        className="p-2 text-gray-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors duration-200"
                        title={language === "ar" ? "رد" : "Respond"}
                      >
                        <ChatBubbleLeftRightIcon className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="mt-8">
          <Pagination
            currentPage={pagination.current}
            totalPages={pagination.pages}
            totalItems={pagination.total}
            itemsPerPage={15}
            onPageChange={(page) => fetchMessages(page)}
          />
        </div>
      )}

      {/* View Message Modal */}
      <Modal
        isOpen={showMessageModal}
        onClose={() => {
          setShowMessageModal(false);
          setSelectedMessage(null);
        }}
        title={language === "ar" ? "تفاصيل الرسالة" : "Message Details"}
        size="lg"
      >
        {selectedMessage && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">
                  {language === "ar" ? "الاسم" : "Name"}
                </label>
                <p className="text-gray-900 dark:text-white">
                  {selectedMessage.name}
                </p>
              </div>
              <div>
                <label className="form-label">
                  {language === "ar" ? "البريد الإلكتروني" : "Email"}
                </label>
                <p className="text-gray-900 dark:text-white">
                  {selectedMessage.email}
                </p>
              </div>
            </div>

            <div>
              <label className="form-label">
                {language === "ar" ? "الموضوع" : "Subject"}
              </label>
              <p className="text-gray-900 dark:text-white">
                {selectedMessage.subject}
              </p>
            </div>

            <div>
              <label className="form-label">
                {language === "ar" ? "الرسالة" : "Message"}
              </label>
              <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                <p className="text-gray-900 dark:text-white whitespace-pre-wrap">
                  {selectedMessage.message}
                </p>
              </div>
            </div>

            {selectedMessage.adminResponse && (
              <div>
                <label className="form-label">
                  {language === "ar" ? "الرد" : "Admin Response"}
                </label>
                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-800">
                  <p className="text-gray-900 dark:text-white whitespace-pre-wrap">
                    {selectedMessage.adminResponse.message}
                  </p>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                    {language === "ar" ? "تم الرد في:" : "Responded on:"}{" "}
                    {formatDate(selectedMessage.adminResponse.respondedAt, {
                      language,
                      format: "datetime",
                    })}
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end space-x-4 rtl:space-x-reverse">
              {selectedMessage.status !== "resolved" && (
                <button
                  onClick={() => {
                    setShowMessageModal(false);
                    handleRespond(selectedMessage);
                  }}
                  className="btn-primary"
                >
                  {language === "ar" ? "رد على الرسالة" : "Respond to Message"}
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Response Modal */}
      <Modal
        isOpen={showResponseModal}
        onClose={() => {
          setShowResponseModal(false);
          setSelectedMessage(null);
          setResponseText("");
        }}
        title={language === "ar" ? "الرد على الرسالة" : "Respond to Message"}
        size="lg"
      >
        {selectedMessage && (
          <div className="space-y-6">
            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                {language === "ar" ? "الرسالة الأصلية:" : "Original Message:"}
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                <strong>{language === "ar" ? "من:" : "From:"}</strong>{" "}
                {selectedMessage.name} ({selectedMessage.email})
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                <strong>{language === "ar" ? "الموضوع:" : "Subject:"}</strong>{" "}
                {selectedMessage.subject}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                {selectedMessage.message}
              </p>
            </div>

            <FormInput
              label={language === "ar" ? "ردك" : "Your Response"}
              type="textarea"
              value={responseText}
              onChange={(e) => setResponseText(e.target.value)}
              placeholder={
                language === "ar"
                  ? "اكتب ردك هنا..."
                  : "Write your response here..."
              }
              rows={6}
              required
              disabled={responding}
            />

            <div className="flex justify-end space-x-4 rtl:space-x-reverse">
              <button
                onClick={() => {
                  setShowResponseModal(false);
                  setSelectedMessage(null);
                  setResponseText("");
                }}
                disabled={responding}
                className="btn-outline"
              >
                {language === "ar" ? "إلغاء" : "Cancel"}
              </button>

              <button
                onClick={handleSubmitResponse}
                disabled={responding || !responseText.trim()}
                className="btn-primary flex items-center"
              >
                {responding && <ButtonLoader />}
                {language === "ar" ? "إرسال الرد" : "Send Response"}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ManageContacts;
