import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import {
  LineChart,
  Line,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import {
  TrendingUp,
  Facebook,
  Youtube,
  // Instagram,
  Twitter,
} from "lucide-react";
import { useAssetStore } from "@/store/assetStore";
import NoImageFallback from "../common/NoImageFallback";
import InstagramIcon from "@mui/icons-material/Instagram";

const PLATFORM_ICONS: Record<string, React.ReactNode> = {
  Facebook: <Facebook size={16} className="text-[#1877f2]" />,
  // YouTube: <Youtube size={16} className="text-[#ff0000]" />,
  Instagram: <InstagramIcon fontSize="large" className="text-[#e1306c]" />,
  Twitter: <Twitter size={16} className="text-[#1da1f2]" />,
};

const CustomizedDot = (props: any) => {
  const { cx, cy, payload } = props;
  const icon = PLATFORM_ICONS[payload.name];

  return (
    <g transform={`translate(${cx - 8},${cy - 8})`}>
      {icon ? (
        <foreignObject width={16} height={16}>
          {icon}
        </foreignObject>
      ) : (
        <circle r={4} cx={8} cy={8} fill={props.stroke} />
      )}
    </g>
  );
};

// Fixed width for the platform name column in the legend
const PLATFORM_NAME_WIDTH = 80;

const renderCustomLegend = (props: any) => {
  const { payload } = props;

  return (
    <div className="flex flex-wrap justify-center gap-6 mt-4">
      {payload.map((entry: any) => (
        <div key={entry.value} className="flex items-center">
          <div className="flex items-center min-w-[80px]">
            <span className="inline-flex items-center mr-2">
              {PLATFORM_ICONS[entry.payload?.name] || (
                <span
                  style={{ backgroundColor: entry.color }}
                  className="w-3 h-3 rounded-full"
                />
              )}
            </span>
            <span
              className="text-sm font-medium truncate"
              style={{ color: entry.color }}
            >
              {entry.value}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};

const PiratedLinksBarChart = () => {
  const { assetDetail } = useAssetStore();

  if (!assetDetail) return null;

  // Prepare data from all platforms (detected, enforced, removed)
  const platforms = new Map();

  // Process detected links
  assetDetail.count.detected.forEach((item) => {
    platforms.set(item.name, {
      name: item.name,
      detected: item.link_count,
      enforced: 0,
      removed: 0,
      color: item.color_code,
    });
  });

  // Process enforced links
  assetDetail.count.enforced.forEach((item) => {
    if (platforms.has(item.name)) {
      const platform = platforms.get(item.name);
      platform.enforced = item.link_count;
    }
  });

  // Process removed links
  assetDetail.count.removed.forEach((item) => {
    if (platforms.has(item.name)) {
      const platform = platforms.get(item.name);
      platform.removed = item.link_count;
    }
  });

  const chartData = Array.from(platforms.values())
    .sort(
      (a, b) =>
        b.detected +
        b.enforced +
        b.removed -
        (a.detected + a.enforced + a.removed)
    )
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
                  height={40}
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                />
                <YAxis tickLine={false} tick={{ fontSize: 12 }} />
                <Tooltip
                  content={<ChartTooltipContent />}
                  isAnimationActive={false}
                />
                <Legend content={renderCustomLegend} />
                <Line
                  type="monotone"
                  dataKey="detected"
                  name="Detected"
                  stroke="#0088FE"
                  strokeWidth={2}
                  dot={<CustomizedDot />}
                  activeDot={{ r: 6 }}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="enforced"
                  name="Enforced"
                  stroke="#00C49F"
                  strokeWidth={2}
                  dot={<CustomizedDot />}
                  activeDot={{ r: 6 }}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="removed"
                  name="Removed"
                  stroke="#FF8042"
                  strokeWidth={2}
                  dot={<CustomizedDot />}
                  activeDot={{ r: 6 }}
                  isAnimationActive={false}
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
