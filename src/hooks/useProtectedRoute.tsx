
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import axios from 'axios';

export const useProtectedRoute = () => {
  const { isAuthenticated, isLoading, checkAuth } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  useEffect(() => {
    axios.defaults.withCredentials = true;
  }, []);

  useEffect(() => {
    const verifyAuth = async () => {
      try {
        await checkAuth();
        setIsInitialLoading(false);
      } catch (error) {
        setIsInitialLoading(false);
      }
    };

    verifyAuth();
  }, [checkAuth]);

  useEffect(() => {
    // Only redirect if auth check is complete and not on login page
    if (!isInitialLoading && !isLoading && !isAuthenticated && location.pathname !== '/login') {
      navigate('/login', { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate, location.pathname, isInitialLoading]);

  return { 
    isLoading: isInitialLoading || isLoading, 
    isAuthenticated 
  };
};
