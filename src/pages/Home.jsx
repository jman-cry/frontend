import React from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../contexts/ThemeContext";
import { useAuth } from "../contexts/AuthContext";
import Footer from "../components/common/Footer";
import {
  AcademicCapIcon,
  VideoCameraIcon,
  UserGroupIcon,
  StarIcon,
  CheckBadgeIcon,
  PlayIcon,
} from "@heroicons/react/24/outline";

const Home = () => {
  const { language } = useTheme();
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: AcademicCapIcon,
      title:
        language === "ar"
          ? "مشاريع تعليمية متقدمة"
          : "Advanced Educational Projects",
      description:
        language === "ar"
          ? "اكتشف مجموعة واسعة من المشاريع التعليمية المصممة من قبل أفضل المعلمين"
          : "Discover a wide range of educational projects designed by top teachers",
    },
    {
      icon: VideoCameraIcon,
      title:
        language === "ar"
          ? "دورات فيديو تفاعلية"
          : "Interactive Video Courses",
      description:
        language === "ar"
          ? "انضم لجلسات فيديو مباشرة مع المعلمين وحتى 10 طلاب آخرين"
          : "Join live video sessions with teachers and up to 10 other students",
    },
    {
      icon: VideoCameraIcon,
      title:
        language === "ar" ? "مكالمات فيديو تفاعلية" : "Interactive Video Calls",
      description:
        language === "ar"
          ? "احجز مكالمات فيديو فردية أو جماعية مع المعلمين المتخصصين"
          : "Book one-on-one or group video calls with specialized teachers",
    },
    {
      icon: UserGroupIcon,
      title: language === "ar" ? "مجتمع تعليمي" : "Learning Community",
      description:
        language === "ar"
          ? "انضم إلى مجتمع من المتعلمين وتفاعل مع زملائك الطلاب"
          : "Join a community of learners and connect with fellow students",
    },
  ];

  const stats = [
    {
      value: "1000+",
      label: language === "ar" ? "طالب نشط" : "Active Students",
    },
    {
      value: "50+",
      label: language === "ar" ? "معلم متخصص" : "Expert Teachers",
    },
    {
      value: "200+",
      label: language === "ar" ? "مشروع تعليمي" : "Educational Projects",
    },
    {
      value: "4.8",
      label: language === "ar" ? "تقييم المنصة" : "Platform Rating",
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 text-white overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 pattern-bg opacity-10"></div>

        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Content */}
            <div className="text-center lg:text-left rtl:lg:text-right">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-shadow-lg">
                {language === "ar" ? (
                  <>
                    المنصة التعليمية
                    <br />
                    <span className="text-yellow-300">
                      دروس<span className="text-green-50">+</span>
                    </span>
                  </>
                ) : (
                  <>
                    Learning
                    <br />
                    <span className="text-yellow-300">
                      Dours<span className="text-green-50">+</span>
                    </span>
                  </>
                )}
              </h1>

              <p className="text-xl md:text-2xl mb-8 text-primary-100 leading-relaxed">
                {language === "ar"
                  ? "تعلم مع أفضل الاكادميين في المملكة العربية السعودية من خلال مشاريع تفاعلية ومكالمات فيديو مباشرة"
                  : "Learn with the best teachers in Saudi Arabia through interactive projects and live video calls"}
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start rtl:lg:justify-end">
                {!isAuthenticated ? (
                  <>
                    <Link
                      to="/register"
                      className="btn-lg bg-white text-primary-700 hover:bg-gray-100 font-semibold px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                    >
                      {language === "ar"
                        ? "ابدأ التعلم الآن"
                        : "Start Learning Now"}
                    </Link>
                    <Link
                      to="/projects"
                      className="btn-lg border-2 border-white text-white hover:bg-white hover:text-primary-700 font-semibold px-8 py-4 rounded-xl transition-all duration-300"
                    >
                      {language === "ar"
                        ? "استكشف المشاريع"
                        : "Explore Projects"}
                    </Link>
                    <Link
                      to="/teachers"
                      className="btn-lg border-2 border-white text-white hover:bg-white hover:text-primary-700 font-semibold px-8 py-4 rounded-xl transition-all duration-300"
                    >
                      {language === "ar"
                        ? "تصفح المعلمين"
                        : "Browse Teachers"}
                    </Link>
                  </>
                ) : (
                  <Link
                    to="/dashboard"
                    className="btn-lg bg-white text-primary-700 hover:bg-gray-100 font-semibold px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                  >
                    {language === "ar"
                      ? "الذهاب للوحة التحكم"
                      : "Go to Dashboard"}
                  </Link>
                )}
              </div>
            </div>

            {/* Hero Image/Illustration */}
            <div className="relative">
              <div className="w-full max-w-lg mx-auto">
                <div className="relative">
                  {/* Main Circle */}
                  <div className="w-80 h-80 bg-white bg-opacity-10 rounded-full flex items-center justify-center mx-auto backdrop-blur-sm">
                    <div className="w-64 h-64 bg-white bg-opacity-20 rounded-full flex items-center justify-center backdrop-blur-sm">
                      <AcademicCapIcon className="w-32 h-32 text-white opacity-80" />
                    </div>
                  </div>

                  {/* Floating Elements */}
                  <div className="absolute top-4 right-4 rtl:right-auto rtl:left-4 w-16 h-16 bg-yellow-400 rounded-full flex items-center justify-center animate-float">
                    <StarIcon className="w-8 h-8 text-white" />
                  </div>

                  <div className="absolute bottom-8 left-8 rtl:left-auto rtl:right-8 w-12 h-12 bg-green-400 rounded-full flex items-center justify-center animate-bounce">
                    <CheckBadgeIcon className="w-6 h-6 text-white" />
                  </div>

                  <div className="absolute top-1/2 right-0 rtl:right-auto rtl:left-0 w-14 h-14 bg-blue-400 rounded-full flex items-center justify-center animate-pulse">
                    <PlayIcon className="w-7 h-7 text-white" />
                  </div>
                </div>
              </div>
              <Link
                to="/teachers-guide"
                className="text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 text-sm font-medium"
              >
                {language === "ar" ? "دليل المعلمين" : "Teachers Guide"}
              </Link>
              <Link
                to="/students-guide"
                className="text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 text-sm font-medium"
              >
                {language === "ar" ? "دليل الطلاب" : "Students Guide"}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* News Section */}
      <section className="py-12 bg-blue-50 dark:bg-blue-900/20 border-y border-blue-200 dark:border-blue-800">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="inline-flex items-center px-4 py-2 bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-200 rounded-full text-sm font-medium mb-4">
              <svg className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {language === "ar" ? "أخبار جديدة" : "Latest News"}
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-blue-900 dark:text-blue-100 mb-4">
              {language === "ar" 
                ? "دورات جديدة متاحة الآن!"
                : "New Courses Now Available!"
              }
            </h2>
            <p className="text-lg text-blue-800 dark:text-blue-200 max-w-3xl mx-auto">
              {language === "ar"
                ? "نحن نقدم الآن دورات تقنية المعلومات، SPSS، أنظمة الحاسوب ودورات اللغة الإنجليزية."
                : "We now offer IT courses, SPSS, computer systems and English language courses."
              }
            </p>
            <div className="mt-6">
              <Link
                to="/projects"
                className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors duration-200"
              >
                {language === "ar" ? "استكشف الدورات الجديدة" : "Explore New Courses"}
                <svg className="w-4 h-4 ml-2 rtl:ml-0 rtl:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-primary-600 dark:text-primary-400 mb-2">
                  {stat.value}
                </div>
                <div className="text-gray-600 dark:text-gray-400 font-medium">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50 dark:bg-gray-800">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              {language === "ar"
                ? "لماذا تختار منصتنا؟"
                : "Why Choose Our Platform?"}
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
              {language === "ar"
                ? "نوفر تجربة تعليمية متكاملة تجمع بين التكنولوجيا الحديثة والخبرة التعليمية العريقة"
                : "We provide a comprehensive learning experience that combines modern technology with deep educational expertise"}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className="card p-8 text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-2"
                >
                  <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/20 rounded-xl flex items-center justify-center mx-auto mb-6">
                    <Icon className="w-8 h-8 text-primary-600 dark:text-primary-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            {language === "ar"
              ? "ابدأ رحلتك التعليمية اليوم"
              : "Start Your Learning Journey Today"}
          </h2>
          <p className="text-xl mb-8 text-primary-100 max-w-2xl mx-auto">
            {language === "ar"
              ? "انضم إلى آلاف الطلاب الذين يتعلمون ويطورون مهاراتهم معنا"
              : "Join thousands of students who are learning and developing their skills with us"}
          </p>

          {!isAuthenticated && (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/register"
                className="btn-lg bg-white text-primary-700 hover:bg-gray-100 font-semibold px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
              >
                {language === "ar" ? "إنشاء حساب مجاني" : "Create Free Account"}
              </Link>
              <Link
                to="/login"
                className="btn-lg border-2 border-white text-white hover:bg-white hover:text-primary-700 font-semibold px-8 py-4 rounded-xl transition-all duration-300"
              >
                {language === "ar" ? "تسجيل الدخول" : "Sign In"}
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Saudi Branding Section */}
      <section className="py-12 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-4 rtl:space-x-reverse mb-4">
              <div className="w-8 h-6 bg-green-600 rounded-sm"></div>
              <div className="w-8 h-6 bg-white border-2 border-gray-300 rounded-sm"></div>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              {language === "ar" ? "منصة سعودية 100%" : "100% Saudi Platform"}
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              {language === "ar"
                ? "مصممة خصيصاً للطلاب والمعلمين في المملكة العربية السعودية"
                : "Designed specifically for students and teachers in Saudi Arabia"}
            </p>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default Home;