
import React from "react";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { ChartContainer } from "@/components/ui/chart";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  LabelList
} from "recharts";
import { Globe } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import ModernTooltip from "./ModernTooltip";

const valueTag = ({ x, y, value }) => (
  <foreignObject x={x - 20} y={y - 30} width="50" height="24">
    <div style={{
      background: "#fff",
      color: "#13cc77",
      borderRadius: 6,
      padding: "1px 6px",
      fontSize: 11,
      boxShadow: "0 1px 6px #eee",
      border: "1.5px solid #13cc77",
      textAlign: "center",
      fontWeight: 600,
      minWidth: 28,
      display: "inline-block"
    }}>{value}</div>
  </foreignObject>
);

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
          <CardTitle>Detection Activity</CardTitle>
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
        <div className="h-[220px] w-full overflow-hidden">
          <ChartContainer config={{
            detected: { color: colors.detected },
            enforced: { color: colors.enforced },
            removed: { color: colors.removed }
          }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={detectionData}
                margin={{ top: 15, bottom: 15, left: 15, right: 10 }}
                style={{ position: 'relative' }}
              >
                <defs>
                  <linearGradient id="reportGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={colors.detected} stopOpacity={0.15} />
                    <stop offset="100%" stopColor={colors.detected} stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="removeGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={colors.enforced} stopOpacity={0.18} />
                    <stop offset="100%" stopColor={colors.enforced} stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="name"
                  fontSize={10}
                  angle={-24}
                  textAnchor="end"
                  interval={0}
                  height={35}
                  tickMargin={5}
                  tick={{ dy: 5 }}
                />
                <YAxis fontSize={10} tickMargin={5} width={30} />
                <CartesianGrid strokeDasharray="3 3" />
                <Tooltip 
                  content={(props) => <ModernTooltip {...props} multi={true} />} 
                  cursor={false}
                  position={{ y: -40 }}
                  wrapperStyle={{ zIndex: 100, pointerEvents: 'none' }}
                />
                <Area
                  type="monotone"
                  dataKey="detected"
                  name="Detected"
                  stroke={colors.detected}
                  fill="url(#reportGradient)"
                  strokeWidth={2}
                  dot={{ r: 2, fill: "#fff", stroke: colors.detected, strokeWidth: 1.5 }}
                  activeDot={{ r: 4, fill: colors.detected, stroke: "#fff", strokeWidth: 1.5 }}
                >
                  <LabelList dataKey="detected" content={valueTag} />
                </Area>
                <Area
                  type="monotone"
                  dataKey="enforced"
                  name="Enforced"
                  stroke={colors.enforced}
                  fill="url(#removeGradient)"
                  strokeWidth={2}
                  dot={{ r: 2, fill: "#fff", stroke: colors.enforced, strokeWidth: 1.5 }}
                  activeDot={{ r: 4, fill: colors.enforced, stroke: "#fff", strokeWidth: 1.5 }}
                >
                  <LabelList dataKey="enforced" content={valueTag} />
                </Area>
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default DetectionActivityBarChart;
