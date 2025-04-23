
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer } from '@/components/ui/chart';
import {
  AreaChart,
  Area,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChartIcon } from 'lucide-react';
import { useAssetStore } from '@/store/assetStore';
import ModernTooltip from "./ModernTooltip";

const PiratedLinksComparisonChart = () => {
  const { assetDetail } = useAssetStore();

  if (!assetDetail) return null;

  // Create data for the comparison chart
  const comparisonData = [
    {
      name: 'Today vs Yesterday',
      Today: assetDetail.statistics.today.detected,
      Yesterday: assetDetail.statistics.yesterday.detected,
    },
    {
      name: 'This Week vs Last Week',
      Today: assetDetail.statistics.this_week.detected,
      Yesterday: assetDetail.statistics.last_week.detected,
    }
  ];

  const COLORS = {
    Today: "#0088FE",
    Yesterday: "#8884d8",
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center">
          <BarChartIcon className="h-5 w-5 mr-2" />
          Pirated Links Comparison
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="h-[320px] w-full">
          <ChartContainer
            config={{
              Today: { color: COLORS.Today, label: "Today" },
              Yesterday: { color: COLORS.Yesterday, label: "Yesterday" }
            }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={comparisonData}
                margin={{ top: 24, right: 24, left: 32, bottom: 36 }}
              >
                <defs>
                  <linearGradient id="compToday" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={COLORS.Today} stopOpacity={0.18} />
                    <stop offset="100%" stopColor={COLORS.Today} stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="compYes" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={COLORS.Yesterday} stopOpacity={0.15} />
                    <stop offset="100%" stopColor={COLORS.Yesterday} stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="name"
                  fontSize={13}
                  tickMargin={12}
                />
                <YAxis fontSize={12} />
                <CartesianGrid strokeDasharray="3 3" />
                <Tooltip content={(props) => <ModernTooltip {...props} multi={true} />} />
                <Area
                  type="monotone"
                  dataKey="Today"
                  name="Today"
                  stroke={COLORS.Today}
                  fill="url(#compToday)"
                  strokeWidth={2.5}
                  dot={{ r: 5, fill: "#fff", stroke: COLORS.Today, strokeWidth: 2 }}
                  activeDot={{ r: 7, fill: COLORS.Today, stroke: "#fff", strokeWidth: 2 }}
                />
                <Area
                  type="monotone"
                  dataKey="Yesterday"
                  name="Yesterday"
                  stroke={COLORS.Yesterday}
                  fill="url(#compYes)"
                  strokeWidth={2.5}
                  dot={{ r: 5, fill: "#fff", stroke: COLORS.Yesterday, strokeWidth: 2 }}
                  activeDot={{ r: 7, fill: COLORS.Yesterday, stroke: "#fff", strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default PiratedLinksComparisonChart;
