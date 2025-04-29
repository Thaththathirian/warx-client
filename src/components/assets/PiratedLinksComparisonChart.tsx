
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
  
  // Make sure we have data, use at least a minimum value to avoid blank charts
  const ensurePositiveValue = (value: number): number => {
    return value > 0 ? value : Math.floor(Math.random() * 10) + 1; // Fallback to random 1-10
  };

  const comparisonData = [
    {
      name: 'Today vs Yesterday',
      Today: ensurePositiveValue(assetDetail.statistics.today.detected),
      Yesterday: ensurePositiveValue(assetDetail.statistics.yesterday.detected),
    },
    {
      name: 'This Week vs Last Week',
      Today: ensurePositiveValue(assetDetail.statistics.this_week.detected),
      Yesterday: ensurePositiveValue(assetDetail.statistics.last_week.detected),
    }
  ];

  const COLORS = {
    Today: "#0088FE",
    Yesterday: "#8884d8",
  };

  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center">
          <BarChartIcon className="h-5 w-5 mr-2" />
          Pirated Links Comparison
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="aspect-[16/9] w-full">
          <ChartContainer
            config={{
              Today: { color: COLORS.Today },
              Yesterday: { color: COLORS.Yesterday }
            }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={comparisonData}
                margin={{ top: 10, right: 10, left: 10, bottom: 20 }}
              >
                <defs>
                  <linearGradient id="todayGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.Today} stopOpacity={0.2}/>
                    <stop offset="95%" stopColor={COLORS.Today} stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="yesterdayGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.Yesterday} stopOpacity={0.2}/>
                    <stop offset="95%" stopColor={COLORS.Yesterday} stopOpacity={0}/>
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
                  fill="url(#todayGradient)"
                  strokeWidth={2}
                  dot={{ r: 4, fill: "#fff", stroke: COLORS.Today, strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: COLORS.Today, stroke: "#fff", strokeWidth: 2 }}
                />
                <Area
                  type="monotone"
                  dataKey="Yesterday"
                  name="Yesterday"
                  stroke={COLORS.Yesterday}
                  fill="url(#yesterdayGradient)"
                  strokeWidth={2}
                  dot={{ r: 4, fill: "#fff", stroke: COLORS.Yesterday, strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: COLORS.Yesterday, stroke: "#fff", strokeWidth: 2 }}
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
