
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { useAssetStore } from '@/store/assetStore';
import { useProtectedRoute } from '@/hooks/useProtectedRoute';
import AssetDetailSkeleton from '@/components/assets/AssetDetailSkeleton';
import { useAuthStore } from '@/store/authStore';

// Import component for the Asset Detail - using named export
import { AssetDetail as AssetDetailContent } from '@/components/assets/AssetDetail';

const AssetDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isLoading: isAuthLoading } = useProtectedRoute();
  const { getAssetDetail, assetDetail, isLoadingDetail } = useAssetStore();
  const { isAuthenticated } = useAuthStore();
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const loadAsset = async () => {
      if (!id) {
        setInitialLoading(false);
        return;
      }
      
      try {
        // Add timeout to prevent infinite loading
        const timeoutId = setTimeout(() => {
          console.error('Asset loading timeout');
          setInitialLoading(false);
        }, 10000); // 10 second timeout
        
        // Check if we already have this asset's details
        await getAssetDetail(parseInt(id));
        
        clearTimeout(timeoutId);
        
        // Add a small delay to allow for animations
        setTimeout(() => {
          setInitialLoading(false);
        }, 300);
      } catch (error) {
        console.error('Error loading asset:', error);
        setInitialLoading(false);
      }
    };
    
    if (!isAuthLoading && isAuthenticated) {
      loadAsset();
    } else if (!isAuthenticated && !isAuthLoading) {
      // If not authenticated and auth loading is done, set loading to false
      setInitialLoading(false);
    }
  }, [id, getAssetDetail, isAuthLoading, isAuthenticated]);

  const handleBack = () => {
    navigate('/asset');
  };
  
  if (isAuthLoading || initialLoading) {
    return (
      <DashboardLayout>
        <AssetDetailSkeleton onBack={handleBack} />
      </DashboardLayout>
    );
  }

  if (!assetDetail) {
    return (
      <DashboardLayout>
        <div className="container mx-auto p-4">
          <button 
            onClick={handleBack}
            className="flex items-center text-blue-600 hover:underline mb-4"
          >
            &larr; Back to all assets
          </button>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 text-center">
            <h2 className="text-xl font-semibold mb-2">Asset Not Found</h2>
            <p>The asset you're looking for doesn't exist or has been removed.</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <AssetDetailContent onBack={handleBack} />
    </DashboardLayout>
  );
};

export default AssetDetail;
