// Date formatting utilities with Arabic and English support
import { useTheme } from '../contexts/ThemeContext';

export const formatDate = (date, options = {}) => {
  if (!date) return '';
  
  const dateObj = new Date(date);
  const { language = 'ar', format = 'full' } = options;
  
  const formatOptions = {
    full: {
      ar: {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long'
      },
      en: {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long'
      }
    },
    short: {
      ar: {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      },
      en: {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      }
    },
    time: {
      ar: {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      },
      en: {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }
    },
    datetime: {
      ar: {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      },
      en: {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }
    }
  };

  const locale = language === 'ar' ? 'ar-SA' : 'en-US';
  const formatOption = formatOptions[format][language];

  return dateObj.toLocaleDateString(locale, formatOption);
};

export const formatTime = (date, language = 'ar') => {
  return formatDate(date, { language, format: 'time' });
};

export const formatDateTime = (date, language = 'ar') => {
  return formatDate(date, { language, format: 'datetime' });
};

export const formatRelativeTime = (date, language = 'ar') => {
  if (!date) return '';
  
  const now = new Date();
  const dateObj = new Date(date);
  const diffInSeconds = Math.floor((now - dateObj) / 1000);
  
  const intervals = {
    ar: {
      year: { single: 'سنة', plural: 'سنوات', value: 31536000 },
      month: { single: 'شهر', plural: 'أشهر', value: 2592000 },
      week: { single: 'أسبوع', plural: 'أسابيع', value: 604800 },
      day: { single: 'يوم', plural: 'أيام', value: 86400 },
      hour: { single: 'ساعة', plural: 'ساعات', value: 3600 },
      minute: { single: 'دقيقة', plural: 'دقائق', value: 60 },
      second: { single: 'ثانية', plural: 'ثوان', value: 1 }
    },
    en: {
      year: { single: 'year', plural: 'years', value: 31536000 },
      month: { single: 'month', plural: 'months', value: 2592000 },
      week: { single: 'week', plural: 'weeks', value: 604800 },
      day: { single: 'day', plural: 'days', value: 86400 },
      hour: { single: 'hour', plural: 'hours', value: 3600 },
      minute: { single: 'minute', plural: 'minutes', value: 60 },
      second: { single: 'second', plural: 'seconds', value: 1 }
    }
  };

  const timeIntervals = intervals[language];
  
  for (const [key, interval] of Object.entries(timeIntervals)) {
    const count = Math.floor(diffInSeconds / interval.value);
    if (count >= 1) {
      const unit = count === 1 ? interval.single : interval.plural;
      if (language === 'ar') {
        return `منذ ${count} ${unit}`;
      } else {
        return `${count} ${unit} ago`;
      }
    }
  }
  
  return language === 'ar' ? 'الآن' : 'now';
};

export const isToday = (date) => {
  const today = new Date();
  const dateObj = new Date(date);
  return dateObj.toDateString() === today.toDateString();
};

export const isYesterday = (date) => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const dateObj = new Date(date);
  return dateObj.toDateString() === yesterday.toDateString();
};

export const formatDateRange = (startDate, endDate, language = 'ar') => {
  if (!startDate || !endDate) return '';
  
  const start = formatDate(startDate, { language, format: 'short' });
  const end = formatDate(endDate, { language, format: 'short' });
  
  const separator = language === 'ar' ? ' إلى ' : ' to ';
  return `${start}${separator}${end}`;
};

export const getArabicDayName = (date) => {
  const days = [
    'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 
    'الخميس', 'الجمعة', 'السبت'
  ];
  return days[new Date(date).getDay()];
};

export const getArabicMonthName = (date) => {
  const months = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ];
  return months[new Date(date).getMonth()];
};

export const formatDuration = (minutes, language = 'ar') => {
  if (!minutes) return '';
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  if (language === 'ar') {
    if (hours > 0) {
      return `${hours} ساعة${remainingMinutes > 0 ? ` و ${remainingMinutes} دقيقة` : ''}`;
    }
    return `${remainingMinutes} دقيقة`;
  } else {
    if (hours > 0) {
      return `${hours}h${remainingMinutes > 0 ? ` ${remainingMinutes}m` : ''}`;
    }
    return `${remainingMinutes}m`;
  }
};