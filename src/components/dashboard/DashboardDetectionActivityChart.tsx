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
  const chartSeries = useMemo(
    () => [
      {
        name: "Detected",
        data: detectionData.map((item) => item.detected),
      },
      {
        name: "Enforced",
        data: detectionData.map((item) => item.enforced),
      },
      {
        name: "Removed",
        data: detectionData.map((item) => item.removed),
      },
    ],
    [detectionData]
  );

  // Format readable dates for x-axis with improved compact formatting
  const categories = useMemo(() => {
    return detectionData.map((item) => {
      try {
        if (timeframe === "daily") {
          // Format daily data (YYYY-MM-DD) to "MMM dd"
          if (/^\d{4}-\d{2}-\d{2}$/.test(item.name)) {
            const date = parse(item.name, "yyyy-MM-dd", new Date());
            if (isValid(date)) {
              return format(date, "MMM dd");
            }
          }
          return item.name;
        }

        if (timeframe === "weekly") {
          // For weekly data, show only start date in MMM dd format
          if (/^\d{4}-W\d{2}$/.test(item.name) || item.name.includes("to")) {
            // If it's in ISO format like "2024-W18"
            if (/^\d{4}-W\d{2}$/.test(item.name)) {
              const year = parseInt(item.name.substring(0, 4), 10);
              const weekNum = parseInt(item.name.substring(6), 10);

              // Calculate the first day of the year
              const firstDayOfYear = new Date(year, 0, 1);
              // Calculate days until first Monday
              const daysToFirstMonday = (8 - firstDayOfYear.getDay()) % 7;
              // Get the first Monday of the year
              const firstMonday = new Date(year, 0, 1 + daysToFirstMonday);

              // Calculate start date of the week
              const startDate = new Date(firstMonday);
              startDate.setDate(firstMonday.getDate() + (weekNum - 1) * 7);

              // Return only the start date in MMM dd format
              return format(startDate, "MMM dd");
            } 
            // If it's in range format like "2025-04-29 to 2025-05-05"
            else if (item.name.includes("to")) {
              const startDateStr = item.name.split(" to ")[0];
              try {
                const startDate = parse(startDateStr, "yyyy-MM-dd", new Date());
                if (isValid(startDate)) {
                  return format(startDate, "MMM dd");
                }
              } catch (e) {
                console.error("Error parsing date range:", e);
              }
            }
          }
          return item.name;
        }

        if (timeframe === "monthly") {
          // Format monthly data (YYYY-MM) to "MMM"
          if (/^\d{4}-\d{2}$/.test(item.name)) {
            const date = parse(item.name + "-01", "yyyy-MM-dd", new Date());
            if (isValid(date)) {
              return format(date, "MMM");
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

  // Format dates for tooltip - consistent with legend format
  const formatTooltipDate = (label: string): string => {
    try {
      // For weekly data
      if (timeframe === "weekly") {
        // Handle ISO week format
        if (/^\d{4}-W\d{2}$/.test(label)) {
          const year = parseInt(label.substring(0, 4), 10);
          const weekNum = parseInt(label.substring(6), 10);
          
          // Calculate first Monday of the year
          const firstDayOfYear = new Date(year, 0, 1);
          const daysToFirstMonday = (8 - firstDayOfYear.getDay()) % 7;
          const firstMonday = new Date(year, 0, 1 + daysToFirstMonday);
          
          // Get start date
          const startDate = new Date(firstMonday);
          startDate.setDate(firstMonday.getDate() + (weekNum - 1) * 7);
          
          return format(startDate, "MMM dd");
        }
        // Handle range format - extract only the start date
        else if (label.includes("to")) {
          const startDateStr = label.split(" to ")[0];
          try {
            const startDate = parse(startDateStr, "yyyy-MM-dd", new Date());
            if (isValid(startDate)) {
              return format(startDate, "MMM dd");
            }
          } catch (e) {
            console.error("Error parsing date range:", e);
          }
        }
      }
      // For daily data
      else if (timeframe === "daily" && /^\d{4}-\d{2}-\d{2}$/.test(label)) {
        const date = parse(label, "yyyy-MM-dd", new Date());
        if (isValid(date)) {
          return format(date, "MMM dd");
        }
      }
      // For monthly data
      else if (timeframe === "monthly" && /^\d{4}-\d{2}$/.test(label)) {
        const date = parse(label + "-01", "yyyy-MM-dd", new Date());
        if (isValid(date)) {
          return format(date, "MMM");
        }
      }
      
      return label;
    } catch (error) {
      console.error("Error formatting tooltip date:", label, error);
      return label;
    }
  };

  // Chart options
  const chartOptions: ApexOptions = useMemo(
    () => ({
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
        fontFamily: "inherit",
        events: {
          // Enable tooltip on click for mobile
          click: function(event, chartContext, config) {
            return true;
          }
        }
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
          formatter: function (value) {
            return value;
          },
          trim: false,
          rotate: 0,
          style: {
            fontSize: "10px", // Reduced font size for x-axis labels
            colors: 'var(--chart-axis-color, #333)'
          },
          hideOverlappingLabels: true,
        },
        axisBorder: {
          show: false,
        },
        axisTicks: {
          show: false,
        },
        // Fixed: removed the duplicate tickAmount property and merged functionality
        tickPlacement: "on",
        // Extra space for monthly labels (keeping only this one)
        tickAmount: timeframe === "monthly" ? Math.min(6, categories.length) : undefined
      },
      yaxis: {
        labels: {
          formatter: function (val) {
            return val.toFixed(0);
          },
          style: {
            colors: 'var(--chart-axis-color, #333)'
          }
        },
        min: 0, // Ensure the chart doesn't go below zero
      },
      tooltip: {
        x: {
          formatter: function(value, { dataPointIndex, w }) {
            // Always show the clean date format rather than raw data
            const rawValue = w.globals.seriesNames ? w.globals.initialSeries[0].data[dataPointIndex]?.x || value : value;
            const originalDateString = typeof rawValue === 'object' ? 
              w.globals.initialSeries[0].data[dataPointIndex]?.x?.toString() :
              w.globals.categoryLabels[dataPointIndex] || rawValue.toString();
              
            // Apply consistent formatting like in the legend
            return formatTooltipDate(originalDateString);
          }
        },
        y: {
          formatter: function (value) {
            return value.toString();
          },
        },
        fixed: {
          enabled: false,
        },
        theme: "light",
        style: {
          fontSize: '11px', // Smaller tooltip text
          colors: 'var(--chart-tooltip-color, #333)'
        },
        marker: {
          show: true,
        },
        // Prevent tooltip clipping
        onDatasetHover: {
          highlightDataSeries: true,
        },
        intersect: false,
        shared: true,
        position: 'nearest',
        followCursor: false,
        // Extra spacing to prevent clipping
        custom: undefined,
        fillSeriesColor: false,
      },
      grid: {
        borderColor: "var(--chart-grid-color, #f1f1f1)",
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
        padding: {
          right: timeframe === "monthly" ? 20 : 10, // Extra padding for monthly view
          left: 10,
          top: 5,
          bottom: 5
        },
      },
      legend: {
        position: 'top',
        horizontalAlign: 'center', // Center alignment for all screens
        fontSize: '10px', // Reduced font size for legend
        offsetY: 5, // Move legends up to use the empty space
        itemMargin: {
          horizontal: 8, // Reduced spacing between legend items
          vertical: 0, // No vertical spacing to keep in one line
        },
        markers: {
          width: 10, // Smaller markers
          height: 10, // Smaller markers
          offsetX: -2,
          radius: 2,
        },
        onItemHover: {
          highlightDataSeries: true,
        },
        formatter: function (seriesName, opts) {
          // Return just the name for more compact display
          return seriesName;
        },
        labels: {
          colors: 'var(--chart-legend-color, #fff)' // Make legend text white in dark mode
        },
        containerMargin: {
          top: 10,
          bottom: 10
        }
      },
      // Improved padding to prevent clipping
      padding: {
        top: 10,
        right: 30,
        bottom: 10,
        left: 10
      },
      // Better responsive design
      responsive: [
        {
          breakpoint: 768,
          options: {
            legend: {
              position: 'bottom',
              offsetY: 0
            },
            xaxis: {
              labels: {
                rotate: timeframe === "monthly" ? -45 : 0, // Rotate labels on small screens for monthly view
                maxHeight: 60
              }
            }
          }
        }
      ]
    }),
    [categories, colors, timeframe]
  );

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex items-center">
            <BarChart3 className="mr-2 h-5 w-5 text-indigo-500" />
            <CardTitle className="text-lg font-medium">
              Detection Activity
            </CardTitle>
          </div>

          {/* Timeframe selector */}
          <ToggleGroup
            type="single"
            value={timeframe}
            onValueChange={(value) =>
              value && setTimeframe(value as "daily" | "weekly" | "monthly")
            }
            className="justify-end"
          >
            <ToggleGroupItem value="daily" size="sm" className="text-xs">
              Daily
            </ToggleGroupItem>
            <ToggleGroupItem value="weekly" size="sm" className="text-xs">
              Weekly
            </ToggleGroupItem>
            <ToggleGroupItem value="monthly" size="sm" className="text-xs">
              Monthly
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="h-[340px] w-full overflow-hidden">
          <ReactApexChart
            options={chartOptions}
            series={chartSeries}
            type="area"
            height={340}
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default DashboardDetectionActivityChart;
