
import React from "react";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, Legend, ResponsiveContainer, Tooltip } from "recharts";
import { useAssetStore } from "@/store/assetStore";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import ReactApexChart from "react-apexcharts";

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

  // No data available
  if (topPlatforms.length === 0) {
    return (
      <Card className="h-full">
        <CardHeader className="flex items-center mb-2 pb-2">
          <CardTitle>Top Pirated Platforms</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-[260px]">
            <p className="text-muted-foreground">No pirated platform data available</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Calculate series and labels for ApexCharts
  const series = topPlatforms.map(platform => platform.link_count);
  const labels = topPlatforms.map(platform => platform.name);

  const chartOptions = {
    chart: {
      type: 'donut',
      background: 'transparent',
    },
    plotOptions: {
      pie: {
        startAngle: -90,
        endAngle: 270,
        donut: {
          size: '60%',
        }
      }
    },
    dataLabels: {
      enabled: false
    },
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'light',
        type: 'vertical',
        shadeIntensity: 0.2,
        gradientToColors: COLORS.map(color => adjustColor(color, 40)),
        inverseColors: false,
        opacityFrom: 1,
        opacityTo: 0.8,
      }
    },
    legend: {
      position: 'bottom',
      formatter: function(val: string, opts: any) {
        return val + " - " + opts.w.globals.series[opts.seriesIndex];
      },
      offsetY: 0,
    },
    responsive: [{
      breakpoint: 640,
      options: {
        chart: {
          height: 320
        },
        legend: {
          position: 'bottom',
          offsetY: 10,
        }
      }
    }],
    tooltip: {
      y: {
        formatter: (value: number) => value.toString()
      }
    },
    labels: labels,
    colors: COLORS.slice(0, topPlatforms.length)
  };

  return (
    <Card className="h-full">
      <CardHeader className="flex items-center mb-2 pb-2">
        <CardTitle>Top Pirated Platforms</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center w-full">
          <div className="w-full max-w-md mx-auto">
            <ReactApexChart 
              options={chartOptions} 
              series={series} 
              type="donut" 
              height={320} 
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// Helper function to adjust color brightness for gradient
function adjustColor(hex: string, percent: number) {
  const num = parseInt(hex.slice(1), 16);
  const amt = Math.round(2.55 * percent);
  const r = Math.min(255, Math.max(0, (num >> 16) + amt));
  const g = Math.min(255, Math.max(0, (num >> 8 & 0x00FF) + amt));
  const b = Math.min(255, Math.max(0, (num & 0x0000FF) + amt));
  return '#' + (1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1);
}

export default TopPiratedPlatformsDonutChart;
