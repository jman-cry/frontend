import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { useNotification } from "../../contexts/NotificationContext";
import { adminApi } from "../../api/adminApi";
import PaymentHistory from "../../components/payments/PaymentHistory";
import StatsCard from "../../components/dashboard/StatsCard";
import Loader from "../../components/common/Loader";
import {
  CurrencyDollarIcon,
  CreditCardIcon,
  ChartBarIcon,
  BanknotesIcon,
  CheckCircleIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";

const PaymentHistoryPage = () => {
  const { language } = useTheme();
  const { showError } = useNotification();
  const [searchParams, setSearchParams] = useSearchParams();

  const [payments, setPayments] = useState([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pages: 1,
    total: 0,
  });
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    type: searchParams.get("type") || "",
    status: searchParams.get("status") || "",
    startDate: searchParams.get("startDate") || "",
    endDate: searchParams.get("endDate") || "",
    userId: searchParams.get("userId") || "",
  });

  useEffect(() => {
    fetchPayments();
  }, [searchParams]);

  const fetchPayments = async (page = 1) => {
    try {
      setLoading(true);

      const params = {
        page,
        limit: 15,
        ...Object.fromEntries(
          Object.entries(filters).filter(([_, value]) => value)
        ),
      };

      const response = await adminApi.getPaymentHistory(params);
      setPayments(response.data);
      setPagination(response.pagination);
      setSummary(response.summary);
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في تحميل تاريخ المدفوعات"
            : "Failed to load payment history")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = (newFilters) => {
    const newSearchParams = new URLSearchParams();
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value) newSearchParams.set(key, value);
    });
    setSearchParams(newSearchParams);
  };

  const handlePageChange = (page) => {
    fetchPayments(page);
  };

  if (loading && !payments.length) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Loader
          size="lg"
          text={
            language === "ar"
              ? "جاري تحميل تاريخ المدفوعات..."
              : "Loading payment history..."
          }
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          {language === "ar" ? "تاريخ المدفوعات" : "Payment History"}
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          {language === "ar"
            ? "عرض وإدارة جميع المعاملات المالية"
            : "View and manage all financial transactions"}
        </p>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title={language === "ar" ? "إجمالي الإيرادات" : "Total Revenue"}
            value={`${summary.totalAmount || 0} ${
              language === "ar" ? "ر.س" : "SAR"
            }`}
            icon={CurrencyDollarIcon}
            color="success"
          />

          <StatsCard
            title={
              language === "ar" ? "المدفوعات المكتملة" : "Completed Payments"
            }
            value={`${summary.completedAmount || 0} ${
              language === "ar" ? "ر.س" : "SAR"
            }`}
            icon={CheckCircleIcon}
            color="primary"
          />

          <StatsCard
            title={language === "ar" ? "المدفوعات المعلقة" : "Pending Payments"}
            value={`${summary.pendingAmount || 0} ${
              language === "ar" ? "ر.س" : "SAR"
            }`}
            icon={ClockIcon}
            color="warning"
          />

          <StatsCard
            title={
              language === "ar" ? "إجمالي المعاملات" : "Total Transactions"
            }
            value={pagination.total || 0}
            icon={CreditCardIcon}
            color="info"
          />
        </div>
      )}

      {/* Payment History Component */}
      <PaymentHistory
        payments={payments}
        pagination={pagination}
        loading={loading}
        onPageChange={handlePageChange}
        onFilter={handleFilter}
      />
    </div>
  );
};

export default PaymentHistoryPage;
