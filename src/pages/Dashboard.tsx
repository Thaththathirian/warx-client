
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useAssetStore } from '@/store/assetStore';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import PlatformDistributionSummary from '@/components/dashboard/PlatformDistributionSummary';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuthStore();
  const { assets, getAssets, assetDetail } = useAssetStore();
  const navigate = useNavigate();
  const { page } = useParams<{ page?: string }>();
  const [content, setContent] = useState<string | null>(null);

  // Calculate summary statistics from all assets
  const calculateSummaryStats = () => {
    let detected = 0;
    let enforced = 0;
    let removed = 0;

    if (assets && assets.length > 0) {
      // In a real implementation, we would load asset details for each
      // and then calculate the total counts
      assets.forEach(asset => {
        // This will be replaced with actual data when we have asset details loaded
        const assetData = assetDetail || { count: { totals: { detected: 0, enforced: 0, removed: 0 } } };
        detected += assetData.count?.totals?.detected || 0;
        enforced += assetData.count?.totals?.enforced || 0;
        removed += assetData.count?.totals?.removed || 0;
      });
    }

    return {
      detected,
      enforced,
      removed
    };
  };

  const summaryStats = calculateSummaryStats();

  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else {
      // Get assets on dashboard load to ensure we have data
      getAssets();
      setContent(`Welcome, ${user.name}! No more Guessing...`);
      // setContent(`Welcome, ${user.name}! You are on page: ${page || 'main'}`);
    }
  }, [user, navigate, page, getAssets]);

  if (!user) {
    return null;
  }

  const getGradientClass = (type: 'detected' | 'enforced' | 'removed') => {
    // These classes should be defined in your tailwind.config.js or CSS
    if (type === 'detected') return 'bg-gradient-to-r from-blue-400 to-blue-600';
    if (type === 'enforced') return 'bg-gradient-to-r from-green-400 to-green-600';
    if (type === 'removed') return 'bg-gradient-to-r from-orange-400 to-orange-600';
    return '';
  };

  return (
    <DashboardLayout>
      <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
        
        <div className="grid grid-cols-1 gap-6">
          {content && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-xl">Greetings!!!</CardTitle>
              </CardHeader>
              <CardContent>
                <p>{content}</p>
              </CardContent>
            </Card>
          )}
          

          
          {/* Summary statistics - show aggregated data from all assets */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xl">Content Protection Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className={`p-4 rounded-lg ${getGradientClass('detected')} text-white`}>
                  <h3 className="font-medium">Detected</h3>
                  <p className="text-2xl font-bold">{summaryStats.detected}</p>
                </div>
                
                <div className={`p-4 rounded-lg ${getGradientClass('enforced')} text-white`}>
                  <h3 className="font-medium">Enforced</h3>
                  <p className="text-2xl font-bold">{summaryStats.enforced}</p>
                </div>
                
                <div className={`p-4 rounded-lg ${getGradientClass('removed')} text-white`}>
                  <h3 className="font-medium">Removed</h3>
                  <p className="text-2xl font-bold">{summaryStats.removed}</p>
                </div>
              </div>
            </CardContent>
          </Card>

                    {/* Platform Distribution Summary */}
                    <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xl">Platform Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <PlatformDistributionSummary />
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
