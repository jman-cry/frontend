import React from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";

const Footer = () => {
  const { language } = useTheme();

  const footerLinks = {
    ar: {
      about: "حول المنصة",
      contact: "اتصل بنا",
      privacy: "سياسة الخصوصية",
      terms: "شروط الاستخدام",
      help: "المساعدة",
      copyright: "© 2024 منصة التعلم الإلكتروني. جميع الحقوق محفوظة.",
      description:
        "منصة تعليمية متقدمة تربط الطلاب بأفضل المعلمين في المملكة العربية السعودية",
    },
    en: {
      about: "About Platform",
      contact: "Contact Us",
      privacy: "Privacy Policy",
      terms: "Terms of Service",
      help: "Help Center",
      copyright: "© 2024 Learning Management System. All rights reserved.",
      description:
        "Advanced learning platform connecting students with the best teachers in Saudi Arabia",
    },
  };

  const text = footerLinks[language];

  return (
    <footer className="bg-gray-900 text-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="md:col-span-2">
            <div className="flex items-center space-x-3 rtl:space-x-reverse mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">LMS</span>
              </div>
              <h3 className="text-xl font-bold">
                {language === "ar"
                  ? "منصة التعلم الإلكتروني"
                  : "Learning Management System"}
              </h3>
            </div>
            <p className="text-gray-300 mb-6 max-w-md">{text.description}</p>

            {/* Saudi Flag Colors Accent */}
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <div className="w-4 h-3 bg-green-600 rounded-sm"></div>
              <div className="w-4 h-3 bg-white rounded-sm"></div>
              <span className="text-sm text-gray-400">
                {language === "ar"
                  ? "صنع في المملكة العربية السعودية"
                  : "Made in Saudi Arabia"}
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4">
              {language === "ar" ? "روابط سريعة" : "Quick Links"}
            </h4>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/projects"
                  className="text-gray-300 hover:text-primary-400 transition-colors duration-200"
                >
                  {language === "ar" ? "المشاريع" : "Projects"}
                </Link>
              </li>
              <li>
                <Link
                  to="/courses"
                  className="text-gray-300 hover:text-primary-400 transition-colors duration-200"
                >
                  {language === "ar" ? "الدورات" : "Courses"}
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="text-gray-300 hover:text-primary-400 transition-colors duration-200"
                >
                  {language === "ar" ? "اتصل بنا" : "Contact Us"}
                </Link>
              </li>
              {/* <li>
                <Link
                  to="/about"
                  className="text-gray-300 hover:text-primary-400 transition-colors duration-200"
                >
                  {text.about}
                </Link>
              </li> */}
              {/* <li>
                <Link
                  to="/help"
                  className="text-gray-300 hover:text-primary-400 transition-colors duration-200"
                >
                  {text.help}
                </Link>
              </li> */}
              <li>
                <Link
                  to="/teachers-guide"
                  className="text-gray-300 hover:text-primary-400 transition-colors duration-200"
                >
                  {language === "ar" ? "دليل المعلمين" : "Teachers Guide"}
                </Link>
              </li>
              <li>
                <Link
                  to="/students-guide"
                  className="text-gray-300 hover:text-primary-400 transition-colors duration-200"
                >
                  {language === "ar" ? "دليل الطلاب" : "Students Guide"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4">
              {language === "ar" ? "قانوني" : "Legal"}
            </h4>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/terms"
                  className="text-gray-300 hover:text-primary-400 transition-colors duration-200"
                >
                  {text.terms}
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="text-gray-300 hover:text-primary-400 transition-colors duration-200"
                >
                  {text.contact}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-gray-800 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm mb-4 md:mb-0">
              {text.copyright}
            </p>

            {/* Islamic Pattern Decoration */}
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <div className="w-6 h-6 pattern-bg opacity-20 rounded"></div>
              <span className="text-xs text-gray-500">
                {language === "ar" ? "بتقنية سعودية" : "Saudi Technology"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;