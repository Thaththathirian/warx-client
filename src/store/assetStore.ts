import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import axios from 'axios';
import { toast } from 'sonner';
import { createPersistMiddleware } from './persistenceMiddleware';

export interface Asset {
  id: number;
  name: string;
  description: string;
  image: string;
  torrent_id: number | null;
  start_date: string;
  end_date: string;
  status: string;
  project_id: number;
  created_at: string;
  updated_at: string;
  _detail?: AssetDetail; // Add this to cache asset details for improved performance
}

interface AssetResponse {
  total: number;
  page: number;
  limit: number;
  total_pages: number;
  assets: Asset[];
}

interface DailyStats {
  day: string;
  count: {
    detected: number;
    enforced: number;
    removed: number;
  };
}

interface WeeklyStats {
  week: string;
  count: {
    detected: number;
    enforced: number;
    removed: number;
  };
}

interface MonthlyStats {
  month: string;
  count: {
    detected: number;
    enforced: number;
    removed: number;
  };
}

interface CountItem {
  name: string;
  icon: string;
  color_code: string;
  link_count: number;
}

interface TorrentActivity {
  date: string;
  unique_ips: number;
}

interface CountryStats {
  country: string;
  country_code: string;
  leechers: number;
  seeders: number;
  total: number;
}

interface IspStats {
  total: number;
  isp: string;
}

interface GeoLocation {
  latitude: number;
  longitude: number;
}

interface Peer {
  city: string;
  client: string;
  country: string;
  country_code: string;
  geo: GeoLocation;
  ip: string;
  isp: string;
  last_seen: string;
  leecher: boolean;
  port: number;
  seeder: boolean;
}

export interface AssetDetail {
  statistics: {
    daily_stats: DailyStats[];
    weekly_stats: WeeklyStats[];
    monthly_stats: MonthlyStats[];
    today: { detected: number; enforced: number; removed: number };
    yesterday: { detected: number; enforced: number; removed: number };
    this_week: { detected: number; enforced: number; removed: number };
    last_week: { detected: number; enforced: number; removed: number };
    start_date: string;
    end_date: string;
  };
  count: {
    detected: CountItem[];
    enforced: CountItem[];
    removed: CountItem[];
    totals: {
      detected: number;
      enforced: number;
      removed: number;
    };
    grand_total: number;
  };
  asset: Asset;
  torrent?: {
    activity: TorrentActivity[];
    client_stats: { client: string; count: number }[];
    country_stats: CountryStats[];
    isp_stats: IspStats[];
    latest_peers: Peer[];
    project: {
      created_at: string;
      description: string;
      id: number;
      image_url: string;
      name: string;
    };
    stats: {
      leecher_count: number;
      peer_count: number;
      seeder_count: number;
      torrent_count: number;
      unique_ip_count: number;
    };
    success?: boolean;
  };
}

