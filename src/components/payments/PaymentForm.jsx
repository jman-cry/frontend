import React, { useState } from "react";
import { useTheme } from "../../contexts/ThemeContext";
import { useNotification } from "../../contexts/NotificationContext";
import { ButtonLoader } from "../common/Loader";
import Modal from "../common/Modal";
import {
  CreditCardIcon,
  ShieldCheckIcon,
  LockClosedIcon,
  ArrowTopRightOnSquareIcon,
  CheckBadgeIcon,
} from "@heroicons/react/24/outline";

const PaymentForm = ({
  isOpen,
  onClose,
  amount,
  description,
  onSubmit,
  loading = false,
}) => {
  const { language } = useTheme();
  const { showError } = useNotification();

  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setIsProcessing(true);

    try {
      console.log("Submitting payment with method:", "hosted_page");

      if (!onSubmit) {
        throw new Error("No payment handler provided");
      }

      // Submit with hosted page payment method
      await onSubmit({ paymentMethod: "hosted_page" });
    } catch (error) {
      console.error("Payment submission error:", error);

      let errorMessage =
        language === "ar" ? "فشل في معالجة الدفع" : "Payment processing failed";

      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message && !error.message.includes("Network Error")) {
        errorMessage = error.message;
      }

      showError(errorMessage);
      setIsProcessing(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={language === "ar" ? "إتمام الدفع" : "Complete Payment"}
      size="md"
    >
      <div className="space-y-6">
        {/* Payment Summary */}
        <div className="bg-primary-50 dark:bg-primary-900/20 p-6 rounded-lg border border-primary-200 dark:border-primary-800">
          <div className="text-center">
            <div className="text-3xl font-bold text-primary-600 dark:text-primary-400 mb-2">
              {amount} {language === "ar" ? "ر.س" : "SAR"}
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {description}
            </p>
          </div>
        </div>

        {/* Tap Payments Info */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3 rtl:space-x-reverse mb-4">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
              <CreditCardIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">
                {language === "ar" ? "الدفع الآمن" : "Secure Payment"}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {language === "ar"
                  ? "بواسطة Tap Payments"
                  : "Powered by Tap Payments"}
              </p>
            </div>
          </div>

          <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex items-center">
              <CheckBadgeIcon className="w-4 h-4 text-green-500 mr-2 rtl:mr-0 rtl:ml-2" />
              {language === "ar"
                ? "جميع طرق الدفع المحلية والدولية"
                : "All local and international payment methods"}
            </div>
            <div className="flex items-center">
              <CheckBadgeIcon className="w-4 h-4 text-green-500 mr-2 rtl:mr-0 rtl:ml-2" />
              {language === "ar"
                ? "حماية SSL وتشفير متقدم"
                : "SSL protection and advanced encryption"}
            </div>
            <div className="flex items-center">
              <CheckBadgeIcon className="w-4 h-4 text-green-500 mr-2 rtl:mr-0 rtl:ml-2" />
              {language === "ar"
                ? "متوافق مع معايير PCI DSS"
                : "PCI DSS compliant"}
            </div>
            <div className="flex items-center">
              <CheckBadgeIcon className="w-4 h-4 text-green-500 mr-2 rtl:mr-0 rtl:ml-2" />
              {language === "ar"
                ? "دعم للبطاقات السعودية والخليجية"
                : "Support for Saudi and GCC cards"}
            </div>
          </div>
        </div>

        {/* Payment Methods Preview */}
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
          <h4 className="font-medium text-gray-900 dark:text-white mb-3">
            {language === "ar"
              ? "طرق الدفع المتاحة:"
              : "Available Payment Methods:"}
          </h4>
          <div className="grid grid-cols-2 gap-3 text-xs text-gray-600 dark:text-gray-400">
            <div>• {language === "ar" ? "فيزا" : "Visa"}</div>
            <div>• {language === "ar" ? "ماستركارد" : "Mastercard"}</div>
            <div>• {language === "ar" ? "مدى" : "Mada"}</div>
            <div>
              • {language === "ar" ? "أمريكان إكسبريس" : "American Express"}
            </div>
            <div>• {language === "ar" ? "أبل باي" : "Apple Pay"}</div>
            <div>• {language === "ar" ? "جوجل باي" : "Google Pay"}</div>
          </div>
        </div>

        {/* Security Notice */}
        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-800">
          <div className="flex">
            <div className="flex-shrink-0">
              <ShieldCheckIcon className="w-5 h-5 text-green-400" />
            </div>
            <div className="ml-3 rtl:ml-0 rtl:mr-3">
              <h4 className="text-sm font-medium text-green-800 dark:text-green-200">
                {language === "ar" ? "دفع آمن 100%" : "100% Secure Payment"}
              </h4>
              <p className="mt-1 text-sm text-green-700 dark:text-green-300">
                {language === "ar"
                  ? "ستتم إعادة توجيهك إلى صفحة الدفع الآمنة من Tap Payments. لن نحتفظ بأي معلومات بطاقتك الائتمانية."
                  : "You will be redirected to Tap Payments' secure payment page. We never store your credit card information."}
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Actions */}
          <div className="flex justify-end space-x-4 rtl:space-x-reverse pt-6 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={onClose}
              disabled={loading || isProcessing}
              className="btn-outline"
            >
              {language === "ar" ? "إلغاء" : "Cancel"}
            </button>

            <button
              type="submit"
              disabled={loading || isProcessing}
              className="btn-primary flex items-center"
            >
              {(loading || isProcessing) && <ButtonLoader />}
              <LockClosedIcon className="w-5 h-5 mr-2 rtl:mr-0 rtl:ml-2" />
              {language === "ar" ? "الانتقال للدفع" : "Proceed to Payment"}
              <ArrowTopRightOnSquareIcon className="w-4 h-4 ml-2 rtl:ml-0 rtl:mr-2" />
            </button>
          </div>
        </form>

        {/* Footer Note */}
        <div className="text-center text-xs text-gray-500 dark:text-gray-400">
          {language === "ar"
            ? "بالنقر على 'الانتقال للدفع'، ستتم إعادة توجيهك إلى صفحة Tap Payments الآمنة"
            : "By clicking 'Proceed to Payment', you will be redirected to Tap Payments' secure page"}
        </div>
      </div>
    </Modal>
  );
};

export default PaymentForm;
