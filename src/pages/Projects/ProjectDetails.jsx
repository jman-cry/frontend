import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { useAuth } from "../../contexts/AuthContext";
import { useNotification } from "../../contexts/NotificationContext";
import { studentApi } from "../../api/studentApi";
import ProjectDetails from "../../components/projects/ProjectDetails";
import PaymentForm from "../../components/payments/PaymentForm";
import RatingForm from "../../components/ratings/RatingForm";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";

const ProjectDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { language } = useTheme();
  const { user } = useAuth();
  const { showError, showSuccess } = useNotification();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [hasPurchased, setHasPurchased] = useState(false);

  useEffect(() => {
    fetchProjectDetails();
  }, [id]);

  const fetchProjectDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await studentApi.getProjectDetails(id);
      setProject(response.data);
      setHasPurchased(response.data.hasPurchased);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في تحميل تفاصيل المشروع"
            : "Failed to load project details")
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = () => {
    if (!user) {
      showError(
        language === "ar"
          ? "يجب تسجيل الدخول للشراء"
          : "Please login to purchase"
      );
      navigate("/login");
      return;
    }
    setShowPaymentModal(true);
  };

  const handlePaymentSubmit = async (paymentData) => {
    try {
      console.log("Submitting project purchase payment:", project._id);

      const response = await studentApi.purchaseProject(
        project._id,
        "hosted_page"
      );

      console.log("Project purchase response:", response);

      if (response.data?.redirectUrl) {
        console.log("Redirecting to payment page:", response.data.redirectUrl);
        // Redirect to Tap Payments hosted page
        window.location.href = response.data.redirectUrl;
      } else {
        console.warn("No redirect URL received for project purchase");
        showError(
          language === "ar"
            ? "فشل في بدء عملية الدفع"
            : "Failed to initiate payment"
        );
        setShowPaymentModal(false);
      }
    } catch (error) {
      console.error("Project purchase payment error:", error);

      let errorMessage =
        language === "ar" ? "فشل في عملية الدفع" : "Payment failed";

      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }

      showError(errorMessage);
    }
  };

  const handleRate = () => {
    if (!hasPurchased) {
      showError(
        language === "ar"
          ? "يجب شراء المشروع أولاً للتقييم"
          : "You must purchase the project first to rate it"
      );
      return;
    }
    setShowRatingModal(true);
  };

  const handleRatingSubmit = async (ratingData) => {
    try {
      await studentApi.rateProject(
        project._id,
        ratingData.score,
        ratingData.review
      );
      showSuccess(
        language === "ar"
          ? "تم إرسال التقييم بنجاح"
          : "Rating submitted successfully"
      );
      setShowRatingModal(false);
      // Refresh project data to show updated rating
      fetchProjectDetails();
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في إرسال التقييم"
            : "Failed to submit rating")
      );
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Loader
          size="lg"
          text={
            language === "ar"
              ? "جاري تحميل تفاصيل المشروع..."
              : "Loading project details..."
          }
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <ErrorMessage
          type="error"
          message={error}
          actions={
            <button
              onClick={() => navigate("/projects")}
              className="btn-primary"
            >
              {language === "ar" ? "العودة للمشاريع" : "Back to Projects"}
            </button>
          }
        />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="container mx-auto px-4 py-8">
        <ErrorMessage
          type="warning"
          title={language === "ar" ? "المشروع غير موجود" : "Project Not Found"}
          message={
            language === "ar"
              ? "المشروع المطلوب غير موجود أو تم حذفه"
              : "The requested project was not found or has been deleted"
          }
          actions={
            <button
              onClick={() => navigate("/projects")}
              className="btn-primary"
            >
              {language === "ar" ? "العودة للمشاريع" : "Back to Projects"}
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <ProjectDetails
        project={project}
        hasPurchased={hasPurchased}
        onPurchase={handlePurchase}
        onRate={handleRate}
        loading={false}
      />

      {/* Payment Modal */}
      {showPaymentModal && (
        <PaymentForm
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          amount={project.price}
          description={`${
            language === "ar" ? "شراء مشروع:" : "Purchase project:"
          } ${project.title}`}
          onSubmit={handlePaymentSubmit}
          loading={false}
        />
      )}

      {/* Rating Modal */}
      {showRatingModal && (
        <RatingForm
          isOpen={showRatingModal}
          onClose={() => setShowRatingModal(false)}
          onSubmit={handleRatingSubmit}
          itemData={project}
          itemType="project"
          loading={false}
        />
      )}
    </div>
  );
};

export default ProjectDetailsPage;
