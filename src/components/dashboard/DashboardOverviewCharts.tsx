
import React, { useEffect, useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAssetStore } from "@/store/assetStore";
import { ChartContainer } from "@/components/ui/chart";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import { PLATFORMS, getPlatformIcon } from "../common/PlatformIcons";
import { Skeleton } from "@/components/ui/skeleton";
import { PieChartIcon, BarChart3 } from "lucide-react";
import { useResizeObserver } from "@/hooks/useResizeObserver";

// Custom color palette for consistency with TopPiratedPlatformsDonutChart
const PLATFORM_COLORS = {
  youtube: "#FF0000",
  twitter: "#1DA1F2",
  facebook: "#1877F2",
  instagram: "#E4405F",
  tiktok: "#010101",
  telegram: "#26A5E4",
  threads: "#000000",
  reddit: "#FF4500",
  pinterest: "#E60023",
  linkedin: "#0A66C2",
  whatsapp: "#25D366",
  discord: "#5865F2",
  twitch: "#9146FF",
  spotify: "#1DB954",
  vimeo: "#1AB7EA",
  dailymotion: "#0066DC",
  soundcloud: "#FF3300",
  tumblr: "#36465D",
};

const COLORS = [
  "#9b87f5", // Primary Purple (matches the dashboard color)
  "#7E69AB", // Secondary Purple
  "#6E59A5", // Tertiary Purple
  "#0ea5e9", // Blue
  "#10b981", // Green
  "#f43f5e", // Red
  "#f97316", // Orange
  "#eab308"  // Yellow
];

// Get platform color helper function
const getPlatformColor = (platformName: string): string => {
  const lowerName = platformName.toLowerCase();

  // Check exact matches
  if (PLATFORM_COLORS[lowerName]) {
    return PLATFORM_COLORS[lowerName];
  }

  // Check partial matches
  for (const [key, color] of Object.entries(PLATFORM_COLORS)) {
    if (lowerName.includes(key)) {
      return color;
    }
  }

  // Fallback to index-based color
  return COLORS[Math.floor(Math.random() * COLORS.length)];
};

