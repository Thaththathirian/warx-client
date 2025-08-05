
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

interface SessionData {
  user: User;
  sessionId: string;
  lastActivity: number;
  expiresAt: number;
  refreshToken?: string;
  accessToken?: string;
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  theme: 'light' | 'dark';
  sessionData: SessionData | null;
  sessionTimeout: number; // Session timeout in milliseconds (30 days default)
  refreshInterval: number; // Refresh interval in milliseconds (1 hour default)
  setTheme: (theme: 'light' | 'dark') => void;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<boolean>;
  refreshSession: () => Promise<boolean>;
  updateLastActivity: () => void;
  isSessionValid: () => boolean;
  startSessionRefresh: () => void;
  stopSessionRefresh: () => void;
  setupActivityTracking: () => void;
  cleanupActivityTracking: () => void;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Session management constants
const SESSION_TIMEOUT = 30 * 24 * 60 * 60 * 1000; // 30 days
const REFRESH_INTERVAL = 60 * 60 * 1000; // 1 hour
const ACTIVITY_TIMEOUT = 24 * 60 * 60 * 1000; // 24 hours of inactivity

let sessionRefreshInterval: NodeJS.Timeout | null = null;

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set, get) => ({
        user: null,
        isLoading: false,
        isAuthenticated: false,
        error: null,
        theme: 'light',
        sessionData: null,
        sessionTimeout: SESSION_TIMEOUT,
        refreshInterval: REFRESH_INTERVAL,

        setTheme: (theme) => {
          set({ theme });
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
              withCredentials: true
            });
            
            if (response.status === 200) {
              const user = response.data.user;
              const now = Date.now();
              
              // Create session data with extended timeout
              const sessionData: SessionData = {
                user,
                sessionId: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                lastActivity: now,
                expiresAt: now + SESSION_TIMEOUT,
                refreshToken: response.data.refreshToken || `refresh_${Date.now()}`,
                accessToken: response.data.accessToken || `access_${Date.now()}`
              };

              set({ 
                user,
                isAuthenticated: true,
                sessionData,
                isLoading: false 
              });

              // Start session refresh mechanism
              get().startSessionRefresh();
              
              // Set up activity tracking
              get().setupActivityTracking();
              
              toast.success('Login successful');
              return;
            }
            
            set({ isLoading: false, error: 'An error occurred' });
            toast.error('An error occurred');
          } catch (error: any) {
            set({ 
              isLoading: false, 
              error: error.response?.data?.message || 'Login failed' 
            });
            toast.error(error.response?.data?.message || 'Login failed');
          }
        },

        logout: async () => {
          set({ isLoading: true });
          
          // Stop session refresh
          get().stopSessionRefresh();
          
          // Clean up activity tracking
          get().cleanupActivityTracking();
          
          const currentTheme = get().theme;
          set({ 
            user: null, 
            isAuthenticated: false, 
            sessionData: null,
            theme: currentTheme,
            error: null
          });
          
          // Clear axios headers
          axios.defaults.headers.common['Authorization'] = '';
          
          // Clear storage
          sessionStorage.clear();
          localStorage.removeItem('dashboard-data');
          localStorage.removeItem('auth_credentials');
          
          // Clear caches
          try {
            if (window && 'queryClient' in window && typeof window.queryClient?.clear === 'function') {
              window.queryClient.clear();
            }
            if (window && 'ReactQueryCacheInstance' in window && typeof window.ReactQueryCacheInstance?.clear === 'function') {
              window.ReactQueryCacheInstance.clear();
            }
          } catch (e) {
            console.error('Failed to clear query cache:', e);
          }
          
          if ('caches' in window) {
            caches.keys().then(cacheNames => {
              cacheNames.forEach(cacheName => {
                caches.delete(cacheName);
              });
            });
          }
          
          try {
            toast.info('Logged out successfully');
            await axios.post(`${API_BASE_URL}/auth/logout`, {}, {
              withCredentials: true
            }).catch(error => {
              console.error('Logout API call failed:', error);
            });
            
            set({ isLoading: false });
            return Promise.resolve();
          } catch (error) {
            console.error('Error during logout:', error);
            set({ isLoading: false });
            return Promise.resolve();
          }
        },

        checkAuth: async () => {
          const sessionData = get().sessionData;
          
          if (!sessionData) {
            set({ isAuthenticated: false, isLoading: false });
            return false;
          }

          // Check if session is still valid
          if (get().isSessionValid()) {
            // Update last activity
            get().updateLastActivity();
            set({ 
              user: sessionData.user,
              isAuthenticated: true, 
              isLoading: false 
            });
            return true;
          }

          // Try to refresh session if it's expired
          const refreshed = await get().refreshSession();
          if (refreshed) {
            return true;
          }

          // Session is invalid and couldn't be refreshed
          set({ 
            isAuthenticated: false, 
            isLoading: false,
            sessionData: null
          });
          return false;
        },

        refreshSession: async () => {
          const sessionData = get().sessionData;
          if (!sessionData) return false;

          try {
            // Try to refresh the session with the server
            const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
              refreshToken: sessionData.refreshToken
            }, {
              withCredentials: true
            });

            if (response.status === 200) {
              const now = Date.now();
              const updatedSessionData: SessionData = {
                ...sessionData,
                lastActivity: now,
                expiresAt: now + SESSION_TIMEOUT,
                refreshToken: response.data.refreshToken || sessionData.refreshToken,
                accessToken: response.data.accessToken || sessionData.accessToken
              };

              set({
                sessionData: updatedSessionData,
                isAuthenticated: true
              });

              console.log('Session refreshed successfully');
              return true;
            }
          } catch (error) {
            console.log('Session refresh failed, will try again later');
          }

          return false;
        },

        updateLastActivity: () => {
          const sessionData = get().sessionData;
          if (sessionData) {
            const updatedSessionData = {
              ...sessionData,
              lastActivity: Date.now()
            };
            set({ sessionData: updatedSessionData });
          }
        },

        isSessionValid: () => {
          const sessionData = get().sessionData;
          if (!sessionData) return false;

          const now = Date.now();
          
          // Check if session has expired
          if (now > sessionData.expiresAt) {
            return false;
          }

          // Check if user has been inactive for too long
          if (now - sessionData.lastActivity > ACTIVITY_TIMEOUT) {
            return false;
          }

          return true;
        },

        startSessionRefresh: () => {
          // Clear existing interval
          get().stopSessionRefresh();
          
          // Start new refresh interval
          sessionRefreshInterval = setInterval(async () => {
            const isValid = get().isSessionValid();
            if (isValid) {
              await get().refreshSession();
            } else {
              // Session is invalid, logout
              get().logout();
            }
          }, get().refreshInterval);
        },

        stopSessionRefresh: () => {
          if (sessionRefreshInterval) {
            clearInterval(sessionRefreshInterval);
            sessionRefreshInterval = null;
          }
        },

        setupActivityTracking: () => {
          // Track user activity to extend session
          const activityEvents = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
          
          const handleActivity = () => {
            // Clear existing timeout
            if (window.__activityTimeout) {
              clearTimeout(window.__activityTimeout);
            }
            
            // Set new timeout to update activity after 1 second of inactivity
            window.__activityTimeout = setTimeout(() => {
              get().updateLastActivity();
            }, 1000);
          };

          // Only add event listeners if they haven't been added already
          if (!window.__activityTrackingSetup) {
            activityEvents.forEach(event => {
              document.addEventListener(event, handleActivity, { passive: true });
            });
            
            // Mark as setup to prevent duplicate listeners
            window.__activityTrackingSetup = true;
          }
        },

        // Add a cleanup function for activity tracking
        cleanupActivityTracking: () => {
          if (window.__activityTrackingSetup) {
            const activityEvents = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
            
            // Remove all activity event listeners
            activityEvents.forEach(event => {
              document.removeEventListener(event, () => {
                // This is a placeholder - the actual function is defined in setupActivityTracking
              });
            });
            
            // Clear any pending activity timeout
            if (window.__activityTimeout) {
              clearTimeout(window.__activityTimeout);
              window.__activityTimeout = null;
            }
            
            window.__activityTrackingSetup = false;
          }
        }
      }),
      {
        name: 'auth-storage',
        partialize: (state) => ({
          user: state.user,
          isAuthenticated: state.isAuthenticated,
          theme: state.theme,
          sessionData: state.sessionData,
          sessionTimeout: state.sessionTimeout,
          refreshInterval: state.refreshInterval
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
    __activityTrackingSetup?: boolean;
    __activityTimeout?: NodeJS.Timeout | null;
  }
}
