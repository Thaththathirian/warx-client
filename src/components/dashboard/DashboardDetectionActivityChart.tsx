
import React, { useMemo } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { BarChart3 } from "lucide-react";
import ReactApexChart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format, parse, isValid } from "date-fns";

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

  // Format readable dates for x-axis
  const categories = useMemo(() => {
    return detectionData.map(item => {
      try {
        if (timeframe === "daily") {
          // Format daily data (YYYY-MM-DD) to "MMM d"
          if (/^\d{4}-\d{2}-\d{2}$/.test(item.name)) {
            const date = parse(item.name, 'yyyy-MM-dd', new Date());
            if (isValid(date)) {
              return format(date, 'MMM d');
            }
          }
          return item.name;
        }
        
        if (timeframe === "weekly") {
          // For weekly data, format it to a readable week range
          // Assuming item.name is in the format 'YYYY-WW' e.g., '2023-15'
          if (/^\d{4}-\d{2}$/.test(item.name) && item.name.includes('-W')) {
            // Just return a simplified version
            return item.name.replace('-W', ' Week ');
          }
          // If the format is different, try to make it more readable
          return item.name;
        }

        if (timeframe === "monthly") {
          // Format monthly data (YYYY-MM) to "MMM yyyy"
          if (/^\d{4}-\d{2}$/.test(item.name)) {
            const date = parse(item.name + '-01', 'yyyy-MM-dd', new Date());
            if (isValid(date)) {
              return format(date, 'MMM yyyy');
            }
          }
          return item.name;
        }
        
        return item.name;
      } catch (error) {
        console.error("Error formatting date:", item.name, error);
        return item.name;
      }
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
      type: "category",
      categories: categories,
      labels: {
        formatter: function(value) {
          return value;
        },
        trim: false,
        rotateAlways: false,
        style: {
          fontSize: '11px'
        }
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
      min: 0 // Ensure the chart doesn't go below zero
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
      fontSize: '12px',
      offsetY: 5,
      itemMargin: {
        horizontal: 15,
        vertical: 5
      }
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
