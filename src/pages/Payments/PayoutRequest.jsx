import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import { teacherApi } from '../../api/teacherApi';
import FormInput from '../../components/common/FormInput';
import { ButtonLoader } from '../../components/common/Loader';
import Loader from '../../components/common/Loader';
import {
  CurrencyDollarIcon,
  BanknotesIcon,
  CreditCardIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

const PayoutRequest = () => {
  const navigate = useNavigate();
  const { language } = useTheme();
  const { user } = useAuth();
  const { showError, showSuccess } = useNotification();

  const [earnings, setEarnings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    amount: '',
    bankAccount: '',
    accountHolder: '',
    bankName: '',
    swiftCode: '',
    notes: ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchEarnings();
  }, []);

  const fetchEarnings = async () => {
    try {
      setLoading(true);
      const response = await teacherApi.getEarnings();
      setEarnings(response.data);
    } catch (error) {
      showError(error.response?.data?.message || (language === 'ar' ? 'فشل في تحميل بيانات الأرباح' : 'Failed to load earnings data'));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    const amount = parseFloat(formData.amount);
    if (!formData.amount) {
      newErrors.amount = language === 'ar' ? 'المبلغ مطلوب' : 'Amount is required';
    } else if (amount < 100) {
      newErrors.amount = language === 'ar' ? 'الحد الأدنى للسحب 100 ر.س' : 'Minimum payout amount is 100 SAR';
    } else if (amount > (earnings?.summary?.pendingPayout || 0)) {
      newErrors.amount = language === 'ar' ? 'المبلغ يتجاوز الأرباح المتاحة' : 'Amount exceeds available earnings';
    }

    if (!formData.bankAccount.trim()) {
      newErrors.bankAccount = language === 'ar' ? 'رقم الحساب البنكي مطلوب' : 'Bank account number is required';
    }

    if (!formData.accountHolder.trim()) {
      newErrors.accountHolder = language === 'ar' ? 'اسم صاحب الحساب مطلوب' : 'Account holder name is required';
    }

    if (!formData.bankName.trim()) {
      newErrors.bankName = language === 'ar' ? 'اسم البنك مطلوب' : 'Bank name is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      showError(language === 'ar' ? 'يرجى تصحيح الأخطاء في النموذج' : 'Please fix the errors in the form');
      return;
    }

    try {
      setSubmitting(true);
      
      const payoutDetails = {
        bankAccount: formData.bankAccount,
        accountHolder: formData.accountHolder,
        bankName: formData.bankName,
        swiftCode: formData.swiftCode,
        notes: formData.notes
      };

      await teacherApi.requestPayout(parseFloat(formData.amount), payoutDetails);
      
      showSuccess(language === 'ar' ? 'تم إرسال طلب السحب بنجاح' : 'Payout request submitted successfully');
      navigate('/earnings');
    } catch (error) {
      showError(error.response?.data?.message || (language === 'ar' ? 'فشل في إرسال طلب السحب' : 'Failed to submit payout request'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Loader size="lg" text={language === 'ar' ? 'جاري تحميل بيانات الأرباح...' : 'Loading earnings data...'} />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-700 rounded-xl flex items-center justify-center mx-auto mb-4">
          <CurrencyDollarIcon className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          {language === 'ar' ? 'طلب سحب الأرباح' : 'Request Payout'}
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          {language === 'ar' 
            ? 'اطلب سحب أرباحك إلى حسابك البنكي'
            : 'Request to withdraw your earnings to your bank account'
          }
        </p>
      </div>

      {/* Earnings Summary */}
      <div className="card p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          {language === 'ar' ? 'ملخص الأرباح' : 'Earnings Summary'}
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-1">
              {earnings?.summary?.totalEarnings || 0}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {language === 'ar' ? 'إجمالي الأرباح' : 'Total Earnings'}
            </div>
          </div>

          <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400 mb-1">
              {earnings?.summary?.pendingPayout || 0}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {language === 'ar' ? 'متاح للسحب' : 'Available for Payout'}
            </div>
          </div>

          <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
            <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400 mb-1">
              {earnings?.summary?.thisMonth || 0}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {language === 'ar' ? 'أرباح هذا الشهر' : 'This Month'}
            </div>
          </div>
        </div>
      </div>

      {/* Payout Form */}
      <div className="card p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Amount */}
          <FormInput
            label={language === 'ar' ? 'مبلغ السحب' : 'Payout Amount'}
            type="number"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            placeholder="0"
            error={errors.amount}
            required
            min="100"
            max={earnings?.summary?.pendingPayout || 0}
            leftIcon={<CurrencyDollarIcon className="w-5 h-5" />}
            disabled={submitting}
            helperText={language === 'ar' 
              ? `الحد الأدنى: 100 ر.س، المتاح: ${earnings?.summary?.pendingPayout || 0} ر.س`
              : `Minimum: 100 SAR, Available: ${earnings?.summary?.pendingPayout || 0} SAR`
            }
          />

          {/* Bank Details */}
          <div className="space-y-6">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
              {language === 'ar' ? 'تفاصيل الحساب البنكي' : 'Bank Account Details'}
            </h4>

            <FormInput
              label={language === 'ar' ? 'اسم صاحب الحساب' : 'Account Holder Name'}
              type="text"
              name="accountHolder"
              value={formData.accountHolder}
              onChange={handleChange}
              placeholder={language === 'ar' ? 'الاسم كما هو مسجل في البنك' : 'Name as registered with bank'}
              error={errors.accountHolder}
              required
              disabled={submitting}
            />

            <FormInput
              label={language === 'ar' ? 'رقم الحساب البنكي' : 'Bank Account Number'}
              type="text"
              name="bankAccount"
              value={formData.bankAccount}
              onChange={handleChange}
              placeholder={language === 'ar' ? 'رقم الحساب البنكي' : 'Bank account number'}
              error={errors.bankAccount}
              required
              leftIcon={<BanknotesIcon className="w-5 h-5" />}
              disabled={submitting}
            />

            <FormInput
              label={language === 'ar' ? 'اسم البنك' : 'Bank Name'}
              type="text"
              name="bankName"
              value={formData.bankName}
              onChange={handleChange}
              placeholder={language === 'ar' ? 'اسم البنك' : 'Bank name'}
              error={errors.bankName}
              required
              disabled={submitting}
            />

            <FormInput
              label={language === 'ar' ? 'رمز SWIFT (اختياري)' : 'SWIFT Code (Optional)'}
              type="text"
              name="swiftCode"
              value={formData.swiftCode}
              onChange={handleChange}
              placeholder="SWIFT/BIC"
              error={errors.swiftCode}
              disabled={submitting}
              helperText={language === 'ar' ? 'مطلوب للتحويلات الدولية' : 'Required for international transfers'}
            />

            <FormInput
              label={language === 'ar' ? 'ملاحظات إضافية (اختياري)' : 'Additional Notes (Optional)'}
              type="textarea"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder={language === 'ar' ? 'أي ملاحظات إضافية...' : 'Any additional notes...'}
              error={errors.notes}
              rows={3}
              disabled={submitting}
            />
          </div>

          {/* Important Notice */}
          <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-3 rtl:ml-0 rtl:mr-3">
                <h4 className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                  {language === 'ar' ? 'ملاحظة مهمة' : 'Important Notice'}
                </h4>
                <div className="mt-2 text-sm text-yellow-700 dark:text-yellow-300">
                  <ul className="list-disc list-inside space-y-1">
                    <li>
                      {language === 'ar' 
                        ? 'سيتم معالجة طلبات السحب خلال 3-5 أيام عمل'
                        : 'Payout requests will be processed within 3-5 business days'
                      }
                    </li>
                    <li>
                      {language === 'ar' 
                        ? 'تأكد من صحة بيانات الحساب البنكي'
                        : 'Ensure your bank account details are correct'
                      }
                    </li>
                    <li>
                      {language === 'ar' 
                        ? 'الحد الأدنى للسحب 100 ر.س'
                        : 'Minimum payout amount is 100 SAR'
                      }
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-4 rtl:space-x-reverse pt-6 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={() => navigate('/earnings')}
              disabled={submitting}
              className="btn-outline"
            >
              {language === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            
            <button
              type="submit"
              disabled={submitting || !earnings?.summary?.pendingPayout || earnings.summary.pendingPayout < 100}
              className="btn-primary flex items-center"
            >
              {submitting && <ButtonLoader />}
              <BanknotesIcon className="w-5 h-5 mr-2 rtl:mr-0 rtl:ml-2" />
              {language === 'ar' ? 'طلب السحب' : 'Request Payout'}
            </button>
          </div>
        </form>
      </div>

      {/* Recent Payouts */}
      {earnings?.recentPayouts && earnings.recentPayouts.length > 0 && (
        <div className="card p-6 mt-8">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {language === 'ar' ? 'طلبات السحب الأخيرة' : 'Recent Payout Requests'}
          </h3>
          
          <div className="space-y-4">
            {earnings.recentPayouts.slice(0, 5).map((payout) => (
              <div key={payout._id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    {payout.amount} {language === 'ar' ? 'ر.س' : 'SAR'}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {new Date(payout.createdAt).toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US')}
                  </div>
                </div>
                
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  payout.status === 'completed' 
                    ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
                    : payout.status === 'pending'
                    ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300'
                    : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
                }`}>
                  {payout.status === 'completed' && (language === 'ar' ? 'مكتمل' : 'Completed')}
                  {payout.status === 'pending' && (language === 'ar' ? 'قيد المعالجة' : 'Processing')}
                  {payout.status === 'failed' && (language === 'ar' ? 'فشل' : 'Failed')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PayoutRequest;