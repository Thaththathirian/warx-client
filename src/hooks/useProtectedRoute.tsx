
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
    // Correct auth redirect logic:
    if (!isLoading && !isAuthenticated && location.pathname !== '/login') {
      navigate('/login');
    }
    // Do not redirect to dashboard if not authenticated
  }, [isAuthenticated, isLoading, navigate, location.pathname, checkAuth]);

  return { isLoading, isAuthenticated };
};
