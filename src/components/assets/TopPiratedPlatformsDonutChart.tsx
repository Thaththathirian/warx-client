
import React from "react";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { useAssetStore } from "@/store/assetStore";
import ReactApexChart from "react-apexcharts";
import { ApexOptions } from "apexcharts";

const COLORS = [
  "#8b5cf6", "#0ea5e9", "#f43f5e", "#f97316", "#10b981", "#eab308"
];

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

  // Define the chart options with correct TypeScript types
  const chartOptions: ApexOptions = {
    chart: {
      type: "donut" as const, // Use "as const" to specify the exact string literal type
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
        shadeIntensity: 0.5,
        // gradientToColors: COLORS.map(color => adjustColor(color, 40)),
        gradientToColors: COLORS,
        inverseColors: false,
        opacityFrom: 1,
        opacityTo: 1,
      }
    },
    legend: {
      position: 'bottom',
      formatter: function(val, opts) {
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
        formatter: (value) => value.toString()
      }
    },
    labels,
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
