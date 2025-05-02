
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Globe } from 'lucide-react';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { useResizeObserver } from '@/hooks/useResizeObserver';

interface CountryDistributionChartProps {
  countryData: Array<{
    name: string;
    total: number;
    seeders: number;
    leechers: number;
    country_code: string;
  }>;
}

const CountryDistributionChart = ({ countryData }: CountryDistributionChartProps) => {
  const [containerRef, dimensions] = useResizeObserver();
  const [isSmallScreen, setIsSmallScreen] = useState(false);

  useEffect(() => {
    if (dimensions) {
      setIsSmallScreen(dimensions.width < 500);
    }
  }, [dimensions]);

  return (
    <Card className="h-full" ref={containerRef}>
      <CardHeader className="pb-2">
        <div className="flex items-center">
          <Globe className="mr-2 h-5 w-5" />
          <CardTitle>Geographic Distribution</CardTitle>
        </div>
        <CardDescription>
          Top 10 countries by peer count
        </CardDescription>
      </CardHeader>
      <CardContent className="overflow-hidden">
        <div className="h-[250px] w-full">
          <ChartContainer
            config={{
              total: { color: "#3b82f6" },
              seeders: { color: "#22c55e" },
              leechers: { color: "#f97316" },
            }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={countryData}
                layout="vertical"
                margin={{ 
                  top: 5, 
                  right: 5, 
                  left: isSmallScreen ? 50 : 80, 
                  bottom: 5 
                }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                <XAxis 
                  type="number" 
                  fontSize={isSmallScreen ? 10 : 12} 
                  tickCount={isSmallScreen ? 3 : 5}
                />
                <YAxis
                  dataKey="name"
                  type="category"
                  fontSize={isSmallScreen ? 10 : 12}
                  width={isSmallScreen ? 50 : 75}
                  tickFormatter={(value) => 
                    value.length > (isSmallScreen ? 6 : 10) ? 
                      `${value.substring(0, isSmallScreen ? 6 : 10)}...` : 
                      value
                  }
                />
                <Tooltip content={<ChartTooltipContent />} />
                <Legend 
                  wrapperStyle={{ 
                    fontSize: isSmallScreen ? '10px' : '12px',
                    paddingTop: 10
                  }}
                />
                <Bar 
                  dataKey="leechers" 
                  name="Leechers" 
                  fill="#f97316" 
                  stackId="a"
                  barSize={isSmallScreen ? 15 : 20}
                />
                <Bar 
                  dataKey="seeders" 
                  name="Seeders" 
                  fill="#22c55e" 
                  stackId="a"
                  barSize={isSmallScreen ? 15 : 20}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default CountryDistributionChart;
