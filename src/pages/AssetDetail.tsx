import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { AssetDetail as AssetDetailComponent } from '@/components/assets/AssetDetail';
import { useAssetStore } from '@/store/assetStore';
import { useAuthStore } from '@/store/authStore';
import { useProtectedRoute } from '@/hooks/useProtectedRoute';
import { toast } from "sonner";
import { ErrorBoundary } from 'react-error-boundary';
import { Skeleton } from "@/components/ui/skeleton";
import ReactApexChart from "react-apexcharts";
import { ApexOptions } from 'apexcharts';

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

// Loading indicator component using ApexChart
const LoadingIndicator = () => {
  const options: ApexOptions = {
    chart: {
      height: 280,
      type: 'radialBar',
      toolbar: {
        show: false
      }
    },
    plotOptions: {
      radialBar: {
        startAngle: -135,
        endAngle: 225,
        hollow: {
          margin: 0,
          size: '70%',
          background: '#fff',
          position: 'front',
          dropShadow: {
            enabled: true,
            top: 3,
            left: 0,
            blur: 4,
            opacity: 0.5
          }
        },
        track: {
          background: '#fff',
          strokeWidth: '67%',
          margin: 0,
          dropShadow: {
            enabled: true,
            top: -3,
            left: 0,
            blur: 4,
            opacity: 0.7
          }
        },
        dataLabels: {
          show: true,
          name: {
            offsetY: -10,
            show: true,
            color: '#888',
            fontSize: '17px'
          },
          value: {
            formatter: function(val) {
              return parseInt(val.toString()) + '%';
            },
            color: '#111',
            fontSize: '36px',
            show: true,
          }
        }
      }
    },
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'dark',
        type: 'horizontal',
        shadeIntensity: 0.5,
        gradientToColors: ['#ABE5A1'],
        inverseColors: true,
        opacityFrom: 1,
        opacityTo: 1,
        stops: [0, 100]
      }
    },
    stroke: {
      lineCap: 'round'
    },
    labels: ['Loading'],
  };

  return (
    <div className="flex justify-center items-center py-12">
      <div className="w-64">
        <ReactApexChart 
          options={options} 
          series={[75]} 
          type="radialBar" 
          height={280} 
        />
      </div>
    </div>
  );
};

const AssetDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const { getAssets, assets, selectedAsset, selectAsset, getAssetDetail } = useAssetStore();
  const { isAuthenticated } = useProtectedRoute();
  const [isLoading, setIsLoading] = useState(true);
  const [assetLoaded, setAssetLoaded] = useState(false);

  // Memoize the fetchAsset function to prevent unnecessary recreations
  const fetchAsset = useCallback(async () => {
    if (!id) {
      navigate('/assets');
      return;
    }
    
    try {
      setIsLoading(true);
      
      // If no assets loaded, get them first
      if (assets.length === 0) {
        await getAssets();
      }
      
      // Find the asset in our current assets list
      const asset = assets.find(a => a.id.toString() === id);

      // If we have the asset, select it
      if (asset) {
        selectAsset(asset);
        // Remove delay to make it load immediately
        try {
          await getAssetDetail(asset.id);
        } catch (error) {
          console.error("Error loading asset details:", error);
        }
        setAssetLoaded(true);
        setIsLoading(false);
      } else {
        // If we couldn't find the asset in the loaded assets, try to get its details directly
        const assetId = parseInt(id);
        if (!isNaN(assetId)) {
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
          
          // Then fetch the full details without waiting
          try {
            await getAssetDetail(assetId);
          } catch (error) {
            console.error("Error loading asset details:", error);
          }
          setAssetLoaded(true);
          setIsLoading(false);
        } else {
          toast.error("Invalid asset ID");
          navigate('/assets');
        }
      }
    } catch (error) {
      console.error("Error fetching asset:", error);
      toast.error("Failed to load asset details");
      navigate('/assets');
      setIsLoading(false);
    }
  }, [id, assets, navigate, getAssets, selectAsset, getAssetDetail]);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }
    
    fetchAsset();
  }, [isAuthenticated, fetchAsset]);

  const handleBack = useCallback(() => {
    navigate('/assets');
  }, [navigate]);

  const handleReset = useCallback(() => {
    // Reset the error state and try loading again
    if (id) {
      const assetId = parseInt(id);
      if (!isNaN(assetId)) {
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
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Skeleton className="h-10 w-40" />
                <Skeleton className="h-8 w-20" />
              </div>
              <div className="flex justify-center items-center py-6">
                <LoadingIndicator />
              </div>
            </div>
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
