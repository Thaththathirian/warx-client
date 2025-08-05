
import { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import axios from 'axios';
import { toast } from 'sonner';

export const useProtectedRoute = () => {
  const { isAuthenticated, isLoading, checkAuth, logout, sessionData } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const authChecked = useRef(false);
  const logoutInProgress = useRef(false);
  const consecutiveAuthFailures = useRef(0);
  const lastAuthCheck = useRef(0);

  // Setup axios defaults and interceptors only once
  useEffect(() => {
    // Set axios defaults
    axios.defaults.withCredentials = true;
    
    // Handle unauthorized API responses with more lenient logic
    const interceptor = axios.interceptors.response.use(
      response => response,
      error => {
        // Only logout on 401 if we're not already logging out and have had multiple consecutive failures
        if (error?.response?.status === 401 && !logoutInProgress.current) {
          consecutiveAuthFailures.current++;
          
          // Only logout after 3 consecutive 401 failures to prevent premature logout
          if (consecutiveAuthFailures.current >= 3) {
            logoutInProgress.current = true;
            
            console.log('Multiple authentication failures detected, logging out...');
            
            // Execute logout with immediate UI feedback
            logout().then(() => {
              // Make sure to use replace:true to prevent back navigation to protected routes
              navigate('/login', { replace: true, state: { from: location } });
              
              // Reset logout flag after redirect completes
              setTimeout(() => {
                logoutInProgress.current = false;
                consecutiveAuthFailures.current = 0;
              }, 100);
            });
          } else {
            console.log(`Authentication failure ${consecutiveAuthFailures.current}/3, not logging out yet`);
          }
        }
        return Promise.reject(error);
      }
    );

    // Clean up interceptor on unmount
    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, [logout, navigate, location]);

  // Reset consecutive failures on successful requests
  useEffect(() => {
    const successInterceptor = axios.interceptors.response.use(
      response => {
        // Reset consecutive failures on any successful response
        if (consecutiveAuthFailures.current > 0) {
          consecutiveAuthFailures.current = 0;
        }
        return response;
      },
      error => error
    );

    return () => {
      axios.interceptors.response.eject(successInterceptor);
    };
  }, []);

  // Clean up request cache if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      // Cancel all pending network requests
      const controller = new AbortController();
      controller.abort('User not authenticated');
    }
  }, [isAuthenticated]);

  // Verify authentication on mount and route changes with improved logic
  useEffect(() => {
    const verifyAuth = async () => {
      // Skip auth check for public routes or if already checked recently
      if (location.pathname === '/login' || authChecked.current) {
        setIsInitialLoading(false);
        return;
      }
      
      // Prevent too frequent auth checks - increased to 30 seconds for better performance
      const now = Date.now();
      if (now - lastAuthCheck.current < 30000) { // 30 second cooldown
        setIsInitialLoading(false);
        return;
      }
      lastAuthCheck.current = now;
      
      try {
        const isValid = await checkAuth();
        
        // If we're not authenticated and not on the login page, redirect
        if (!isValid && location.pathname !== '/login') {
          // Use replace: true to prevent back navigation to protected routes
          navigate('/login', { replace: true, state: { from: location } });
        }
        
        // Mark that we've checked auth for this session
        authChecked.current = true;
        setIsInitialLoading(false);
      } catch (error) {
        console.error('Authentication check failed:', error);
        
        // Handle authentication error - only logout if we're not already doing so
        if (!logoutInProgress.current) {
          logoutInProgress.current = true;
          
          logout().then(() => {
            // Use replace: true to prevent back navigation
            navigate('/login', { replace: true, state: { from: location } });
            setIsInitialLoading(false);
            
            // Reset logout flag
            setTimeout(() => {
              logoutInProgress.current = false;
            }, 100);
          });
        } else {
          setIsInitialLoading(false);
        }
      }
    };

    verifyAuth();
  }, [checkAuth, location.pathname, logout, navigate, location]);

  // Effect to redirect if authentication status changes
  useEffect(() => {
    if (!isInitialLoading && !isLoading) {
      if (!isAuthenticated && location.pathname !== '/login') {
        // Clear any cached data
        sessionStorage.clear();
        
        // Use replace: true to prevent back navigation
        navigate('/login', { replace: true, state: { from: location } });
      } else if (isAuthenticated && location.pathname === '/login') {
        // After login, navigate to dashboard or to the requested route
        const from = location.state?.from?.pathname || '/dashboard';
        navigate(from, { replace: true });
      }
    }
  }, [isAuthenticated, isLoading, navigate, location, isInitialLoading]);

  // Initialize session management on mount if authenticated
  useEffect(() => {
    if (isAuthenticated && sessionData && !window.__activityTrackingSetup) {
      // Start session refresh if not already started
      const { startSessionRefresh, setupActivityTracking } = useAuthStore.getState();
      startSessionRefresh();
      setupActivityTracking();
    }
  }, [isAuthenticated, sessionData]);

  return { 
    isLoading: isInitialLoading || isLoading, 
    isAuthenticated 
  };
};
