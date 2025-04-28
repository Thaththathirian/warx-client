
import React from "react";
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
import { useAssetStore } from "@/store/assetStore";
import NoImageFallback from "../common/NoImageFallback";

const COLORS = {
  detected: '#0088FE',
  enforced: '#00C49F',
  removed: '#FF8042',
};

const PiratedLinksBarChart = () => {
  const { assetDetail } = useAssetStore();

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
      <Card className="h-full flex flex-col">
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

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center">
          <TrendingUp className="h-5 w-5 mr-2" />
          Top Pirated Platforms
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0 flex-grow">
        <div className="h-[280px] w-full">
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
                margin={{ top: 10, right: 10, left: 5, bottom: 20 }}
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
                  dataKey="name"
                  height={50}
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                />
                <YAxis tickLine={false} tick={{ fontSize: 12 }} />
                <Tooltip content={<ChartTooltipContent />} />
                <Legend 
                  verticalAlign="bottom"
                  height={36}
                  iconType="circle"
                />
                <Area
                  type="monotone"
                  dataKey="detected"
                  name="Detected"
                  stroke={COLORS.detected}
                  fill="url(#colorDetected)"
                  strokeWidth={2}
                  curve="smooth"
                />
                <Area
                  type="monotone"
                  dataKey="enforced"
                  name="Enforced"
                  stroke={COLORS.enforced}
                  fill="url(#colorEnforced)"
                  strokeWidth={2}
                  curve="smooth"
                />
                <Area
                  type="monotone"
                  dataKey="removed"
                  name="Removed"
                  stroke={COLORS.removed}
                  fill="url(#colorRemoved)"
                  strokeWidth={2}
                  curve="smooth"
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
