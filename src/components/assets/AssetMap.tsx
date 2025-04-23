
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Globe } from "lucide-react";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import {
  AreaChart,
  Area,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Dot
} from "recharts";
import { useAssetStore } from "@/store/assetStore";
import ModernTooltip from "./ModernTooltip";

const getCountryChartData = (assetDetail) => {
  if (!assetDetail?.torrent?.country_distribution) return [];
  return assetDetail.torrent.country_distribution.map(item => ({
    name: item.country,
    code: item.country_code,
    peers: item.total
  }));
};

const AssetGeoPeerChart = () => {
  const { assetDetail } = useAssetStore();
  const chartData = getCountryChartData(assetDetail);

  if (!chartData.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle><Globe className="inline mr-2" />Peer Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-[260px]">
            <span className="text-muted-foreground">No geographic/peer data available.</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle><Globe className="inline mr-2" />Peer Distribution by Country</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[320px] w-full">
          <ChartContainer config={{ peers: { color: "#13cc77" } }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 20, right: 30, left: 20, bottom: 30 }}
              >
                <defs>
                  <linearGradient id="geoPeerGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#13cc77" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#13cc77" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="name"
                  fontSize={12}
                  tickFormatter={name => name.length > 10 ? name.substr(0, 9) + "…" : name}
                  interval={0}
                  angle={-30}
                  height={50}
                />
                <YAxis fontSize={12} tickCount={6} />
                <CartesianGrid strokeDasharray="3 3" />
                <Tooltip content={<ModernTooltip dataKey="peers" formatLabel={label => `Peers: ${label}`} />} />
                <Area
                  type="monotone"
                  dataKey="peers"
                  stroke="#13cc77"
                  fill="url(#geoPeerGradient)"
                  strokeWidth={2}
                  dot={{
                    r: 5,
                    fill: "#fff",
                    stroke: "#13cc77",
                    strokeWidth: 2,
                  }}
                  activeDot={{
                    r: 7,
                    fill: "#13cc77",
                    stroke: "#fff",
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default AssetGeoPeerChart;
