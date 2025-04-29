import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import {
  AreaChart,
  Area,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import { TrendingUp } from "lucide-react";
import { useAssetStore } from "./development/mockAssetStore"; // for development
// import { useAssetStore } from "@/store/assetStore"; // for [production]
import NoImageFallback from "../common/NoImageFallback";
import { useResizeObserver } from "@/hooks/useResizeObserver";

const COLORS = {
  detected: '#0088FE',
  enforced: '#00C49F',
  removed: '#FF8042',
};

// Custom formatter for X-axis labels on small screens
const formatXAxis = (value, index, isSmallScreen) => {
  if (isSmallScreen) {
    // On small screens, just use an abbreviated index marker
    return `P${index + 1}`;
  }
  // On larger screens, return the full name if it's not too long
  if (value.length > 12) {
    return value.substring(0, 10) + '...';
  }
  return value;
};

const PiratedLinksBarChart = () => {
  const { assetDetail } = useAssetStore();
  const [containerRef, dimensions] = useResizeObserver();
  const [isSmallScreen, setIsSmallScreen] = useState(false);

  useEffect(() => {
    if (dimensions) {
      setIsSmallScreen(dimensions.width < 600);
    }
  }, [dimensions]);

  if (!assetDetail) return null;

  // Prepare data from all platforms (detected, enforced, removed)
  const platforms = new Map();

  // Process detected links
  assetDetail.count.detected.forEach((item) => {
    platforms.set(item.name, {
      name: item.name,
      detected: item.link_count,
      enforced: 0,
      removed: 0,
      color: item.color_code,
      // Add a shorter identifier for small screens
      shortName: `P${platforms.size + 1}` 
    });
  });

  // Process enforced links
  assetDetail.count.enforced.forEach((item) => {
    if (platforms.has(item.name)) {
      const platform = platforms.get(item.name);
      platform.enforced = item.link_count;
    }
  });

  // Process removed links
  assetDetail.count.removed.forEach((item) => {
    if (platforms.has(item.name)) {
      const platform = platforms.get(item.name);
      platform.removed = item.link_count;
    }
  });

  const chartData = Array.from(platforms.values())
    .sort(
      (a, b) =>
        b.detected +
        b.enforced +
        b.removed -
        (a.detected + a.enforced + a.removed)
    )
    .slice(0, 5); // Top 5 platforms

  if (chartData.length === 0) {
    return (
      <Card className="h-full flex flex-col" ref={containerRef}>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center">
            <TrendingUp className="h-5 w-5 mr-2" />
            Top Pirated Platforms
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex items-center justify-center">
          <NoImageFallback className="text-center p-6" />
        </CardContent>
      </Card>
    );
  }

  // Function to calculate total values for each platform to use in the legend
  const getPlatformTotal = (item) => {
    return item.detected + item.enforced + item.removed;
  };

  return (
    <Card className="h-full flex flex-col" ref={containerRef}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center">
          <TrendingUp className="h-5 w-5 mr-2" />
          Top Pirated Platforms
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0 flex-grow flex flex-col">
        {/* Platform names legend for small screens */}
        {isSmallScreen && (
          <div className="mb-3 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
              {chartData.map((item, index) => (
                <div key={item.name} className="flex items-center">
                  <div 
                    className="w-3 h-3 rounded-full mr-2"
                    // style={{ backgroundColor: item.color || COLORS.detected }}
                  ></div>
                  <span className="font-medium">{item.shortName}: </span>
                  <span className="ml-1 truncate" title={item.name}>
                    {item.name} ({getPlatformTotal(item)})
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
        
        <div className={`w-full aspect-[16/9]`}>
          <ChartContainer
            config={{
              detected: { color: COLORS.detected },
              enforced: { color: COLORS.enforced },
              removed: { color: COLORS.removed },
            }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ 
                  top: 10, 
                  right: 10, 
                  left: isSmallScreen ? 0 : 5, 
                  bottom: isSmallScreen ? 10 : 20 
                }}
              >
                <defs>
                  <linearGradient id="colorDetected" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.detected} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={COLORS.detected} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorEnforced" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.enforced} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={COLORS.enforced} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorRemoved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.removed} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={COLORS.removed} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey={isSmallScreen ? "shortName" : "name"}
                  height={isSmallScreen ? 30 : 50}
                  tick={{ fontSize: isSmallScreen ? 10 : 12 }}
                  tickLine={false}
                  tickFormatter={(value, index) => formatXAxis(value, index, isSmallScreen)}
                />
                <YAxis 
                  tickLine={false} 
                  tick={{ fontSize: isSmallScreen ? 10 : 12 }}
                  width={isSmallScreen ? 30 : 40}
                />
                <Tooltip content={<ChartTooltipContent />} />
                <Legend 
                  verticalAlign="bottom"
                  height={isSmallScreen ? 24 : 36}
                  iconType="circle"
                  wrapperStyle={{ fontSize: isSmallScreen ? '10px' : '12px' }}
                />
                <Area
                  type="monotone"
                  dataKey="detected"
                  name="Detected"
                  stroke={COLORS.detected}
                  fill="url(#colorDetected)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="enforced"
                  name="Enforced"
                  stroke={COLORS.enforced}
                  fill="url(#colorEnforced)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="removed"
                  name="Removed"
                  stroke={COLORS.removed}
                  fill="url(#colorRemoved)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default PiratedLinksBarChart;