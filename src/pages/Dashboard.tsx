
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useAssetStore } from '@/store/assetStore';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import PlatformDistributionSummary from '@/components/dashboard/PlatformDistributionSummary';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Check } from '@/components/assets/icons/CustomIcons';
import { Ban } from 'lucide-react';
import DashboardOverviewCharts from '@/components/dashboard/DashboardOverviewCharts';
import DashboardDetectionActivityChart from '@/components/dashboard/DashboardDetectionActivityChart';
import StatCard from '@/components/dashboard/StatCard';

const Dashboard = () => {
  const { user } = useAuthStore();
  const { assets, getAssets, assetDetail, getAssetDetail } = useAssetStore();
  const navigate = useNavigate();
  const [content, setContent] = useState<string | null>(null);
  const [timeframe, setTimeframe] = useState<"daily" | "weekly" | "monthly">("weekly");
  const [isLoading, setIsLoading] = useState(true);
  const [summaryStats, setSummaryStats] = useState({
    detected: 0,
    enforced: 0,
    removed: 0
  });
  const [detectionData, setDetectionData] = useState<any[]>([]);

  // Used for detection activity chart
  const colors = {
    detected: "#9b87f5",
    enforced: "#34A853",
    removed: "#FF6B6B"
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const loadData = async () => {
      setIsLoading(true);
      await getAssets();
      // Load details for all assets to get accurate statistics
      setContent(`Welcome, ${user.name}! No more Guessing...`);
      setIsLoading(false);
    };
    
    loadData();
  }, [user, navigate, getAssets]);

  // Process all assets to calculate summary stats and prepare chart data
  useEffect(() => {
    if (!assets || assets.length === 0) return;

    // Function to load details for all assets and calculate summary
    const loadAssetDetails = async () => {
      let tempDetected = 0;
      let tempEnforced = 0;
      let tempRemoved = 0;
      
      // Prepare detection timeline data
      const dailyData: Record<string, { detected: number; enforced: number; removed: number }> = {};
      const weeklyData: Record<string, { detected: number; enforced: number; removed: number }> = {};
      const monthlyData: Record<string, { detected: number; enforced: number; removed: number }> = {};

      // Process each asset
      for (const asset of assets) {
        // Get asset detail if not already loaded
        await getAssetDetail(asset.id);
        
        // Use the loaded asset detail
        const detail = assetDetail;

        if (detail?.count?.totals) {
          // Add to summary statistics
          tempDetected += detail.count.totals.detected || 0;
          tempEnforced += detail.count.totals.enforced || 0;
          tempRemoved += detail.count.totals.removed || 0;
          
          // Process timeline data for charts
          if (detail.statistics) {
            // Process daily stats
            detail.statistics.daily_stats?.forEach(stat => {
              if (!dailyData[stat.day]) {
                dailyData[stat.day] = { detected: 0, enforced: 0, removed: 0 };
              }
              dailyData[stat.day].detected += stat.count.detected || 0;
              dailyData[stat.day].enforced += stat.count.enforced || 0;
              dailyData[stat.day].removed += stat.count.removed || 0;
            });

            // Process weekly stats
            detail.statistics.weekly_stats?.forEach(stat => {
              if (!weeklyData[stat.week]) {
                weeklyData[stat.week] = { detected: 0, enforced: 0, removed: 0 };
              }
              weeklyData[stat.week].detected += stat.count.detected || 0;
              weeklyData[stat.week].enforced += stat.count.enforced || 0;
              weeklyData[stat.week].removed += stat.count.removed || 0;
            });

            // Process monthly stats
            detail.statistics.monthly_stats?.forEach(stat => {
              if (!monthlyData[stat.month]) {
                monthlyData[stat.month] = { detected: 0, enforced: 0, removed: 0 };
              }
              monthlyData[stat.month].detected += stat.count.detected || 0;
              monthlyData[stat.month].enforced += stat.count.enforced || 0;
              monthlyData[stat.month].removed += stat.count.removed || 0;
            });
          }
        }
      }

      // Set summary stats
      setSummaryStats({
        detected: tempDetected,
        enforced: tempEnforced,
        removed: tempRemoved
      });

      // Convert timeline data for charting
      const formatChartData = (sourceData: Record<string, any>, timeKey: string) => {
        return Object.entries(sourceData).map(([key, data]) => ({
          name: key,
          detected: data.detected,
          enforced: data.enforced,
          removed: data.removed
        })).sort((a, b) => a.name.localeCompare(b.name));
      };

      // Update detection data based on selected timeframe
      if (timeframe === 'daily') {
        setDetectionData(formatChartData(dailyData, 'day'));
      } else if (timeframe === 'weekly') {
        setDetectionData(formatChartData(weeklyData, 'week'));
      } else {
        setDetectionData(formatChartData(monthlyData, 'month'));
      }
    };

    loadAssetDetails();
  }, [assets, assetDetail, getAssetDetail, timeframe]);

  // Update detection data whenever timeframe changes
  useEffect(() => {
    if (assets && assets.length > 0) {
      // Re-process data when timeframe changes
      const loadData = async () => {
        await getAssetDetail(assets[0].id);
      };
      loadData();
    }
  }, [timeframe, assets, getAssetDetail]);

  if (!user) {
    return null;
  }

  const getGradientClass = (type: 'detected' | 'enforced' | 'removed') => {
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
                <div className={`p-4 rounded-lg ${getGradientClass('detected')} text-white relative`}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium">Detected</h3>
                    <Shield className="h-5 w-5 opacity-70" />
                  </div>
                  <p className="text-2xl font-bold">{summaryStats.detected}</p>
                </div>
                
                <div className={`p-4 rounded-lg ${getGradientClass('enforced')} text-white relative`}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium">Enforced</h3>
                    <Check className="h-5 w-5 opacity-70" />
                  </div>
                  <p className="text-2xl font-bold">{summaryStats.enforced}</p>
                </div>
                
                <div className={`p-4 rounded-lg ${getGradientClass('removed')} text-white relative`}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium">Removed</h3>
                    <Ban className="h-5 w-5 opacity-70" />
                  </div>
                  <p className="text-2xl font-bold">{summaryStats.removed}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Key metrics cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <StatCard 
              title="Enforcement Rate" 
              value={`${summaryStats.detected > 0 ? Math.round((summaryStats.enforced / summaryStats.detected) * 100) : 0}%`}
              description="of detected content enforced"
              delay={0}
            />
            <StatCard 
              title="Removal Rate" 
              value={`${summaryStats.enforced > 0 ? Math.round((summaryStats.removed / summaryStats.enforced) * 100) : 0}%`}
              description="of enforced content removed"
              delay={1}
            />
            <StatCard 
              title="Protection Coverage" 
              value={`${assets?.length || 0}`}
              description="assets under protection"
              delay={2}
            />
            <StatCard 
              title="Total Actions" 
              value={`${summaryStats.detected + summaryStats.enforced + summaryStats.removed}`}
              description="across all assets"
              delay={3}
            />
          </div>

          {/* Detection Activity Chart */}
          {detectionData.length > 0 && (
            <Card>
              <CardContent className="pt-4">
                <DashboardDetectionActivityChart 
                  timeframe={timeframe}
                  setTimeframe={setTimeframe}
                  detectionData={detectionData}
                  colors={colors}
                />
              </CardContent>
            </Card>
          )}
          
          {/* Overview Charts (Pie, Bar charts) */}
          <DashboardOverviewCharts />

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
