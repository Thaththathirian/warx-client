
import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { AssetDetail as AssetDetailComponent } from '@/components/assets/AssetDetail';
import { useAssetStore } from '@/store/assetStore';
import { useAuthStore } from '@/store/authStore';
import { useProtectedRoute } from '@/hooks/useProtectedRoute';
import { toast } from "sonner";
import { ErrorBoundary } from 'react-error-boundary';
import AssetDetailSkeleton from "@/components/assets/AssetDetailSkeleton";

const ErrorFallback = ({ error, resetErrorBoundary }) => {
  const navigate = useNavigate();
  
  return (
    <div className="p-6 bg-red-50 dark:bg-red-900/20 rounded-md text-center">
      <h3 className="text-lg font-medium text-red-800 dark:text-red-200">Something went wrong</h3>
      <p className="mt-2 text-red-700 dark:text-red-300">{error.message}</p>
      <div className="mt-4 flex space-x-4 justify-center">
        <button 
          onClick={() => navigate('/assets')} 
          className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-md"
        >
          Go back to Assets
        </button>
        <button 
          onClick={resetErrorBoundary} 
          className="px-4 py-2 bg-blue-500 text-white rounded-md"
        >
          Try again
        </button>
      </div>
    </div>
  );
};

const AssetDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const { getAssets, assets, selectedAsset, selectAsset, getAssetDetail, isLoadingDetail } = useAssetStore();
  const { isAuthenticated } = useProtectedRoute();
  const [isLoading, setIsLoading] = useState(true);
  const assetFetchRef = useRef(false);
  const hasAttemptedFetch = useRef(false);

  // Memoize the fetchAsset function to prevent unnecessary recreations
  const fetchAsset = useCallback(async () => {
    if (!id || hasAttemptedFetch.current) {
      return;
    }
    
    hasAttemptedFetch.current = true;
    
    try {
      setIsLoading(true);
      
      // If no assets loaded, get them first
      if (assets.length === 0) {
        await getAssets();
      }
      
      // Find the asset in our current assets list
      const asset = assets.find(a => a.id.toString() === id);
      const assetId = parseInt(id);

      // If we have the asset, select it and fetch details immediately
      if (asset) {
        selectAsset(asset);
        // Force a direct fetch of details regardless of cache
        await getAssetDetail(asset.id);
      } else if (!isNaN(assetId)) {
        // If we couldn't find the asset but have a valid ID, try to get details directly
        // First create a minimal asset object to prevent null reference errors
        const minimalAsset = {
          id: assetId,
          name: "Loading...",
          description: "",
          image: "",
          torrent_id: null,
          start_date: "",
          end_date: "",
          status: "loading",
          project_id: 0,
          created_at: "",
          updated_at: ""
        };
        
        // Select this minimal asset first to prevent null reference errors
        selectAsset(minimalAsset);
        
        // Then fetch the full details
        await getAssetDetail(assetId);
      } else {
        toast.error("Invalid asset ID");
        navigate('/assets');
      }
      setIsLoading(false);
    } catch (error) {
      console.error("Error fetching asset:", error);
      toast.error("Failed to load asset details");
      navigate('/assets');
      setIsLoading(false);
    }
  }, [id, assets, navigate, getAssets, selectAsset, getAssetDetail]);
  
  // Reset flags when ID changes
  useEffect(() => {
    if (id) {
      hasAttemptedFetch.current = false;
    }
  }, [id]);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }
    
    // Use a ref to prevent multiple fetches and infinite loops
    if (!assetFetchRef.current && id) {
      assetFetchRef.current = true;
      fetchAsset();
    }

    return () => {
      // Reset the ref when component unmounts
      assetFetchRef.current = false;
    };
  }, [isAuthenticated, fetchAsset, id]);

  // Update loading state based on store data
  useEffect(() => {
    if (!isLoadingDetail && selectedAsset && selectedAsset.id.toString() === id) {
      setIsLoading(false);
    }
  }, [isLoadingDetail, selectedAsset, id]);

  const handleBack = useCallback(() => {
    navigate('/assets');
  }, [navigate]);

  const handleReset = useCallback(() => {
    // Reset the error state and try loading again
    if (id) {
      const assetId = parseInt(id);
      if (!isNaN(assetId)) {
        assetFetchRef.current = false; // Reset the ref to allow fetching again
        hasAttemptedFetch.current = false; // Allow fetching again
        getAssetDetail(assetId);
      }
    }
  }, [id, getAssetDetail]);

  if (!isAuthenticated) return null;

  return (
    <DashboardLayout>
      <div className="container mx-auto p-4 max-w-screen-2xl">
        <ErrorBoundary FallbackComponent={ErrorFallback} onReset={handleReset}>
          {isLoading ? (
            <AssetDetailSkeleton onBack={handleBack} />
          ) : selectedAsset ? (
            <AssetDetailComponent 
              asset={selectedAsset} 
              onBack={handleBack}
            />
          ) : (
            <div className="text-center py-12">
              <p>Asset not found</p>
              <button 
                onClick={() => navigate('/assets')} 
                className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-md"
              >
                Go back to Assets
              </button>
            </div>
          )}
        </ErrorBoundary>
      </div>
    </DashboardLayout>
  );
};

export default AssetDetailPage;
