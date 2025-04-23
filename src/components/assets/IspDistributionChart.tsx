
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer } from '@/components/ui/chart';
import {
  LineChart,
  Line,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import ModernTooltip from './ModernTooltip';

interface IspDistributionChartProps {
  ispData: Array<{
    name: string;
    value: number;
  }>;
}

const IspDistributionChart = ({ ispData }: IspDistributionChartProps) => {
  const formattedData = ispData.map((item, index) => ({
    name: item.name,
    value: item.value,
    color: `hsl(${index * 40}, 70%, 50%)`
  }));

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center">
          <TrendingUp className="h-5 w-5 mr-2" />
          Top ISP Distribution
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="h-[280px] w-full">
          <ChartContainer config={{}}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={formattedData}
                margin={{ top: 10, right: 10, left: 0, bottom: 70 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={70}
                  interval={0}
                  fontSize={10}
                  tick={{ fontSize: 10 }}
                />
                <YAxis 
                  width={35}
                  fontSize={10}
                />
                <Tooltip 
                  content={({active, payload, label}) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white dark:bg-gray-800 p-2 border border-gray-200 dark:border-gray-700 rounded-md shadow-md">
                          <p className="text-xs font-medium">{label}</p>
                          <p className="text-xs text-violet-600 font-semibold">
                            {payload[0].value} connections
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                  wrapperStyle={{ zIndex: 100, pointerEvents: "none" }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#8884d8"
                  strokeWidth={2}
                  dot={{ r: 4, strokeWidth: 2 }}
                  activeDot={{ r: 6, strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default IspDistributionChart;
