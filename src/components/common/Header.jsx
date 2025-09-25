import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useNotification } from "../../contexts/NotificationContext";
import { useTheme } from "../../contexts/ThemeContext";
import NotificationBell from "../notifications/NotificationBell";
import {
  Bars3Icon,
  XMarkIcon,
  UserCircleIcon,
  SunIcon,
  MoonIcon,
  LanguageIcon,
  ChevronDownIcon,
} from "@heroicons/react/24/outline";
import { USER_ROLES, UI_TEXT } from "../../utils/constants";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef(null);
  const mobileMenuRef = useRef(null);
  
  const { language, setLanguage, isDarkMode, toggleDarkMode, direction } = useTheme();
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const text = UI_TEXT[language];

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMenuOpen(false);
    setIsProfileOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const toggleLanguage = () => {
    setLanguage(language === "ar" ? "en" : "ar");
  };

  const getNavigationLinks = () => {
    if (!isAuthenticated) {
      return [
        { name: text.home, href: "/", current: location.pathname === "/" },
        {
          name: text.projects,
          href: "/projects",
          current: location.pathname === "/projects",
        },
        {
          name: language === "ar" ? "الدورات" : "Courses",
          href: "/courses",
          current: location.pathname.startsWith("/courses"),
        },
        {
          name: language === "ar" ? "المعلمين" : "Teachers",
          href: "/teachers",
          current: location.pathname.startsWith("/teachers"),
        },
        {
          name: language === "ar" ? "اتصل بنا" : "Contact",
          href: "/contact",
          current: location.pathname === "/contact",
        },
      ];
    }

    const baseLinks = [
      {
        name: text.dashboard,
        href: "/dashboard",
        current: location.pathname === "/dashboard",
      },
      {
        name: text.projects,
        href: "/projects",
        current: location.pathname.startsWith("/projects"),
      },
    ];

    if (user?.role === USER_ROLES.STUDENT) {
      baseLinks.push(
        {
          name: language === "ar" ? "المعلمين" : "Teachers",
          href: "/teachers",
          current: location.pathname.startsWith("/teachers"),
        },
        {
          name: language === "ar" ? "جلساتي" : "My Sessions",
          href: "/student/sessions",
          current: location.pathname.startsWith("/student/sessions"),
        },
        {
          name: text.calls,
          href: "/my-calls",
          current: location.pathname.startsWith("/my-calls"),
        },
        {
          name: language === "ar" ? "رسائل المعلمين" : "Teacher Messages",
          href: "/teacher-messages",
          current: location.pathname.startsWith("/teacher-messages"),
        }
      );
    }

    if (user?.role === USER_ROLES.TEACHER) {
      baseLinks.push(
        {
          name: language === "ar" ? "دوراتي" : "My Courses",
          href: "/teacher/courses",
          current: location.pathname.startsWith("/teacher/courses"),
        },
        {
          name: text.calls,
          href: "/my-calls",
          current: location.pathname.startsWith("/my-calls"),
        },
        {
          name: language === "ar" ? "رسائلي" : "My Messages",
          href: "/my-messages",
          current: location.pathname.startsWith("/my-messages"),
        },
        {
          name: language === "ar" ? "مشاريعي" : "My Projects",
          href: "/my-projects",
          current: location.pathname.startsWith("/my-projects"),
        }
      );
    }

    if (user?.role === USER_ROLES.ADMIN) {
      baseLinks.push({
        name: language === "ar" ? "الإدارة" : "Admin",
        href: "/admin/users",
        current: location.pathname.startsWith("/admin"),
      });
    }

    return baseLinks;
  };

  const getProfileMenuItems = () => {
    const items = [
      {
        name: text.profile,
        href: "/profile",
        icon: UserCircleIcon,
      },
    ];

    if (user?.role === USER_ROLES.STUDENT) {
      items.push({
        name: language === "ar" ? "الأصدقاء" : "Friends",
        href: "/friends",
        icon: UserCircleIcon,
      });
    }

    if (user?.role === USER_ROLES.TEACHER) {
      items.push({
        name: language === "ar" ? "الأرباح" : "Earnings",
        href: "/earnings",
        icon: UserCircleIcon,
      });
    }

    items.push({
      name: language === "ar" ? "الإشعارات" : "Notifications",
      href: "/notifications",
      icon: UserCircleIcon,
    });

    return items;
  };

  const navigationLinks = getNavigationLinks();
  const profileMenuItems = getProfileMenuItems();

  return (
    <header className="bg-white dark:bg-gray-900 shadow-soft border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link
              to="/"
              className="flex items-center space-x-3 rtl:space-x-reverse"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">D</span>
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  {language === "ar" ? "دروس+" : "Dours+"}
                </h1>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8 rtl:space-x-reverse">
            {navigationLinks.map((link) => (
              <Link
                key={link.name}
                to={link.href}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                  link.current
                    ? "bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300"
                    : "text-gray-600 hover:text-primary-600 dark:text-gray-300 dark:hover:text-primary-400"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Right side controls */}
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            {/* Theme Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200"
              aria-label="Toggle theme"
            >
              {isDarkMode ? (
                <SunIcon className="w-5 h-5" />
              ) : (
                <MoonIcon className="w-5 h-5" />
              )}
            </button>

            {/* Language Toggle */}
            <button
              onClick={toggleLanguage}
              className="p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 flex items-center space-x-1 rtl:space-x-reverse"
              aria-label="Toggle language"
            >
              <LanguageIcon className="w-5 h-5" />
              <span className="text-xs font-medium">
                {language === "ar" ? "EN" : "ع"}
              </span>
            </button>

            {/* Notifications */}
            {isAuthenticated && <NotificationBell />}

            {/* User Menu */}
            {isAuthenticated ? (
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center space-x-2 rtl:space-x-reverse p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200"
                >
                  {user?.profileImage ? (
                    <img
                      src={user.profileImage}
                      alt="Profile"
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <UserCircleIcon className="w-8 h-8 text-gray-400" />
                  )}
                  <div className="hidden md:block text-left rtl:text-right">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {user?.firstName} {user?.lastName}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {user?.role === USER_ROLES.ADMIN &&
                        (language === "ar" ? "مدير" : "Admin")}
                      {user?.role === USER_ROLES.TEACHER &&
                        (language === "ar" ? "معلم" : "Teacher")}
                      {user?.role === USER_ROLES.STUDENT &&
                        (language === "ar" ? "طالب" : "Student")}
                    </p>
                  </div>
                  <ChevronDownIcon className="w-4 h-4 text-gray-400 hidden md:block" />
                </button>

                {/* Profile Dropdown */}
                {isProfileOpen && (
                  <div className="absolute right-0 rtl:right-auto rtl:left-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-50">
                    {/* User Info in Dropdown */}
                    <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 md:hidden">
                      <div className="flex items-center space-x-3 rtl:space-x-reverse">
                        {user?.profileImage ? (
                          <img
                            src={user.profileImage}
                            alt="Profile"
                            className="w-10 h-10 rounded-full object-cover"
                          />
                        ) : (
                          <UserCircleIcon className="w-10 h-10 text-gray-400" />
                        )}
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {user?.firstName} {user?.lastName}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {user?.role === USER_ROLES.ADMIN &&
                              (language === "ar" ? "مدير" : "Admin")}
                            {user?.role === USER_ROLES.TEACHER &&
                              (language === "ar" ? "معلم" : "Teacher")}
                            {user?.role === USER_ROLES.STUDENT &&
                              (language === "ar" ? "طالب" : "Student")}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Profile Menu Items */}
                    {profileMenuItems.map((item) => (
                      <Link
                        key={item.name}
                        to={item.href}
                        className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                        onClick={() => setIsProfileOpen(false)}
                      >
                        {item.name}
                      </Link>
                    ))}

                    <hr className="my-1 border-gray-200 dark:border-gray-600" />

                    <button
                      onClick={() => {
                        handleLogout();
                        setIsProfileOpen(false);
                      }}
                      className="block w-full text-left rtl:text-right px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                    >
                      {text.logout}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden md:flex items-center space-x-4 rtl:space-x-reverse">
                <Link
                  to="/login"
                  className="text-gray-600 hover:text-primary-600 dark:text-gray-300 dark:hover:text-primary-400 font-medium transition-colors duration-200"
                >
                  {language === "ar" ? "تسجيل الدخول" : "Login"}
                </Link>
                <Link to="/register" className="btn-primary">
                  {language === "ar" ? "إنشاء حساب" : "Sign Up"}
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200"
              aria-label="Toggle menu"
            >
              {isMenuOpen ? (
                <XMarkIcon className="w-6 h-6" />
              ) : (
                <Bars3Icon className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div 
            ref={mobileMenuRef}
            className="lg:hidden py-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900"
          >
            <nav className="flex flex-col space-y-2">
              {navigationLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.href}
                  className={`px-3 py-3 rounded-lg text-base font-medium transition-colors duration-200 ${
                    link.current
                      ? "bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300"
                      : "text-gray-600 hover:text-primary-600 dark:text-gray-300 dark:hover:text-primary-400"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.name}
                </Link>
              ))}

              {/* Documentation links for mobile */}
              <Link
                to="/teachers-guide"
                className={`px-3 py-3 rounded-lg text-base font-medium transition-colors duration-200 ${
                  location.pathname === "/teachers-guide"
                    ? "bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300"
                    : "text-gray-600 hover:text-primary-600 dark:text-gray-300 dark:hover:text-primary-400"
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                {language === "ar" ? "دليل المعلمين" : "Teachers Guide"}
              </Link>
              
              <Link
                to="/students-guide"
                className={`px-3 py-3 rounded-lg text-base font-medium transition-colors duration-200 ${
                  location.pathname === "/students-guide"
                    ? "bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300"
                    : "text-gray-600 hover:text-primary-600 dark:text-gray-300 dark:hover:text-primary-400"
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                {language === "ar" ? "دليل الطلاب" : "Students Guide"}
              </Link>

              {/* Auth links for mobile when not authenticated */}
              {!isAuthenticated && (
                <div className="pt-4 border-t border-gray-200 dark:border-gray-700 space-y-2">
                  <Link
                    to="/login"
                    className="block px-3 py-3 rounded-lg text-base font-medium text-gray-600 hover:text-primary-600 dark:text-gray-300 dark:hover:text-primary-400 transition-colors duration-200"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {language === "ar" ? "تسجيل الدخول" : "Login"}
                  </Link>
                  <Link
                    to="/register"
                    className="block px-3 py-3 rounded-lg text-base font-medium bg-primary-600 text-white hover:bg-primary-700 transition-colors duration-200"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {language === "ar" ? "إنشاء حساب" : "Sign Up"}
                  </Link>
                </div>
              )}

              {/* Mobile Controls */}
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between px-3 py-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {language === "ar" ? "المظهر" : "Theme"}
                  </span>
                  <button
                    onClick={toggleDarkMode}
                    className="p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200"
                  >
                    {isDarkMode ? (
                      <SunIcon className="w-5 h-5" />
                    ) : (
                      <MoonIcon className="w-5 h-5" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between px-3 py-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {language === "ar" ? "اللغة" : "Language"}
                  </span>
                  <button
                    onClick={toggleLanguage}
                    className="p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 flex items-center space-x-1 rtl:space-x-reverse"
                  >
                    <LanguageIcon className="w-5 h-5" />
                    <span className="text-xs font-medium">
                      {language === "ar" ? "EN" : "ع"}
                    </span>
                  </button>
                </div>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;