import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import axios from 'axios';
import { toast } from 'sonner';
import { createPersistMiddleware } from './persistenceMiddleware';

interface Employee {
  id: number;
  name: string;
  email: string;
  profile: string;
  phone: string;
  company_id: number;
  status: string;
  created_at: string;
  updated_at: string;
  company_name: string;
}

interface UsersState {
  employees: Employee[];
  currentEmployee: Employee | null;
  isLoading: boolean;
  error: string | null;
  totalEmployees: number;
  currentPage: number;
  totalPages: number;
  limit: number;
  searchQuery: string;
  dataLoaded: boolean;
  getEmployees: (page?: number, limit?: number, search?: string, force?: boolean) => Promise<void>;
  getEmployee: (id: number) => Promise<void>;
  addEmployee: (employee: {
    name: string;
    email: string;
    password: string;
    profile?: string;
    phone?: string;
  }) => Promise<void>;
  updateEmployee: (
    id: number,
    employee: {
      name: string;
      email: string;
      phone?: string;
      profile?: string;
      status?: string;
    }
  ) => Promise<void>;
  deactivateEmployee: (id: number) => Promise<void>;
  setSearchQuery: (query: string) => void;
  setLimit: (limit: number) => void;
  setCurrentPage: (page: number) => void;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Blacklist these properties from persistence
const blacklistedProps: (keyof UsersState)[] = ['isLoading', 'error'];

// Create the store with devtools and persistence
export const useUsersStore = create<UsersState>()(
  devtools(
    createPersistMiddleware<UsersState>('users-store', blacklistedProps)(
      (set, get) => ({
        employees: [],
        currentEmployee: null,
        isLoading: false,
        error: null,
        totalEmployees: 0,
        currentPage: 1,
        totalPages: 1,
        limit: 10,
        searchQuery: '',
        dataLoaded: false,

        setSearchQuery: (query: string) => {
          set({ searchQuery: query });
          get().getEmployees(1, get().limit, query, true); // Force refresh when changing search
        },

        setLimit: (limit: number) => {
          console.log('setLimit called with limit:', limit);
          set({ limit });
          get().getEmployees(1, limit, get().searchQuery, true); // Force refresh when changing limit
        },

        setCurrentPage: (page: number) => {
          console.log('setCurrentPage called with page:', page);
          set({ currentPage: page });
          get().getEmployees(page, get().limit, get().searchQuery, true); // Force refresh when changing pages
        },

        getEmployees: async (page = 1, limit = 10, search = '', force = false) => {
          console.log('getEmployees called with:', { page, limit, search, force });
          // Only use cache for initial load, not for pagination/search/limit changes
          if (!force && get().dataLoaded && get().employees.length > 0 && page === 1 && limit === get().limit && search === get().searchQuery) {
            console.log('Using cached employees data');
            return;
          }
          
          console.log('Making API call to fetch employees');
          set({ isLoading: true, error: null });
          try {
            // Construct the URL with query parameters
            let url = `${API_BASE_URL}/company/get_employees?page=${page}&limit=${limit}`;
            if (search) {
              url += `&search=${encodeURIComponent(search)}`;
            }

            console.log('API URL:', url);
            const response = await axios.get(url, {
              withCredentials: true
            });
            
            if (response.status === 200) {
              console.log('API response:', response.data);
              set({
                employees: response.data.employees,
                totalEmployees: response.data.total,
                currentPage: response.data.page,
                totalPages: response.data.total_pages,
                limit: response.data.limit,
                isLoading: false,
                dataLoaded: true
              });
            } else {
              set({ isLoading: false, error: 'Failed to fetch employees' });
            }
          } catch (error: any) {
            console.error('API error:', error);
            set({
              isLoading: false,
              error: error.response?.data?.message || 'Failed to fetch employees'
            });
            toast.error(error.response?.data?.message || 'Failed to fetch employees');
          }
        },

        getEmployee: async (id: number) => {
          set({ isLoading: true, error: null });
          try {
            const response = await axios.get(`${API_BASE_URL}/company/get_employee/${id}`, {
              withCredentials: true
            });
            
            if (response.status === 200) {
              set({ currentEmployee: response.data.employee, isLoading: false });
            } else {
              set({ isLoading: false, error: 'Failed to fetch employee details' });
            }
          } catch (error: any) {
            set({
              isLoading: false,
              error: error.response?.data?.message || 'Failed to fetch employee details'
            });
            toast.error(error.response?.data?.message || 'Failed to fetch employee details');
          }
        },

        addEmployee: async (employee) => {
          set({ isLoading: true, error: null });
          try {
            const response = await axios.post(
              `${API_BASE_URL}/company/add_employee`,
              employee,
              { withCredentials: true }
            );
            
            if (response.status === 200) {
              const { limit, searchQuery } = get();
              await get().getEmployees(1, limit, searchQuery, true); // Use current limit and search
              set({ isLoading: false });
            } else {
              set({ isLoading: false, error: 'Failed to add employee' });
              throw new Error('Failed to add employee');
            }
          } catch (error: any) {
            set({
              isLoading: false,
              error: error.response?.data?.message || 'Failed to add employee'
            });
            // Don't show toast here - let the dialog handle it
            throw error; // Re-throw the error so the dialog can catch it
          }
        },

        updateEmployee: async (id, employee) => {
          set({ isLoading: true, error: null });
          try {
            const response = await axios.post(
              `${API_BASE_URL}/company/edit_employee/${id}`,
              employee,
              { withCredentials: true }
            );
            
            if (response.status === 200) {
              toast.success('Employee updated successfully');
              await get().getEmployees(); // Refresh the list
              set({ isLoading: false });
            } else {
              set({ isLoading: false, error: 'Failed to update employee' });
            }
          } catch (error: any) {
            set({
              isLoading: false,
              error: error.response?.data?.message || 'Failed to update employee'
            });
            toast.error(error.response?.data?.message || 'Failed to update employee');
          }
        },

        deactivateEmployee: async (id) => {
          set({ isLoading: true, error: null });
          try {
            const response = await axios.post(
              `${API_BASE_URL}/company/deactivate_employee/${id}`,
              {},
              { withCredentials: true }
            );
            
            if (response.status === 200) {
              toast.success('Employee deactivated successfully');
              await get().getEmployees(); // Refresh the list
              set({ isLoading: false });
            } else {
              set({ isLoading: false, error: 'Failed to deactivate employee' });
            }
          } catch (error: any) {
            set({
              isLoading: false,
              error: error.response?.data?.message || 'Failed to deactivate employee'
            });
            toast.error(error.response?.data?.message || 'Failed to deactivate employee');
          }
        },
      })
    )
  )
);
