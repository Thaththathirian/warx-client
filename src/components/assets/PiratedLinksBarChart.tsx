
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import {
  LineChart,
  Line,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import { useAssetStore } from '@/store/assetStore';
import NoImageFallback from '../common/NoImageFallback';

const PiratedLinksBarChart = () => {
  const { assetDetail } = useAssetStore();

  if (!assetDetail) return null;

  // Prepare data from all platforms (detected, enforced, removed)
  const platforms = new Map();
  
  // Process detected links
  assetDetail.count.detected.forEach(item => {
    platforms.set(item.name, { 
      name: item.name,
      detected: item.link_count,
      enforced: 0,
      removed: 0,
      color: item.color_code
    });
  });
  
  // Process enforced links
  assetDetail.count.enforced.forEach(item => {
    if (platforms.has(item.name)) {
      const platform = platforms.get(item.name);
      platform.enforced = item.link_count;
    }
  });
  
  // Process removed links
  assetDetail.count.removed.forEach(item => {
    if (platforms.has(item.name)) {
      const platform = platforms.get(item.name);
      platform.removed = item.link_count;
    }
  });
  
  const chartData = Array.from(platforms.values())
    .sort((a, b) => (b.detected + b.enforced + b.removed) - (a.detected + a.enforced + a.removed))
    .slice(0, 5); // Top 5 platforms
  
  if (chartData.length === 0) {
    return (
      <Card className="h-full flex flex-col">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center">
            <TrendingUp className="h-5 w-5 mr-2" />
            Top Pirated Platforms
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex items-center justify-center">
          <NoImageFallback className="text-center p-6" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center">
          <TrendingUp className="h-5 w-5 mr-2" />
          Top Pirated Platforms
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0 flex-grow">
        <div className="h-full w-full">
          <ChartContainer 
            config={{
              detected: { color: "#0088FE" },
              enforced: { color: "#00C49F" },
              removed: { color: "#FF8042" },
            }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name"
                  height={60}
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                />
                <YAxis 
                  tickLine={false}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip 
                  content={<ChartTooltipContent />}
                  isAnimationActive={false}
                  wrapperStyle={{ 
                    opacity: 0.9,
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    borderRadius: '4px',
                    padding: '8px',
                    boxShadow: '0 2px 5px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="detected"
                  name="Detected"
                  stroke="#0088FE"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="enforced"
                  name="Enforced"
                  stroke="#00C49F"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="removed"
                  name="Removed"
                  stroke="#FF8042"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default PiratedLinksBarChart;
