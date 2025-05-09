
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useAssetStore } from '@/store/assetStore';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { AssetGrid } from '@/components/assets/AssetGrid';
import { useProtectedRoute } from '@/hooks/useProtectedRoute';
import { Skeleton } from '@/components/ui/skeleton';

const AssetsLoadingSkeleton = () => (
  <div className="container mx-auto p-4">
    <Skeleton className="h-8 w-48 mb-6" />
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {[1, 2, 3, 4, 5, 6].map(i => (
        <div key={i} className="border rounded-lg overflow-hidden bg-white dark:bg-gray-800 shadow-sm">
          <Skeleton className="h-48 w-full" />
          <div className="p-4">
            <Skeleton className="h-5 w-3/4 mb-2" />
            <Skeleton className="h-4 w-full mb-4" />
            <div className="flex justify-between items-center">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-8 w-8 rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const Assets = () => {
  const { isLoading: isAuthLoading } = useProtectedRoute();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const { getAssets, selectAsset, isLoading, isInitialLoad } = useAssetStore();

  useEffect(() => {
    if (!isAuthLoading) {
      // Use a single efficient call to get assets
      getAssets();
      // Clear any selected asset when viewing the assets page
      selectAsset(null);
    }
  }, [isAuthLoading, getAssets, selectAsset]);

  if (isAuthLoading || (isLoading && isInitialLoad)) {
    return (
      <DashboardLayout>
        <AssetsLoadingSkeleton />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-6">Content Assets</h1>
        <AssetGrid onAssetClick={(asset) => navigate(`/assets/${asset.id}`)} />
      </div>
    </DashboardLayout>
  );
};

export default Assets;
