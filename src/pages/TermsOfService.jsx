import React from "react";
import { useTheme } from "../contexts/ThemeContext";
import {
  DocumentTextIcon,
  ShieldCheckIcon,
  UserGroupIcon,
  CreditCardIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
} from "@heroicons/react/24/outline";

const TermsOfService = () => {
  const { language } = useTheme();

  const lastUpdated = "2024-01-01";

  const sections = {
    ar: [
      {
        id: "introduction",
        title: "مقدمة",
        icon: InformationCircleIcon,
        content: [
          "مرحباً بك في منصة دروس+ (Dours+)، منصة التعلم الإلكتروني الرائدة في المملكة العربية السعودية.",
          "هذه الشروط والأحكام تحكم استخدامك لمنصتنا وخدماتنا. باستخدام المنصة، فإنك توافق على هذه الشروط.",
          "يرجى قراءة هذه الشروط بعناية قبل استخدام خدماتنا. إذا كنت لا توافق على أي من هذه الشروط، يرجى عدم استخدام المنصة.",
        ],
      },
      {
        id: "definitions",
        title: "التعريفات",
        icon: DocumentTextIcon,
        content: [
          "المنصة: تشير إلى موقع دروس+ وجميع خدماته المرتبطة.",
          "المستخدم: أي شخص يستخدم المنصة، سواء كان طالباً أو معلماً أو مديراً.",
          "المحتوى: جميع المواد التعليمية، المشاريع، التسجيلات، والمعلومات المتاحة على المنصة.",
          "الخدمات: جميع الخدمات المقدمة من خلال المنصة بما في ذلك المشاريع التعليمية ومكالمات الفيديو.",
        ],
      },
      {
        id: "user_accounts",
        title: "حسابات المستخدمين",
        icon: UserGroupIcon,
        content: [
          "يجب أن تكون 18 سنة أو أكثر لإنشاء حساب على المنصة.",
          "يجب تقديم معلومات صحيحة ومحدثة عند التسجيل.",
          "أنت مسؤول عن الحفاظ على سرية كلمة المرور الخاصة بك.",
          "يجب إخطارنا فوراً في حالة الاشتباه في اختراق حسابك.",
          "نحتفظ بالحق في تعليق أو إنهاء الحسابات التي تنتهك هذه الشروط.",
        ],
      },
      {
        id: "content_usage",
        title: "استخدام المحتوى",
        icon: ShieldCheckIcon,
        content: [
          "جميع المحتويات على المنصة محمية بحقوق الطبع والنشر.",
          "يُسمح لك بالوصول إلى المحتوى المشترى للاستخدام الشخصي فقط.",
          "ممنوع مشاركة أو توزيع المحتوى مع أطراف ثالثة.",
          "ممنوع تسجيل أو نسخ المحتوى بأي شكل من الأشكال.",
          "نحتفظ بالحق في إزالة أي محتوى ينتهك حقوق الملكية الفكرية.",
        ],
      },
      {
        id: "payments",
        title: "المدفوعات والاسترداد",
        icon: CreditCardIcon,
        content: [
          "جميع الأسعار معروضة بالريال السعودي (ر.س) وتشمل ضريبة القيمة المضافة.",
          "المدفوعات تتم من خلال بوابة الدفع الآمنة Tap Payments.",
          "يمكن طلب استرداد خلال 7 أيام من الشراء في حالات محددة.",
          "نقاط المكالمات غير قابلة للاسترداد بعد الاستخدام.",
          "نحتفظ بالحق في تغيير الأسعار مع إشعار مسبق.",
        ],
      },
      {
        id: "prohibited_conduct",
        title: "السلوك المحظور",
        icon: ExclamationTriangleIcon,
        content: [
          "ممنوع استخدام المنصة لأي أغراض غير قانونية أو ضارة.",
          "ممنوع التحرش أو الإساءة لأي مستخدم آخر.",
          "ممنوع نشر محتوى مسيء أو غير لائق.",
          "ممنوع محاولة اختراق أو تعطيل المنصة.",
          "ممنوع إنشاء حسابات وهمية أو متعددة.",
        ],
      },
      {
        id: "privacy",
        title: "الخصوصية وحماية البيانات",
        icon: ShieldCheckIcon,
        content: [
          "نحن ملتزمون بحماية خصوصيتك وبياناتك الشخصية.",
          "نجمع ونستخدم بياناتك وفقاً لسياسة الخصوصية الخاصة بنا.",
          "لن نشارك معلوماتك الشخصية مع أطراف ثالثة دون موافقتك.",
          "نستخدم تقنيات التشفير المتقدمة لحماية بياناتك.",
          "يمكنك طلب حذف بياناتك في أي وقت.",
        ],
      },
      {
        id: "liability",
        title: "المسؤولية وإخلاء المسؤولية",
        icon: ExclamationTriangleIcon,
        content: [
          "المنصة مقدمة 'كما هي' دون أي ضمانات صريحة أو ضمنية.",
          "لا نضمن دقة أو اكتمال المحتوى التعليمي.",
          "لا نتحمل مسؤولية أي أضرار مباشرة أو غير مباشرة.",
          "مسؤوليتنا محدودة بقيمة المبلغ المدفوع للخدمة.",
          "المعلمون مسؤولون عن محتواهم وجودة تدريسهم.",
        ],
      },
      {
        id: "modifications",
        title: "تعديل الشروط",
        icon: DocumentTextIcon,
        content: [
          "نحتفظ بالحق في تعديل هذه الشروط في أي وقت.",
          "سيتم إشعارك بأي تغييرات جوهرية عبر البريد الإلكتروني أو المنصة.",
          "استمرار استخدامك للمنصة بعد التعديلات يعني موافقتك على الشروط الجديدة.",
          "يُنصح بمراجعة هذه الصفحة بانتظام للاطلاع على أي تحديثات.",
        ],
      },
      {
        id: "governing_law",
        title: "القانون الحاكم",
        icon: ShieldCheckIcon,
        content: [
          "هذه الشروط محكومة بقوانين المملكة العربية السعودية.",
          "أي نزاع ينشأ عن استخدام المنصة يخضع لاختصاص المحاكم السعودية.",
          "نسعى لحل النزاعات ودياً قبل اللجوء للمحاكم.",
          "تطبق الأنظمة واللوائح السعودية ذات الصلة بالتجارة الإلكترونية.",
        ],
      },
      {
        id: "contact",
        title: "التواصل معنا",
        icon: InformationCircleIcon,
        content: [
          "إذا كان لديك أي أسئلة حول هذه الشروط، يرجى التواصل معنا:",
          "البريد الإلكتروني: legal@dours-plus.com",
          "الهاتف: +966 11 123 4567",
          "العنوان: الرياض، المملكة العربية السعودية",
        ],
      },
    ],
    en: [
      {
        id: "introduction",
        title: "Introduction",
        icon: InformationCircleIcon,
        content: [
          "Welcome to Dours+, the leading e-learning platform in Saudi Arabia.",
          "These Terms of Service govern your use of our platform and services. By using the platform, you agree to these terms.",
          "Please read these terms carefully before using our services. If you do not agree to any of these terms, please do not use the platform.",
        ],
      },
      {
        id: "definitions",
        title: "Definitions",
        icon: DocumentTextIcon,
        content: [
          "Platform: Refers to the Dours+ website and all its associated services.",
          "User: Any person who uses the platform, whether student, teacher, or administrator.",
          "Content: All educational materials, projects, recordings, and information available on the platform.",
          "Services: All services provided through the platform including educational projects and video calls.",
        ],
      },
      {
        id: "user_accounts",
        title: "User Accounts",
        icon: UserGroupIcon,
        content: [
          "You must be 18 years or older to create an account on the platform.",
          "You must provide accurate and up-to-date information when registering.",
          "You are responsible for maintaining the confidentiality of your password.",
          "You must notify us immediately if you suspect your account has been compromised.",
          "We reserve the right to suspend or terminate accounts that violate these terms.",
        ],
      },
      {
        id: "content_usage",
        title: "Content Usage",
        icon: ShieldCheckIcon,
        content: [
          "All content on the platform is protected by copyright.",
          "You are allowed to access purchased content for personal use only.",
          "Sharing or distributing content with third parties is prohibited.",
          "Recording or copying content in any form is prohibited.",
          "We reserve the right to remove any content that violates intellectual property rights.",
        ],
      },
      {
        id: "payments",
        title: "Payments and Refunds",
        icon: CreditCardIcon,
        content: [
          "All prices are displayed in Saudi Riyals (SAR) and include VAT.",
          "Payments are processed through the secure Tap Payments gateway.",
          "Refunds can be requested within 7 days of purchase under specific conditions.",
          "Call points are non-refundable after use.",
          "We reserve the right to change prices with prior notice.",
        ],
      },
      {
        id: "prohibited_conduct",
        title: "Prohibited Conduct",
        icon: ExclamationTriangleIcon,
        content: [
          "Using the platform for any illegal or harmful purposes is prohibited.",
          "Harassment or abuse of any other user is prohibited.",
          "Posting offensive or inappropriate content is prohibited.",
          "Attempting to hack or disrupt the platform is prohibited.",
          "Creating fake or multiple accounts is prohibited.",
        ],
      },
      {
        id: "privacy",
        title: "Privacy and Data Protection",
        icon: ShieldCheckIcon,
        content: [
          "We are committed to protecting your privacy and personal data.",
          "We collect and use your data in accordance with our Privacy Policy.",
          "We will not share your personal information with third parties without your consent.",
          "We use advanced encryption technologies to protect your data.",
          "You can request deletion of your data at any time.",
        ],
      },
      {
        id: "liability",
        title: "Liability and Disclaimers",
        icon: ExclamationTriangleIcon,
        content: [
          "The platform is provided 'as is' without any express or implied warranties.",
          "We do not guarantee the accuracy or completeness of educational content.",
          "We are not liable for any direct or indirect damages.",
          "Our liability is limited to the amount paid for the service.",
          "Teachers are responsible for their content and teaching quality.",
        ],
      },
      {
        id: "modifications",
        title: "Modifications to Terms",
        icon: DocumentTextIcon,
        content: [
          "We reserve the right to modify these terms at any time.",
          "You will be notified of any material changes via email or the platform.",
          "Continued use of the platform after modifications means acceptance of new terms.",
          "We recommend reviewing this page regularly for any updates.",
        ],
      },
      {
        id: "governing_law",
        title: "Governing Law",
        icon: ShieldCheckIcon,
        content: [
          "These terms are governed by the laws of Saudi Arabia.",
          "Any disputes arising from platform use are subject to Saudi court jurisdiction.",
          "We strive to resolve disputes amicably before resorting to courts.",
          "Relevant Saudi regulations and laws regarding e-commerce apply.",
        ],
      },
      {
        id: "contact",
        title: "Contact Us",
        icon: InformationCircleIcon,
        content: [
          "If you have any questions about these terms, please contact us:",
          "Email: legal@dours-plus.com",
          "Phone: +966 11 123 4567",
          "Address: Riyadh, Saudi Arabia",
        ],
      },
    ],
  };

  const currentSections = sections[language];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center mx-auto mb-6">
            <DocumentTextIcon className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            {language === "ar" ? "شروط الخدمة" : "Terms of Service"}
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 mb-4">
            {language === "ar"
              ? "الشروط والأحكام لاستخدام منصة دروس+"
              : "Terms and Conditions for using Dours+ Platform"}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {language === "ar" ? "آخر تحديث:" : "Last updated:"}{" "}
            {new Date(lastUpdated).toLocaleDateString(
              language === "ar" ? "ar-SA" : "en-US",
              {
                year: "numeric",
                month: "long",
                day: "numeric",
              }
            )}
          </p>
        </div>

        {/* Table of Contents */}
        <div className="card p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            {language === "ar" ? "جدول المحتويات" : "Table of Contents"}
          </h2>
          <nav className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {currentSections.map((section, index) => {
              const Icon = section.icon;
              return (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="flex items-center p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                >
                  <Icon className="w-5 h-5 text-primary-600 dark:text-primary-400 mr-3 rtl:mr-0 rtl:ml-3" />
                  <span className="text-gray-700 dark:text-gray-300">
                    {index + 1}. {section.title}
                  </span>
                </a>
              );
            })}
          </nav>
        </div>

        {/* Terms Sections */}
        <div className="space-y-8">
          {currentSections.map((section, index) => {
            const Icon = section.icon;
            return (
              <section
                key={section.id}
                id={section.id}
                className="card p-8 scroll-mt-8"
              >
                <div className="flex items-center space-x-4 rtl:space-x-reverse mb-6">
                  <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
                    <Icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                      {index + 1}. {section.title}
                    </h2>
                  </div>
                </div>

                <div className="prose dark:prose-invert max-w-none">
                  {section.content.map((paragraph, pIndex) => (
                    <p
                      key={pIndex}
                      className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4 last:mb-0"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        {/* Important Notice */}
        <div className="mt-12 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <ExclamationTriangleIcon className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div className="ml-3 rtl:ml-0 rtl:mr-3">
              <h3 className="text-lg font-semibold text-yellow-800 dark:text-yellow-200 mb-2">
                {language === "ar" ? "إشعار مهم" : "Important Notice"}
              </h3>
              <p className="text-yellow-700 dark:text-yellow-300 leading-relaxed">
                {language === "ar"
                  ? "هذه الشروط تشكل اتفاقية قانونية ملزمة بينك وبين منصة دروس+. يرجى قراءتها بعناية والاحتفاظ بنسخة للرجوع إليها. إذا كان لديك أي أسئلة، لا تتردد في التواصل معنا."
                  : "These terms constitute a legally binding agreement between you and Dours+ platform. Please read them carefully and keep a copy for your reference. If you have any questions, don't hesitate to contact us."}
              </p>
            </div>
          </div>
        </div>

        {/* Saudi Branding */}
        <div className="mt-8 text-center">
          <div className="flex items-center justify-center space-x-4 rtl:space-x-reverse mb-4">
            <div className="w-8 h-6 bg-green-600 rounded-sm"></div>
            <div className="w-8 h-6 bg-white border-2 border-gray-300 rounded-sm"></div>
          </div>
          <p className="text-gray-600 dark:text-gray-400">
            {language === "ar"
              ? "منصة سعودية مرخصة ومتوافقة مع الأنظمة المحلية"
              : "Licensed Saudi platform compliant with local regulations"}
          </p>
        </div>
      </div>
    </div>
  );
};

export default TermsOfService;