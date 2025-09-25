import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom"; // Add useNavigate
import io from "socket.io-client";
import { useTheme } from "../../contexts/ThemeContext";
import { useAuth } from "../../contexts/AuthContext";
import { useNotification } from "../../contexts/NotificationContext";
import { studentApi } from "../../api/studentApi";
import { teacherApi } from "../../api/teacherApi";
import CallList from "../../components/videoCalls/CallList";
import FeedbackForm from "../../components/videoCalls/FeedbackForm";
import Pagination from "../../components/common/Pagination";
import FormInput from "../../components/common/FormInput";
import Loader from "../../components/common/Loader";
import { PhoneIcon, FunnelIcon, PlusIcon } from "@heroicons/react/24/outline";
import { CALL_STATUS, USER_ROLES } from "../../utils/constants";

const MyCalls = () => {
  const { language } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { showError, showSuccess } = useNotification();
  const [searchParams, setSearchParams] = useSearchParams();

  const [calls, setCalls] = useState([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pages: 1,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [socket, setSocket] = useState(null);
  const [feedbackModal, setFeedbackModal] = useState({
    show: false,
    call: null,
  });

  const [filters, setFilters] = useState({
    status: searchParams.get("status") || "",
    type: searchParams.get("type") || "",
  });

  const isTeacher = user?.role === USER_ROLES.TEACHER;

  // Initialize Socket.IO connection
  useEffect(() => {
    if (user) {
      const token = localStorage.getItem("token");
      if (token) {
        console.log("🔌 Initializing Socket.IO connection for MyCalls");

        const socketInstance = io(
          import.meta.env.VITE_SOCKET_URL || "http://localhost:5000",
          {
            auth: {
              token: token,
            },
            transports: ["websocket", "polling"],
          }
        );

        socketInstance.on("connect", () => {
          console.log("✅ Socket connected in MyCalls:", socketInstance.id);
          setSocket(socketInstance);
        });

        socketInstance.on("connect_error", (error) => {
          console.error("❌ Socket connection error in MyCalls:", error);
        });

        socketInstance.on("disconnect", (reason) => {
          console.log("🔌 Socket disconnected in MyCalls:", reason);
          setSocket(null);
        });

        // Listen for call status updates
        socketInstance.on("call_status_updated", (data) => {
          console.log("📞 Call status updated:", data);
          setCalls((prevCalls) =>
            prevCalls.map((call) =>
              call.callId === data.callId || call._id === data.callId
                ? { ...call, status: data.status, respondedAt: new Date() }
                : call
            )
          );
        });

        // Cleanup function
        return () => {
          console.log("🧹 Cleaning up Socket.IO connection in MyCalls");
          socketInstance.disconnect();
        };
      }
    }
  }, [user]);

  useEffect(() => {
    fetchCalls();
  }, [searchParams]);

  const fetchCalls = async (page = 1) => {
    try {
      setLoading(true);

      const params = {
        page,
        limit: 10,
        ...Object.fromEntries(
          Object.entries(filters).filter(([_, value]) => value)
        ),
      };

      const response = isTeacher
        ? await teacherApi.getMyCallHistory(params)
        : await studentApi.getMyCalls(params);

      setCalls(response.data);
      setPagination(response.pagination);
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في تحميل المكالمات"
            : "Failed to load calls")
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
      status: "",
      type: "",
    });
    setSearchParams({});
  };

  const handleAcceptCall = async (callId) => {
    try {
      if (socket) {
        console.log("📞 Emitting call acceptance via Socket.IO:", callId);
        socket.emit("call_response", {
          callId: callId,
          status: "accepted",
          notes: "",
        });

        // Update local state optimistically
        setCalls((prevCalls) =>
          prevCalls.map((call) =>
            call._id === callId || call.callId === callId
              ? { ...call, status: "accepted", respondedAt: new Date() }
              : call
          )
        );

        showSuccess(language === "ar" ? "تم قبول المكالمة" : "Call accepted");
      } else {
        console.log("📞 Fallback to HTTP API for call acceptance:", callId);
        await teacherApi.respondToCall(callId, "accepted");
        showSuccess(language === "ar" ? "تم قبول المكالمة" : "Call accepted");
        fetchCalls(pagination.current);
      }
    } catch (error) {
      console.error("Error accepting call:", error);
      showError(
        error.response?.data?.message ||
          (language === "ar" ? "فشل في قبول المكالمة" : "Failed to accept call")
      );
    }
  };

  const handleRejectCall = async (callId) => {
    try {
      if (socket) {
        console.log("📞 Emitting call rejection via Socket.IO:", callId);
        socket.emit("call_response", {
          callId: callId,
          status: "rejected",
          notes: "",
        });

        // Update local state optimistically
        setCalls((prevCalls) =>
          prevCalls.map((call) =>
            call._id === callId || call.callId === callId
              ? { ...call, status: "rejected", respondedAt: new Date() }
              : call
          )
        );

        showSuccess(language === "ar" ? "تم رفض المكالمة" : "Call rejected");
      } else {
        console.log("📞 Fallback to HTTP API for call rejection:", callId);
        await teacherApi.respondToCall(callId, "rejected");
        showSuccess(language === "ar" ? "تم رفض المكالمة" : "Call rejected");
        fetchCalls(pagination.current);
      }
    } catch (error) {
      console.error("Error rejecting call:", error);
      showError(
        error.response?.data?.message ||
          (language === "ar" ? "فشل في رفض المكالمة" : "Failed to reject call")
      );
    }
  };

  const handleJoinCall = (callId) => {
    console.log("🚀 Joining call:", callId);
    navigate(`/call-room/${callId}`);
  };

  const handleFeedback = (call) => {
    setFeedbackModal({ show: true, call });
  };

  const handleFeedbackSubmit = async (feedbackData) => {
    try {
      // Submit feedback via video call API
      showSuccess(
        language === "ar"
          ? "تم إرسال التقييم بنجاح"
          : "Feedback submitted successfully"
      );
      setFeedbackModal({ show: false, call: null });
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في إرسال التقييم"
            : "Failed to submit feedback")
      );
    }
  };

  const statusOptions = [
    { value: "", label: language === "ar" ? "جميع الحالات" : "All Statuses" },
    { value: "pending", label: language === "ar" ? "قيد الانتظار" : "Pending" },
    { value: "accepted", label: language === "ar" ? "مقبولة" : "Accepted" },
    { value: "ongoing", label: language === "ar" ? "جارية" : "Ongoing" },
    { value: "completed", label: language === "ar" ? "مكتملة" : "Completed" },
    { value: "cancelled", label: language === "ar" ? "ملغية" : "Cancelled" },
  ];

  const typeOptions = [
    { value: "", label: language === "ar" ? "جميع الأنواع" : "All Types" },
    {
      value: "one-to-one",
      label: language === "ar" ? "مكالمة فردية" : "One-to-One",
    },
    {
      value: "group",
      label: language === "ar" ? "مكالمة جماعية" : "Group Call",
    },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {isTeacher
              ? language === "ar"
                ? "مكالماتي"
                : "My Calls"
              : language === "ar"
              ? "مكالماتي"
              : "My Calls"}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {isTeacher
              ? language === "ar"
                ? "إدارة طلبات المكالمات وتاريخ المكالمات"
                : "Manage call requests and call history"
              : language === "ar"
              ? "تتبع مكالماتك المجدولة والمكتملة"
              : "Track your scheduled and completed calls"}
          </p>
        </div>

        {!isTeacher && (
          <div className="mt-4 sm:mt-0 flex space-x-3 rtl:space-x-reverse">
            <button
              onClick={() => navigate("/schedule-call")}
              className="btn-primary flex items-center"
            >
              <PlusIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
              {language === "ar" ? "جدولة مكالمة" : "Schedule Call"}
            </button>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="space-y-4 mb-8">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="btn-outline flex items-center"
        >
          <FunnelIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
          {language === "ar" ? "تصفية" : "Filter"}
        </button>

        {showFilters && (
          <div className="card p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <FormInput
                label={language === "ar" ? "الحالة" : "Status"}
                type="select"
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
                options={statusOptions}
              />

              <FormInput
                label={language === "ar" ? "النوع" : "Type"}
                type="select"
                name="type"
                value={filters.type}
                onChange={handleFilterChange}
                options={typeOptions}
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

      {/* Points Display for Students */}
      {!isTeacher && (
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="card p-4 text-center">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-1">
              {user?.oneToOneCallPoints || 0}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {language === "ar"
                ? "نقاط المكالمات الفردية"
                : "One-to-One Points"}
            </div>
          </div>
          <div className="card p-4 text-center">
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400 mb-1">
              {user?.groupCallPoints || 0}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {language === "ar"
                ? "نقاط المكالمات الجماعية"
                : "Group Call Points"}
            </div>
          </div>
        </div>
      )}

      {/* Calls List */}
      {loading ? (
        <Loader
          size="md"
          text={
            language === "ar" ? "جاري تحميل المكالمات..." : "Loading calls..."
          }
        />
      ) : (
        <CallList
          calls={calls}
          loading={false}
          onAccept={isTeacher ? handleAcceptCall : undefined}
          onReject={isTeacher ? handleRejectCall : undefined}
          onJoin={handleJoinCall}
          showActions={true}
          socket={socket}
        />
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="mt-8">
          <Pagination
            currentPage={pagination.current}
            totalPages={pagination.pages}
            totalItems={pagination.total}
            itemsPerPage={10}
            onPageChange={(page) => fetchCalls(page)}
          />
        </div>
      )}

      {/* Feedback Modal */}
      {feedbackModal.show && (
        <FeedbackForm
          isOpen={feedbackModal.show}
          onClose={() => setFeedbackModal({ show: false, call: null })}
          onSubmit={handleFeedbackSubmit}
          callData={feedbackModal.call}
          loading={false}
        />
      )}
    </div>
  );
};

export default MyCalls;
