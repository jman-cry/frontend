import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { useAuth } from "../../contexts/AuthContext";
import { useNotification } from "../../contexts/NotificationContext";
import { studentApi } from "../../api/studentApi";
import CallScheduler from "../../components/videoCalls/CallScheduler";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import {
  PhoneIcon,
  UserGroupIcon,
  CreditCardIcon,
} from "@heroicons/react/24/outline";

const ScheduleCall = () => {
  const navigate = useNavigate();
  const { language } = useTheme();
  const { user, refreshUser } = useAuth();
  const { showError, showSuccess } = useNotification();

  const [teachers, setTeachers] = useState([]);
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      const [teachersResponse, friendsResponse] = await Promise.all([
        // Fetch available teachers (this would be a new API endpoint)
        studentApi.getAvailableTeachers(),
        studentApi.getFriends(),
      ]);

      setTeachers(teachersResponse.data || []);
      setFriends(friendsResponse.data || []);
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar" ? "فشل في تحميل البيانات" : "Failed to load data")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (callData) => {
    try {
      setSubmitting(true);

      console.log("Submitting call data:", callData);
      
      if (callData.type === "one-to-one") {
        await studentApi.scheduleOneToOneCall(callData);
      } else {
        // Validate group call data
        if (!callData.students || callData.students.length === 0) {
          throw new Error(
            language === "ar"
              ? "يجب دعوة صديق واحد على الأقل للمكالمة الجماعية"
              : "At least one friend must be invited for group calls"
          );
        }
        await studentApi.scheduleGroupCall(callData);
      }

      // Refresh user data to update points
      await refreshUser();
      showSuccess(
        language === "ar"
          ? "تم جدولة المكالمة بنجاح"
          : "Call scheduled successfully"
      );
      navigate("/my-calls");
    } catch (error) {
      console.error("Call scheduling error:", error);
      showError(
        error.response?.data?.message ||
          error.message ||
          (language === "ar"
            ? "فشل في جدولة المكالمة"
            : "Failed to schedule call")
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate("/my-calls");
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Loader
          size="lg"
          text={
            language === "ar" ? "جاري تحميل البيانات..." : "Loading data..."
          }
        />
      </div>
    );
  }

  // Check if user has sufficient points
  const hasOneToOnePoints = user?.oneToOneCallPoints > 0;
  const hasGroupPoints = user?.groupCallPoints > 0;

  // Show different messages based on what points are missing
  const showInsufficientPointsMessage = () => {
    if (!hasOneToOnePoints && !hasGroupPoints) {
      return {
        title: language === "ar" ? "نقاط غير كافية" : "Insufficient Points",
        message: language === "ar"
          ? "تحتاج إلى شراء نقاط لجدولة المكالمات"
          : "You need to purchase points to schedule calls"
      };
    } else if (!hasOneToOnePoints) {
      return {
        title: language === "ar" ? "نقاط المكالمات الفردية غير كافية" : "Insufficient One-to-One Points",
        message: language === "ar"
          ? "تحتاج إلى شراء نقاط المكالمات الفردية"
          : "You need to purchase one-to-one call points"
      };
    } else if (!hasGroupPoints) {
      return {
        title: language === "ar" ? "نقاط المكالمات الجماعية غير كافية" : "Insufficient Group Call Points",
        message: language === "ar"
          ? "تحتاج إلى شراء نقاط المكالمات الجماعية"
          : "You need to purchase group call points"
      };
    }
    return null;
  };

  const insufficientPointsInfo = showInsufficientPointsMessage();
  
  if (insufficientPointsInfo) {
    return (
      <div className="container mx-auto px-4 py-8">
        <ErrorMessage
          type="warning"
          title={insufficientPointsInfo.title}
          message={insufficientPointsInfo.message}
          actions={
            <div className="flex space-x-3 rtl:space-x-reverse">
              <button
                onClick={() => navigate("/purchase-points")}
                className="btn-primary"
              >
                <CreditCardIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                {language === "ar" ? "شراء نقاط" : "Purchase Points"}
              </button>
              <button
                onClick={() => navigate("/dashboard")}
                className="btn-outline"
              >
                {language === "ar"
                  ? "العودة للوحة التحكم"
                  : "Back to Dashboard"}
              </button>
            </div>
          }
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <CallScheduler
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        loading={submitting}
        teachers={teachers}
        friends={friends}
      />
    </div>
  );
};

export default ScheduleCall;
