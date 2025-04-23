
import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import {
  BarChart,
  Bar,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import { BarChart3 } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface DetectionBarChartProps {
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

const detectionLabels = {
  daily: "Days",
  weekly: "Weeks",
  monthly: "Months",
};

const DetectionBarChart = ({
  timeframe,
  setTimeframe,
  detectionData,
  colors,
}: DetectionBarChartProps) => {
  return (
    <Card>
      <CardHeader className="flex sm:flex-row flex-col gap-5 items-center justify-between pb-2">
        <div className="flex items-center">
          <BarChart3 className="mr-2 h-5 w-5 text-indigo-500" />
          <CardTitle className="text-lg font-medium">Detection Activity</CardTitle>
        </div>
        {/* Timeframe selector */}
        <ToggleGroup
          type="single"
          defaultValue={timeframe}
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
      </CardHeader>
      <CardContent className="pt-0">
        <div className="h-[330px] w-full overflow-hidden">
          <ChartContainer
            config={{
              detected: { color: colors.detected },
              enforced: { color: colors.enforced },
              removed: { color: colors.removed },
            }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={detectionData}
                margin={{ top: 20, right: 40, left: 0, bottom: 30 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis
                  dataKey="name"
                  fontSize={11}
                  angle={-45}
                  textAnchor="end"
                  height={70}
                  tick={{ fill: "#888" }}
                  stroke="#e0e0e0"
                  label={{ value: detectionLabels[timeframe], position: "insideBottom", offset: -10 }}
                />
                <YAxis 
                  fontSize={12} 
                  tick={{ fill: "#888" }}
                  stroke="#e0e0e0"
                />
                <Tooltip content={<ChartTooltipContent />} 
                    cursor={{ fill: "rgba(0, 0, 0, 0.05)" }} />
                <Legend verticalAlign="top" height={40} />
                <Bar dataKey="detected" name="Detected" stackId="a" fill={colors.detected} />
                <Bar dataKey="enforced" name="Enforced" stackId="a" fill={colors.enforced} />
                <Bar dataKey="removed" name="Removed" stackId="a" fill={colors.removed} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default DetectionBarChart;
