
import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import axios from 'axios';

export const useProtectedRoute = () => {
  const { isAuthenticated, isLoading, checkAuth } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    axios.defaults.withCredentials = true;
  }, []);

  useEffect(() => {
    checkAuth();
    // Only redirect if not on login page and not authenticated
    if (!isLoading && !isAuthenticated && location.pathname !== '/login') {
      navigate('/login');
      navigate('/login', { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate, location.pathname, checkAuth]);

  return { isLoading, isAuthenticated };
};
