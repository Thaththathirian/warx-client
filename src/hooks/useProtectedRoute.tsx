
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import axios from 'axios';

export const useProtectedRoute = () => {
  const { isAuthenticated, isLoading, checkAuth, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  // Setup axios defaults
  useEffect(() => {
    axios.defaults.withCredentials = true;
  }, []);

  // Handle unauthorized API responses
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      response => response,
      error => {
        // If we get a 401 Unauthorized, log out automatically
        if (error?.response?.status === 401) {
          logout();
          navigate('/login', { replace: true });
        }
        return Promise.reject(error);
      }
    );

    return () => {
      // Clean up interceptor on unmount
      axios.interceptors.response.eject(interceptor);
    };
  }, [logout, navigate]);

  // Verify authentication on mount and route changes
  useEffect(() => {
    const verifyAuth = async () => {
      try {
        const isValid = await checkAuth();
        
        // If we're not authenticated and not on the login page, redirect
        if (!isValid && location.pathname !== '/login') {
          navigate('/login', { replace: true });
        }
        
        setIsInitialLoading(false);
      } catch (error) {
        logout();
        navigate('/login', { replace: true });
        setIsInitialLoading(false);
      }
    };

    verifyAuth();
  }, [checkAuth, isAuthenticated, navigate, location.pathname, logout]);

  // Effect to redirect if authentication status changes
  useEffect(() => {
    if (!isInitialLoading && !isLoading) {
      if (!isAuthenticated && location.pathname !== '/login') {
        // Clear any cached data
        sessionStorage.clear();
        navigate('/login', { replace: true });
      } else if (isAuthenticated && location.pathname === '/login') {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [isAuthenticated, isLoading, navigate, location.pathname, isInitialLoading]);

  return { 
    isLoading: isInitialLoading || isLoading, 
    isAuthenticated 
  };
};
