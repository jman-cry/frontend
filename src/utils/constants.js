// Application constants with Arabic and English support

// User roles
export const USER_ROLES = {
  ADMIN: 'admin',
  TEACHER: 'teacher',
  STUDENT: 'student'
};

// Role labels
export const ROLE_LABELS = {
  ar: {
    [USER_ROLES.ADMIN]: 'مدير',
    [USER_ROLES.TEACHER]: 'معلم',
    [USER_ROLES.STUDENT]: 'طالب'
  },
  en: {
    [USER_ROLES.ADMIN]: 'Admin',
    [USER_ROLES.TEACHER]: 'Teacher',
    [USER_ROLES.STUDENT]: 'Student'
  }
};

// Project categories
export const PROJECT_CATEGORIES = [
  'Computer Science',
  'Engineering',
  'Business',
  'Medicine',
  'Arts',
  'Other'
];

export const PROJECT_CATEGORY_LABELS = {
  ar: {
    'Computer Science': 'علوم الحاسوب',
    'Engineering': 'الهندسة',
    'Business': 'الأعمال',
    'Medicine': 'الطب',
    'Arts': 'الفنون',
    'Other': 'أخرى'
  },
  en: {
    'Computer Science': 'Computer Science',
    'Engineering': 'Engineering',
    'Business': 'Business',
    'Medicine': 'Medicine',
    'Arts': 'Arts',
    'Other': 'Other'
  }
};

// Project difficulty levels
export const DIFFICULTY_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export const DIFFICULTY_LABELS = {
  ar: {
    'Beginner': 'مبتدئ',
    'Intermediate': 'متوسط',
    'Advanced': 'متقدم'
  },
  en: {
    'Beginner': 'Beginner',
    'Intermediate': 'Intermediate',
    'Advanced': 'Advanced'
  }
};

// Payment types
export const PAYMENT_TYPES = {
  ONE_TO_ONE_POINTS: 'one_to_one_points',
  COURSE_SESSION: 'course_session',
  GROUP_POINTS: 'group_points',
  TEACHER_PAYOUT: 'teacher_payout',
  TEACHER_EARNING_FROM_CALL: 'teacher_earning_from_call'
};

export const PAYMENT_TYPE_LABELS = {
  ar: {
    [PAYMENT_TYPES.ONE_TO_ONE_POINTS]: 'نقاط المكالمات الفردية',
    [PAYMENT_TYPES.COURSE_SESSION]: 'تسجيل في جلسة',
    [PAYMENT_TYPES.GROUP_POINTS]: 'نقاط المكالمات الجماعية',
    [PAYMENT_TYPES.TEACHER_PAYOUT]: 'دفع للمعلم',
    [PAYMENT_TYPES.TEACHER_EARNING_FROM_CALL]: 'أرباح من المكالمة'
  },
  en: {
    [PAYMENT_TYPES.COURSE_SESSION]: 'Course Session Enrollment',
    [PAYMENT_TYPES.ONE_TO_ONE_POINTS]: 'One-to-One Points',
    [PAYMENT_TYPES.GROUP_POINTS]: 'Group Points',
    [PAYMENT_TYPES.TEACHER_PAYOUT]: 'Teacher Payout',
    [PAYMENT_TYPES.TEACHER_EARNING_FROM_CALL]: 'Call Earnings'
  }
};

// Payment status
export const PAYMENT_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
  REFUNDED: 'refunded',
  CANCELLED: 'cancelled'
};

export const PAYMENT_STATUS_LABELS = {
  ar: {
    [PAYMENT_STATUS.PENDING]: 'قيد الانتظار',
    [PAYMENT_STATUS.COMPLETED]: 'مكتمل',
    [PAYMENT_STATUS.FAILED]: 'فشل',
    [PAYMENT_STATUS.REFUNDED]: 'مسترد',
    [PAYMENT_STATUS.CANCELLED]: 'ملغي'
  },
  en: {
    [PAYMENT_STATUS.PENDING]: 'Pending',
    [PAYMENT_STATUS.COMPLETED]: 'Completed',
    [PAYMENT_STATUS.FAILED]: 'Failed',
    [PAYMENT_STATUS.REFUNDED]: 'Refunded',
    [PAYMENT_STATUS.CANCELLED]: 'Cancelled'
  }
};

// Video call types
export const CALL_TYPES = {
  ONE_TO_ONE: 'one-to-one',
  GROUP: 'group'
};

