
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Globe } from "lucide-react";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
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
import { Skeleton } from "@/components/ui/skeleton";

interface DetectionTimelineChartProps {
  detectionData: any[];
  timeframe: "daily" | "weekly" | "monthly";
  setTimeframe: (timeframe: "daily" | "weekly" | "monthly") => void;
  colors: Record<string, string>;
}

const DetectionTimelineChart = ({
  detectionData,
  timeframe,
  setTimeframe,
  colors,
}: DetectionTimelineChartProps) => {
  const [containerRef, dimensions] = useResizeObserver();
  const [isSmallScreen, setIsSmallScreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [processedData, setProcessedData] = useState<any[]>([]);

  useEffect(() => {
    if (dimensions) {
      setIsSmallScreen(dimensions.width < 600);
    }
  }, [dimensions]);

  // Process data when timeframe or detectionData changes
  useEffect(() => {
    // Ensure data is valid and properly formatted
    const processData = () => {
      if (!detectionData || detectionData.length === 0) {
        setProcessedData([]);
        return;
      }

      const processed = detectionData.map(item => {
        // Create a valid date object or format for display
        let formattedDate = item.name;
        
        if (timeframe === "daily" && /^\d{4}-\d{2}-\d{2}$/.test(item.name)) {
          // Keep the original date string but ensure it's valid
          formattedDate = item.name;
        } else if (timeframe === "monthly" && /^\d{4}-\d{2}$/.test(item.name)) {
          // Add day for monthly data to make it a valid date
          formattedDate = `${item.name}-01`;
        }
        
        return {
          ...item,
          originalName: item.name,
          name: formattedDate
        };
      });
      
      setProcessedData(processed);
    };

    // Simulate loading state when data or timeframe changes
    setIsLoading(true);
    const timer = setTimeout(() => {
      processData();
      setIsLoading(false);
    }, 500);
    
    return () => clearTimeout(timer);
  }, [detectionData, timeframe]);

  // Format X-axis labels based on timeframe - simplified for weekly option
  const formatXAxis = (value: string) => {
    try {
      if (timeframe === "daily") {
        return new Date(value).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });
      } else if (timeframe === "weekly") {
        // Extract and return only the start date for a week
        if (/^\d{4}-W\d{2}$/.test(value)) {
          const year = parseInt(value.substring(0, 4), 10);
          const weekNum = parseInt(value.substring(6), 10);

          const firstDayOfYear = new Date(year, 0, 1);
          const daysToFirstMonday = (8 - firstDayOfYear.getDay()) % 7;
          const firstMonday = new Date(year, 0, 1 + daysToFirstMonday);

          const startDate = new Date(firstMonday);
          startDate.setDate(firstMonday.getDate() + (weekNum - 1) * 7);

          // Only show start date in "MMM dd" format
          return startDate.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          });
        }
        return value;
      } else if (timeframe === "monthly") {
        if (value.includes('-01')) {
          return new Date(value).toLocaleDateString("en-US", { 
            month: "short", 
            year: "2-digit" 
          });
        } else {
          // If it's just YYYY-MM format
          return new Date(value + "-01").toLocaleDateString("en-US", { 
            month: "short", 
            year: "2-digit" 
          });
        }
      }
      return value;
    } catch (error) {
      console.error("Error formatting date:", value, error);
      return value;
    }
  };

  return (
    <Card className="h-full flex flex-col" ref={containerRef}>
      <CardHeader className="pb-2">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex items-center">
            <Globe className="h-5 w-5 mr-2" />
            <CardTitle>Detection Timeline</CardTitle>
          </div>
          
          {/* Timeframe selector */}
          <ToggleGroup
            type="single"
            value={timeframe}
            onValueChange={value =>
              value && setTimeframe(value as "daily" | "weekly" | "monthly")
            }
            className="justify-end"
          >
            <ToggleGroupItem value="daily" size="sm" className="text-xs">Daily</ToggleGroupItem>
            <ToggleGroupItem value="weekly" size="sm" className="text-xs">Weekly</ToggleGroupItem>
            <ToggleGroupItem value="monthly" size="sm" className="text-xs">Monthly</ToggleGroupItem>
          </ToggleGroup>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0 flex-grow flex flex-col overflow-hidden">
        <div className="w-full aspect-[16/9]">
          {isLoading ? (
            <div className="w-full h-full flex items-center justify-center">
              <Skeleton className="w-full h-full rounded" />
            </div>
          ) : processedData.length > 0 ? (
            <ChartContainer
              config={{
                detected: { color: colors.detected },
                enforced: { color: colors.enforced },
                removed: { color: colors.removed },
              }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={processedData}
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
                    // Fix for mobile screen to prevent legend items from overlapping
                    formatter={(value, entry) => {
                      return <span className={isSmallScreen ? 'text-[8px] md:text-xs' : 'text-xs'}>{value}</span>
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartContainer>
          ) : (
            <div className="flex h-full w-full items-center justify-center text-gray-400">
              No detection data available
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default DetectionTimelineChart;
