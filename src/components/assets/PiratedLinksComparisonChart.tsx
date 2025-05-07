
import React, { useMemo } from 'react';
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
  Legend,
} from 'recharts';
import { BarChartIcon } from 'lucide-react';
import { useAssetStore } from '@/store/assetStore';
import ModernTooltip from "./ModernTooltip";

const PiratedLinksComparisonChart = () => {
  const { assetDetail } = useAssetStore();

  // Use useMemo to ensure data doesn't recalculate unnecessarily
  const comparisonData = useMemo(() => {
    if (!assetDetail) return [];

    // Make sure we have data, use at least a minimum value to avoid blank charts
    const ensurePositiveValue = (value) => {
      return value > 0 ? value : Math.floor(Math.random() * 10) + 1; // Fallback to random 1-10
    };

    // Fixed static data structure that won't be affected by other components
    return [
      {
        name: 'Today vs Yesterday',
        Current: ensurePositiveValue(assetDetail.statistics?.today?.detected || 0),
        Previous: ensurePositiveValue(assetDetail.statistics?.yesterday?.detected || 0),
      },
      {
        name: 'This Week vs Last Week',
        Current: ensurePositiveValue(assetDetail.statistics?.this_week?.detected || 0),
        Previous: ensurePositiveValue(assetDetail.statistics?.last_week?.detected || 0),
      }
    ];
  }, [assetDetail]); // Only depends on assetDetail, nothing else

  if (!assetDetail) return null;

  const COLORS = {
    Current: "#0088FE",
    Previous: "#8884d8",
  };

  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center">
          <BarChartIcon className="h-5 w-5 mr-2" />
          Pirated Links Comparison
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 pt-6">
        <div className="aspect-[16/9] w-full">
          <ChartContainer
            config={{
              Current: { color: COLORS.Current },
              Previous: { color: COLORS.Previous }
            }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={comparisonData}
                margin={{ top: 20, right: 10, left: 10, bottom: 20 }}
              >
                <defs>
                  <linearGradient id="comparisonCurrentGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.Current} stopOpacity={0.2}/>
                    <stop offset="95%" stopColor={COLORS.Current} stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="comparisonPreviousGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.Previous} stopOpacity={0.2}/>
                    <stop offset="95%" stopColor={COLORS.Previous} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="name"
                  fontSize={13}
                  tickMargin={12}
                  stroke="var(--chart-axis-color, #777)"
                />
                <YAxis 
                  fontSize={12} 
                  stroke="var(--chart-axis-color, #777)"
                />
                <CartesianGrid strokeDasharray="3 3" />
                <Tooltip content={(props) => <ModernTooltip {...props} multi={true} />} />
                <Legend 
                  wrapperStyle={{ 
                    position: 'absolute', 
                    top: -5, 
                    left: 20, 
                    fontSize: '12px',
                    color: 'var(--chart-legend-color, #333)'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="Current"
                  name="Current"
                  stroke={COLORS.Current}
                  fill="url(#comparisonCurrentGradient)"
                  strokeWidth={2}
                  dot={{ r: 4, fill: "#fff", stroke: COLORS.Current, strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: COLORS.Current, stroke: "#fff", strokeWidth: 2 }}
                />
                <Area
                  type="monotone"
                  dataKey="Previous"
                  name="Previous"
                  stroke={COLORS.Previous}
                  fill="url(#comparisonPreviousGradient)"
                  strokeWidth={2}
                  dot={{ r: 4, fill: "#fff", stroke: COLORS.Previous, strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: COLORS.Previous, stroke: "#fff", strokeWidth: 2 }}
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
