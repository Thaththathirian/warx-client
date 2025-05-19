
import { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import axios from 'axios';

export const useProtectedRoute = () => {
  const { isAuthenticated, isLoading, checkAuth, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const authChecked = useRef(false);
  const logoutInProgress = useRef(false);

  // Setup axios defaults and interceptors only once
  useEffect(() => {
    // Set axios defaults
    axios.defaults.withCredentials = true;
    
    // Handle unauthorized API responses
    const interceptor = axios.interceptors.response.use(
      response => response,
      error => {
        // If we get a 401 Unauthorized and not already logging out, log out automatically
        if (error?.response?.status === 401 && !logoutInProgress.current) {
          logoutInProgress.current = true;
          logout().then(() => {
            navigate('/login', { replace: true });
            // Reset logout flag after redirect completes
            setTimeout(() => {
              logoutInProgress.current = false;
            }, 100);
          });
        }
        return Promise.reject(error);
      }
    );

    // Clean up interceptor on unmount
    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, [logout, navigate]);

  // Clean up request cache if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      // Cancel all pending network requests
      const controller = new AbortController();
      controller.abort('User not authenticated');
    }
  }, [isAuthenticated]);

  // Verify authentication on mount and route changes
  useEffect(() => {
    const verifyAuth = async () => {
      // Skip auth check for public routes or if already checked
      if (location.pathname === '/login' || authChecked.current) {
        setIsInitialLoading(false);
        return;
      }
      
      try {
        const isValid = await checkAuth();
        
        // If we're not authenticated and not on the login page, redirect
        if (!isValid && location.pathname !== '/login') {
          navigate('/login', { replace: true });
        }
        
        // Mark that we've checked auth for this session
        authChecked.current = true;
        setIsInitialLoading(false);
      } catch (error) {
        // Handle authentication error - log out and redirect
        authChecked.current = false; // Reset so we can try again later if needed
        logout().then(() => {
          navigate('/login', { replace: true });
          setIsInitialLoading(false);
        });
      }
    };

    verifyAuth();
  }, [checkAuth, location.pathname, logout, navigate]);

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
