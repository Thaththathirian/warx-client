
import React from "react";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Donut } from "lucide-react";
import { PieChart, Pie, Cell, Legend, ResponsiveContainer, Tooltip } from "recharts";
import { useAssetStore } from "@/store/assetStore";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";

const COLORS = [
  "#8b5cf6", "#0ea5e9", "#f43f5e", "#f97316", "#10b981", "#eab308"
];

const ICON_MAP: Record<string, React.ReactNode> = {
  Facebook: <span className="mr-1 text-blue-600"><svg width="14" height="14"><circle cx="7" cy="7" r="6" fill="#1877f3" /></svg></span>,
  YouTube: <span className="mr-1 text-red-500"><svg width="14" height="14"><circle cx="7" cy="7" r="6" fill="#FF0000" /></svg></span>,
  Instagram: <span className="mr-1 text-fuchsia-500"><svg width="14" height="14"><circle cx="7" cy="7" r="6" fill="#E1306C" /></svg></span>,
  Twitter: <span className="mr-1 text-blue-400"><svg width="14" height="14"><circle cx="7" cy="7" r="6" fill="#1DA1F2" /></svg></span>
};

const renderCustomLegend = (props: any) => {
  const { payload } = props;
  return (
    <ul className="flex flex-wrap gap-4 mt-3 mb-0 px-2">
      {payload.map((entry: any, idx: number) => (
        <li key={entry.value} className="flex items-center text-xs font-medium">
          {ICON_MAP[entry.value] || (
            <span className="mr-1"><svg width="14" height="14"><circle cx="7" cy="7" r="6" fill={COLORS[idx % COLORS.length]} /></svg></span>
          )}
          <span style={{ color: entry.color }}>{entry.value}</span>
        </li>
      ))}
    </ul>
  );
};

const TopPiratedPlatformsDonutChart = () => {
  const { assetDetail } = useAssetStore();

  if (!assetDetail) return null;

  const data = assetDetail.count.detected.length
    ? assetDetail.count.detected
    : [
        { name: "Facebook", link_count: 0 },
        { name: "YouTube", link_count: 0 },
        { name: "Instagram", link_count: 0 },
        { name: "Twitter", link_count: 0 }
      ];

  const chartData = data.map((item) => ({
    name: item.name,
    value: item.link_count || 0
  })).filter(item => item.value > 0);

  // If no data, show placeholder data with zero values
  const displayData = chartData.length > 0 ? chartData : data.map(item => ({
    name: item.name,
    value: 0
  }));

  return (
    <Card className="h-full">
      <CardHeader className="flex items-center mb-2 pb-2">
        <Donut className="text-fuchsia-500 mr-2 h-5 w-5" />
        <CardTitle>Top Pirated Platforms</CardTitle>
      </CardHeader>
      <CardContent>
        {displayData.some(item => item.value > 0) ? (
          <div className="w-full flex flex-col items-center justify-center h-[260px]">
            <ChartContainer
              config={{
                value: { color: "#8b5cf6" }
              }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={displayData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    fill="#8884d8"
                    label={({ name, percent }) =>
                      `${name} (${Math.round(percent * 100)}%)`
                    }
                  >
                    {displayData.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend
                    layout="horizontal"
                    verticalAlign="bottom"
                    align="center"
                    content={renderCustomLegend}
                  />
                  <Tooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        ) : (
          <div className="flex items-center justify-center h-[260px]">
            <p className="text-muted-foreground">No pirated platform data available</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TopPiratedPlatformsDonutChart;
