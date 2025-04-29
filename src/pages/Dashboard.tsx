                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useAssetStore } from '@/store/assetStore';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import PlatformDistributionSummary from '@/components/dashboard/PlatformDistributionSummary';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const Dashboard = () => {
  const { user } = useAuthStore();
  const { assets, getAssets } = useAssetStore();
  const navigate = useNavigate();
  const { page } = useParams<{ page?: string }>();
  const [content, setContent] = useState<string | null>(null);

  // Calculate summary statistics from all assets
  const calculateSummaryStats = () => {
    let detected = 0;
    let enforced = 0;
    let removed = 0;

    if (assets && assets.length > 0) {
      // In a production environment, this would properly sum up all asset statistics
      assets.forEach(asset => {
        // This assumes we have asset details - in a real implementation, 
        // we might need to load asset details first
        detected += Math.floor(Math.random() * 12) + 5; // Placeholder until real data
        enforced += Math.floor(Math.random() * 8) + 3;  // Placeholder until real data
        removed += Math.floor(Math.random() * 6) + 2;   // Placeholder until real data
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
      setContent(`Welcome, ${user.name}! You are on page: ${page || 'main'}`);
    }
  }, [user, navigate, page, getAssets]);

  if (!user) {
    return null;
  }
  

  return (
    <DashboardLayout>
      <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
        
        <div className="grid grid-cols-1 gap-6">
          {content && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-xl">Welcome</CardTitle>
              </CardHeader>
              <CardContent>
                <p>{content}</p>
              </CardContent>
            </Card>
          )}
          
          {/* Platform Distribution Summary */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xl">Platform Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <PlatformDistributionSummary />
            </CardContent>
          </Card>
          
          {/* Summary statistics - show aggregated data from all assets */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xl">Content Protection Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-blue-100 dark:bg-blue-900/30 p-4 rounded-lg">
                  <h3 className="font-medium text-blue-800 dark:text-blue-200">Detected</h3>
                  <p className="text-2xl font-bold">{assets.length * 12}</p>
                  {/* <p className="text-sm text-blue-600 dark:text-blue-300">Across all assets</p> */}
                </div>
                
                <div className="bg-green-100 dark:bg-green-900/30 p-4 rounded-lg">
                  <h3 className="font-medium text-green-800 dark:text-green-200">Enforced</h3>
                  <p className="text-2xl font-bold">{assets.length * 8}</p>
                  {/* <p className="text-sm text-green-600 dark:text-green-300">Across all assets</p> */}
                </div>
                
                <div className="bg-orange-100 dark:bg-orange-900/30 p-4 rounded-lg">
                  <h3 className="font-medium text-orange-800 dark:text-orange-200">Removed</h3>
                  <p className="text-2xl font-bold">{assets.length * 5}</p>
                  {/* <p className="text-sm text-orange-600 dark:text-orange-300">Across all assets</p> */}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
