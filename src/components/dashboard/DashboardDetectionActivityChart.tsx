
import React, { useMemo } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { BarChart3 } from "lucide-react";
import ReactApexChart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface DashboardDetectionActivityChartProps {
  timeframe: "daily" | "weekly" | "monthly";
  setTimeframe: (timeframe: "daily" | "weekly" | "monthly") => void;
  detectionData: Array<{
    name: string;
    detected: number;
    enforced: number;
    removed: number;
  }>;
  colors: {
    detected: string;
    enforced: string;
    removed: string;
  };
}

const detectionLabels = {
  daily: "Days",
  weekly: "Weeks",
  monthly: "Months",
};

const DashboardDetectionActivityChart = ({
  timeframe,
  setTimeframe,
  detectionData,
  colors,
}: DashboardDetectionActivityChartProps) => {
  // Transform data for ApexCharts
  const chartSeries = useMemo(() => [
    {
      name: "Detected",
      data: detectionData.map(item => item.detected),
    },
    {
      name: "Enforced",
      data: detectionData.map(item => item.enforced),
    },
    {
      name: "Removed",
      data: detectionData.map(item => item.removed),
    },
  ], [detectionData]);

  // Format dates for x-axis
  const categories = useMemo(() => {
    return detectionData.map(item => {
      if (timeframe === "daily") {
        return new Date(item.name).toISOString();
      }
      if (timeframe === "monthly") {
        return `${item.name}-01T00:00:00.000Z`; // Convert YYYY-MM to ISO string
      }
      return item.name;
    });
  }, [detectionData, timeframe]);

  // Chart options
  const chartOptions: ApexOptions = useMemo(() => ({
    chart: {
      height: 350,
      type: "area",
      toolbar: {
        show: false,
      },
      animations: {
        enabled: true,
        easing: 'easeinout',
        speed: 800,
      },
      fontFamily: 'inherit',
    },
    colors: [colors.detected, colors.enforced, colors.removed],
    dataLabels: {
      enabled: false,
    },
    stroke: {
      curve: "smooth",
      width: 2,
    },
    fill: {
      type: "gradient",
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.7,
        opacityTo: 0.3,
        stops: [0, 90, 100],
      },
    },
    xaxis: {
      type: "datetime",
      categories: categories,
      labels: {
        formatter: function(value, timestamp) {
          return new Date(timestamp).toLocaleDateString('en-US', {
            month: 'short', 
            day: 'numeric'
          });
        },
      },
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
    },
    yaxis: {
      labels: {
        formatter: function(val) {
          return val.toFixed(0);
        },
      },
    },
    tooltip: {
      x: {
        format: "dd MMM yyyy",
      },
      y: {
        formatter: function(value) {
          return value.toString();
        }
      },
      theme: "light",
    },
    grid: {
      borderColor: "#f1f1f1",
      xaxis: {
        lines: {
          show: false,
        },
      },
      yaxis: {
        lines: {
          show: true,
        },
      },
    },
    legend: {
      position: "top",
      horizontalAlign: "right",
    },
  }), [categories, colors]);

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex items-center">
            <BarChart3 className="mr-2 h-5 w-5 text-indigo-500" />
            <CardTitle className="text-lg font-medium">Detection Activity</CardTitle>
          </div>
          
          {/* Timeframe selector */}
          <ToggleGroup
            type="single"
            value={timeframe}
            onValueChange={value =>
              value && setTimeframe(value as "daily" | "weekly" | "monthly")
            }
            className="justify-end"
          >
            <ToggleGroupItem value="daily" size="sm" className="text-xs">Daily</ToggleGroupItem>
            <ToggleGroupItem value="weekly" size="sm" className="text-xs">Weekly</ToggleGroupItem>
            <ToggleGroupItem value="monthly" size="sm" className="text-xs">Monthly</ToggleGroupItem>
          </ToggleGroup>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="h-[330px] w-full overflow-hidden">
          <ReactApexChart 
            options={chartOptions} 
            series={chartSeries} 
            type="area" 
            height={330} 
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default DashboardDetectionActivityChart;
