import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { useAssetStore } from '@/store/assetStore';
import { useProtectedRoute } from '@/hooks/useProtectedRoute';
import AssetDetailSkeleton from '@/components/assets/AssetDetailSkeleton';

// Import component for the Asset Detail - created in another file to keep this one focused
import { AssetDetail as AssetDetailContent } from '@/components/assets/AssetDetail';

const AssetDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isLoading: isAuthLoading } = useProtectedRoute();
  const { getAssetDetail, assetDetail, isLoadingDetail } = useAssetStore();
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const loadAsset = async () => {
      if (!id) return;
      
      try {
        // Check if we already have this asset's details
        await getAssetDetail(parseInt(id));
        
        // Add a small delay to allow for animations
        setTimeout(() => {
          setInitialLoading(false);
        }, 300);
      } catch (error) {
        console.error('Error loading asset:', error);
        setInitialLoading(false);
      }
    };
    
    if (!isAuthLoading) {
      loadAsset();
    }
  }, [id, getAssetDetail, isAuthLoading]);

  const handleBack = () => {
    navigate('/assets');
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