export const CALL_TYPE_LABELS = {
  ar: {
    [CALL_TYPES.ONE_TO_ONE]: 'مكالمة فردية',
    [CALL_TYPES.GROUP]: 'مكالمة جماعية'
  },
  en: {
    [CALL_TYPES.ONE_TO_ONE]: 'One-to-One',
    [CALL_TYPES.GROUP]: 'Group Call'
  }
};

// Video call status
export const CALL_STATUS = {
  SCHEDULED: 'scheduled',
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  ONGOING: 'ongoing',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

export const CALL_STATUS_LABELS = {
  ar: {
    [CALL_STATUS.SCHEDULED]: 'مجدولة',
    [CALL_STATUS.PENDING]: 'قيد الانتظار',
    [CALL_STATUS.ACCEPTED]: 'مقبولة',
    [CALL_STATUS.REJECTED]: 'مرفوضة',
    [CALL_STATUS.ONGOING]: 'جارية',
    [CALL_STATUS.COMPLETED]: 'مكتملة',
    [CALL_STATUS.CANCELLED]: 'ملغية'
  },
  en: {
    [CALL_STATUS.SCHEDULED]: 'Scheduled',
    [CALL_STATUS.PENDING]: 'Pending',
    [CALL_STATUS.ACCEPTED]: 'Accepted',
    [CALL_STATUS.REJECTED]: 'Rejected',
    [CALL_STATUS.ONGOING]: 'Ongoing',
    [CALL_STATUS.COMPLETED]: 'Completed',
    [CALL_STATUS.CANCELLED]: 'Cancelled'
  }
};

// Notification types
export const NOTIFICATION_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info'
};

// File types

export const ALLOWED_DOCUMENT_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];

// File size limits (in bytes)
export const FILE_SIZE_LIMITS = {
  DOCUMENT: 10 * 1024 * 1024 // 10MB
};

// Pagination
export const PAGINATION_LIMITS = {
  PROJECTS: 12,
  USERS: 10,
  CALLS: 10,
  PAYMENTS: 15
};

// Pricing (in SAR)
export const PRICING = {
  PROJECT_PRICE: 2500,
  TEACHER_SHARE: 1000,
  ONE_TO_ONE_POINT_PRICE: 150,
  GROUP_POINT_PRICE: 100,
  TEACHER_CALL_SHARE: 0.4 // 40%
};

// Rating scale
export const RATING_SCALE = {
  MIN: 1,
  MAX: 5
};

// Languages
export const LANGUAGES = {
  AR: 'ar',
  EN: 'en'
};

export const LANGUAGE_LABELS = {
  ar: 'العربية',
  en: 'English'
};

// Saudi Arabian regions (for potential future use)
export const SAUDI_REGIONS = {
  ar: [
    'الرياض',
    'مكة المكرمة',
    'المدينة المنورة',
    'القصيم',
    'المنطقة الشرقية',
    'عسير',
    'تبوك',
    'حائل',
    'الحدود الشمالية',
    'جازان',
    'نجران',
    'الباحة',
    'الجوف'
  ],
  en: [
    'Riyadh',
    'Makkah',
    'Madinah',
    'Qassim',
    'Eastern Province',
    'Asir',
    'Tabuk',
    'Hail',
    'Northern Borders',
    'Jazan',
    'Najran',
    'Al Bahah',
    'Al Jouf'
  ]
};

// Common UI text
export const UI_TEXT = {
  ar: {
    // Common actions
    save: 'حفظ',
    cancel: 'إلغاء',
    delete: 'حذف',
    edit: 'تعديل',
    view: 'عرض',
    add: 'إضافة',
    create: 'إنشاء',
    update: 'تحديث',
    submit: 'إرسال',
    search: 'بحث',
    filter: 'تصفية',
    sort: 'ترتيب',
    loading: 'جاري التحميل...',
    noData: 'لا توجد بيانات',
    error: 'خطأ',
    success: 'نجح',
    warning: 'تحذير',
    info: 'معلومات',
    
    // Navigation
    home: 'الرئيسية',
    dashboard: 'لوحة التحكم',
    projects: 'المشاريع',
    calls: 'المكالمات',
    profile: 'الملف الشخصي',
    settings: 'الإعدادات',
    logout: 'تسجيل الخروج',
    
    // Forms
    firstName: 'الاسم الأول',
    lastName: 'اسم العائلة',
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    confirmPassword: 'تأكيد كلمة المرور',
    phone: 'رقم الهاتف',
    title: 'العنوان',
    description: 'الوصف',
    category: 'الفئة',
    price: 'السعر',
    
    // Status
    active: 'نشط',
    inactive: 'غير نشط',
    approved: 'موافق عليه',
    pending: 'قيد الانتظار',
    rejected: 'مرفوض'
  },
  en: {
    // Common actions
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    view: 'View',
    add: 'Add',
    create: 'Create',
    update: 'Update',
    submit: 'Submit',
    search: 'Search',
    filter: 'Filter',
    sort: 'Sort',
    loading: 'Loading...',
    noData: 'No data available',
    error: 'Error',
    success: 'Success',
    warning: 'Warning',
    info: 'Information',
    
    // Navigation
    home: 'Home',
    dashboard: 'Dashboard',
    projects: 'Projects',
    calls: 'Calls',
    profile: 'Profile',
    settings: 'Settings',
    logout: 'Logout',
    
    // Forms
    firstName: 'First Name',
    lastName: 'Last Name',
    email: 'Email',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    phone: 'Phone Number',
    title: 'Title',
    description: 'Description',
    category: 'Category',
    price: 'Price',
    
    // Status
    active: 'Active',
    inactive: 'Inactive',
    approved: 'Approved',
    pending: 'Pending',
    rejected: 'Rejected'
  }
};

