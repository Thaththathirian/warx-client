
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Network } from "lucide-react";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import {
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  AreaChart,
  Area
} from "recharts";

interface TorrentActivityChartProps {
  torrentActivityData: Array<{
    name: string;
    uniqueIPs: number;
  }>;
  stats: {
    seeder_count: string | number;
    leecher_count: number;
  };
}

const TorrentActivityChart = ({
  torrentActivityData,
  stats,
}: TorrentActivityChartProps) => {
  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <div className="flex items-center">
          <Network className="mr-2 h-5 w-5 text-violet-600" />
          <CardTitle>Torrent Activity</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[150px] w-full">
          <ChartContainer
            config={{
              uniqueIPs: { color: "#8b5cf6" },
            }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={torrentActivityData}
                margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
              >
                <defs>
                  <linearGradient id="uniqueIPGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.7} />
                    <stop offset="80%" stopColor="#8b5cf6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" vertical={false} />
                <XAxis
                  dataKey="name"
                  fontSize={10}
                  tickFormatter={(value) =>
                    new Date(value).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })
                  }
                  minTickGap={10}
                  height={30}
                  tick={{ dy: 5 }}
                />
                <YAxis fontSize={10} width={30} tickMargin={5} />
                <Tooltip
                  content={<ChartTooltipContent labelKey="uniqueIPs" />}
                  wrapperStyle={{
                    opacity: 0.95,
                    zIndex: 100,
                    borderRadius: "8px",
                    pointerEvents: "none"
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="uniqueIPs"
                  name="Unique IPs"
                  stroke="#8b5cf6"
                  strokeWidth={2}
                  fill="url(#uniqueIPGradient)"
                  dot={{ r: 2, fill: "#fff", stroke: "#8b5cf6", strokeWidth: 1.5 }}
                  activeDot={{ r: 4, fill: "#8b5cf6", stroke: "#fff", strokeWidth: 1.5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
        <div className="grid grid-cols-2 gap-4 mt-4">
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
              Seeders
            </div>
            <div className="text-lg font-bold text-violet-600">{stats.seeder_count || 0}</div>
          </div>
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
              Leechers
            </div>
            <div className="text-lg font-bold text-orange-500">{stats.leecher_count || 0}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default TorrentActivityChart;
