import { useAuth as useAuthContext } from '../contexts/AuthContext';

// Re-export the useAuth hook from AuthContext for convenience
export const useAuth = useAuthContext;

// Additional auth-related hooks can be added here
export const useRequireAuth = (redirectTo = '/login') => {
  const { isAuthenticated, isLoading } = useAuthContext();
  
  React.useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      window.location.href = redirectTo;
    }
  }, [isAuthenticated, isLoading, redirectTo]);

  return { isAuthenticated, isLoading };
};

export const useRequireRole = (requiredRole, redirectTo = '/') => {
  const { user, isAuthenticated, isLoading } = useAuthContext();
  
  React.useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== requiredRole)) {
      window.location.href = redirectTo;
    }
  }, [user, isAuthenticated, isLoading, requiredRole, redirectTo]);

  return { hasAccess: isAuthenticated && user?.role === requiredRole, isLoading };
};