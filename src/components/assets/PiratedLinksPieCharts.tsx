import React, { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import ReactApexChart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import { useAssetStore } from "@/store/assetStore";
import { useResizeObserver } from "@/hooks/useResizeObserver";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Skeleton } from "@/components/ui/skeleton";
import { CloudOff } from "lucide-react";

const PiratedLinksPieCharts = () => {
  const { assetDetail } = useAssetStore();
  const [containerRef, dimensions] = useResizeObserver();
  const [timeframeToday, setTimeframeToday] = useState<"today" | "yesterday">(
    "today"
  );
  const [timeframeWeek, setTimeframeWeek] = useState<"this_week" | "last_week">(
    "this_week"
  );

  // Force re-render when timeframe changes to ensure last_week works properly
  useEffect(() => {
    const timer = setTimeout(() => {
      window.dispatchEvent(new Event("resize"));
    }, 100);
    return () => clearTimeout(timer);
  }, [timeframeToday, timeframeWeek]);

  if (!assetDetail) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle>Detection Comparison</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[1, 2].map((index) => (
            <div key={index} className="flex flex-col items-center">
              <div className="flex justify-center mb-4">
                <Skeleton className="h-8 w-48 rounded-lg" />
              </div>
              <div className="flex items-center justify-center h-[260px] w-full">
                <div className="flex flex-col items-center">
                  <Skeleton className="w-36 h-36 rounded-full" />
                  <Skeleton className="h-5 w-24 mt-4 rounded-full" />
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  // Safely extract period data, using 0 as default for all values
  const todayDetected = assetDetail.statistics?.today?.detected || 0;
  const todayEnforced = assetDetail.statistics?.today?.enforced || 0;
  const todayRemoved = assetDetail.statistics?.today?.removed || 0;

  const yesterdayDetected = assetDetail.statistics?.yesterday?.detected || 0;
  const yesterdayEnforced = assetDetail.statistics?.yesterday?.enforced || 0;
  const yesterdayRemoved = assetDetail.statistics?.yesterday?.removed || 0;

  const thisWeekDetected = assetDetail.statistics?.this_week?.detected || 0;
  const thisWeekEnforced = assetDetail.statistics?.this_week?.enforced || 0;
  const thisWeekRemoved = assetDetail.statistics?.this_week?.removed || 0;

  const lastWeekDetected = assetDetail.statistics?.last_week?.detected || 0;
  const lastWeekEnforced = assetDetail.statistics?.last_week?.enforced || 0;
  const lastWeekRemoved = assetDetail.statistics?.last_week?.removed || 0;

  // Prepare the series data based on selected timeframe
  const todaySeries =
    timeframeToday === "today"
      ? [todayDetected, todayEnforced, todayRemoved]
      : [yesterdayDetected, yesterdayEnforced, yesterdayRemoved];

  const weekSeries =
    timeframeWeek === "this_week"
      ? [thisWeekDetected, thisWeekEnforced, thisWeekRemoved]
      : [lastWeekDetected, lastWeekEnforced, lastWeekRemoved];

  // Check if we have any data to display
  const hasTodayData = todaySeries.some((value) => value > 0);
  const hasWeekData = weekSeries.some((value) => value > 0);

  // Enhanced gradient colors
  const chartColors = ["#6366f1", "#10b981", "#f43f5e"];

  // Calculate the height based on the container width
  const chartHeight = dimensions?.width
    ? dimensions.width < 480
      ? 240
      : dimensions.width < 768
      ? 260
      : 300
    : 300;

  // Adjust spacing based on screen size
  const getLegendSpacing = () => {
    if (dimensions?.width) {
      if (dimensions.width < 480) return 20; // Mobile
      if (dimensions.width < 768) return -2; // Tablet
    }
    return -15; // Desktop (default)
  };

  const commonChartConfig: ApexOptions = {
    chart: {
      type: "donut" as const,
      fontFamily: "inherit",
      offsetY: 0,
      animations: {
        enabled: true,
        // easing: 'easeinout',
        dynamicAnimation: {
          enabled: true,
          speed: 300,
        },
        speed: 700,
      },
      toolbar: {
        show: false,
      },
         foreColor: 'var(--chart-title-color)'
    },
    plotOptions: {
      pie: {
        startAngle: -90,
        endAngle: 90,
        offsetY: 10,
        donut: {
          size: "65%",
          labels: {
            show: true,
            name: {
              show: true,
              fontSize: "14px",
              offsetY: -8,
            },
            value: {
              show: true,
              fontSize: "16px",
              fontWeight: 600,
              offsetY: 12,
              
              formatter: (val) => val.toString(),
            },
            total: {
              show: true,
              label: "Total",
              color: 'var(--chart-title-color)',
              fontSize: "16px",
              fontWeight: 600,
              formatter: function (w) {
                return w.globals.seriesTotals
                  .reduce((a, b) => a + b, 0)
                  .toString();
              },
            },
          },
        },
      },
    },
    states: {
      hover: {
        filter: {
          type: "darken",
        },
      },
    },
    dataLabels: {
      enabled: false,
    },
    fill: {
      opacity: 1,
      type: "gradient",
      gradient: {
        shade: "light",
        type: "horizontal",
        shadeIntensity: 0.5,
        inverseColors: true,
        opacityFrom: 1,
        opacityTo: 0.8,
        stops: [0, 100],
      },
    },
    grid: {
      padding: {
        bottom: -80 + getLegendSpacing(), // Add dynamic spacing
      },
    },
    legend: {
      position: "bottom",
      offsetY: getLegendSpacing(), // Add dynamic spacing
      fontSize: dimensions?.width && dimensions.width < 480 ? "10px" : "12px",
      itemMargin: {
        horizontal: dimensions?.width && dimensions.width < 480 ? 4 : 8,
        vertical: dimensions?.width && dimensions.width < 480 ? 3 : 5,
      },
      formatter: function (val, opts) {
        return val + " - " + opts.w.globals.series[opts.seriesIndex];
      },
      labels: {
      colors: 'var(--chart-legend-text)' // This will affect legend text color
    }
    },
    responsive: [
      {
        breakpoint: 768,
        options: {
          chart: {
            height: 260,
            offsetY: 5,
          },
          plotOptions: {
            pie: {
              donut: {
                labels: {
                  name: {
                    fontSize: "12px",
                    offsetY: -6,
                  },
                  value: {
                    fontSize: "14px",
                    offsetY: 10,
                  },
                },
              },
            },
          },
          legend: {
            fontSize: "11px",
            offsetY: -20,
            itemMargin: {
              horizontal: 6,
              vertical: 4,
            },
          },
        },
      },
      {
        breakpoint: 480,
        options: {
          chart: {
            height: 240,
            offsetY: 0,
          },
          plotOptions: {
            pie: {
              offsetY: 0,
              donut: {
                labels: {
                  name: {
                    fontSize: "11px",
                    offsetY: -6,
                  },
                  value: {
                    fontSize: "12px",
                    offsetY: 8,
                  },
                },
              },
            },
          },
          legend: {
            fontSize: "12px",
            offsetY: -35, // More space between total and legend
            itemMargin: {
              horizontal: 6,
              vertical: 3,
            },
          },
        },
      },
      {
        breakpoint: 340,
        options: {
          legend: {
            offsetY: -60,
          },
        },
      },
    ],
  };

  const todayOptions: ApexOptions = {
    ...commonChartConfig,
    labels: ["Detected", "Enforced", "Removed"],
    colors: chartColors,
  };

  const weekOptions: ApexOptions = {
    ...commonChartConfig,
    labels: ["Detected", "Enforced", "Removed"],
    colors: chartColors,
  };

  // Create empty state with icon for when no data is available
  const renderNoDataState = (timeframeTitle: string) => (
    <div className="flex flex-col items-center justify-center h-[260px] w-full">
      <CloudOff className="h-12 w-12 text-muted-foreground mb-2" />
      <div className="text-center text-sm text-muted-foreground">
        No data for {timeframeTitle}
      </div>
    </div>
  );

  const handleTodayToggleChange = (value: string) => {
    if (value) {
      setTimeframeToday(value as "today" | "yesterday");
      // Force re-render to ensure the chart updates
      setTimeout(() => {
        window.dispatchEvent(new Event("resize"));
      }, 10);
    }
  };

  const handleWeekToggleChange = (value: string) => {
    if (value) {
      setTimeframeWeek(value as "this_week" | "last_week");
      // Force re-render to ensure the chart updates
      setTimeout(() => {
        window.dispatchEvent(new Event("resize"));
      }, 10);
    }
  };

  return (
    <Card className="h-full" ref={containerRef}>
      <CardHeader>
        <CardTitle>Detection Comparison</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <div className="flex justify-center mb-4">
            <ToggleGroup
              type="single"
              defaultValue={timeframeToday}
              value={timeframeToday}
              onValueChange={handleTodayToggleChange}
            >
              <ToggleGroupItem value="today" size="sm">
                Today
              </ToggleGroupItem>
              <ToggleGroupItem value="yesterday" size="sm">
                Yesterday
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
          {hasTodayData ? (
            <ReactApexChart
              options={todayOptions}
              series={todaySeries}
              type="donut"
              height={chartHeight}
            />
          ) : (
            renderNoDataState("Today")
          )}
        </div>
        <div>
          <div className="flex justify-center mb-4">
            <ToggleGroup
              type="single"
              defaultValue={timeframeWeek}
              value={timeframeWeek}
              onValueChange={handleWeekToggleChange}
            >
              <ToggleGroupItem value="this_week" size="sm">
                This Week
              </ToggleGroupItem>
              <ToggleGroupItem value="last_week" size="sm">
                Last Week
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
          {hasWeekData ? (
            <ReactApexChart
              options={weekOptions}
              series={weekSeries}
              type="donut"
              height={chartHeight}
            />
          ) : (
            renderNoDataState("This Week")
          )}
        </div>
      </CardContent>
      {/* 
      HOW TO CHANGE THE CHART SETTINGS:
      
      To fix spacing between total label and total count:
      1. Adjust the offsetY values in plotOptions.pie.donut.labels
         - name.offsetY: Use negative values to move up (currently -8)
         - value.offsetY: Use positive values to move down (currently 12)
         
      2. These settings need to be adjusted in both the main config and responsive breakpoints
         - For tablets (<768px): name.offsetY: -6, value.offsetY: 10
         - For mobile (<480px): name.offsetY: -6, value.offsetY: 8
         
      3. Keep the same chart size for both charts
      */}
    </Card>
  );
};

export default PiratedLinksPieCharts;
