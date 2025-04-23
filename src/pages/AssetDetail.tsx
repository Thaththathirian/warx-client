
import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { AssetDetail as AssetDetailComponent } from '@/components/assets/AssetDetail';
import { useAssetStore } from '@/store/assetStore';
import { useAuthStore } from '@/store/authStore';
import { useProtectedRoute } from '@/hooks/useProtectedRoute';
import { toast } from "sonner";

const AssetDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const { getAssets, assets, selectedAsset, selectAsset, getAssetDetail } = useAssetStore();
  const { isAuthenticated } = useProtectedRoute();

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }
    
    // If no ID provided, redirect to assets
    if (!id) {
      navigate('/assets');
      return;
    }
    
    const fetchAsset = async () => {
      try {
        // If no assets loaded, get them first
        if (assets.length === 0) {
          await getAssets();
        }
        
        // If we have an ID but no selected asset, find and select it
        if (!selectedAsset || selectedAsset.id.toString() !== id) {
          const asset = assets.find(a => a.id.toString() === id);
          if (asset) {
            selectAsset(asset);
          } else {
            // If we couldn't find the asset in the loaded assets, try to get its details directly
            const assetId = parseInt(id);
            if (!isNaN(assetId)) {
              await getAssetDetail(assetId);
            } else {
              toast.error("Invalid asset ID");
              navigate('/assets');
            }
          }
        }
      } catch (error) {
        console.error("Error fetching asset:", error);
        toast.error("Failed to load asset details");
        navigate('/assets');
      }
    };
    
    fetchAsset();
  }, [id, isAuthenticated, assets, selectedAsset, navigate, getAssets, selectAsset, getAssetDetail]);

  const handleBack = () => {
    navigate('/assets');
  };

  if (!isAuthenticated) return null;

  return (
    <DashboardLayout>
      <div className="container mx-auto p-4 max-w-screen-2xl">
        {selectedAsset ? (
          <AssetDetailComponent 
            asset={selectedAsset} 
            onBack={handleBack}
          />
        ) : (
          <div className="text-center py-12">
            <p>Loading asset details...</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AssetDetailPage;