// Component that renders pie and bar charts for platform distribution
const DashboardOverviewCharts = () => {
  const { assets } = useAssetStore();
  const [platformStats, setPlatformStats] = useState<any[]>([]);
  const [platformDetectionStats, setPlatformDetectionStats] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pieContainerRef, pieDimensions] = useResizeObserver();
  const [barContainerRef, barDimensions] = useResizeObserver();

  // Define all custom hooks and useMemo calls first, in a consistent order
  // Custom tooltip for PieChart
  const CustomPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-2 border rounded shadow-sm text-sm">
          <div className="font-medium">{data.name}</div>
          <div>Count: {data.value}</div>
        </div>
      );
    }
    return null;
  };

  // Always define all useMemo hooks regardless of loading state or conditions
  const pieChartConfig = useMemo(() => {
    return {
      ...(platformStats.reduce((acc, platform) => {
        if (platform && platform.name) {
          acc[platform.name] = { color: platform.color };
        }
        return acc;
      }, {} as Record<string, { color: string }>)),
    };
  }, [platformStats]);

  const barChartConfig = useMemo(() => {
    return {
      detected: { color: "#9b87f5" },
      enforced: { color: "#34A853" },
      removed: { color: "#FF6B6B" },
      ...(platformDetectionStats.reduce((acc, platform) => {
        if (platform && platform.name) {
          acc[platform.name] = { color: platform.color };
        }
        return acc;
      }, {} as Record<string, { color: string }>)),
    };
  }, [platformDetectionStats]);

  // Memoized function to process platform data - always define it, don't conditionally create
  const processPlatformData = useMemo(() => {
    return () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // To store platform counts
        const platformCounts: Record<string, { count: number; color: string }> = {};
        const platformDetectionCounts: Record<string, { 
          detected: number;
          enforced: number; 
          removed: number;
          color: string;
        }> = {};

        // Only process assets that have details loaded
        const assetsWithDetails = assets.filter(asset => asset._detail);
        
        if (assetsWithDetails.length === 0) {
          setIsLoading(false);
          return;
        }
        
        // Process all asset data at once
        assetsWithDetails.forEach(asset => {
          const assetDetail = asset._detail;
          if (!assetDetail) return;
          
          // Process detected platforms
          if (assetDetail.count?.detected) {
            // Limit to top platforms to improve performance
            const topPlatforms = assetDetail.count.detected.slice(0, 10);
            topPlatforms.forEach(platform => {
              const platformName = platform.name;
              
              // Update platform counts
              if (!platformCounts[platformName]) {
                // Get platform color
                const platformColor = getPlatformColor(platformName);
                platformCounts[platformName] = { count: 0, color: platformColor };
              }
              platformCounts[platformName].count += platform.link_count;

              // Update platform detection stats
              if (!platformDetectionCounts[platformName]) {
                const platformColor = getPlatformColor(platformName);
                platformDetectionCounts[platformName] = { 
                  detected: 0, 
                  enforced: 0, 
                  removed: 0,
                  color: platformColor 
                };
              }
              // Add detection count
              platformDetectionCounts[platformName].detected += platform.link_count;
            });
          }

          // Add enforcement data
          if (assetDetail.count?.enforced) {
            // Limit to top platforms
            const topPlatforms = assetDetail.count.enforced.slice(0, 10);
            topPlatforms.forEach(platform => {
              const platformName = platform.name;
              if (!platformDetectionCounts[platformName]) {
                const platformColor = getPlatformColor(platformName);
                platformDetectionCounts[platformName] = { 
                  detected: 0, 
                  enforced: 0, 
                  removed: 0, 
                  color: platformColor 
                };
              }
              platformDetectionCounts[platformName].enforced += platform.link_count;
            });
          }

          // Add removal data
          if (assetDetail.count?.removed) {
            // Limit to top platforms
            const topPlatforms = assetDetail.count.removed.slice(0, 10);
            topPlatforms.forEach(platform => {
              const platformName = platform.name;
              if (!platformDetectionCounts[platformName]) {
                const platformColor = getPlatformColor(platformName);
                platformDetectionCounts[platformName] = { 
                  detected: 0, 
                  enforced: 0, 
                  removed: 0, 
                  color: platformColor 
                };
              }
              platformDetectionCounts[platformName].removed += platform.link_count;
            });
          }
        });

        // Format data for pie chart
        const formattedPlatformStats = Object.entries(platformCounts)
          .map(([name, data]) => ({
            name,
            value: data.count,
            color: data.color,
            icon: getPlatformIcon(name)
          }))
          .sort((a, b) => b.value - a.value)
          .slice(0, 5); // Limit to top 5 platforms for better performance

        setPlatformStats(formattedPlatformStats);

        // Format data for bar chart
        const formattedDetectionStats = Object.entries(platformDetectionCounts)
          .map(([name, data]) => ({
            name,
            detected: data.detected,
            enforced: data.enforced,
            removed: data.removed,
            color: data.color
          }))
          .sort((a, b) => b.detected - a.detected)
          .slice(0, 4); // Top 4 platforms

        setPlatformDetectionStats(formattedDetectionStats);
        setIsLoading(false);
      } catch (e) {
        console.error("Error processing platform data:", e);
        setError("Failed to load chart data");
        setIsLoading(false);
      }
    };
  }, [assets]);

  // Effect should come after all memos and state declarations
  useEffect(() => {
    if (!assets || assets.length === 0) {
      setIsLoading(false);
      return;
    }

    processPlatformData();
  }, [assets, processPlatformData]);

  // Responsive label formatter based on container size
  const getResponsiveLabelFormatter = (dimensions: any) => {
    if (!dimensions) return (value: string) => value;
    
    const isSmallContainer = dimensions.width < 500;
    
    return (value: string) => {
      if (isSmallContainer) {
        return value.length > 6 ? `${value.substring(0, 6)}...` : value;
      }
      return value.length > 10 ? `${value.substring(0, 10)}...` : value;
    };
  };

  // Rendering logic - return early but after all hooks are defined
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[1, 2].map(i => (
          <Card key={i} className="h-full flex flex-col">
            <CardHeader className="pb-2">
              <div className="h-6 w-48 bg-gray-200 rounded animate-pulse"></div>
            </CardHeader>
            <CardContent className="flex-1 flex items-center justify-center">
              <div className="h-[300px] w-full flex items-center justify-center">
                <div className="h-48 w-48 rounded-full border-4 border-gray-200 border-t-gray-400 animate-spin"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="h-full p-6 flex items-center justify-center">
          <p className="text-red-500">{error}</p>
        </Card>
      </div>
    );
  }

  // Get responsive formatters based on container sizes
  const pieLabelFormatter = getResponsiveLabelFormatter(pieDimensions);
  const barLabelFormatter = getResponsiveLabelFormatter(barDimensions);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Platform Distribution Pie Chart */}
      <Card className="h-full flex flex-col overflow-hidden" ref={pieContainerRef}>
        <CardHeader className="pb-2">
          <div className="flex items-center">
            <PieChartIcon className="mr-2 h-5 w-5 text-indigo-500" />
            <CardTitle className="text-lg">Platform Distribution</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="flex-1 flex items-center justify-center overflow-hidden">
          <div className="h-[300px] w-full">
            {platformStats.length > 0 ? (
              <ChartContainer 
                config={pieChartConfig}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                    <Pie
                      data={platformStats}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      fill="#8884d8"
                      paddingAngle={2}
                      dataKey="value"
                      label={({ name, percent }) => 
                        `${pieLabelFormatter(name)} ${(percent * 100).toFixed(0)}%`
                      }
                      labelLine={false}
                    >
                      {platformStats.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomPieTooltip />} />
                    <Legend 
                      formatter={(value, entry, index) => {
                        return <span className="text-xs">{pieLabelFormatter(value)}</span>;
                      }}
                      layout="horizontal"
                      verticalAlign="bottom"
                      align="center"
                      wrapperStyle={{ fontSize: pieDimensions && pieDimensions.width < 300 ? '9px' : '11px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </ChartContainer>
            ) : (
              <div className="flex h-full w-full items-center justify-center text-gray-400">
                No platform data available
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Platform Detection Stats Bar Chart */}
      <Card className="h-full flex flex-col overflow-hidden" ref={barContainerRef}>
        <CardHeader className="pb-2">
          <div className="flex items-center">
            <BarChart3 className="mr-2 h-5 w-5 text-indigo-500" />
            <CardTitle className="text-lg">Top Platforms Analysis</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="flex-1 flex items-center justify-center overflow-hidden">
          <div className="h-[300px] w-full">
            {platformDetectionStats.length > 0 ? (
              <ChartContainer 
                config={barChartConfig}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={platformDetectionStats}
                    margin={{ top: 20, right: 10, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis 
                      dataKey="name" 
                      tick={{ fontSize: barDimensions && barDimensions.width < 300 ? 9 : 12 }}
                      tickFormatter={barLabelFormatter}
                      interval={0}
                    />
                    <YAxis 
                      tick={{ fontSize: barDimensions && barDimensions.width < 300 ? 9 : 12 }}
                      width={barDimensions && barDimensions.width < 300 ? 25 : 35}
                    />
                    <Tooltip />
                    <Legend 
                      wrapperStyle={{ 
                        fontSize: barDimensions && barDimensions.width < 300 ? '9px' : '11px',
                        paddingTop: 10
                      }}
                    />
                    <Bar 
                      dataKey="detected" 
                      name="Detected" 
                      fill="#9b87f5" 
                      barSize={barDimensions && barDimensions.width < 300 ? 15 : 20}
                    />
                    <Bar 
                      dataKey="enforced" 
                      name="Enforced" 
                      fill="#34A853" 
                      barSize={barDimensions && barDimensions.width < 300 ? 15 : 20}
                    />
                    <Bar 
                      dataKey="removed" 
                      name="Removed" 
                      fill="#FF6B6B" 
                      barSize={barDimensions && barDimensions.width < 300 ? 15 : 20}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            ) : (
              <div className="flex h-full w-full items-center justify-center text-gray-400">
                No platform data available
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardOverviewCharts;
