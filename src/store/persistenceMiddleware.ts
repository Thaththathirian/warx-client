
import { StateStorage, persist } from 'zustand/middleware';

// Custom storage that uses sessionStorage instead of localStorage
// This ensures data is kept during navigation but cleared when browser is closed
export const sessionStorage: StateStorage = {
  getItem: (name) => {
    const str = window.sessionStorage.getItem(name);
    return str ?? null;
  },
  setItem: (name, value) => {
    window.sessionStorage.setItem(name, value);
  },
  removeItem: (name) => {
    window.sessionStorage.removeItem(name);
  },
};

// Helper function to create persist middleware with our config
export const createPersistMiddleware = (name: string, blacklist?: string[]) => {
  return persist(
    (set, get, api) => api(set, get, api),
    {
      name,
      storage: sessionStorage,
      partialize: (state) => 
        Object.fromEntries(
          Object.entries(state).filter(([key]) => {
            // Skip functions and specified blacklisted keys
            const isFunction = typeof state[key as keyof typeof state] === 'function';
            const isBlacklisted = blacklist?.includes(key);
            return !isFunction && !isBlacklisted;
          })
        ),
    }
  );
};
