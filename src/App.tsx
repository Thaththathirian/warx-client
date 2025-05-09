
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

// Create the query client outside of the component
const queryClient = new QueryClient();

const AppRoutes = () => {
  const { checkAuth, isAuthenticated, theme } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  
  // Apply theme on first load and when changed
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);
  
  // Check authentication on app load or route change
  useEffect(() => {
    checkAuth();
    
    // Redirect to login if not authenticated and trying to access a protected route
    if (!isAuthenticated && 
        location.pathname !== '/login' && 
        location.pathname !== '/') {
      navigate('/login', { replace: true });
    }
  }, [checkAuth, isAuthenticated, location.pathname, navigate]);
  
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/dashboard/:page" element={<Dashboard />} />
      <Route path="/users" element={<Users />} />
      <Route path="/reports" element={<Reports />} />
      <Route path="/assets" element={<Assets />} />
      <Route path="/assets/:id" element={<AssetDetail />} />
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
