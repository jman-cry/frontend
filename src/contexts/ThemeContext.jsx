import React, { createContext, useContext, useReducer, useEffect } from 'react';

const ThemeContext = createContext();

const initialState = {
  isDarkMode: false,
  language: 'ar', // Default to Arabic
  direction: 'rtl', // Right-to-left for Arabic
};

const themeReducer = (state, action) => {
  switch (action.type) {
    case 'TOGGLE_DARK_MODE':
      return {
        ...state,
        isDarkMode: !state.isDarkMode,
      };
    case 'SET_LANGUAGE':
      return {
        ...state,
        language: action.payload,
        direction: action.payload === 'ar' ? 'rtl' : 'ltr',
      };
    case 'INITIALIZE_THEME':
      return {
        ...state,
        ...action.payload,
      };
    default:
      return state;
  }
};

export const ThemeProvider = ({ children }) => {
  const [state, dispatch] = useReducer(themeReducer, initialState);

  // Initialize theme from localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const savedLanguage = localStorage.getItem('language');
    
    if (savedTheme || savedLanguage) {
      dispatch({
        type: 'INITIALIZE_THEME',
        payload: {
          isDarkMode: savedTheme === 'dark',
          language: savedLanguage || 'ar',
          direction: (savedLanguage || 'ar') === 'ar' ? 'rtl' : 'ltr',
        },
      });
    }
  }, []);

  // Update document attributes when theme changes
  useEffect(() => {
    document.documentElement.setAttribute('dir', state.direction);
    document.documentElement.setAttribute('lang', state.language);
    document.documentElement.classList.toggle('dark', state.isDarkMode);
    
    // Save to localStorage
    localStorage.setItem('theme', state.isDarkMode ? 'dark' : 'light');
    localStorage.setItem('language', state.language);
  }, [state.isDarkMode, state.language, state.direction]);

  const toggleDarkMode = () => {
    dispatch({ type: 'TOGGLE_DARK_MODE' });
  };

  const setLanguage = (language) => {
    dispatch({ type: 'SET_LANGUAGE', payload: language });
  };

  const value = {
    ...state,
    toggleDarkMode,
    setLanguage,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};