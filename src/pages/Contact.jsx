import React, { useState } from "react";
import { useTheme } from "../contexts/ThemeContext";
import { useAuth } from "../contexts/AuthContext";
import { useNotification } from "../contexts/NotificationContext";
import { contactApi } from "../api/contactApi";
import FormInput from "../components/common/FormInput";
import { ButtonLoader } from "../components/common/Loader";
import {
  EnvelopeIcon,
  PhoneIcon,
  MapPinIcon,
  ClockIcon,
  UserIcon,
  ChatBubbleLeftRightIcon,
  DocumentTextIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/outline";

const Contact = () => {
  const { language } = useTheme();
  const { user } = useAuth();
  const { showError, showSuccess } = useNotification();

  const [formData, setFormData] = useState({
    name: user ? `${user.firstName} ${user.lastName}` : "",
    email: user?.email || "",
    subject: "",
    message: "",
    category: "general",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = language === "ar" ? "الاسم مطلوب" : "Name is required";
    } else if (formData.name.length < 2) {
      newErrors.name =
        language === "ar"
          ? "الاسم يجب أن يكون حرفين على الأقل"
          : "Name must be at least 2 characters";
    }

    if (!formData.email.trim()) {
      newErrors.email =
        language === "ar" ? "البريد الإلكتروني مطلوب" : "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email =
        language === "ar" ? "البريد الإلكتروني غير صحيح" : "Email is invalid";
    }

    if (!formData.subject.trim()) {
      newErrors.subject =
        language === "ar" ? "الموضوع مطلوب" : "Subject is required";
    } else if (formData.subject.length < 5) {
      newErrors.subject =
        language === "ar"
          ? "الموضوع يجب أن يكون 5 أحرف على الأقل"
          : "Subject must be at least 5 characters";
    }

    if (!formData.message.trim()) {
      newErrors.message =
        language === "ar" ? "الرسالة مطلوبة" : "Message is required";
    } else if (formData.message.length < 10) {
      newErrors.message =
        language === "ar"
          ? "الرسالة يجب أن تكون 10 أحرف على الأقل"
          : "Message must be at least 10 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      showError(
        language === "ar"
          ? "يرجى تصحيح الأخطاء في النموذج"
          : "Please fix the errors in the form"
      );
      return;
    }

    try {
      setIsSubmitting(true);

      await contactApi.submitContactForm(formData);

      setIsSubmitted(true);
      showSuccess(
        language === "ar"
          ? "تم إرسال رسالتك بنجاح"
          : "Your message has been sent successfully"
      );
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في إرسال الرسالة"
            : "Failed to send message")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const categoryOptions = [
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

  const contactInfo = [
    {
      icon: EnvelopeIcon,
      title: language === "ar" ? "البريد الإلكتروني" : "Email",
      value: "support@lms-saudi.com",
      description: language === "ar" ? "راسلنا في أي وقت" : "Email us anytime",
    },
    {
      icon: PhoneIcon,
      title: language === "ar" ? "الهاتف" : "Phone",
      value: "+966 11 123 4567",
      description:
        language === "ar"
          ? "الأحد - الخميس، 9 ص - 6 م"
          : "Sun - Thu, 9 AM - 6 PM",
    },
    {
      icon: MapPinIcon,
      title: language === "ar" ? "العنوان" : "Address",
      value:
        language === "ar"
          ? "الرياض، المملكة العربية السعودية"
          : "Riyadh, Saudi Arabia",
      description: language === "ar" ? "مقرنا الرئيسي" : "Our main office",
    },
    {
      icon: ClockIcon,
      title: language === "ar" ? "ساعات العمل" : "Business Hours",
      value: language === "ar" ? "الأحد - الخميس" : "Sunday - Thursday",
      description: language === "ar" ? "9:00 ص - 6:00 م" : "9:00 AM - 6:00 PM",
    },
  ];

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-md mx-auto text-center">
            <div className="w-20 h-20 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircleIcon className="w-10 h-10 text-green-600 dark:text-green-400" />
            </div>

            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              {language === "ar" ? "تم إرسال رسالتك!" : "Message Sent!"}
            </h2>

            <p className="text-gray-600 dark:text-gray-400 mb-8">
              {language === "ar"
                ? "شكراً لتواصلك معنا. سنقوم بالرد على رسالتك في أقرب وقت ممكن."
                : "Thank you for contacting us. We will respond to your message as soon as possible."}
            </p>

            <div className="space-y-4">
              <button
                onClick={() => {
                  setIsSubmitted(false);
                  setFormData({
                    name: user ? `${user.firstName} ${user.lastName}` : "",
                    email: user?.email || "",
                    subject: "",
                    message: "",
                    category: "general",
                  });
                }}
                className="w-full btn-outline"
              >
                {language === "ar"
                  ? "إرسال رسالة أخرى"
                  : "Send Another Message"}
              </button>

              <button
                onClick={() => (window.location.href = "/")}
                className="w-full btn-primary"
              >
                {language === "ar" ? "العودة للرئيسية" : "Back to Home"}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center mx-auto mb-6">
            <EnvelopeIcon className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            {language === "ar" ? "تواصل معنا" : "Contact Us"}
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            {language === "ar"
              ? "نحن هنا لمساعدتك. تواصل معنا لأي استفسارات أو مساعدة تحتاجها"
              : "We're here to help. Reach out to us for any questions or assistance you need"}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          {/* Contact Form */}
          <div className="card p-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              {language === "ar" ? "أرسل لنا رسالة" : "Send us a Message"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormInput
                  label={language === "ar" ? "الاسم" : "Name"}
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder={
                    language === "ar" ? "أدخل اسمك" : "Enter your name"
                  }
                  error={errors.name}
                  required
                  leftIcon={<UserIcon className="w-5 h-5" />}
                  disabled={isSubmitting}
                />

                <FormInput
                  label={language === "ar" ? "البريد الإلكتروني" : "Email"}
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={
                    language === "ar"
                      ? "أدخل بريدك الإلكتروني"
                      : "Enter your email"
                  }
                  error={errors.email}
                  required
                  leftIcon={<EnvelopeIcon className="w-5 h-5" />}
                  disabled={isSubmitting}
                />
              </div>

              <FormInput
                label={language === "ar" ? "الفئة" : "Category"}
                type="select"
                name="category"
                value={formData.category}
                onChange={handleChange}
                options={categoryOptions}
                error={errors.category}
                required
                disabled={isSubmitting}
              />

              <FormInput
                label={language === "ar" ? "الموضوع" : "Subject"}
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder={
                  language === "ar"
                    ? "ما هو موضوع رسالتك؟"
                    : "What is your message about?"
                }
                error={errors.subject}
                required
                leftIcon={<DocumentTextIcon className="w-5 h-5" />}
                disabled={isSubmitting}
              />

              <FormInput
                label={language === "ar" ? "الرسالة" : "Message"}
                type="textarea"
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder={
                  language === "ar"
                    ? "اكتب رسالتك هنا..."
                    : "Write your message here..."
                }
                error={errors.message}
                required
                rows={6}
                leftIcon={<ChatBubbleLeftRightIcon className="w-5 h-5" />}
                disabled={isSubmitting}
              />

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full btn-primary flex items-center justify-center"
              >
                {isSubmitting && <ButtonLoader />}
                <EnvelopeIcon className="w-5 h-5 mr-2 rtl:mr-0 rtl:ml-2" />
                {language === "ar" ? "إرسال الرسالة" : "Send Message"}
              </button>
            </form>
          </div>

          {/* Contact Information */}
          <div className="space-y-8">
            {/* Contact Details */}
            <div className="card p-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                {language === "ar" ? "معلومات الاتصال" : "Contact Information"}
              </h2>

              <div className="space-y-6">
                {contactInfo.map((info, index) => {
                  const Icon = info.icon;
                  return (
                    <div
                      key={index}
                      className="flex items-start space-x-4 rtl:space-x-reverse"
                    >
                      <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                          {info.title}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-1">
                          {info.value}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-500">
                          {info.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* FAQ Section */}
            <div className="card p-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                {language === "ar"
                  ? "الأسئلة الشائعة"
                  : "Frequently Asked Questions"}
              </h2>

              <div className="space-y-4">
                <div className="border-b border-gray-200 dark:border-gray-700 pb-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                    {language === "ar"
                      ? "كيف يمكنني شراء مشروع؟"
                      : "How can I purchase a project?"}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {language === "ar"
                      ? 'يمكنك تصفح المشاريع واختيار المشروع المناسب، ثم النقر على "شراء" واتباع خطوات الدفع الآمن.'
                      : 'You can browse projects, select the one that suits you, then click "Purchase" and follow the secure payment steps.'}
                  </p>
                </div>

                <div className="border-b border-gray-200 dark:border-gray-700 pb-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                    {language === "ar"
                      ? "كيف أحجز مكالمة فيديو؟"
                      : "How do I book a video call?"}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {language === "ar"
                      ? "تحتاج أولاً لشراء نقاط المكالمات، ثم يمكنك جدولة مكالمة مع المعلم المناسب."
                      : "You need to purchase call points first, then you can schedule a call with the appropriate teacher."}
                  </p>
                </div>

                <div className="border-b border-gray-200 dark:border-gray-700 pb-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                    {language === "ar"
                      ? "ما هي طرق الدفع المتاحة؟"
                      : "What payment methods are available?"}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {language === "ar"
                      ? "نقبل جميع البطاقات الائتمانية المحلية والدولية، مدى، فيزا، ماستركارد، وطرق الدفع الرقمية."
                      : "We accept all local and international credit cards, Mada, Visa, Mastercard, and digital payment methods."}
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                    {language === "ar"
                      ? "كم يستغرق الرد على الاستفسارات؟"
                      : "How long does it take to respond to inquiries?"}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {language === "ar"
                      ? "نحن نرد على جميع الاستفسارات خلال 24-48 ساعة في أيام العمل."
                      : "We respond to all inquiries within 24-48 hours on business days."}
                  </p>
                </div>
              </div>
            </div>

            {/* Saudi Branding */}
            <div className="card p-8 text-center">
              <div className="flex items-center justify-center space-x-4 rtl:space-x-reverse mb-4">
                <div className="w-8 h-6 bg-green-600 rounded-sm"></div>
                <div className="w-8 h-6 bg-white border-2 border-gray-300 rounded-sm"></div>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {language === "ar" ? "منصة سعودية 100%" : "100% Saudi Platform"}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                {language === "ar"
                  ? "مصممة خصيصاً للطلاب والمعلمين في المملكة العربية السعودية"
                  : "Designed specifically for students and teachers in Saudi Arabia"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
