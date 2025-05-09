
import { StateStorage, create } from 'zustand'
import { persist, createJSONStorage, PersistOptions } from 'zustand/middleware'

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
export const createPersistMiddleware = <T extends object>(
  name: string, 
  blacklist?: (keyof T)[]
): PersistOptions<T> => {
  return {
    name,
    storage: createJSONStorage(() => sessionStorage),
    partialize: (state) => 
      Object.fromEntries(
        Object.entries(state).filter(([key]) => {
          // Skip functions and specified blacklisted keys
          const isFunction = typeof state[key as keyof typeof state] === 'function';
          const isBlacklisted = blacklist?.includes(key as keyof T);
          return !isFunction && !isBlacklisted;
        })
      ) as Partial<T>,
  };
};
