import React, { forwardRef } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';

const FormInput = forwardRef(({
  label,
  type = 'text',
  name,
  value,
  onChange,
  onBlur,
  placeholder,
  error,
  required = false,
  disabled = false,
  className = '',
  inputClassName = '',
  labelClassName = '',
  helperText,
  leftIcon,
  rightIcon,
  showPasswordToggle = false,
  rows = 3,
  options = [],
  multiple = false,
  accept,
  ...props
}, ref) => {
  const { language } = useTheme();
  const [showPassword, setShowPassword] = React.useState(false);

  const inputId = name || `input-${Math.random().toString(36).substr(2, 9)}`;
  const inputType = type === 'password' && showPassword ? 'text' : type;

  const baseInputClasses = `
    form-input w-full transition-colors duration-200
    ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}
    ${disabled ? 'bg-gray-100 dark:bg-gray-700 cursor-not-allowed' : ''}
    ${leftIcon ? 'pl-10 rtl:pl-3 rtl:pr-10' : ''}
    ${rightIcon || (type === 'password' && showPasswordToggle) ? 'pr-10 rtl:pr-3 rtl:pl-10' : ''}
    ${inputClassName}
  `;

  const renderInput = () => {
    switch (type) {
      case 'textarea':
        return (
          <textarea
            ref={ref}
            id={inputId}
            name={name}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            rows={rows}
            className={`${baseInputClasses} resize-none`}
            {...props}
          />
        );

      case 'select':
        return (
          <select
            ref={ref}
            id={inputId}
            name={name}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            required={required}
            disabled={disabled}
            multiple={multiple}
            className={`${baseInputClasses} form-select`}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option 
                key={typeof option === 'object' ? option.value : option} 
                value={typeof option === 'object' ? option.value : option}
              >
                {typeof option === 'object' ? option.label : option}
              </option>
            ))}
          </select>
        );

      case 'file':
        return (
          <input
            ref={ref}
            type="file"
            id={inputId}
            name={name}
            onChange={onChange}
            onBlur={onBlur}
            required={required}
            disabled={disabled}
            accept={accept}
            multiple={multiple}
            className={`
              ${baseInputClasses} file:mr-4 rtl:file:mr-0 rtl:file:ml-4 file:py-2 file:px-4
              file:rounded-lg file:border-0 file:text-sm file:font-medium
              file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100
              dark:file:bg-primary-900 dark:file:text-primary-300
            `}
            {...props}
          />
        );

      default:
        return (
          <input
            ref={ref}
            type={inputType}
            id={inputId}
            name={name}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            className={baseInputClasses}
            {...props}
          />
        );
    }
  };

  return (
    <div className={`space-y-1 ${className}`}>
      {/* Label */}
      {label && (
        <label 
          htmlFor={inputId}
          className={`form-label ${required ? 'after:content-["*"] after:text-red-500 after:ml-1 rtl:after:ml-0 rtl:after:mr-1' : ''} ${labelClassName}`}
        >
          {label}
        </label>
      )}

      {/* Input Container */}
      <div className="relative">
        {/* Left Icon */}
        {leftIcon && (
          <div className="absolute inset-y-0 left-0 rtl:left-auto rtl:right-0 pl-3 rtl:pl-0 rtl:pr-3 flex items-center pointer-events-none">
            <div className="text-gray-400">
              {leftIcon}
            </div>
          </div>
        )}

        {/* Input */}
        {renderInput()}

        {/* Right Icon / Password Toggle */}
        {(rightIcon || (type === 'password' && showPasswordToggle)) && (
          <div className="absolute inset-y-0 right-0 rtl:right-auto rtl:left-0 pr-3 rtl:pr-0 rtl:pl-3 flex items-center">
            {type === 'password' && showPasswordToggle ? (
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 focus:outline-none"
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeSlashIcon className="w-5 h-5" />
                ) : (
                  <EyeIcon className="w-5 h-5" />
                )}
              </button>
            ) : (
              <div className="text-gray-400 pointer-events-none">
                {rightIcon}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Helper Text */}
      {helperText && !error && (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {helperText}
        </p>
      )}

      {/* Error Message */}
      {error && (
        <p className="form-error">
          {error}
        </p>
      )}
    </div>
  );
});

FormInput.displayName = 'FormInput';

// Specialized input components
export const SearchInput = ({ onSearch, placeholder, className, ...props }) => {
  const { language } = useTheme();
  const [searchTerm, setSearchTerm] = React.useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(searchTerm);
  };

  return (
    <form onSubmit={handleSubmit} className={className}>
      <FormInput
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder={placeholder || (language === 'ar' ? 'البحث...' : 'Search...')}
        leftIcon={
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        }
        {...props}
      />
    </form>
  );
};

export const PhoneInput = ({ value, onChange, ...props }) => {
  const { language } = useTheme();

  const formatPhoneNumber = (phone) => {
    // Remove all non-digits
    const cleaned = phone.replace(/\D/g, '');
    
    // Format Saudi phone number
    if (cleaned.startsWith('966')) {
      return `+${cleaned}`;
    } else if (cleaned.startsWith('05')) {
      return `+966${cleaned.substring(1)}`;
    } else if (cleaned.startsWith('5') && cleaned.length === 9) {
      return `+966${cleaned}`;
    }
    
    return phone;
  };

  const handleChange = (e) => {
    const formatted = formatPhoneNumber(e.target.value);
    onChange({ ...e, target: { ...e.target, value: formatted } });
  };

  return (
    <FormInput
      type="tel"
      value={value}
      onChange={handleChange}
      placeholder={language === 'ar' ? '+966 5X XXX XXXX' : '+966 5X XXX XXXX'}
      leftIcon={
        <span className="text-sm font-medium">🇸🇦</span>
      }
      {...props}
    />
  );
};

export default FormInput;