// API endpoints
export const API_ENDPOINTS = {
  AUTH: '/auth',
  ADMIN: '/admin',
  TEACHER: '/teacher',
  STUDENT: '/student',
  PAYMENTS: '/payments',
  VIDEO_CALLS: '/video-calls'
};

// Local storage keys
export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER: 'user',
  THEME: 'theme',
  LANGUAGE: 'language'
};

// Default values
export const DEFAULTS = {
  LANGUAGE: 'ar',
  THEME: 'light',
  PAGINATION_LIMIT: 10,
  DEBOUNCE_DELAY: 300
};

// Validation patterns
export const VALIDATION_PATTERNS = {
  SAUDI_PHONE: /^(\+966|0)?5[0-9]{8}$/,
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  URL: /^https?:\/\/.+/
};

// Error codes
export const ERROR_CODES = {
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  VALIDATION_ERROR: 422,
  SERVER_ERROR: 500
};

// Success messages
export const SUCCESS_MESSAGES = {
  ar: {
    LOGIN: 'تم تسجيل الدخول بنجاح',
    REGISTER: 'تم إنشاء الحساب بنجاح',
    UPDATE_PROFILE: 'تم تحديث الملف الشخصي بنجاح',
    CREATE_PROJECT: 'تم إنشاء المشروع بنجاح',
    UPDATE_PROJECT: 'تم تحديث المشروع بنجاح',
    DELETE_PROJECT: 'تم حذف المشروع بنجاح',
    PURCHASE_SUCCESS: 'تم الشراء بنجاح',
    CALL_SCHEDULED: 'تم جدولة المكالمة بنجاح'
  },
  en: {
    LOGIN: 'Login successful',
    REGISTER: 'Account created successfully',
    UPDATE_PROFILE: 'Profile updated successfully',
    CREATE_PROJECT: 'Project created successfully',
    UPDATE_PROJECT: 'Project updated successfully',
    DELETE_PROJECT: 'Project deleted successfully',
    PURCHASE_SUCCESS: 'Purchase completed successfully',
    CALL_SCHEDULED: 'Call scheduled successfully'
  }
};

// Error messages
export const ERROR_MESSAGES = {
  ar: {
    NETWORK_ERROR: 'خطأ في الاتصال بالشبكة',
    UNAUTHORIZED: 'غير مصرح لك بالوصول',
    FORBIDDEN: 'ممنوع الوصول',
    NOT_FOUND: 'الصفحة غير موجودة',
    SERVER_ERROR: 'خطأ في الخادم',
    VALIDATION_ERROR: 'خطأ في البيانات المدخلة',
    PAYMENT_FAILED: 'فشل في عملية الدفع',
    FILE_TOO_LARGE: 'حجم الملف كبير جداً',
    INVALID_FILE_TYPE: 'نوع الملف غير مدعوم'
  },
  en: {
    NETWORK_ERROR: 'Network connection error',
    UNAUTHORIZED: 'Unauthorized access',
    FORBIDDEN: 'Access forbidden',
    NOT_FOUND: 'Page not found',
    SERVER_ERROR: 'Server error',
    VALIDATION_ERROR: 'Validation error',
    PAYMENT_FAILED: 'Payment failed',
    FILE_TOO_LARGE: 'File size too large',
    INVALID_FILE_TYPE: 'Invalid file type'
  }
};