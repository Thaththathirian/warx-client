
import React, { useState, useEffect, useMemo } from 'react';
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
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import ReactApexChart from "react-apexcharts";
import { ApexOptions } from 'apexcharts';

const Dashboard = () => {
  const { user } = useAuthStore();
  const { assets, getAssets, getAssetDetail } = useAssetStore();
  const navigate = useNavigate();
  const [content, setContent] = useState<string | null>(null);
  const [timeframe, setTimeframe] = useState<"daily" | "weekly" | "monthly">("weekly");
  const [isLoading, setIsLoading] = useState(true);
  const [detailsLoaded, setDetailsLoaded] = useState(false);

  // Used for detection activity chart
  const colors = {
    detected: "#9b87f5",
    enforced: "#34A853",
    removed: "#FF6B6B"
  };

  // Loading indicator component using ApexChart
  const LoadingIndicator = () => {
    const options: ApexOptions = {
      chart: {
        height: 350,
        type: 'radialBar' as 'radialBar',
        toolbar: {
          show: true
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
            image: undefined,
            imageOffsetX: 0,
            imageOffsetY: 0,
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
            margin: 0, // margin is in pixels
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
              formatter: function(val: any) {
                return parseInt(val.toString());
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
      <ReactApexChart 
        options={options} 
        series={[75]} 
        type="radialBar" 
        height={220} 
      />
    );
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const loadData = async () => {
      setIsLoading(true);
      try {
        // Get assets with a smaller batch size to prevent browser freezes
        await getAssets(1, 10);
        setContent(`Welcome, ${user.name}! No more Guessing...`);
      } catch (error) {
        console.error("Error loading dashboard data:", error);
        toast.error("Failed to load dashboard data");
      } finally {
        setIsLoading(false);
      }
    };
    
    loadData();
  }, [user, navigate, getAssets]);

  // Load asset details in parallel for all assets
  useEffect(() => {
    const loadAllAssetDetails = async () => {
      if (!assets || assets.length === 0 || detailsLoaded) return;
      
      try {
        // Create an array of promises to load all asset details in parallel
        const detailPromises = assets.map(asset => getAssetDetail(asset.id));
        
        // Wait for all details to be loaded
        await Promise.all(detailPromises);
        setDetailsLoaded(true);
      } catch (error) {
        console.error("Error loading asset details:", error);
      }
    };
    
    loadAllAssetDetails();
  }, [assets, getAssetDetail, detailsLoaded]);

  // Calculate summary stats using memoization to prevent recalculations
  const { summaryStats, detectionData } = useMemo(() => {
    // Initialize with default values
    const stats = {
      detected: 0,
      enforced: 0,
      removed: 0
    };
    
    // Return default values if assets aren't loaded
    if (!assets || assets.length === 0) {
      return { 
        summaryStats: stats,
        detectionData: []
      };
    }

    // Timeline data containers - limit data points to reduce processing
    const weeklyData: Record<string, { detected: number; enforced: number; removed: number }> = {};
    
    // Process each asset that has details loaded
    const assetsWithDetails = assets.filter(asset => asset._detail);
    
    // Process the data
    assetsWithDetails.forEach(asset => {
      if (!asset._detail) return;
      
      const detail = asset._detail;
      
      if (detail?.count?.totals) {
        // Add to summary statistics
        stats.detected += detail.count.totals.detected || 0;
        stats.enforced += detail.count.totals.enforced || 0;
        stats.removed += detail.count.totals.removed || 0;
        
        // Process weekly stats - only this since it's the default view
        if (detail.statistics?.weekly_stats) {
          // Process a limited number of weeks to improve performance
          const limitedWeeks = detail.statistics.weekly_stats.slice(0, 8);
          limitedWeeks.forEach(stat => {
            if (!weeklyData[stat.week]) {
              weeklyData[stat.week] = { detected: 0, enforced: 0, removed: 0 };
            }
            weeklyData[stat.week].detected += stat.count.detected || 0;
            weeklyData[stat.week].enforced += stat.count.enforced || 0;
            weeklyData[stat.week].removed += stat.count.removed || 0;
          });
        }
      }
    });

    // Convert weekly data for charting
    const chartData = Object.entries(weeklyData)
      .map(([key, data]) => ({
        name: key,
        detected: data.detected,
        enforced: data.enforced,
        removed: data.removed
      }))
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(-6); // Limit to recent 6 data points

    return {
      summaryStats: stats,
      detectionData: chartData
    };
  }, [assets]);

  if (!user) {
    return null;
  }

  const getGradientClass = (type: 'detected' | 'enforced' | 'removed') => {
    if (type === 'detected') return 'bg-gradient-to-r from-blue-400 to-blue-600';
    if (type === 'enforced') return 'bg-gradient-to-r from-green-400 to-green-600';
    if (type === 'removed') return 'bg-gradient-to-r from-orange-400 to-orange-600';
    return '';
  };

  // Calculate rates using actual data
  const enforcementRate = summaryStats.detected > 0 
    ? Math.round((summaryStats.enforced / summaryStats.detected) * 100) 
    : 0;
  
  const removalRate = summaryStats.enforced > 0 
    ? Math.round((summaryStats.removed / summaryStats.enforced) * 100) 
    : 0;

  const totalActions = summaryStats.detected + summaryStats.enforced + summaryStats.removed;

  return (
    <DashboardLayout>
      <div className="container mx-auto p-4 overflow-x-hidden">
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
              {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="p-4 rounded-lg border flex flex-col items-center justify-center">
                      <LoadingIndicator />
                    </div>
                  ))}
                </div>
              ) : (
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
              )}
            </CardContent>
          </Card>

          {/* Key metrics cards */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="p-4 rounded-lg border flex items-center justify-center">
                  <LoadingIndicator />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard 
                title="Enforcement Rate" 
                value={`${enforcementRate}%`}
                description="of detected content enforced"
                delay={0}
              />
              <StatCard 
                title="Removal Rate" 
                value={`${removalRate}%`}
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
                value={`${totalActions}`}
                description="across all assets"
                delay={3}
              />
            </div>
          )}

          {/* Only render detection activity chart once data is loaded */}
          {!isLoading && detectionData.length > 0 && (
            <Card className="overflow-hidden">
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
          
          {/* Overview Charts (don't use lazy loading - render immediately) */}
          {!isLoading && (
            <div className="overflow-hidden">
              <DashboardOverviewCharts />
            </div>
          )}

          {/* Platform Distribution Summary */}
          {!isLoading && (
            <Card className="overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-xl">Platform Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <PlatformDistributionSummary />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
