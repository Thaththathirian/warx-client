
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

  // Format dates for x-axis - Fix invalid date format issue
  const categories = useMemo(() => {
    return detectionData.map(item => {
      try {
        if (timeframe === "daily") {
          // Ensure it's a valid date string before creating Date object
          const dateStr = item.name;
          // Validate format YYYY-MM-DD with regex
          if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
            return dateStr; // Return ISO format string instead of Date object
          } else {
            console.warn("Invalid daily date format:", dateStr);
            return null;
          }
        }
        if (timeframe === "monthly") {
          // For monthly data, ensure it's in YYYY-MM format
          if (/^\d{4}-\d{2}$/.test(item.name)) {
            return item.name + "-01"; // Add day to make it valid ISO string
          } else {
            console.warn("Invalid monthly date format:", item.name);
            return null;
          }
        }
        // For weekly data, assuming it's already in a valid format
        return item.name;
      } catch (error) {
        console.error("Error processing date:", item.name, error);
        return null;
      }
    }).filter(Boolean); // Remove any null entries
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
      type: "category", // Changed from datetime to category to avoid date parsing issues
      categories: categories,
      labels: {
        formatter: function(value) {
          try {
            // Format date string to a readable format
            if (timeframe === "daily" || timeframe === "monthly") {
              const date = new Date(value);
              if (!isNaN(date.getTime())) {
                return date.toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric'
                });
              }
            }
            return value;
          } catch (error) {
            console.error("Error formatting date:", value, error);
            return value;
          }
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
  }), [categories, colors, timeframe]);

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
