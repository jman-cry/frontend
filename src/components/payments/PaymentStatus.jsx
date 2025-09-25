import React from "react";
import { useTheme } from "../../contexts/ThemeContext";
import { formatDate } from "../../utils/formatDate";
import {
  PAYMENT_STATUS_LABELS,
  PAYMENT_TYPE_LABELS,
} from "../../utils/constants";
import {
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  ArrowPathIcon,
  CreditCardIcon,
  ArrowTopRightOnSquareIcon,
} from "@heroicons/react/24/outline";

const PaymentStatus = ({
  payment,
  showDetails = true,
  onRetry,
  className = "",
}) => {
  const { language } = useTheme();

  if (!payment) return null;

  const getStatusConfig = (status) => {
    switch (status) {
      case "completed":
        return {
          icon: CheckCircleIcon,
          color: "text-green-600 dark:text-green-400",
          bgColor: "bg-green-50 dark:bg-green-900/20",
          borderColor: "border-green-200 dark:border-green-800",
          title: language === "ar" ? "تم الدفع بنجاح" : "Payment Successful",
          message:
            language === "ar"
              ? "تم إتمام عملية الدفع بنجاح"
              : "Your payment has been processed successfully",
        };
      case "pending":
        return {
          icon: ClockIcon,
          color: "text-yellow-600 dark:text-yellow-400",
          bgColor: "bg-yellow-50 dark:bg-yellow-900/20",
          borderColor: "border-yellow-200 dark:border-yellow-800",
          title:
            language === "ar" ? "الدفع قيد المعالجة" : "Payment Processing",
          message:
            language === "ar"
              ? "جاري معالجة عملية الدفع"
              : "Your payment is being processed",
        };
      case "redirected":
        return {
          icon: ArrowTopRightOnSquareIcon,
          color: "text-blue-600 dark:text-blue-400",
          bgColor: "bg-blue-50 dark:bg-blue-900/20",
          borderColor: "border-blue-200 dark:border-blue-800",
          title:
            language === "ar" ? "إعادة توجيه للدفع" : "Redirecting to Payment",
          message:
            language === "ar"
              ? "جاري إعادة التوجيه إلى صفحة الدفع الآمنة"
              : "Redirecting to secure payment page",
        };
      case "failed":
        return {
          icon: XCircleIcon,
          color: "text-red-600 dark:text-red-400",
          bgColor: "bg-red-50 dark:bg-red-900/20",
          borderColor: "border-red-200 dark:border-red-800",
          title: language === "ar" ? "فشل في الدفع" : "Payment Failed",
          message:
            language === "ar"
              ? "فشلت عملية الدفع"
              : "Your payment could not be processed",
        };
      case "refunded":
        return {
          icon: ArrowPathIcon,
          color: "text-blue-600 dark:text-blue-400",
          bgColor: "bg-blue-50 dark:bg-blue-900/20",
          borderColor: "border-blue-200 dark:border-blue-800",
          title: language === "ar" ? "تم الاسترداد" : "Payment Refunded",
          message:
            language === "ar"
              ? "تم استرداد المبلغ"
              : "Your payment has been refunded",
        };
      case "cancelled":
        return {
          icon: XCircleIcon,
          color: "text-gray-600 dark:text-gray-400",
          bgColor: "bg-gray-50 dark:bg-gray-900/20",
          borderColor: "border-gray-200 dark:border-gray-800",
          title: language === "ar" ? "تم إلغاء الدفع" : "Payment Cancelled",
          message:
            language === "ar"
              ? "تم إلغاء عملية الدفع"
              : "Your payment was cancelled",
        };
      default:
        return {
          icon: ClockIcon,
          color: "text-gray-600 dark:text-gray-400",
          bgColor: "bg-gray-50 dark:bg-gray-900/20",
          borderColor: "border-gray-200 dark:border-gray-800",
          title: language === "ar" ? "حالة غير معروفة" : "Unknown Status",
          message:
            language === "ar"
              ? "حالة الدفع غير معروفة"
              : "Payment status is unknown",
        };
    }
  };

  const config = getStatusConfig(payment.status);
  const StatusIcon = config.icon;

  return (
    <div
      className={`${config.bgColor} ${config.borderColor} border rounded-lg p-6 ${className}`}
    >
      <div className="flex items-start space-x-4 rtl:space-x-reverse">
        {/* Status Icon */}
        <div className="flex-shrink-0">
          <StatusIcon className={`w-8 h-8 ${config.color}`} />
        </div>

        {/* Content */}
        <div className="flex-1">
          <h3 className={`text-lg font-semibold ${config.color} mb-2`}>
            {config.title}
          </h3>

          <p className="text-gray-600 dark:text-gray-400 mb-4">
            {config.message}
          </p>

          {/* Payment Details */}
          {showDetails && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">
                    {language === "ar" ? "المبلغ:" : "Amount:"}
                  </span>
                  <span className="ml-2 rtl:ml-0 rtl:mr-2 text-gray-600 dark:text-gray-400">
                    {payment.amount} {payment.currency || "SAR"}
                  </span>
                </div>

                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">
                    {language === "ar" ? "رقم المعاملة:" : "Transaction ID:"}
                  </span>
                  <span className="ml-2 rtl:ml-0 rtl:mr-2 text-gray-600 dark:text-gray-400 font-mono text-xs">
                    {payment.transactionId}
                  </span>
                </div>

                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">
                    {language === "ar" ? "النوع:" : "Type:"}
                  </span>
                  <span className="ml-2 rtl:ml-0 rtl:mr-2 text-gray-600 dark:text-gray-400">
                    {PAYMENT_TYPE_LABELS[language][payment.type]}
                  </span>
                </div>

                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">
                    {language === "ar" ? "التاريخ:" : "Date:"}
                  </span>
                  <span className="ml-2 rtl:ml-0 rtl:mr-2 text-gray-600 dark:text-gray-400">
                    {formatDate(payment.createdAt, {
                      language,
                      format: "datetime",
                    })}
                  </span>
                </div>
              </div>

              {/* Description */}
              {payment.description && (
                <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {payment.description}
                  </p>
                </div>
              )}

              {/* Failure Reason */}
              {payment.status === "failed" && payment.failureReason && (
                <div className="pt-3 border-t border-red-200 dark:border-red-800">
                  <p className="text-sm text-red-600 dark:text-red-400">
                    <span className="font-medium">
                      {language === "ar" ? "سبب الفشل:" : "Failure Reason:"}
                    </span>{" "}
                    {payment.failureReason}
                  </p>
                </div>
              )}

              {/* Refund Details */}
              {payment.status === "refunded" && (
                <div className="pt-3 border-t border-blue-200 dark:border-blue-800">
                  <div className="text-sm space-y-1">
                    <p className="text-blue-600 dark:text-blue-400">
                      <span className="font-medium">
                        {language === "ar"
                          ? "مبلغ الاسترداد:"
                          : "Refund Amount:"}
                      </span>{" "}
                      {payment.refundAmount} {payment.currency || "SAR"}
                    </p>
                    {payment.refundReason && (
                      <p className="text-blue-600 dark:text-blue-400">
                        <span className="font-medium">
                          {language === "ar"
                            ? "سبب الاسترداد:"
                            : "Refund Reason:"}
                        </span>{" "}
                        {payment.refundReason}
                      </p>
                    )}
                    {payment.refundedAt && (
                      <p className="text-blue-600 dark:text-blue-400">
                        <span className="font-medium">
                          {language === "ar"
                            ? "تاريخ الاسترداد:"
                            : "Refunded On:"}
                        </span>{" "}
                        {formatDate(payment.refundedAt, {
                          language,
                          format: "datetime",
                        })}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          {payment.status === "failed" && onRetry && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => onRetry(payment)}
                className="btn-primary btn-sm"
              >
                {language === "ar" ? "إعادة المحاولة" : "Retry Payment"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Simple status badge component
export const PaymentStatusBadge = ({ status, className = "" }) => {
  const { language } = useTheme();

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300";
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300";
      case "failed":
      case "cancelled":
        return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300";
      case "refunded":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300";
    }
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
        status
      )} ${className}`}
    >
      {PAYMENT_STATUS_LABELS[language][status] || status}
    </span>
  );
};

export default PaymentStatus;
