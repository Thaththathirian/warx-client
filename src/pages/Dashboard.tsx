import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import { useAssetStore } from "@/store/assetStore";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import PlatformDistributionSummary from "@/components/dashboard/PlatformDistributionSummary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Check } from "@/components/assets/icons/CustomIcons";
import { Ban } from "lucide-react";
import DashboardOverviewCharts from "@/components/dashboard/DashboardOverviewCharts";
import DashboardDetectionActivityChart from "@/components/dashboard/DashboardDetectionActivityChart";
import StatCard from "@/components/dashboard/StatCard";
import { toast } from "sonner";
import PlatformDistributionChart from "@/components/assets/PlatformDistributionChart";
import DashboardTorrentSummary from "@/components/dashboard/DashboardTorrentSummary";
import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton";
import { useProtectedRoute } from "@/hooks/useProtectedRoute";
import AnimatedCounter from "@/components/common/AnimatedCounter";

interface PlatformChartData {
  name: string;
  value: number;
  color: string;
  icon: string;  // Changed from optional to required to match component expectations
}

interface DetectionDataPoint {
  name: string;
  detected: number;
  enforced: number;
  removed: number;
}

const Dashboard = () => {
  const { isLoading: isAuthLoading, isAuthenticated } = useProtectedRoute();
  const { user } = useAuthStore();
  const { assets, getAssets, getAssetDetail, isInitialLoad, isLoading } =
    useAssetStore();
  const navigate = useNavigate();

  // Move all useState declarations to the top level to maintain consistent hook order
  const [content, setContent] = useState<string | null>(null);
  const [timeframe, setTimeframe] = useState<"daily" | "weekly" | "monthly">(
    "daily"
  );
  const [detailsLoaded, setDetailsLoaded] = useState(false);
  const [loadingFinished, setLoadingFinished] = useState(false);
  const [hasTried, setHasTried] = useState(false);
  
  // Use refs to prevent duplicate asset loading
  const assetsFetched = useRef(false);
  const detailsFetched = useRef(false);

  // Used for detection activity chart
  const colors = {
    detected: "#9b87f5",
    enforced: "#34A853",
    removed: "#FF6B6B",
  };

  // Load initial assets with useCallback to prevent re-creation
  const loadAssets = useCallback(async (force = false) => {
    if (!user || assetsFetched.current) {
      return;
    }

    try {
      assetsFetched.current = true;
      // Get assets with a smaller batch size to prevent browser freezes
      await getAssets(1, 20, force);
      setContent(`Welcome, ${user.name}! No more Guessing...`);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
      if (hasTried) {
        toast.error("Failed to load dashboard data");
      }
    }
    setHasTried(true);
  }, [user, getAssets, hasTried]);

  // Load initial assets
  useEffect(() => {
    if (isAuthenticated) {
      // Add a small delay to ensure session is fully established
      const timer = setTimeout(() => {
        loadAssets(true); // force fetch on mount
      }, 500); // 500ms delay
      
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, loadAssets]);

  // Load asset details sequentially, but only once AND after assets are loaded
  const loadAssetDetails = useCallback(async () => {
    if (!assets || assets.length === 0 || detailsFetched.current) {
      return;
    }

    try {
      detailsFetched.current = true;

      // Add delay before fetching details to ensure session is stable
      await new Promise(resolve => setTimeout(resolve, 500));

      // Load asset details sequentially instead of parallel to prevent conflicts
      const assetsToLoad = assets.slice(0, 5);
      
      for (const asset of assetsToLoad) {
        try {
          await getAssetDetail(asset.id);
          // Add small delay between each request to prevent overwhelming the server
          await new Promise(resolve => setTimeout(resolve, 200));
        } catch (error) {
          console.error(`Error loading asset ${asset.id} details:`, error);
          // Continue with other assets even if one fails
        }
      }
      
      setDetailsLoaded(true);

      // Add a small delay before showing content to allow for animations
      setTimeout(() => {
        setLoadingFinished(true);
      }, 300);
    } catch (error) {
      console.error("Error loading asset details:", error);
      // Still mark as finished even if there's an error
      setLoadingFinished(true);
    }
  }, [assets, getAssetDetail]);

  // Load asset details effect
  useEffect(() => {
    loadAssetDetails();
  }, [loadAssetDetails]);

  // Calculate summary stats using memoization to prevent recalculations
  const { summaryStats, detectionData } = useMemo(() => {
    // Initialize with default values
    const stats = {
      detected: 0,
      enforced: 0,
      removed: 0,
    };

    // Return default values if assets aren't loaded
    if (!assets || assets.length === 0) {
      return {
        summaryStats: stats,
        detectionData: [],
      };
    }

    // Timeline data containers for different timeframes
    const dailyData: Record<
      string,
      { detected: number; enforced: number; removed: number }
    > = {};
    const weeklyData: Record<
      string,
      { detected: number; enforced: number; removed: number }
    > = {};
    const monthlyData: Record<
      string,
      { detected: number; enforced: number; removed: number }
    > = {};

    // Process each asset that has details loaded
    const assetsWithDetails = assets.filter((asset) => asset._detail);

    // Process the data
    assetsWithDetails.forEach((asset) => {
      if (!asset._detail) return;

      const detail = asset._detail;

      if (detail?.count?.totals) {
        // Add to summary statistics
        stats.detected += detail.count.totals.detected || 0;
        stats.enforced += detail.count.totals.enforced || 0;
        stats.removed += detail.count.totals.removed || 0;

        // Process statistics for different timeframes
        if (detail.statistics) {
          // Process daily stats
          if (detail.statistics.daily_stats) {
            detail.statistics.daily_stats.forEach((stat) => {
              if (!stat.day) return; // Skip entries with invalid date format

              if (!dailyData[stat.day]) {
                dailyData[stat.day] = { detected: 0, enforced: 0, removed: 0 };
              }
              dailyData[stat.day].detected += stat.count.detected || 0;
              dailyData[stat.day].enforced += stat.count.enforced || 0;
              dailyData[stat.day].removed += stat.count.removed || 0;
            });
          }

          // Process weekly stats
          if (detail.statistics.weekly_stats) {
            detail.statistics.weekly_stats.forEach((stat) => {
              if (!stat.week) return; // Skip entries with invalid date format

              if (!weeklyData[stat.week]) {
                weeklyData[stat.week] = {
                  detected: 0,
                  enforced: 0,
                  removed: 0,
                };
              }
              weeklyData[stat.week].detected += stat.count.detected || 0;
              weeklyData[stat.week].enforced += stat.count.enforced || 0;
              weeklyData[stat.week].removed += stat.count.removed || 0;
            });
          }

          // Process monthly stats
          if (detail.statistics.monthly_stats) {
            detail.statistics.monthly_stats.forEach((stat) => {
              if (!stat.month) return; // Skip entries with invalid date format

              if (!monthlyData[stat.month]) {
                monthlyData[stat.month] = {
                  detected: 0,
                  enforced: 0,
                  removed: 0,
                };
              }
              monthlyData[stat.month].detected += stat.count.detected || 0;
              monthlyData[stat.month].enforced += stat.count.enforced || 0;
              monthlyData[stat.month].removed += stat.count.removed || 0;
            });
          }
        }
      }
    });

    // Get the correct data based on selected timeframe
    let timeframeData: Record<
      string,
      { detected: number; enforced: number; removed: number }
    >;
    if (timeframe === "daily") {
      timeframeData = dailyData;
    } else if (timeframe === "monthly") {
      timeframeData = monthlyData;
    } else {
      timeframeData = weeklyData;
    }

    // Convert data for charting and ensure proper date sorting
    const chartData = Object.entries(timeframeData)
      .map(([key, data]) => ({
        name: key,
        detected: data.detected,
        enforced: data.enforced,
        removed: data.removed,
      }))
      .sort((a, b) => {
        // Try to sort by date if the format allows it
        try {
          // For daily format (YYYY-MM-DD)
          if (a.name.includes("-") && b.name.includes("-")) {
            return new Date(a.name).getTime() - new Date(b.name).getTime();
          }
          // For other formats, use string comparison
          return a.name.localeCompare(b.name);
        } catch (e) {
          // Fallback to string comparison
          return a.name.localeCompare(b.name);
        }
      })
      .slice(-8); // Limit to recent data points

    return {
      summaryStats: stats,
      detectionData: chartData,
    };
  }, [assets, timeframe]);

  // Always call platformChartData useMemo regardless of conditions - fixed the extra hook issue
  const platformChartData = useMemo(() => {
    // Start with empty data
    const platformData: PlatformChartData[] = [];

    // Only process if we have loaded assets with details
    if (assets && assets.length > 0 && detailsLoaded) {
      // Process each asset that has details loaded
      const assetsWithDetails = assets.filter((asset) => asset._detail);

      // Platform counts
      const platformCounts: Record<string, { count: number; color: string }> =
        {};

      // Process all assets
      assetsWithDetails.forEach((asset) => {
        if (!asset._detail?.count?.detected) return;

        const topPlatforms = asset._detail.count.detected.slice(0, 8);
        topPlatforms.forEach((platform) => {
          if (!platformCounts[platform.name]) {
            platformCounts[platform.name] = {
              count: 0,
              color: platform.color_code || "#8b5cf6",
            };
          }
          platformCounts[platform.name].count += platform.link_count;
        });
      });

      // Convert to array and format for the chart
      Object.entries(platformCounts).forEach(([name, data]) => {
        platformData.push({
          name,
          value: data.count,
          color: data.color,
          icon: name.toLowerCase(), // Ensure icon is always provided, using lowercase name as fallback
        });
      });

      // Sort by count descending and return top 8
      return platformData.sort((a, b) => b.value - a.value).slice(0, 8);
    }

    return platformData;
  }, [assets, detailsLoaded]);

  // Reset refs when component unmounts to allow for re-fetching on remount
  useEffect(() => {
    return () => {
      assetsFetched.current = false;
      detailsFetched.current = false;
    };
  }, []);

  if (!user) {
    return null;
  }

  // Show skeleton while loading
  if (isAuthLoading || isLoading || isInitialLoad || !loadingFinished) {
    return (
      <DashboardLayout>
        <div className="container mx-auto p-4 overflow-x-hidden">
          <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
          <DashboardSkeleton />
        </div>
      </DashboardLayout>
    );
  }

  const getGradientClass = (type: "detected" | "enforced" | "removed") => {
    if (type === "detected")
      return "bg-gradient-to-r from-blue-400 to-blue-600";
    if (type === "enforced")
      return "bg-gradient-to-r from-green-400 to-green-600";
    if (type === "removed")
      return "bg-gradient-to-r from-orange-400 to-orange-600";
    return "";
  };

  // Calculate rates using actual data
  const enforcementRate =
    summaryStats.detected > 0
      ? Math.round((summaryStats.enforced / summaryStats.detected) * 100)
      : 0;

  const removalRate =
    summaryStats.enforced > 0
      ? Math.round((summaryStats.removed / summaryStats.enforced) * 100)
      : 0;

  const totalActions =
    summaryStats.detected + summaryStats.enforced + summaryStats.removed;

  return (
    <DashboardLayout>
      <div className="container mx-auto p-4 pt-1 overflow-x-hidden">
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
              <CardTitle className="text-xl">
                Content Protection Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div
                  className={`p-4 rounded-lg ${getGradientClass(
                    "detected"
                  )} text-white relative`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium">Detected</h3>
                    <Shield className="h-5 w-5 opacity-70" />
                  </div>
                  <p className="text-2xl font-bold">
                    <AnimatedCounter end={summaryStats.detected} />
                  </p>
                </div>

                <div
                  className={`p-4 rounded-lg ${getGradientClass(
                    "enforced"
                  )} text-white relative`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium">Enforced</h3>
                    <Check className="h-5 w-5 opacity-70" />
                  </div>
                  <p className="text-2xl font-bold">
                    <AnimatedCounter end={summaryStats.enforced} />
                  </p>
                </div>

                <div
                  className={`p-4 rounded-lg ${getGradientClass(
                    "removed"
                  )} text-white relative`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium">Removed</h3>
                    <Ban className="h-5 w-5 opacity-70" />
                  </div>
                  <p className="text-2xl font-bold">
                    <AnimatedCounter end={summaryStats.removed} />
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Key metrics cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Enforcement Rate"
              value={`${enforcementRate}%`}
              description="of detected content enforced"
              delay={0}
              animate={true}
            />
            <StatCard
              title="Removal Rate"
              value={`${removalRate}%`}
              description="of enforced content removed"
              delay={1}
              animate={true}
            />
            <StatCard
              title="Protection Coverage"
              value={assets?.length || 0}
              description="assets under protection"
              delay={2}
              animate={true}
            />
            <StatCard
              title="Total Actions"
              value={totalActions}
              description="across all assets"
              delay={3}
              animate={true}
            />
          </div>

          {/* Detection activity chart */}
          <div className="overflow-hidden">
            <div className="pt-4">
              <DashboardDetectionActivityChart
                timeframe={timeframe}
                setTimeframe={setTimeframe}
                detectionData={detectionData}
                colors={colors}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Platform Distribution Chart - upgraded with better sizing */}
            <Card className="overflow-hidden h-full flex flex-col">
              <CardHeader className="pb-2">
                <CardTitle className="text-xl">Platform Distribution</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 flex items-center justify-center py-4">
                <div className="w-full h-full flex items-center justify-center">
                  <PlatformDistributionChart platformData={platformChartData} />
                </div>
              </CardContent>
            </Card>

            {/* Overview Charts */}
            <DashboardOverviewCharts />
          </div>

          {/* Platform Analytics */}
          <Card className="overflow-hidden">
            <CardHeader className="pb-2">
              <CardTitle className="text-xl">Platform Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <PlatformDistributionSummary />
            </CardContent>
          </Card>

          {/* Torrent Summary - Commented out as requested */}
          {/* {detailsLoaded && <DashboardTorrentSummary />} */}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
