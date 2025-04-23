
import React from "react";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend
} from "recharts";
import { Globe } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface DetectionActivityBarChartProps {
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

const DetectionActivityBarChart = ({
  timeframe,
  setTimeframe,
  detectionData,
  colors
}: DetectionActivityBarChartProps) => {
  return (
    <Card>
      <CardHeader className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between pb-2">
        <div className="flex items-center">
          <Globe className="mr-2 h-5 w-5" />
          <CardTitle>Detection Activity (Stacked Bar)</CardTitle>
        </div>
        <ToggleGroup
          type="single"
          defaultValue={timeframe}
          value={timeframe}
          onValueChange={(value) => value && setTimeframe(value as any)}
        >
          <ToggleGroupItem value="daily" size="sm">
            Daily
          </ToggleGroupItem>
          <ToggleGroupItem value="weekly" size="sm">
            Weekly
          </ToggleGroupItem>
          <ToggleGroupItem value="monthly" size="sm">
            Monthly
          </ToggleGroupItem>
        </ToggleGroup>
      </CardHeader>
      <CardContent>
        <div className="h-[350px] w-full overflow-x-auto rounded-lg">
          <ChartContainer
            config={{
              detected: { color: colors.detected },
              enforced: { color: colors.enforced },
              removed: { color: colors.removed }
            }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={detectionData}
                margin={{ top: 20, bottom: 30, left: 30, right: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="name"
                  fontSize={12}
                  angle={-30}
                  textAnchor="end"
                  interval={0}
                  height={50}
                />
                <YAxis fontSize={12} />
                <Tooltip content={<ChartTooltipContent />} />
                <Legend />
                <Bar
                  dataKey="detected"
                  name="Detected"
                  fill={colors.detected}
                  stackId="a"
                  barSize={22}
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="enforced"
                  name="Enforced"
                  fill={colors.enforced}
                  stackId="a"
                  barSize={22}
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="removed"
                  name="Removed"
                  fill={colors.removed}
                  stackId="a"
                  barSize={22}
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default DetectionActivityBarChart;
