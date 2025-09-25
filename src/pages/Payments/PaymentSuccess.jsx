import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { useNotification } from "../../contexts/NotificationContext";
import { paymentApi } from "../../api/paymentApi";
import PaymentStatus from "../../components/payments/PaymentStatus";
import Loader from "../../components/common/Loader";
import {
  CheckCircleIcon,
  XCircleIcon,
  HomeIcon,
  ShoppingBagIcon,
} from "@heroicons/react/24/outline";

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { language } = useTheme();
  const { showError } = useNotification();

  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("checking"); // 'checking', 'success', 'failed'

  const paymentId = searchParams.get("payment_id");
  const tapId = searchParams.get("tap_id") || searchParams.get("id");

  useEffect(() => {
    if (paymentId || tapId) {
      checkPaymentStatus();
    } else {
      setStatus("failed");
      setLoading(false);
    }
  }, [paymentId, tapId]);

  const checkPaymentStatus = async () => {
    try {
      setLoading(true);

      const paymentIdentifier = paymentId || tapId;
      if (!paymentIdentifier) {
        console.error("No payment identifier found in URL params");
        setStatus("failed");
        return;
      }

      console.log("🔍 Checking payment status for:", paymentIdentifier);
      console.log("📋 URL params - payment_id:", paymentId, "tap_id:", tapId);

      // Check payment status
      let response;
      try {
        response = await paymentApi.getPaymentStatus(paymentIdentifier);
        console.log("✅ Payment status response received:", response);
      } catch (apiError) {
        console.error("Payment status API error:", apiError);

        if (apiError.response?.status === 404) {
          console.log(
            "💡 Payment not found, might still be processing or using different ID"
          );

          // Try with the other identifier if available
          if (paymentId && tapId && paymentId !== tapId) {
            const alternativeId =
              paymentId === paymentIdentifier ? tapId : paymentId;
            console.log("🔄 Trying alternative payment ID:", alternativeId);

            try {
              response = await paymentApi.getPaymentStatus(alternativeId);
              console.log("✅ Found payment with alternative ID");
            } catch (altError) {
              console.error("❌ Alternative ID also failed:", altError);
              setStatus("failed");
              return;
            }
          } else {
            setStatus("failed");
            return;
          }
        } else {
          // Other API error
          return;
        }
      }

      setPayment(response.data);
      console.log("💳 Payment data set:", response.data.status);

      if (response.data.status === "completed") {
        console.log("✅ Payment completed successfully");
        setStatus("success");
      } else if (
        response.data.status === "failed" ||
        response.data.status === "cancelled"
      ) {
        console.log("❌ Payment failed or cancelled");
        setStatus("failed");
      } else {
        console.log("⏳ Payment still pending, starting status checks...");
        setStatus("pending");

        // For pending payments, check status periodically
        let attempts = 0;
        const maxAttempts = 30; // 2.5 minutes maximum

        const checkInterval = setInterval(async () => {
          try {
            attempts++;
            console.log(
              `Checking payment status attempt ${attempts}/${maxAttempts}`
            );

            let statusResponse;
            try {
              statusResponse = await paymentApi.getPaymentStatus(
                paymentIdentifier
              );
            } catch (statusError) {
              console.error(
                `Payment status check attempt ${attempts} failed:`,
                statusError
              );

              if (attempts >= maxAttempts) {
                console.log("Payment status check timeout after max attempts");
                clearInterval(checkInterval);
                setStatus("failed");
              }
              return;
            }

            if (statusResponse.data.status === "completed") {
              console.log("Payment completed successfully");
              setStatus("success");
              setPayment(statusResponse.data);
              clearInterval(checkInterval);
            } else if (
              statusResponse.data.status === "failed" ||
              statusResponse.data.status === "cancelled"
            ) {
              console.log("Payment failed or cancelled");
              setStatus("failed");
              setPayment(statusResponse.data);
              clearInterval(checkInterval);
            } else if (attempts >= maxAttempts) {
              console.log("Payment status check timeout");
              clearInterval(checkInterval);
              setStatus("failed");
            }
          } catch (error) {
            console.error("Payment status check error:", error);
            attempts++;
            if (attempts >= maxAttempts) {
              clearInterval(checkInterval);
              setStatus("failed");
            }
          }
        }, 3000); // Check every 3 seconds

        // Clear interval after 2.5 minutes as backup
        setTimeout(() => {
          clearInterval(checkInterval);
          if (status === "pending") {
            console.log("Payment status check timeout - final fallback");
            setStatus("failed");
          }
        }, 150000);
      }
    } catch (error) {
      console.error("Payment status check failed:", error);
      setStatus("failed");

      if (!error.response || error.response.status >= 500) {
        showError(
          language === "ar"
            ? "خدمة الدفع غير متاحة مؤقتاً"
            : "Payment service temporarily unavailable"
        );
      } else {
        showError(
          error.response?.data?.message ||
            (language === "ar"
              ? "فشل في التحقق من حالة الدفع"
              : "Failed to check payment status")
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const getStatusContent = () => {
    switch (status) {
      case "success":
        return {
          icon: CheckCircleIcon,
          iconColor: "text-green-600 dark:text-green-400",
          bgColor: "bg-green-50 dark:bg-green-900/20",
          title: language === "ar" ? "تم الدفع بنجاح!" : "Payment Successful!",
          message:
            language === "ar"
              ? "تم إتمام عملية الدفع بنجاح. يمكنك الآن الوصول إلى المحتوى المشترى."
              : "Your payment has been processed successfully. You can now access your purchased content.",
          actions: [
            {
              label:
                language === "ar" ? "الذهاب للوحة التحكم" : "Go to Dashboard",
              href: "/dashboard",
              primary: true,
            },
            {
              label: language === "ar" ? "تصفح المشاريع" : "Browse Projects",
              href: "/projects",
              primary: false,
            },
          ],
        };

      case "failed":
        return {
          icon: XCircleIcon,
          iconColor: "text-red-600 dark:text-red-400",
          bgColor: "bg-red-50 dark:bg-red-900/20",
          title: language === "ar" ? "فشل في الدفع" : "Payment Failed",
          message:
            language === "ar"
              ? "لم تتم عملية الدفع بنجاح. يرجى المحاولة مرة أخرى."
              : "Your payment could not be processed. Please try again.",
          actions: [
            {
              label: language === "ar" ? "إعادة المحاولة" : "Try Again",
              onClick: () => window.history.back(),
              primary: true,
            },
            {
              label: language === "ar" ? "العودة للرئيسية" : "Back to Home",
              href: "/",
              primary: false,
            },
          ],
        };

      default:
        return {
          icon: CheckCircleIcon,
          iconColor: "text-yellow-600 dark:text-yellow-400",
          bgColor: "bg-yellow-50 dark:bg-yellow-900/20",
          title: language === "ar" ? "جاري معالجة الدفع" : "Processing Payment",
          message:
            language === "ar"
              ? "جاري معالجة عملية الدفع. يرجى الانتظار..."
              : "Your payment is being processed. Please wait...",
          actions: [],
        };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader
            size="xl"
            text={
              language === "ar"
                ? "جاري التحقق من حالة الدفع..."
                : "Checking payment status..."
            }
          />
        </div>
      </div>
    );
  }

  const content = getStatusContent();
  const StatusIcon = content.icon;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className={`${content.bgColor} rounded-xl p-8 text-center`}>
          {/* Status Icon */}
          <div className="w-20 h-20 mx-auto mb-6 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center">
            <StatusIcon className={`w-10 h-10 ${content.iconColor}`} />
          </div>

          {/* Title */}
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            {content.title}
          </h1>

          {/* Message */}
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            {content.message}
          </p>

          {/* Payment Details */}
          {payment && (
            <PaymentStatus
              payment={payment}
              showDetails={true}
              className="mb-8"
            />
          )}

          {/* Actions */}
          <div className="space-y-3">
            {content.actions.map((action, index) =>
              action.href ? (
                <Link
                  key={index}
                  to={action.href}
                  className={`w-full ${
                    action.primary ? "btn-primary" : "btn-outline"
                  }`}
                >
                  {action.label}
                </Link>
              ) : (
                <button
                  key={index}
                  onClick={action.onClick}
                  className={`w-full ${
                    action.primary ? "btn-primary" : "btn-outline"
                  }`}
                >
                  {action.label}
                </button>
              )
            )}
          </div>

          {/* Help Text */}
          <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {language === "ar" ? "تحتاج مساعدة؟" : "Need help?"}{" "}
              <Link
                to="/contact"
                className="text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 font-medium"
              >
                {language === "ar" ? "اتصل بنا" : "Contact us"}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;
