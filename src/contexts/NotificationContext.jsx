import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { useAuth } from './AuthContext';
import io from 'socket.io-client';

const NotificationContext = createContext();

const initialState = {
  notifications: [],
  socket: null,
  isConnected: false,
};

const notificationReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [
          ...state.notifications,
          {
            id: Date.now() + Math.random(),
            ...action.payload,
            timestamp: new Date(),
          },
        ],
      };
    case 'REMOVE_NOTIFICATION':
      return {
        ...state,
        notifications: state.notifications.filter(
          (notification) => notification.id !== action.payload
        ),
      };
    case 'CLEAR_ALL_NOTIFICATIONS':
      return {
        ...state,
        notifications: [],
      };
    case 'SET_SOCKET':
      return {
        ...state,
        socket: action.payload,
      };
    case 'SET_CONNECTION_STATUS':
      return {
        ...state,
        isConnected: action.payload,
      };
    case 'ADD_LIVE_NOTIFICATION':
      return {
        ...state,
        notifications: [
          {
            id: action.payload.id || Date.now() + Math.random(),
            type: 'info',
            duration: 5000,
            ...action.payload,
            isLive: true,
          },
          ...state.notifications,
        ],
      };
    default:
      return state;
  }
};

export const NotificationProvider = ({ children }) => {
  const [state, dispatch] = useReducer(notificationReducer, initialState);
  const { user, isAuthenticated } = useAuth();

  // Initialize Socket.IO connection for notifications
  React.useEffect(() => {
    if (isAuthenticated && user) {
      const token = localStorage.getItem('token');
      if (token) {
        console.log('🔔 Initializing notification socket connection');
        
        const socket = io(
          import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000',
          {
            auth: { token },
            transports: ['websocket', 'polling'],
          }
        );

        socket.on('connect', () => {
          console.log('✅ Notification socket connected:', socket.id);
          dispatch({ type: 'SET_SOCKET', payload: socket });
          dispatch({ type: 'SET_CONNECTION_STATUS', payload: true });
        });

        socket.on('disconnect', () => {
          console.log('🔌 Notification socket disconnected');
          dispatch({ type: 'SET_CONNECTION_STATUS', payload: false });
        });

        socket.on('connect_error', (error) => {
          console.error('❌ Notification socket connection error:', error);
          dispatch({ type: 'SET_CONNECTION_STATUS', payload: false });
        });

        // Listen for live notifications
        socket.on('notification', (notification) => {
          console.log('🔔 Received live notification:', notification);
          dispatch({ type: 'ADD_LIVE_NOTIFICATION', payload: notification });
          
          // Auto-remove after duration
          if (notification.duration !== 0) {
            setTimeout(() => {
              dispatch({ type: 'REMOVE_NOTIFICATION', payload: notification.id });
            }, notification.duration || 5000);
          }
        });

        // Listen for user status updates
        socket.on('user_online', (data) => {
          console.log('👤 User came online:', data.userName);
        });

        socket.on('user_offline', (data) => {
          console.log('👤 User went offline:', data.userName);
        });

        // Cleanup function
        return () => {
          console.log('🧹 Cleaning up notification socket connection');
          socket.disconnect();
          dispatch({ type: 'SET_SOCKET', payload: null });
          dispatch({ type: 'SET_CONNECTION_STATUS', payload: false });
        };
      }
    }
  }, [isAuthenticated, user]);
  const addNotification = useCallback((notification) => {
    dispatch({
      type: 'ADD_NOTIFICATION',
      payload: {
        type: 'info', // default type
        duration: 3000, // default duration in ms
        ...notification,
      },
    });

    // Auto-remove notification after duration
    if (notification.duration !== 0) {
      setTimeout(() => {
        dispatch({
          type: 'REMOVE_NOTIFICATION',
          payload: notification.id || Date.now() + Math.random(),
        });
      }, notification.duration || 3000);
    }
  }, []);

  const removeNotification = useCallback((id) => {
    dispatch({
      type: 'REMOVE_NOTIFICATION',
      payload: id,
    });
  }, []);

  const clearAllNotifications = useCallback(() => {
    dispatch({ type: 'CLEAR_ALL_NOTIFICATIONS' });
  }, []);

  // Convenience methods for different notification types
  const showSuccess = useCallback((message, options = {}) => {
    addNotification({
      type: 'success',
      message,
      ...options,
    });
  }, [addNotification]);

  const showError = useCallback((message, options = {}) => {
    addNotification({
      type: 'error',
      message,
      duration: 4000, // Slightly longer duration for errors
      ...options,
    });
  }, [addNotification]);

  const showWarning = useCallback((message, options = {}) => {
    addNotification({
      type: 'warning',
      message,
      ...options,
    });
  }, [addNotification]);

  const showInfo = useCallback((message, options = {}) => {
    addNotification({
      type: 'info',
      message,
      ...options,
    });
  }, [addNotification]);

  const markNotificationAsRead = useCallback((notificationId) => {
    if (state.socket) {
      state.socket.emit('notification_read', notificationId);
    }
    removeNotification(notificationId);
  }, [state.socket, removeNotification]);
  const value = {
    notifications: state.notifications,
    socket: state.socket,
    isConnected: state.isConnected,
    addNotification,
    removeNotification,
    clearAllNotifications,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    markNotificationAsRead,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};