import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import io from 'socket.io-client';

export const useSocket = (namespace = '') => {
  const { user, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState(null);
  const socketRef = useRef(null);

  useEffect(() => {
    if (isAuthenticated && user) {
      const token = localStorage.getItem('token');
      if (token) {
        console.log(`🔌 Initializing Socket.IO connection${namespace ? ` for ${namespace}` : ''}`);
        
        const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
        const fullUrl = namespace ? `${socketUrl}/${namespace}` : socketUrl;
        
        const socketInstance = io(fullUrl, {
          auth: { token },
          transports: ['websocket', 'polling'],
        });

        socketRef.current = socketInstance;

        socketInstance.on('connect', () => {
          console.log(`✅ Socket connected${namespace ? ` to ${namespace}` : ''}:`, socketInstance.id);
          setSocket(socketInstance);
          setIsConnected(true);
          setError(null);
        });

        socketInstance.on('disconnect', (reason) => {
          console.log(`🔌 Socket disconnected${namespace ? ` from ${namespace}` : ''}:`, reason);
          setIsConnected(false);
        });

        socketInstance.on('connect_error', (error) => {
          console.error(`❌ Socket connection error${namespace ? ` for ${namespace}` : ''}:`, error);
          setError(error);
          setIsConnected(false);
        });

        // Cleanup function
        return () => {
          console.log(`🧹 Cleaning up Socket.IO connection${namespace ? ` for ${namespace}` : ''}`);
          socketInstance.disconnect();
          setSocket(null);
          setIsConnected(false);
          socketRef.current = null;
        };
      }
    }
  }, [isAuthenticated, user, namespace]);

  const emit = (event, data) => {
    if (socket && isConnected) {
      socket.emit(event, data);
    } else {
      console.warn('Socket not connected, cannot emit event:', event);
    }
  };

  const on = (event, callback) => {
    if (socket) {
      socket.on(event, callback);
      return () => socket.off(event, callback);
    }
  };

  const off = (event, callback) => {
    if (socket) {
      socket.off(event, callback);
    }
  };

  return {
    socket,
    isConnected,
    error,
    emit,
    on,
    off,
  };
};

export const useNotificationSocket = () => {
  return useSocket('notifications');
};

export const useCallSocket = () => {
  return useSocket('calls');
};

export const useChatSocket = () => {
  return useSocket('chat');
};