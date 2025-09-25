import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { useAuth } from "../../contexts/AuthContext";
import { useNotification } from "../../contexts/NotificationContext";
import { studentApi } from "../../api/studentApi";
import PaymentForm from "../../components/payments/PaymentForm";
import FormInput from "../../components/common/FormInput";
import { ButtonLoader } from "../../components/common/Loader";
import {
  CreditCardIcon,
  PhoneIcon,
  UserGroupIcon,
  StarIcon,
  CheckBadgeIcon,
} from "@heroicons/react/24/outline";

const PurchasePoints = () => {
  const navigate = useNavigate();
  const { language } = useTheme();
  const { user } = useAuth();
  const { showError, showSuccess } = useNotification();

  const [selectedPackage, setSelectedPackage] = useState(null);
  const [customPoints, setCustomPoints] = useState("");
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const pointPackages = [
    {
      id: "one_to_one_starter",
      type: "one_to_one_points",
      points: 5,
      price: 750,
      popular: false,
      features: [
        language === "ar" ? "5 مكالمات فردية" : "5 One-to-One calls",
        language === "ar" ? "جودة عالية" : "High quality video",
        language === "ar" ? "دعم فني" : "Technical support",
      ],
    },
    {
      id: "one_to_one_popular",
      type: "one_to_one_points",
      points: 10,
      price: 1500,
      popular: true,
      features: [
        language === "ar" ? "10 مكالمات فردية" : "10 One-to-One calls",
        language === "ar" ? "جودة عالية" : "High quality video",
        language === "ar" ? "دعم فني" : "Technical support",
        language === "ar" ? "توفير 100 ر.س" : "Save 100 SAR",
      ],
    },
    {
      id: "one_to_one_premium",
      type: "one_to_one_points",
      points: 20,
      price: 3000,
      popular: false,
      features: [
        language === "ar" ? "20 مكالمة فردية" : "20 One-to-One calls",
        language === "ar" ? "جودة عالية" : "High quality video",
        language === "ar" ? "دعم فني" : "Technical support",
        language === "ar" ? "توفير 300 ر.س" : "Save 300 SAR",
      ],
    },
    {
      id: "group_starter",
      type: "group_points",
      points: 5,
      price: 500,
      popular: false,
      features: [
        language === "ar" ? "5 مكالمات جماعية" : "5 Group calls",
        language === "ar" ? "حتى 5 أصدقاء" : "Up to 5 friends",
        language === "ar" ? "جودة عالية" : "High quality video",
        language === "ar" ? "دعم فني" : "Technical support",
      ],
    },
    {
      id: "group_popular",
      type: "group_points",
      points: 10,
      price: 1000,
      popular: true,
      features: [
        language === "ar" ? "10 مكالمات جماعية" : "10 Group calls",
        language === "ar" ? "حتى 5 أصدقاء" : "Up to 5 friends",
        language === "ar" ? "جودة عالية" : "High quality video",
        language === "ar" ? "دعم فني" : "Technical support",
        language === "ar" ? "توفير 100 ر.س" : "Save 100 SAR",
      ],
    },
    {
      id: "group_premium",
      type: "group_points",
      points: 20,
      price: 2000,
      popular: false,
      features: [
        language === "ar" ? "20 مكالمة جماعية" : "20 Group calls",
        language === "ar" ? "حتى 5 أصدقاء" : "Up to 5 friends",
        language === "ar" ? "جودة عالية" : "High quality video",
        language === "ar" ? "دعم فني" : "Technical support",
        language === "ar" ? "توفير 300 ر.س" : "Save 300 SAR",
      ],
    },
  ];

  const handlePackageSelect = (pkg) => {
    setSelectedPackage(pkg);
    setShowPaymentModal(true);
  };

  const handleCustomPurchase = () => {
    const points = parseInt(customPoints);
    if (!points || points < 1) {
      showError(
        language === "ar"
          ? "يرجى إدخال عدد نقاط صحيح"
          : "Please enter a valid number of points"
      );
      return;
    }

    const customPackage = {
      type: "one_to_one_points",
      points: points,
      price: points * 150, // 150 SAR per point
    };

    setSelectedPackage(customPackage);
    setShowPaymentModal(true);
  };

  const handlePaymentSubmit = async (paymentData) => {
    try {
      setLoading(true);

      console.log("Submitting payment for points:", selectedPackage);

      // Validate selected package
      if (
        !selectedPackage ||
        !selectedPackage.type ||
        !selectedPackage.points
      ) {
        throw new Error("Invalid package selection");
      }

      const response = await studentApi.purchaseCallPoints(
        selectedPackage.type,
        selectedPackage.points,
        "hosted_page"
      );

      console.log("Payment response:", response);

      if (response.data?.redirectUrl) {
        console.log("Redirecting to payment page:", response.data.redirectUrl);
        // Redirect to Tap Payments hosted page
        window.location.href = response.data.redirectUrl;
      } else {
        console.warn("No redirect URL received, payment may have failed");
        showError(
          language === "ar"
            ? "فشل في بدء عملية الدفع"
            : "Failed to initiate payment"
        );
        setShowPaymentModal(false);
        setSelectedPackage(null);
      }
    } catch (error) {
      console.error("Payment submission error:", error);

      let errorMessage =
        language === "ar" ? "فشل في عملية الدفع" : "Payment failed";

      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }

      showError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center mx-auto mb-4">
          <CreditCardIcon className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          {language === "ar" ? "شراء نقاط المكالمات" : "Purchase Call Points"}
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          {language === "ar"
            ? "اختر الباقة المناسبة لك واحجز مكالمات فيديو مع أفضل المعلمين"
            : "Choose the right package for you and book video calls with top teachers"}
        </p>
      </div>

      {/* Current Points */}
      <div className="grid grid-cols-2 gap-4 mb-12">
        <div className="card p-6 text-center">
          <PhoneIcon className="w-8 h-8 text-blue-600 dark:text-blue-400 mx-auto mb-3" />
          <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">
            {user?.oneToOneCallPoints || 0}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            {language === "ar" ? "نقاط المكالمات الفردية" : "One-to-One Points"}
          </div>
        </div>

        <div className="card p-6 text-center">
          <UserGroupIcon className="w-8 h-8 text-purple-600 dark:text-purple-400 mx-auto mb-3" />
          <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-2">
            {user?.groupCallPoints || 0}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            {language === "ar"
              ? "نقاط المكالمات الجماعية"
              : "Group Call Points"}
          </div>
        </div>
      </div>

      {/* Package Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {pointPackages.map((pkg) => (
          <div
            key={pkg.id}
            className={`card relative overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1 ${
              pkg.popular ? "ring-2 ring-primary-500" : ""
            }`}
          >
            {pkg.popular && (
              <div className="absolute top-0 left-0 right-0 bg-primary-500 text-white text-center py-2 text-sm font-medium">
                {language === "ar" ? "الأكثر شعبية" : "Most Popular"}
              </div>
            )}

            <div className={`p-6 ${pkg.popular ? "pt-12" : ""}`}>
              {/* Icon */}
              <div className="text-center mb-6">
                {pkg.type === "one_to_one_points" ? (
                  <PhoneIcon className="w-12 h-12 text-blue-600 dark:text-blue-400 mx-auto" />
                ) : (
                  <UserGroupIcon className="w-12 h-12 text-purple-600 dark:text-purple-400 mx-auto" />
                )}
              </div>

              {/* Points */}
              <div className="text-center mb-6">
                <div className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                  {pkg.points}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {pkg.type === "one_to_one_points"
                    ? language === "ar"
                      ? "نقطة مكالمة فردية"
                      : "One-to-One Points"
                    : language === "ar"
                    ? "نقطة مكالمة جماعية"
                    : "Group Call Points"}
                </div>
              </div>

              {/* Price */}
              <div className="text-center mb-6">
                <div className="text-3xl font-bold text-primary-600 dark:text-primary-400 mb-1">
                  {pkg.price}{" "}
                  <span className="text-lg font-normal">
                    {language === "ar" ? "ر.س" : "SAR"}
                  </span>
                </div>
                {pkg.savings && (
                  <div className="text-sm text-green-600 dark:text-green-400 font-medium">
                    {language === "ar"
                      ? `توفير ${pkg.savings} ر.س`
                      : `Save ${pkg.savings} SAR`}
                  </div>
                )}
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  {Math.round(pkg.price / pkg.points)}{" "}
                  {language === "ar" ? "ر.س لكل نقطة" : "SAR per point"}
                </div>
              </div>

              {/* Features */}
              <ul className="space-y-3 mb-8">
                {pkg.features.map((feature, index) => (
                  <li
                    key={index}
                    className="flex items-center text-sm text-gray-600 dark:text-gray-400"
                  >
                    <CheckBadgeIcon className="w-4 h-4 text-green-500 mr-2 rtl:mr-0 rtl:ml-2 flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>

              {/* Purchase Button */}
              <button
                onClick={() => handlePackageSelect(pkg)}
                className={`w-full ${
                  pkg.popular ? "btn-primary" : "btn-outline"
                }`}
              >
                {language === "ar" ? "شراء الباقة" : "Purchase Package"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Custom Points Section */}
      <div className="card p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          {language === "ar" ? "شراء نقاط مخصصة" : "Custom Points Purchase"}
        </h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          {language === "ar"
            ? "اختر عدد النقاط التي تريد شراءها"
            : "Choose the exact number of points you want to purchase"}
        </p>

        <div className="flex space-x-4 rtl:space-x-reverse">
          <FormInput
            type="number"
            value={customPoints}
            onChange={(e) => setCustomPoints(e.target.value)}
            placeholder={language === "ar" ? "عدد النقاط" : "Number of points"}
            min="1"
            className="flex-1"
          />
          <button
            onClick={handleCustomPurchase}
            disabled={!customPoints || parseInt(customPoints) < 1}
            className="btn-primary px-6"
          >
            {language === "ar" ? "شراء" : "Purchase"}
          </button>
        </div>

        {customPoints && parseInt(customPoints) > 0 && (
          <div className="mt-4 p-4 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="text-gray-700 dark:text-gray-300">
                {language === "ar" ? "المجموع:" : "Total:"}
              </span>
              <span className="text-xl font-bold text-primary-600 dark:text-primary-400">
                {parseInt(customPoints) * 150}{" "}
                {language === "ar" ? "ر.س" : "SAR"}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* How it Works */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
          {language === "ar" ? "كيف يعمل النظام؟" : "How It Works?"}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-xl font-bold text-blue-600 dark:text-blue-400">
                1
              </span>
            </div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
              {language === "ar" ? "اختر الباقة" : "Choose Package"}
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {language === "ar"
                ? "اختر باقة النقاط المناسبة لاحتياجاتك"
                : "Select the points package that suits your needs"}
            </p>
          </div>

          <div className="text-center">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-xl font-bold text-green-600 dark:text-green-400">
                2
              </span>
            </div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
              {language === "ar" ? "ادفع بأمان" : "Pay Securely"}
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {language === "ar"
                ? "ادفع باستخدام بطاقتك الائتمانية بأمان تام"
                : "Pay securely using your credit card"}
            </p>
          </div>

          <div className="text-center">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-xl font-bold text-purple-600 dark:text-purple-400">
                3
              </span>
            </div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
              {language === "ar" ? "احجز مكالماتك" : "Book Your Calls"}
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {language === "ar"
                ? "استخدم النقاط لحجز مكالمات مع المعلمين"
                : "Use points to book calls with teachers"}
            </p>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && selectedPackage && (
        <PaymentForm
          isOpen={showPaymentModal}
          onClose={() => {
            setShowPaymentModal(false);
            setSelectedPackage(null);
          }}
          amount={selectedPackage.price}
          description={`${language === "ar" ? "شراء" : "Purchase"} ${
            selectedPackage.points
          } ${
            selectedPackage.type === "one_to_one_points"
              ? language === "ar"
                ? "نقطة مكالمة فردية"
                : "One-to-One points"
              : language === "ar"
              ? "نقطة مكالمة جماعية"
              : "Group call points"
          }`}
          onSubmit={handlePaymentSubmit}
          loading={loading}
        />
      )}
    </div>
  );
};

export default PurchasePoints;
