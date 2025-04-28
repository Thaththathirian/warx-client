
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

  const topPlatforms = assetDetail.count.detected
    .filter(({ link_count }) => link_count > 0)
    .sort((a, b) => b.link_count - a.link_count)
    .slice(0, 5);

  // Pie chart fallback if not enough platform variety
  const usePie = topPlatforms.length < 2;

  let chartContent = null;

  if (topPlatforms.length === 0) {
    chartContent = (
      <div className="flex items-center justify-center h-[260px]">
        <p className="text-muted-foreground">No pirated platform data available</p>
      </div>
    );
  } else if (!usePie) {
    // Iconful horizontal bar for top platforms
    chartContent = (
      <div className="w-full flex flex-col items-center justify-center h-[260px]">
        <ul className="flex flex-col gap-3 w-full">
          {topPlatforms.map((p, idx) => (
            <li key={p.name} className="flex items-center gap-3">
              {ICON_MAP[p.name] ? ICON_MAP[p.name] : (
                <span className="mr-2">
                  <svg width="24" height="24"><circle cx="12" cy="12" r="9" fill={COLORS[idx % COLORS.length]} /></svg>
                </span>
              )}
              <span className="min-w-[100px] font-medium">{p.name}</span>
              <div className="flex-1 relative ml-3">
                <div
                  className="bg-gray-100 dark:bg-gray-900 rounded-full h-3 w-full"
                  style={{ minWidth: 64 }}
                >
                  <div
                    className="h-3 rounded-full"
                    style={{
                      width: `${Math.max(Math.round((p.link_count / topPlatforms[0].link_count) * 100), 8)}%`,
                      background: COLORS[idx % COLORS.length],
                      transition: "width 0.5s"
                    }}
                  />
                </div>
              </div>
              <span className="ml-4 py-1 px-3 rounded bg-gray-50 dark:bg-gray-800 border text-xs font-bold" style={{ color: COLORS[idx % COLORS.length] }}>
                {p.link_count}
              </span>
            </li>
          ))}
        </ul>
      </div>
    );
  } else {
    // fallback donut if not enough data for a bar
    chartContent = (
      <div className="w-full flex flex-col items-center justify-center h-[260px]">
        <ChartContainer
          config={{ value: { color: "#8b5cf6" } }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={topPlatforms}
                dataKey="link_count"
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
                {topPlatforms.map((entry, idx) => (
                  <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Legend layout="horizontal" verticalAlign="bottom" align="center" content={renderCustomLegend} />
              <Tooltip content={<ChartTooltipContent />} />
            </PieChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>
    );
  }

  return (
    <Card className="h-full">
      <CardHeader className="flex items-center mb-2 pb-2">
        {/* <Donut className="text-fuchsia-500 mr-2 h-5 w-5" /> */}
        <CardTitle>Top Pirated Platforms</CardTitle>
      </CardHeader>
      <CardContent>
        {chartContent}
      </CardContent>
    </Card>
  );
};

export default TopPiratedPlatformsDonutChart;
