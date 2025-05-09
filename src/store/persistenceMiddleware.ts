
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// Custom storage that uses sessionStorage instead of localStorage
// This ensures data is kept during navigation but cleared when browser is closed
export const sessionStorage = {
  getItem: (name: string): string | null => {
    const str = window.sessionStorage.getItem(name);
    return str ?? null;
  },
  setItem: (name: string, value: string): void => {
    window.sessionStorage.setItem(name, value);
  },
  removeItem: (name: string): void => {
    window.sessionStorage.removeItem(name);
  },
};

// Helper function to create persist middleware with our config
export function createPersistMiddleware<T>(
  name: string, 
  blacklist?: (keyof T)[]
) {
  return (config: any) => 
    persist(config, {
      name,
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state: any) => 
        Object.fromEntries(
          Object.entries(state).filter(([key]) => {
            // Skip functions and specified blacklisted keys
            const isFunction = typeof state[key] === 'function';
            const isBlacklisted = blacklist?.includes(key as keyof T);
            return !isFunction && !isBlacklisted;
          })
        ),
    });
}
