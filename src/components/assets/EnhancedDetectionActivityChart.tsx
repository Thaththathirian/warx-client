
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ChartLine } from "lucide-react";

interface EnhancedDetectionActivityChartProps {
  timeframe: "daily" | "weekly" | "monthly";
  setTimeframe: (timeframe: "daily" | "weekly" | "monthly") => void;
  detectionData: Array<{
    name: string;
    detected: number;
    enforced: number;
    removed: number;
  }>;
  colors: {
    detected: string;
    enforced: string;
    removed: string;
  };
}

const EnhancedDetectionActivityChart = ({
  timeframe,
  setTimeframe,
  detectionData,
  colors,
}: EnhancedDetectionActivityChartProps) => {
  // Format dates based on timeframe
  const formatDate = (dateStr: string) => {
    if (timeframe === "daily") {
      return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" });
    } else if (timeframe === "monthly") {
      return new Date(dateStr + "-01").toLocaleDateString("en-US", { month: "short", year: "2-digit" });
    }
    return dateStr;
  };
  
  return (
    <Card className="shadow-md hover:shadow-lg transition-shadow duration-300">
      <CardHeader className="flex sm:flex-row flex-col gap-5 items-center justify-between pb-2">
        <div className="flex items-center">
          <ChartLine className="mr-2 h-5 w-5 text-indigo-500" />
          <CardTitle className="text-lg font-medium">Detection Activity</CardTitle>
        </div>

        <ToggleGroup
          type="single"
          defaultValue={timeframe}
          value={timeframe}
          onValueChange={(value) =>
            value && setTimeframe(value as "daily" | "weekly" | "monthly")
          }
          className="justify-end"
        >
          <ToggleGroupItem value="daily" size="sm" className="text-xs">
            Daily
          </ToggleGroupItem>
          <ToggleGroupItem value="weekly" size="sm" className="text-xs">
            Weekly
          </ToggleGroupItem>
          <ToggleGroupItem value="monthly" size="sm" className="text-xs">
            Monthly
          </ToggleGroupItem>
        </ToggleGroup>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="h-[350px] w-full overflow-hidden rounded-md">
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
                margin={{ top: 20, right: 20, left: 0, bottom: 30 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis
                  dataKey="name"
                  fontSize={11}
                  angle={-45}
                  textAnchor="end"
                  height={70}
                  tick={{ fill: "#888" }}
                  tickFormatter={formatDate}
                  stroke="#e0e0e0"
                />
                <YAxis 
                  fontSize={11} 
                  tick={{ fill: "#888" }}
                  stroke="#e0e0e0"
                />
                <Tooltip
                  content={<ChartTooltipContent />}
                  cursor={{ fill: "rgba(0, 0, 0, 0.05)" }}
                  wrapperStyle={{
                    opacity: 0.9,
                    pointerEvents: "none",
                    zIndex: 100,
                    backgroundColor: "rgba(255, 255, 255, 0.95)",
                    borderRadius: "8px",
                    padding: "10px",
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
                    border: "1px solid rgba(0, 0, 0, 0.1)"
                  }}
                />
                <Legend
                  verticalAlign="top"
                  height={40}
                  wrapperStyle={{ paddingTop: "10px" }}
                />
                <Area
                  type="monotone"
                  dataKey="detected"
                  name="Detected"
                  stackId="1"
                  stroke={colors.detected}
                  fill={colors.detected}
                  fillOpacity={0.6}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
                <Area
                  type="monotone"
                  dataKey="enforced"
                  name="Enforced"
                  stackId="1"
                  stroke={colors.enforced}
                  fill={colors.enforced}
                  fillOpacity={0.6}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
                <Area
                  type="monotone"
                  dataKey="removed"
                  name="Removed"
                  stackId="1"
                  stroke={colors.removed}
                  fill={colors.removed}
                  fillOpacity={0.6}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default EnhancedDetectionActivityChart;
