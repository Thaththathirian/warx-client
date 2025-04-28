
import React from "react";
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
  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center">
          <Globe className="h-5 w-5 mr-2" />
          Detection Timeline
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="h-[300px] w-full">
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
                margin={{ top: 10, right: 10, left: 5, bottom: 20 }}
              >
                <defs>
                  <linearGradient id="colorDetected" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={colors.detected} stopOpacity={0.2}/>
                    <stop offset="95%" stopColor={colors.detected} stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorEnforced" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={colors.enforced} stopOpacity={0.2}/>
                    <stop offset="95%" stopColor={colors.enforced} stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorRemoved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={colors.removed} stopOpacity={0.2}/>
                    <stop offset="95%" stopColor={colors.removed} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="name"
                  fontSize={12}
                  tickMargin={8}
                  tickFormatter={(value) => {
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
                  }}
                />
                <YAxis fontSize={12} />
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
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
                  dot={{ r: 3, strokeWidth: 2 }}
                  activeDot={{ r: 5 }}
                  style={{ stroke: colors.detected }}
                  curve="smooth"
                />
                <Area
                  type="monotone"
                  dataKey="enforced"
                  name="Enforced"
                  stroke={colors.enforced}
                  fill="url(#colorEnforced)"
                  strokeWidth={2}
                  dot={{ r: 3, strokeWidth: 2 }}
                  activeDot={{ r: 5 }}
                  style={{ stroke: colors.enforced }}
                  curve="smooth"
                />
                <Area
                  type="monotone"
                  dataKey="removed"
                  name="Removed"
                  stroke={colors.removed}
                  fill="url(#colorRemoved)"
                  strokeWidth={2}
                  dot={{ r: 3, strokeWidth: 2 }}
                  activeDot={{ r: 5 }}
                  style={{ stroke: colors.removed }}
                  curve="smooth"
                />
                <Legend />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default DetectionTimelineChart;
