// Form validation utilities with Arabic error messages
export const validateForm = (values, rules) => {
  const errors = {};

  Object.keys(rules).forEach(field => {
    const value = values[field];
    const fieldRules = rules[field];

    if (Array.isArray(fieldRules)) {
      // Multiple validation rules for a field
      for (const rule of fieldRules) {
        const error = validateField(value, rule, field);
        if (error) {
          errors[field] = error;
          break; // Stop at first error
        }
      }
    } else {
      // Single validation rule
      const error = validateField(value, fieldRules, field);
      if (error) {
        errors[field] = error;
      }
    }
  });

  return errors;
};

const validateField = (value, rule, fieldName) => {
  const { type, required, min, max, pattern, custom, message, messageAr } = rule;

  // Required validation
  if (required && (!value || (typeof value === 'string' && value.trim() === ''))) {
    return messageAr || message || getDefaultMessage('required', fieldName, 'ar');
  }

  // Skip other validations if field is empty and not required
  if (!value || (typeof value === 'string' && value.trim() === '')) {
    return null;
  }

  // Type-specific validations
  switch (type) {
    case 'email':
      if (!isValidEmail(value)) {
        return messageAr || message || getDefaultMessage('email', fieldName, 'ar');
      }
      break;

    case 'password':
      if (value.length < (min || 6)) {
        return messageAr || message || getDefaultMessage('passwordMin', fieldName, 'ar', min || 6);
      }
      break;

    case 'phone':
      if (!isValidSaudiPhone(value)) {
        return messageAr || message || getDefaultMessage('phone', fieldName, 'ar');
      }
      break;

    case 'number':
      if (isNaN(value)) {
        return messageAr || message || getDefaultMessage('number', fieldName, 'ar');
      }
      if (min !== undefined && Number(value) < min) {
        return messageAr || message || getDefaultMessage('min', fieldName, 'ar', min);
      }
      if (max !== undefined && Number(value) > max) {
        return messageAr || message || getDefaultMessage('max', fieldName, 'ar', max);
      }
      break;

    case 'string':
      if (min !== undefined && value.length < min) {
        return messageAr || message || getDefaultMessage('minLength', fieldName, 'ar', min);
      }
      if (max !== undefined && value.length > max) {
        return messageAr || message || getDefaultMessage('maxLength', fieldName, 'ar', max);
      }
      break;

    case 'url':
      if (!isValidUrl(value)) {
        return messageAr || message || getDefaultMessage('url', fieldName, 'ar');
      }
      break;

    case 'date':
      if (!isValidDate(value)) {
        return messageAr || message || getDefaultMessage('date', fieldName, 'ar');
      }
      break;
  }

  // Pattern validation
  if (pattern && !pattern.test(value)) {
    return messageAr || message || getDefaultMessage('pattern', fieldName, 'ar');
  }

  // Custom validation
  if (custom && typeof custom === 'function') {
    const customError = custom(value);
    if (customError) {
      return customError;
    }
  }

  return null;
};

// Validation helper functions
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const isValidSaudiPhone = (phone) => {
  // Saudi phone number format: +966XXXXXXXXX or 05XXXXXXXX
  const saudiPhoneRegex = /^(\+966|0)?5[0-9]{8}$/;
  return saudiPhoneRegex.test(phone.replace(/\s/g, ''));
};

const isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

const isValidDate = (date) => {
  return !isNaN(Date.parse(date));
};

// Default error messages in Arabic and English
const getDefaultMessage = (type, fieldName, language = 'ar', param) => {
  const messages = {
    ar: {
      required: `${getFieldNameAr(fieldName)} مطلوب`,
      email: 'يرجى إدخال بريد إلكتروني صحيح',
      passwordMin: `كلمة المرور يجب أن تكون ${param} أحرف على الأقل`,
      phone: 'يرجى إدخال رقم هاتف سعودي صحيح',
      number: 'يرجى إدخال رقم صحيح',
      min: `القيمة يجب أن تكون ${param} على الأقل`,
      max: `القيمة يجب أن تكون ${param} على الأكثر`,
      minLength: `يجب أن يكون ${param} أحرف على الأقل`,
      maxLength: `يجب أن يكون ${param} أحرف على الأكثر`,
      url: 'يرجى إدخال رابط صحيح',
      date: 'يرجى إدخال تاريخ صحيح',
      pattern: 'تنسيق غير صحيح'
    },
    en: {
      required: `${fieldName} is required`,
      email: 'Please enter a valid email address',
      passwordMin: `Password must be at least ${param} characters`,
      phone: 'Please enter a valid Saudi phone number',
      number: 'Please enter a valid number',
      min: `Value must be at least ${param}`,
      max: `Value must be at most ${param}`,
      minLength: `Must be at least ${param} characters`,
      maxLength: `Must be at most ${param} characters`,
      url: 'Please enter a valid URL',
      date: 'Please enter a valid date',
      pattern: 'Invalid format'
    }
  };

  return messages[language][type] || messages.ar[type];
};

// Field name translations
const getFieldNameAr = (fieldName) => {
  const fieldNames = {
    firstName: 'الاسم الأول',
    lastName: 'اسم العائلة',
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    confirmPassword: 'تأكيد كلمة المرور',
    phone: 'رقم الهاتف',
    phoneNumber: 'رقم الهاتف',
    title: 'العنوان',
    description: 'الوصف',
    category: 'الفئة',
    price: 'السعر',
    subject: 'الموضوع',
    message: 'الرسالة',
    name: 'الاسم',
    bio: 'نبذة شخصية',
    specialization: 'التخصص',
    experience: 'سنوات الخبرة'
  };

  return fieldNames[fieldName] || fieldName;
};

// Common validation rules
export const validationRules = {
  required: { required: true },
  email: { type: 'email', required: true },
  password: { type: 'password', required: true, min: 6 },
  phone: { type: 'phone', required: true },
  name: { type: 'string', required: true, min: 2, max: 50 },
  title: { type: 'string', required: true, min: 5, max: 200 },
  description: { type: 'string', required: true, min: 10, max: 1000 },
  price: { type: 'number', required: true, min: 0 },
  rating: { type: 'number', required: true, min: 1, max: 5 },
  url: { type: 'url' },
  date: { type: 'date', required: true }
};

// Password confirmation validation
export const validatePasswordConfirmation = (password, confirmPassword) => {
  if (password !== confirmPassword) {
    return 'كلمات المرور غير متطابقة';
  }
  return null;
};

// File validation
export const validateFile = (file, options = {}) => {
  const { maxSize = 10 * 1024 * 1024, allowedTypes = [], required = false } = options;

  if (required && !file) {
    return 'الملف مطلوب';
  }

  if (!file) return null;

  if (file.size > maxSize) {
    const maxSizeMB = Math.round(maxSize / (1024 * 1024));
    return `حجم الملف يجب أن يكون أقل من ${maxSizeMB} ميجابايت`;
  }

  if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
    return 'نوع الملف غير مدعوم';
  }

  return null;
};

// Array validation
export const validateArray = (array, options = {}) => {
  const { minLength, maxLength, required = false } = options;

  if (required && (!array || array.length === 0)) {
    return 'هذا الحقل مطلوب';
  }

  if (!array || array.length === 0) return null;

  if (minLength && array.length < minLength) {
    return `يجب اختيار ${minLength} عناصر على الأقل`;
  }

  if (maxLength && array.length > maxLength) {
    return `يجب اختيار ${maxLength} عناصر على الأكثر`;
  }

  return null;
};