
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { useAssetStore } from '@/store/assetStore';
import { Percent } from 'lucide-react';

const COLORS = ['#10b981', '#f43f5e', '#8b5cf6'];

const RemovalRateChart = () => {
  const { assetDetail } = useAssetStore();

  if (!assetDetail) return null;

  const totalDetected = assetDetail.count.totals.detected || 0;
  const totalEnforced = assetDetail.count.totals.enforced || 0;
  const totalRemoved = assetDetail.count.totals.removed || 0;

  const data = [
    { name: 'Enforced', value: totalEnforced },
    { name: 'Removed', value: totalRemoved },
    { name: 'Pending', value: totalDetected - (totalEnforced + totalRemoved) }
  ];

  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center">
          <Percent className="h-5 w-5 mr-2" />
          Removal Rate
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px] w-full">
          <ChartContainer config={{}}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltipContent />} />
                <Legend verticalAlign="bottom" />
              </PieChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default RemovalRateChart;
