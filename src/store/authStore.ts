
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import axios from 'axios';
import { toast } from 'sonner';

interface User {
  user_id: number;
  name: string;
  email: string;
  profile: string;
  company_id: number;
  user_type: string;
  logged_in: boolean;
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<boolean>;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set, get) => ({
        user: null,
        isLoading: false,
        isAuthenticated: false,
        error: null,
        theme: 'light', // Default theme
        setTheme: (theme) => {
          set({ theme });
          // Apply theme to document
          if (theme === 'dark') {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
        },
        login: async (email: string, password: string) => {
          set({ isLoading: true, error: null });
          try {
            const response = await axios.post(`${API_BASE_URL}/auth/company_login`, {
              email,
              password
            }, {
              withCredentials: true // Add this for cookie-based auth
            });
            
            if (response.status === 200) {
              set({ 
                user: response.data.user,
                isAuthenticated: true,
                isLoading: false 
              });
              toast.success('Login successful');
              return;
            }
            
            set({ isLoading: false, error: 'An error occurred' });
            // Only show error toast after loading is complete
            toast.error('An error occurred');
          } catch (error: any) {
            set({ 
              isLoading: false, 
              error: error.response?.data?.message || 'Login failed' 
            });
            // Only show error toast after loading is complete
            toast.error(error.response?.data?.message || 'Login failed');
          }
        },
        logout: async () => {
          // Set loading state to indicate logout is in progress
          set({ isLoading: true });
          
          // Immediately clear authentication state
          // This ensures UI updates happen right away without waiting for API
          const currentTheme = get().theme;
          set({ 
            user: null, 
            isAuthenticated: false, 
            theme: currentTheme,
            error: null
          });
          
          // Reset Axios defaults and clear auth headers
          axios.defaults.headers.common['Authorization'] = '';
          
          // Cancel all pending requests to prevent responses after logout
          const controller = new AbortController();
          controller.abort('User logged out');
          
          // Clear all session data
          sessionStorage.clear();
          localStorage.removeItem('dashboard-data');
          localStorage.removeItem('auth_credentials');
          
          // Clear React Query cache if available
          // Safely access and clear any query cache without TypeScript errors
          try {
            // Clear any cache from react-query if it exists in the window object
            if (window && 'queryClient' in window && typeof window.queryClient?.clear === 'function') {
              window.queryClient.clear();
            }
            
            // For react-query v3 compatibility
            if (window && 'ReactQueryCacheInstance' in window && typeof window.ReactQueryCacheInstance?.clear === 'function') {
              window.ReactQueryCacheInstance.clear();
            }
          } catch (e) {
            console.error('Failed to clear query cache:', e);
          }
          
          // Clear all application caches
          if ('caches' in window) {
            caches.keys().then(cacheNames => {
              cacheNames.forEach(cacheName => {
                caches.delete(cacheName);
              });
            });
          }
          
          try {
            // Show toast message immediately
            toast.info('Logged out successfully');
            
            // Call the logout API endpoint and properly wait for the response
            await axios.post(`${API_BASE_URL}/auth/logout`, {}, {
              withCredentials: true
            }).catch(error => {
              console.error('Logout API call failed:', error);
              // Error handling for API call failure (optional, since user is already logged out in UI)
            });
            
            // Complete the loading state
            set({ isLoading: false });
            return Promise.resolve();
          } catch (error) {
            console.error('Error during logout:', error);
            set({ isLoading: false });
            return Promise.resolve();
          }
        },
        checkAuth: async () => {
          set({ isLoading: true });
          try {
            // Check if we have user data and consider it valid
            const userData = get().user;
            const isValidSession = !!userData && !!userData.logged_in;
            
            set({ 
              isAuthenticated: isValidSession, 
              isLoading: false 
            });
            
            return isValidSession;
          } catch (error) {
            set({ 
              isAuthenticated: false, 
              isLoading: false,
              error: 'Authentication check failed'
            });
            // Only show error toast after loading is complete
            toast.error('Authentication check failed');
            return false;
          }
        }
      }),
      {
        name: 'auth-storage',
        partialize: (state) => ({
          user: state.user,
          isAuthenticated: state.isAuthenticated,
          theme: state.theme // Also persist theme preference
        })
      }
    )
  )
);

// TypeScript declaration to extend Window interface
declare global {
  interface Window {
    queryClient?: {
      clear: () => void;
    };
    ReactQueryCacheInstance?: {
      clear: () => void;
    };
  }
}
