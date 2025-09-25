import React from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon
} from '@heroicons/react/24/outline';

const Pagination = ({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  showInfo = true,
  showFirstLast = true,
  maxVisiblePages = 5,
  className = ''
}) => {
  const { language, direction } = useTheme();

  if (totalPages <= 1) return null;

  const getVisiblePages = () => {
    const pages = [];
    const half = Math.floor(maxVisiblePages / 2);
    let start = Math.max(1, currentPage - half);
    let end = Math.min(totalPages, start + maxVisiblePages - 1);

    if (end - start + 1 < maxVisiblePages) {
      start = Math.max(1, end - maxVisiblePages + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  };

  const visiblePages = getVisiblePages();
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  const PaginationButton = ({ onClick, disabled, children, isActive = false, className: btnClassName = '' }) => (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        relative inline-flex items-center px-3 py-2 text-sm font-medium transition-colors duration-200
        border border-gray-300 dark:border-gray-600
        ${isActive
          ? 'z-10 bg-primary-50 border-primary-500 text-primary-600 dark:bg-primary-900 dark:text-primary-300'
          : disabled
            ? 'bg-gray-50 text-gray-400 cursor-not-allowed dark:bg-gray-800 dark:text-gray-600'
            : 'bg-white text-gray-500 hover:bg-gray-50 hover:text-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
        }
        ${btnClassName}
      `}
    >
      {children}
    </button>
  );

  return (
    <div className={`flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0 ${className}`}>
      {/* Info */}
      {showInfo && (
        <div className="text-sm text-gray-700 dark:text-gray-300">
          {language === 'ar' ? (
            <>
              عرض <span className="font-medium">{startItem}</span> إلى{' '}
              <span className="font-medium">{endItem}</span> من{' '}
              <span className="font-medium">{totalItems}</span> نتيجة
            </>
          ) : (
            <>
              Showing <span className="font-medium">{startItem}</span> to{' '}
              <span className="font-medium">{endItem}</span> of{' '}
              <span className="font-medium">{totalItems}</span> results
            </>
          )}
        </div>
      )}

      {/* Pagination Controls */}
      <div className="flex items-center">
        <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px rtl:space-x-reverse" aria-label="Pagination">
          {/* First Page */}
          {showFirstLast && currentPage > 1 && (
            <PaginationButton
              onClick={() => onPageChange(1)}
              className="rounded-l-md rtl:rounded-l-none rtl:rounded-r-md"
            >
              <span className="sr-only">
                {language === 'ar' ? 'الصفحة الأولى' : 'First page'}
              </span>
              {direction === 'rtl' ? (
                <ChevronDoubleRightIcon className="h-5 w-5" />
              ) : (
                <ChevronDoubleLeftIcon className="h-5 w-5" />
              )}
            </PaginationButton>
          )}

          {/* Previous Page */}
          <PaginationButton
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className={!showFirstLast || currentPage === 1 ? 'rounded-l-md rtl:rounded-l-none rtl:rounded-r-md' : ''}
          >
            <span className="sr-only">
              {language === 'ar' ? 'الصفحة السابقة' : 'Previous page'}
            </span>
            {direction === 'rtl' ? (
              <ChevronRightIcon className="h-5 w-5" />
            ) : (
              <ChevronLeftIcon className="h-5 w-5" />
            )}
          </PaginationButton>

          {/* Page Numbers */}
          {visiblePages.map((page) => (
            <PaginationButton
              key={page}
              onClick={() => onPageChange(page)}
              isActive={page === currentPage}
            >
              {page}
            </PaginationButton>
          ))}

          {/* Next Page */}
          <PaginationButton
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className={!showFirstLast || currentPage === totalPages ? 'rounded-r-md rtl:rounded-r-none rtl:rounded-l-md' : ''}
          >
            <span className="sr-only">
              {language === 'ar' ? 'الصفحة التالية' : 'Next page'}
            </span>
            {direction === 'rtl' ? (
              <ChevronLeftIcon className="h-5 w-5" />
            ) : (
              <ChevronRightIcon className="h-5 w-5" />
            )}
          </PaginationButton>

          {/* Last Page */}
          {showFirstLast && currentPage < totalPages && (
            <PaginationButton
              onClick={() => onPageChange(totalPages)}
              className="rounded-r-md rtl:rounded-r-none rtl:rounded-l-md"
            >
              <span className="sr-only">
                {language === 'ar' ? 'الصفحة الأخيرة' : 'Last page'}
              </span>
              {direction === 'rtl' ? (
                <ChevronDoubleLeftIcon className="h-5 w-5" />
              ) : (
                <ChevronDoubleRightIcon className="h-5 w-5" />
              )}
            </PaginationButton>
          )}
        </nav>
      </div>
    </div>
  );
};

// Simple pagination for mobile
export const SimplePagination = ({ currentPage, totalPages, onPageChange, className = '' }) => {
  const { language, direction } = useTheme();

  if (totalPages <= 1) return null;

  return (
    <div className={`flex items-center justify-between ${className}`}>
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="btn-outline btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {direction === 'rtl' ? (
          <ChevronRightIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
        ) : (
          <ChevronLeftIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
        )}
        {language === 'ar' ? 'السابق' : 'Previous'}
      </button>

      <span className="text-sm text-gray-600 dark:text-gray-400">
        {language === 'ar' ? (
          <>صفحة {currentPage} من {totalPages}</>
        ) : (
          <>Page {currentPage} of {totalPages}</>
        )}
      </span>

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="btn-outline btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {language === 'ar' ? 'التالي' : 'Next'}
        {direction === 'rtl' ? (
          <ChevronLeftIcon className="w-4 h-4 ml-1 rtl:ml-0 rtl:mr-1" />
        ) : (
          <ChevronRightIcon className="w-4 h-4 ml-1 rtl:ml-0 rtl:mr-1" />
        )}
      </button>
    </div>
  );
};

export default Pagination;