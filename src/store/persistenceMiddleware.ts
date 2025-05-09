
import { create } from 'zustand';
import { persist, createJSONStorage, PersistOptions } from 'zustand/middleware';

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
export function createPersistMiddleware<T extends object>(
  name: string, 
  blacklist?: (keyof T)[]
): any {
  return persist<T>(
    (set, get, store) => store,
    {
      name,
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => 
        Object.fromEntries(
          Object.entries(state as Record<string, any>).filter(([key]) => {
            // Skip functions and specified blacklisted keys
            const isFunction = typeof (state as Record<string, any>)[key] === 'function';
            const isBlacklisted = blacklist?.includes(key as keyof T);
            return !isFunction && !isBlacklisted;
          })
        ) as unknown as T,
    }
  );
}