interface AssetState {
  assets: Asset[];
  selectedAsset: Asset | null;
  assetDetail: AssetDetail | null;
  isLoading: boolean;
  isLoadingDetail: boolean;
  error: string | null;
  totalAssets: number;
  currentPage: number;
  totalPages: number;
  detailsLoaded: Record<number, boolean>; // Track which asset details are loaded
  pendingRequests: Record<string, boolean>; // Track ongoing requests to prevent duplicates
  isDashboardDataLoaded: boolean;
  isInitialLoad: boolean;
  getAssets: (page?: number, limit?: number, force?: boolean) => Promise<void>;
  selectAsset: (asset: Asset | null) => void;
  getAssetDetail: (id: number) => Promise<AssetDetail | null>;
  processAssetsData: () => { platformStats: any[], detectionData: any[] };
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Blacklist these properties from persistence
const blacklistedProps: (keyof AssetState)[] = ['isLoading', 'isLoadingDetail', 'error', 'pendingRequests'];

// Create a controller for cancelling requests
let abortController: AbortController | null = null;

// Create the store with devtools and persistence
export const useAssetStore = create<AssetState>()(
  devtools(
    createPersistMiddleware<AssetState>('asset-store', blacklistedProps)(
      (set, get) => ({
        assets: [],
        selectedAsset: null,
        assetDetail: null,
        isLoading: false,
        isLoadingDetail: false,
        error: null,
        totalAssets: 0,
        currentPage: 1,
        totalPages: 1,
        detailsLoaded: {},
        pendingRequests: {},
        isDashboardDataLoaded: false,
        isInitialLoad: true,

        getAssets: async (page = 1, limit = 10, force = false) => {
          const requestKey = `assets_${page}_${limit}`;
          
          // Check if data is already loaded and we're not on initial load, unless force is true
          const existingAssets = get().assets;
          if (!force && existingAssets.length > 0 && !get().isInitialLoad && !get().pendingRequests[requestKey]) {
            console.log('Using cached assets data');
            return;
          }
          
          // If this exact request is already in progress, don't duplicate it
          if (get().pendingRequests[requestKey]) {
            console.log('Skipping duplicate assets request');
            return;
          }
          
          set(state => ({ 
            pendingRequests: { ...state.pendingRequests, [requestKey]: true },
            isLoading: state.isInitialLoad, // Only show loading state on initial load
            error: null 
          }));
          
          const makeRequest = async (retryCount = 0) => {
            try {
              const response = await axios.get(`${API_BASE_URL}/company/get_assets`, {
                params: { page, limit },
                withCredentials: true,
                timeout: 15000 // 15 second timeout for better reliability
              });
              
              if (response.status === 200) {
                const data = response.data;
                set(state => ({
                  assets: data.assets,
                  totalAssets: data.total,
                  currentPage: data.page,
                  totalPages: data.total_pages,
                  isLoading: false,
                  isInitialLoad: false,
                  pendingRequests: { ...state.pendingRequests, [requestKey]: false },
                  isDashboardDataLoaded: true // Mark dashboard data as loaded after successful fetch
                }));
              } else {
                throw new Error('Failed to fetch assets');
              }
            } catch (error: any) {
              // Handle authentication errors more gracefully
              if (error.response?.status === 401 || error.response?.status === 403) {
                console.log(`Authentication error in getAssets (attempt ${retryCount + 1})`);
                
                // Only retry once for auth errors to prevent cascading failures
                if (retryCount < 1) {
                  console.log('Retrying assets request after auth error...');
                  await new Promise(resolve => setTimeout(resolve, 3000)); // 3 second delay
                  return makeRequest(retryCount + 1);
                } else {
                  console.log('Max retries reached for auth error, not logging out');
                  set(state => ({
                    isLoading: false,
                    error: 'Authentication required. Please log in again.',
                    pendingRequests: { ...state.pendingRequests, [requestKey]: false }
                  }));
                  // Don't show error toast for auth errors to prevent user confusion
                  return;
                }
              }
              
              // Handle network errors
              if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
                console.log('Request timeout, retrying...');
                if (retryCount < 2) {
                  await new Promise(resolve => setTimeout(resolve, 2000));
                  return makeRequest(retryCount + 1);
                }
              }
              
              set(state => ({
                isLoading: false,
                error: error.response?.data?.message || 'Failed to fetch assets',
                pendingRequests: { ...state.pendingRequests, [requestKey]: false }
              }));
              // Only show error toast for non-auth errors
              if (error.response?.status !== 401 && error.response?.status !== 403) {
                toast.error(error.response?.data?.message || 'Failed to fetch assets');
              }
            }
          };
          
          await makeRequest();
        },

        selectAsset: (asset: Asset | null) => {
          set({ selectedAsset: asset });
          if (!asset) {
            set({ assetDetail: null });
          }
        },

        getAssetDetail: async (id: number) => {
          const requestKey = `asset_detail_${id}`;
          
          // If this exact request is already in progress, don't duplicate it
          if (get().pendingRequests[requestKey]) {
            console.log(`Request for asset ${id} already in progress, skipping duplicate`);
            return get().assetDetail;
          }
          
          // If we already have the details loaded and cached in the asset, return that
          const existingAssets = get().assets;
          const targetAsset = existingAssets.find(asset => asset.id === id);
          
          if (targetAsset?._detail && get().detailsLoaded[id]) {
            // We already have this asset's details cached
            console.log(`Using cached details for asset ${id}`);
            set({ assetDetail: targetAsset._detail });
            return targetAsset._detail;
          }
          
          // Otherwise, fetch the details
          set(state => ({ 
            pendingRequests: { ...state.pendingRequests, [requestKey]: true },
            isLoadingDetail: true, 
            error: null 
          }));
          
          const makeRequest = async (retryCount = 0) => {
            try {        
              const response = await axios.get(`${API_BASE_URL}/company/get_asset/${id}`, {
                withCredentials: true,
                timeout: 15000 // 15 second timeout for better reliability
              });
              
              if (response.status === 200) {
                const detailData = response.data;
                
                // Cache the detail in the asset object for future use
                const existingAssets = get().assets;
                const updatedAssets = existingAssets.map(asset => 
                  asset.id === id ? { ...asset, _detail: detailData } : asset
                );
                
                set(state => ({
                  assetDetail: detailData,
                  assets: updatedAssets,
                  isLoadingDetail: false,
                  // Mark this asset as having its details loaded
                  detailsLoaded: {
                    ...state.detailsLoaded,
                    [id]: true
                  },
                  pendingRequests: { ...state.pendingRequests, [requestKey]: false }
                }));
                
                return detailData;
              } else {
                throw new Error('Failed to fetch asset details');
              }
            } catch (error: any) {
              // Handle authentication errors more gracefully
              if (error.response?.status === 401 || error.response?.status === 403) {
                console.log(`Authentication error in getAssetDetail for asset ${id} (attempt ${retryCount + 1})`);
                
                // Only retry once for auth errors to prevent cascading failures
                if (retryCount < 1) {
                  console.log('Retrying asset detail request after auth error...');
                  await new Promise(resolve => setTimeout(resolve, 3000)); // 3 second delay
                  return makeRequest(retryCount + 1);
                } else {
                  console.log('Max retries reached for auth error, not logging out');
                  set(state => ({ 
                    isLoadingDetail: false, 
                    error: 'Authentication required. Please log in again.',
                    pendingRequests: { ...state.pendingRequests, [requestKey]: false }
                  }));
                  // Don't show error toast for auth errors to prevent user confusion
                  return null;
                }
              }
              
              // Handle network errors
              if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
                console.log('Request timeout, retrying...');
                if (retryCount < 2) {
                  await new Promise(resolve => setTimeout(resolve, 2000));
                  return makeRequest(retryCount + 1);
                }
              }
              
              set(state => ({ 
                isLoadingDetail: false, 
                error: 'Failed to fetch asset details',
                pendingRequests: { ...state.pendingRequests, [requestKey]: false }
              }));
              // Only show error toast for non-auth errors
              if (error.response?.status !== 401 && error.response?.status !== 403) {
                toast.error('Failed to fetch asset details');
              }
              return null;
            }
          };
          
          const result = await makeRequest();
          return result;
        },

        // Process data for all assets (used by dashboard)
        processAssetsData: () => {
          const assets = get().assets;
          const isDashboardLoaded = get().isDashboardDataLoaded;
          
          // Mark dashboard data as loaded once we've processed it
          if (!isDashboardLoaded && assets.length > 0) {
            set({ isDashboardDataLoaded: true });
          }
          
          // Return empty data if assets aren't loaded yet
          if (!assets || assets.length === 0) {
            return {
              platformStats: [],
              detectionData: []
            };
          }

          // For platform distribution statistics
          const platformCounts: Record<string, { count: number; color: string }> = {};
          
          // Return early with empty state if no details are loaded
          const assetsWithDetails = assets.filter(asset => asset._detail);
          if (assetsWithDetails.length === 0) {
            return {
              platformStats: [],
              detectionData: []
            };
          }

          // Process the data for platform stats (limit processing to assets with loaded details)
          assetsWithDetails.forEach(asset => {
            const assetDetail = asset._detail;
            if (!assetDetail) return;
            
            // Process detected platforms
            if (assetDetail.count?.detected) {
              assetDetail.count.detected.forEach(platform => {
                const platformName = platform.name;
                if (!platformCounts[platformName]) {
                  const platformColor = platform.color_code || "#999999";
                  platformCounts[platformName] = { count: 0, color: platformColor };
                }
                platformCounts[platformName].count += platform.link_count;
              });
            }
          });
          
          // Format platform stats for pie chart
          const platformStats = Object.entries(platformCounts)
            .map(([name, data]) => ({
              name,
              value: data.count,
              color: data.color
            }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 5); // Limit to top 5 platforms for better performance
          
          return {
            platformStats,
            detectionData: [] // This would be populated with timeline data from assets
          };
        }
      })
    )
  )
);
