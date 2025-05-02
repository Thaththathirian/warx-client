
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
import ReactApexChart from "react-apexcharts";
import { ApexOptions } from "apexcharts";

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

  useEffect(() => {
    if (dimensions) {
      setIsSmallScreen(dimensions.width < 600);
    }
  }, [dimensions]);

  useEffect(() => {
    // Simulate loading state when data or timeframe changes
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [detectionData, timeframe]);

  // Format X-axis labels based on timeframe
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

  // Loading indicator using ApexChart
  const LoadingChart = () => {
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
      labels: ['Percent'],
    };

    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="w-64">
          <ReactApexChart 
            options={options} 
            series={[75]} 
            type="radialBar" 
            height={350} 
          />
        </div>
      </div>
    );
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
            <LoadingChart />
          ) : detectionData.length > 0 ? (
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
