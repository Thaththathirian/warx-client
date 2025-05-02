
import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAssetStore } from "@/store/assetStore";
import { ChartContainer } from "@/components/ui/chart";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import { PLATFORMS, getPlatformIcon } from "../common/PlatformIcons";

// Component that renders pie and bar charts for platform distribution
const DashboardOverviewCharts = () => {
  const { assets, getAssetDetail, assetDetail } = useAssetStore();
  const [platformStats, setPlatformStats] = useState<any[]>([]);
  const [platformDetectionStats, setPlatformDetectionStats] = useState<any[]>([]);

  useEffect(() => {
    if (!assets || assets.length === 0) return;

    const loadPlatformData = async () => {
      // To store platform counts
      const platformCounts: Record<string, { count: number; color: string }> = {};
      const platformDetectionCounts: Record<string, { 
        detected: number;
        enforced: number; 
        removed: number;
        color: string;
      }> = {};

      // Process each asset
      for (const asset of assets) {
        // Get asset detail
        await getAssetDetail(asset.id);
        
        // Use the loaded asset detail to calculate platform stats
        if (assetDetail?.count?.detected) {
          assetDetail.count.detected.forEach(platform => {
            const platformName = platform.name;
            
            // Update platform counts
            if (!platformCounts[platformName]) {
              // Get platform color from PLATFORMS object or use a default
              const platformColor = PLATFORMS[platformName]?.color || "#999999";
              platformCounts[platformName] = { count: 0, color: platformColor };
            }
            platformCounts[platformName].count += platform.link_count;

            // Update platform detection stats
            if (!platformDetectionCounts[platformName]) {
              const platformColor = PLATFORMS[platformName]?.color || "#999999";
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
        if (assetDetail?.count?.enforced) {
          assetDetail.count.enforced.forEach(platform => {
            const platformName = platform.name;
            if (!platformDetectionCounts[platformName]) {
              const platformColor = PLATFORMS[platformName]?.color || "#999999";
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
        if (assetDetail?.count?.removed) {
          assetDetail.count.removed.forEach(platform => {
            const platformName = platform.name;
            if (!platformDetectionCounts[platformName]) {
              const platformColor = PLATFORMS[platformName]?.color || "#999999";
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
      }

      // Format data for pie chart
      const formattedPlatformStats = Object.entries(platformCounts)
        .map(([name, data]) => ({
          name,
          value: data.count,
          color: data.color,
          icon: getPlatformIcon(name)
        }))
        .sort((a, b) => b.value - a.value);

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
        .slice(0, 5); // Top 5 platforms

      setPlatformDetectionStats(formattedDetectionStats);
    };

    loadPlatformData();
  }, [assets, getAssetDetail, assetDetail]);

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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Platform Distribution Pie Chart */}
      <Card className="h-full flex flex-col">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Platform Distribution</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex items-center justify-center">
          <div className="h-[300px] w-full">
            {platformStats.length > 0 && (
              <ChartContainer 
                config={{
                  // Define colors for pie chart slices based on platformStats
                  ...Object.fromEntries(
                    platformStats.map((platform, index) => [
                      platform.name, 
                      { color: platform.color }
                    ])
                  )
                }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={platformStats}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      fill="#8884d8"
                      paddingAngle={2}
                      dataKey="value"
                      label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                      labelLine={false}
                    >
                      {platformStats.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomPieTooltip />} />
                    <Legend 
                      formatter={(value, entry, index) => {
                        return <span className="text-xs">{value}</span>;
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </ChartContainer>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Platform Detection Stats Bar Chart */}
      <Card className="h-full flex flex-col">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Top Platforms Analysis</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex items-center justify-center">
          <div className="h-[300px] w-full">
            {platformDetectionStats.length > 0 && (
              <ChartContainer 
                config={{
                  detected: { color: "#9b87f5" },
                  enforced: { color: "#34A853" },
                  removed: { color: "#FF6B6B" },
                  // Add platform-specific colors
                  ...Object.fromEntries(
                    platformDetectionStats.map((platform) => [
                      platform.name, 
                      { color: platform.color }
                    ])
                  )
                }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={platformDetectionStats}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis 
                      dataKey="name" 
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => value.length > 8 ? `${value.substring(0, 8)}...` : value}
                    />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar 
                      dataKey="detected" 
                      name="Detected" 
                      fill="#9b87f5" 
                    />
                    <Bar 
                      dataKey="enforced" 
                      name="Enforced" 
                      fill="#34A853" 
                    />
                    <Bar 
                      dataKey="removed" 
                      name="Removed" 
                      fill="#FF6B6B" 
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardOverviewCharts;
