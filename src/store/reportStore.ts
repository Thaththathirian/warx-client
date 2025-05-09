
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import axios from 'axios';
import { toast } from 'sonner';
import { createPersistMiddleware } from './persistenceMiddleware';

export enum ReportStatus {
  DETECTED = 'detected',
  ACKNOWLEDGED = 'acknowledged',
  RESOLVED = 'resolved'
}

interface ExternalReport {
  id: number;
  reporter_id: number;
  link: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface ReportState {
  reports: ExternalReport[];
  isLoading: boolean;
  error: string | null;
  dataLoaded: boolean;
  getReports: () => Promise<void>;
  addReport: (link: string) => Promise<boolean>;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Blacklist these properties from persistence
const blacklistedProps: (keyof ReportState)[] = ['isLoading', 'error'];

// Create the store with devtools and persistence
export const useReportStore = create<ReportState>()(
  devtools(
    (set, get, api) => {
      const persistMiddleware = createPersistMiddleware<ReportState>('report-store', blacklistedProps);
      return persistMiddleware(
        (set, get, api) => ({
          reports: [],
          isLoading: false,
          error: null,
          dataLoaded: false,

          getReports: async () => {
            // Skip fetch if data is already loaded
            if (get().dataLoaded && get().reports.length > 0) {
              console.log('Using cached reports data');
              return;
            }
            
            set({ isLoading: true, error: null });
            try {
              const response = await axios.get(`${API_BASE_URL}/company/get_external_report`, {
                withCredentials: true
              });
              
              if (response.status === 200) {
                set({
                  reports: response.data.external_reports,
                  isLoading: false,
                  dataLoaded: true
                });
              } else {
                set({ isLoading: false, error: 'Failed to fetch reports' });
              }
            } catch (error: any) {
              set({
                isLoading: false,
                error: error.response?.data?.message || 'Failed to fetch reports'
              });
              toast.error(error.response?.data?.message || 'Failed to fetch reports');
            }
          },

          addReport: async (link: string) => {
            set({ isLoading: true, error: null });
            try {
              const response = await axios.post(
                `${API_BASE_URL}/company/add_piray_link`,
                { link },
                { withCredentials: true }
              );
              
              if (response.status === 200) {
                toast.success('Report added successfully');
                // Add the new report to the existing reports instead of refetching all
                if (response.data.external_report) {
                  set(state => ({
                    reports: [...state.reports, response.data.external_report],
                    isLoading: false
                  }));
                } else {
                  await get().getReports();
                }
                return true;
              } else {
                set({ isLoading: false, error: 'Failed to add report' });
                return false;
              }
            } catch (error: any) {
              set({
                isLoading: false,
                error: error.response?.data?.message || 'Failed to add report'
              });
              toast.error(error.response?.data?.message || 'Failed to add report');
              return false;
            }
          },
        }),
        api
      );
    }
  )
);
