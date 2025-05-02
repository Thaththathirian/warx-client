import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Globe } from "lucide-react";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useResizeObserver } from "@/hooks/useResizeObserver";

interface DetectionTimelineChartProps {
  detectionData: any[];
  timeframe: "daily" | "weekly" | "monthly";
  colors: Record<string, string>;
}

const DetectionTimelineChart = ({
  detectionData,
  timeframe,
  colors,
}: DetectionTimelineChartProps) => {
  const [containerRef, dimensions] = useResizeObserver();
  const [isSmallScreen, setIsSmallScreen] = useState(false);

  useEffect(() => {
    if (dimensions) {
      setIsSmallScreen(dimensions.width < 600);
    }
  }, [dimensions]);

  // Format X-axis labels, similar to PiratedLinksBarChart
  const formatXAxis = (value: string) => {
    if (timeframe === "daily") {
      return new Date(value).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    } else if (timeframe === "monthly") {
      return new Date(value + "-01").toLocaleDateString(
        "en-US",
        { month: "short", year: "2-digit" }
      );
    }
    return value;
  };

  return (
    <Card className="h-full flex flex-col" ref={containerRef}>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center">
          <Globe className="h-5 w-5 mr-2" />
          Detection Timeline
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0 flex-grow flex flex-col">
        <div className="w-full aspect-[16/9]">
          <ChartContainer
            config={{
              detected: { color: colors.detected },
              enforced: { color: colors.enforced },
              removed: { color: colors.removed },
            }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={detectionData}
                margin={{ 
                  top: 10, 
                  right: 10, 
                  left: isSmallScreen ? 0 : 5, 
                  bottom: isSmallScreen ? 10 : 20 
                }}
              >
                <defs>
                  <linearGradient
                    id="colorDetected"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor={colors.detected}
                      stopOpacity={0.2}
                    />
                    <stop
                      offset="95%"
                      stopColor={colors.detected}
                      stopOpacity={0}
                    />
                  </linearGradient>
                  <linearGradient
                    id="colorEnforced"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor={colors.enforced}
                      stopOpacity={0.2}
                    />
                    <stop
                      offset="95%"
                      stopColor={colors.enforced}
                      stopOpacity={0}
                    />
                  </linearGradient>
                  <linearGradient id="colorRemoved" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor={colors.removed}
                      stopOpacity={0.2}
                    />
                    <stop
                      offset="95%"
                      stopColor={colors.removed}
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="name"
                  height={isSmallScreen ? 30 : 50}
                  tick={{ fontSize: isSmallScreen ? 10 : 12 }}
                  tickLine={false}
                  tickFormatter={formatXAxis}
                />
                <YAxis 
                  tickLine={false} 
                  tick={{ fontSize: isSmallScreen ? 10 : 12 }}
                  width={isSmallScreen ? 30 : 40}
                />
                <Tooltip 
                  content={<ChartTooltipContent />}
                  wrapperStyle={{ padding: 0 }}
                />
                <Area
                  type="monotone"
                  dataKey="detected"
                  name="Detected"
                  stroke={colors.detected}
                  fill="url(#colorDetected)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="enforced"
                  name="Enforced"
                  stroke={colors.enforced}
                  fill="url(#colorEnforced)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="removed"
                  name="Removed"
                  stroke={colors.removed}
                  fill="url(#colorRemoved)"
                  strokeWidth={2}
                />
                <Legend 
                  layout="horizontal"
                  verticalAlign="bottom"
                  align="center"
                  height={isSmallScreen ? 24 : 36}
                  iconType="circle"
                  wrapperStyle={{ 
                    fontSize: isSmallScreen ? '10px' : '12px',
                    paddingTop: 20 
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default DetectionTimelineChart;