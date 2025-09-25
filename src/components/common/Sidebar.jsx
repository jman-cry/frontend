import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useTheme } from "../../contexts/ThemeContext";
import {
  HomeIcon,
  AcademicCapIcon,
  VideoCameraIcon,
  PhoneIcon,
  UserGroupIcon,
  CogIcon,
  ChartBarIcon,
  DocumentTextIcon,
  CreditCardIcon,
  UserIcon,
  EnvelopeIcon,
} from "@heroicons/react/24/outline";
import { USER_ROLES } from "../../utils/constants";

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const { language } = useTheme();
  const location = useLocation();

  const getMenuItems = () => {
    const baseItems = [
      {
        name: language === "ar" ? "لوحة التحكم" : "Dashboard",
        href: "/dashboard",
        icon: HomeIcon,
        current: location.pathname === "/dashboard",
      },
    ];

    if (user?.role === USER_ROLES.STUDENT) {
      return [
        ...baseItems,
        {
          name: language === "ar" ? "المشاريع" : "Projects",
          href: "/projects",
          icon: AcademicCapIcon,
          current: location.pathname.startsWith("/projects"),
        },
        {
          name: language === "ar" ? "المعلمين" : "Teachers",
          href: "/teachers",
          icon: UserIcon,
          current: location.pathname.startsWith("/teachers"),
        },
        {
          name: language === "ar" ? "المكالمات" : "Video Calls",
          href: "/my-calls",
          icon: PhoneIcon,
          current: location.pathname.startsWith("/my-calls"),
        },
        {
          name: language === "ar" ? "الأصدقاء" : "Friends",
          href: "/friends",
          icon: UserGroupIcon,
          current: location.pathname === "/friends",
        },
        {
          name: language === "ar" ? "رسائل المعلمين" : "Teacher Messages",
          href: "/teacher-messages",
          icon: EnvelopeIcon,
          current: location.pathname.startsWith("/teacher-messages"),
        },
        {
          name: language === "ar" ? "شراء النقاط" : "Purchase Points",
          href: "/purchase-points",
          icon: CreditCardIcon,
          current: location.pathname === "/purchase-points",
        },
      ];
    }

    if (user?.role === USER_ROLES.TEACHER) {
      return [
        ...baseItems,
        {
          name: language === "ar" ? "مشاريعي" : "My Projects",
          href: "/my-projects",
          icon: AcademicCapIcon,
          current: location.pathname.startsWith("/my-projects"),
        },
        {
          name: language === "ar" ? "إنشاء مشروع" : "Create Project",
          href: "/create-project",
          icon: DocumentTextIcon,
          current: location.pathname === "/create-project",
        },
        {
          name: language === "ar" ? "المكالمات" : "Video Calls",
          href: "/my-calls",
          icon: PhoneIcon,
          current: location.pathname.startsWith("/my-calls"),
        },
        {
          name: language === "ar" ? "رسائلي" : "My Messages",
          href: "/my-messages",
          icon: EnvelopeIcon,
          current: location.pathname.startsWith("/my-messages"),
        },
        {
          name: language === "ar" ? "الأرباح" : "Earnings",
          href: "/earnings",
          icon: ChartBarIcon,
          current: location.pathname === "/earnings",
        },
        {
          name: language === "ar" ? "طلب دفع" : "Payout Request",
          href: "/payout-request",
          icon: CreditCardIcon,
          current: location.pathname === "/payout-request",
        },
      ];
    }

    if (user?.role === USER_ROLES.ADMIN) {
      return [
        ...baseItems,
        {
          name: language === "ar" ? "إدارة المستخدمين" : "Manage Users",
          href: "/admin/users",
          icon: UserIcon,
          current: location.pathname.startsWith("/admin/users"),
        },
        {
          name: language === "ar" ? "إدارة المشاريع" : "Manage Projects",
          href: "/admin/projects",
          icon: AcademicCapIcon,
          current: location.pathname.startsWith("/admin/projects"),
        },
        {
          name: language === "ar" ? "تاريخ المدفوعات" : "Payment History",
          href: "/admin/payments",
          icon: CreditCardIcon,
          current: location.pathname.startsWith("/admin/payments"),
        },
        {
          name: language === "ar" ? "رسائل الاتصال" : "Contact Messages",
          href: "/admin/contacts",
          icon: EnvelopeIcon,
          current: location.pathname.startsWith("/admin/contacts"),
        },
      ];
    }

    return baseItems;
  };

  const menuItems = getMenuItems();

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
        fixed top-0 left-0 rtl:left-auto rtl:right-0 z-50 h-full w-64 bg-white dark:bg-gray-900 
        border-r rtl:border-r-0 rtl:border-l border-gray-200 dark:border-gray-700 
        transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:z-auto
        ${isOpen ? "translate-x-0" : "-translate-x-full rtl:translate-x-full"}
      `}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">LMS</span>
            </div>
            <span className="font-semibold text-gray-900 dark:text-white">
              {language === "ar" ? "القائمة" : "Menu"}
            </span>
          </div>

          <button
            onClick={onClose}
            className="lg:hidden p-1 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.href}
                onClick={onClose}
                className={`
                  flex items-center space-x-3 rtl:space-x-reverse px-3 py-2 rounded-lg text-sm font-medium
                  transition-colors duration-200 group
                  ${
                    item.current
                      ? "bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300"
                      : "text-gray-600 hover:text-primary-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:text-primary-400 dark:hover:bg-gray-800"
                  }
                `}
              >
                <Icon
                  className={`w-5 h-5 ${
                    item.current
                      ? "text-primary-600 dark:text-primary-400"
                      : "text-gray-400 group-hover:text-primary-500"
                  }`}
                />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Info */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            {user?.profileImage ? (
              <img
                src={user.profileImage}
                alt="Profile"
                className="w-8 h-8 rounded-full object-cover"
              />
            ) : (
              <div className="w-8 h-8 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center">
                <UserIcon className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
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
      </div>
    </>
  );
};

export default Sidebar;
