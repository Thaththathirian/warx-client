
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import Reports from "./pages/Reports";
import Assets from "./pages/Assets";
import AssetDetail from "./pages/AssetDetail";
import NotFound from "./pages/NotFound";
import { SidebarProvider } from "@/hooks/use-sidebar";
import React, { useEffect } from 'react';
import { useAuthStore } from "./store/authStore";

// Create the query client with custom config for caching
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes before data is considered stale
      gcTime: 1000 * 60 * 30, // 30 minutes before cache is garbage collected (formerly cacheTime)
      refetchOnWindowFocus: false, // Don't refetch when window regains focus
      retry: 1, // Only retry failed requests once
    },
  },
});

// Protected route component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, checkAuth, isLoading } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  
  useEffect(() => {
    // Check authentication on mount
    checkAuth();
    
    // Redirect to login if not authenticated and trying to access a protected route
    if (!isLoading && !isAuthenticated && 
        location.pathname !== '/login' && 
        location.pathname !== '/') {
      navigate('/login', { replace: true });
    }
  }, [checkAuth, isAuthenticated, isLoading, location.pathname, navigate]);
  
  // Show nothing while checking authentication
  if (isLoading) {
    return null;
  }
  
  // If authenticated, render children
  if (isAuthenticated) {
    return <>{children}</>;
  }
  
  // Otherwise, redirect to login
  return <Navigate to="/login" replace />;
};

const AppRoutes = () => {
  const { isAuthenticated, theme } = useAuthStore();
  
  // Apply theme on first load and when changed
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);
  
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/dashboard/:page" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/users" element={<ProtectedRoute><Users /></ProtectedRoute>} />
      <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
      <Route path="/assets" element={<ProtectedRoute><Assets /></ProtectedRoute>} />
      <Route path="/assets/:id" element={<ProtectedRoute><AssetDetail /></ProtectedRoute>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => {
  return (
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <TooltipProvider>
            <SidebarProvider>
              <div className="min-h-screen bg-background w-full">
                <Toaster />
                <Sonner />
                <AppRoutes />
              </div>
            </SidebarProvider>
          </TooltipProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </React.StrictMode>
  );
};

export default App;
