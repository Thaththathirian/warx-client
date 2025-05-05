
import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import ReactApexChart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import { ChartPie, Donut } from "lucide-react";
import { useAssetStore } from "@/store/assetStore"; 

const renderNoDataMessage = (label = "No data available for this period") => (
  <div className="flex items-center justify-center h-[280px] bg-gray-50 rounded-lg dark:bg-gray-900 border border-dashed border-gray-200">
    <span className="text-sm text-muted-foreground flex flex-col gap-2 items-center">
      <Donut className="h-10 w-10 opacity-70" />
      {label}
    </span>
  </div>
);

const PiratedLinksPieCharts = () => {
  const { assetDetail } = useAssetStore();
  const [dailyTab, setDailyTab] = useState("today");
  const [weeklyTab, setWeeklyTab] = useState("thisWeek");

  if (!assetDetail) return null;

  const COLORS = {
    detected: "#0088FE",
    enforced: "#00C49F",
    removed: "#FF8042",
  };

  // Create data for the daily comparison - ensure we have valid values
  const todayData = [
    {
      name: "Detected",
      value: Math.max(1, assetDetail.statistics?.today?.detected || 1),
      color: COLORS.detected,
    },
    {
      name: "Enforced",
      value: Math.max(1, assetDetail.statistics?.today?.enforced || 1), 
      color: COLORS.enforced,
    },
    {
      name: "Removed",
      value: Math.max(1, assetDetail.statistics?.today?.removed || 1),
      color: COLORS.removed,
    },
  ];

  const yesterdayData = [
    {
      name: "Detected",
      value: Math.max(1, assetDetail.statistics?.yesterday?.detected || 1),
      color: COLORS.detected,
    },
    {
      name: "Enforced",
      value: Math.max(1, assetDetail.statistics?.yesterday?.enforced || 1),
      color: COLORS.enforced,
    },
    {
      name: "Removed",
      value: Math.max(1, assetDetail.statistics?.yesterday?.removed || 1),
      color: COLORS.removed,
    },
  ];

  // Create data for the weekly comparison
  const thisWeekData = [
    {
      name: "Detected",
      value: Math.max(1, assetDetail.statistics?.this_week?.detected || 1),
      color: COLORS.detected,
    },
    {
      name: "Enforced",
      value: Math.max(1, assetDetail.statistics?.this_week?.enforced || 1),
      color: COLORS.enforced,
    },
    {
      name: "Removed",
      value: Math.max(1, assetDetail.statistics?.this_week?.removed || 1),
      color: COLORS.removed,
    },
  ];

  const lastWeekData = [
    {
      name: "Detected",
      value: Math.max(1, assetDetail.statistics?.last_week?.detected || 1),
      color: COLORS.detected,
    },
    {
      name: "Enforced",
      value: Math.max(1, assetDetail.statistics?.last_week?.enforced || 1),
      color: COLORS.enforced,
    },
    {
      name: "Removed",
      value: Math.max(1, assetDetail.statistics?.last_week?.removed || 1),
      color: COLORS.removed,
    },
  ];

  // Calculate totals for each dataset
  const totals = {
    today: todayData.reduce((sum, item) => sum + item.value, 0),
    yesterday: yesterdayData.reduce((sum, item) => sum + item.value, 0),
    thisWeek: thisWeekData.reduce((sum, item) => sum + item.value, 0),
    lastWeek: lastWeekData.reduce((sum, item) => sum + item.value, 0),
  };

  // Check if we have data to display
  const hasData = {
    today: totals.today > 3, // More than our minimum placeholder values
    yesterday: totals.yesterday > 3,
    thisWeek: totals.thisWeek > 3,
    lastWeek: totals.lastWeek > 3,
  };

  // Create ApexChart options for Today/Yesterday
  const createDailyChartOptions = (data, title): ApexOptions => ({
    chart: {
      type: 'donut',
      background: 'transparent',
      fontFamily: 'inherit',
    },
    colors: data.map(item => item.color),
    labels: data.map(item => item.name),
    plotOptions: {
      pie: {
        startAngle: -90,
        endAngle: 270,
        donut: {
          size: '65%',
          background: 'transparent',
          labels: {
            show: true,
            name: {
              show: true,
              fontSize: '14px',
            },
            value: {
              show: true,
              fontSize: '16px',
              formatter: function(val) {
                return val.toString();
              }
            },
            total: {
              show: true,
              label: 'Total',
              color: '#8b5cf6',
              fontWeight: 600,
              formatter: function() {
                return data.reduce((sum, item) => sum + item.value, 0).toString();
              }
            }
          }
        },
      },
    },
    dataLabels: {
      enabled: false,
    },
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'light',
        type: "vertical",
        shadeIntensity: 0.5,
        opacityFrom: 1,
        opacityTo: 0.8,
        stops: [0, 100]
      }
    },
    legend: {
      show: true,
      position: 'bottom',
      fontSize: '12px',
      formatter: function(val, opts) {
        const value = opts.w.globals.series[opts.seriesIndex];
        return `${val} - ${value}`;
      },
      itemMargin: {
        horizontal: 8,
        vertical: 5
      }
    },
    tooltip: {
      enabled: true,
      y: {
        formatter: function(value) {
          return value.toString();
        }
      },
    },
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            height: 280,
          },
          legend: {
            position: 'bottom',
            fontSize: '10px',
          }
        }
      }
    ],
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Today vs Yesterday - Now an ApexChart */}
      <Card className="h-full">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center">
            <Donut className="h-5 w-5 mr-2" />
            Today vs Yesterday
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <Tabs value={dailyTab} onValueChange={(value) => setDailyTab(value)}>
            <TabsList className="mb-4">
              <TabsTrigger value="today">Today</TabsTrigger>
              <TabsTrigger value="yesterday">Yesterday</TabsTrigger>
            </TabsList>
            <TabsContent value="today">
              {hasData.today ? (
                <div className="h-[280px] w-full">
                  <ReactApexChart
                    options={createDailyChartOptions(todayData, "Today")}
                    series={todayData.map(item => item.value)}
                    type="donut"
                    height={280}
                  />
                </div>
              ) : (
                <div className="h-[280px] w-full">
                  <ReactApexChart
                    options={createDailyChartOptions(todayData, "Today")}
                    series={todayData.map(item => item.value)}
                    type="donut"
                    height={280}
                  />
                </div>
              )}
            </TabsContent>
            <TabsContent value="yesterday">
              {hasData.yesterday ? (
                <div className="h-[280px] w-full">
                  <ReactApexChart
                    options={createDailyChartOptions(yesterdayData, "Yesterday")}
                    series={yesterdayData.map(item => item.value)}
                    type="donut"
                    height={280}
                  />
                </div>
              ) : (
                <div className="h-[280px] w-full">
                  <ReactApexChart
                    options={createDailyChartOptions(yesterdayData, "Yesterday")}
                    series={yesterdayData.map(item => item.value)}
                    type="donut"
                    height={280}
                  />
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* This Week vs Last Week - Now an ApexChart */}
      <Card className="h-full">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center">
            <ChartPie className="h-5 w-5 mr-2" />
            This Week vs Last Week
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <Tabs
            value={weeklyTab}
            onValueChange={(value) => setWeeklyTab(value)}
          >
            <TabsList className="mb-4">
              <TabsTrigger value="thisWeek">This Week</TabsTrigger>
              <TabsTrigger value="lastWeek">Last Week</TabsTrigger>
            </TabsList>
            <TabsContent value="thisWeek">
              {hasData.thisWeek ? (
                <div className="h-[280px] w-full">
                  <ReactApexChart
                    options={createDailyChartOptions(thisWeekData, "This Week")}
                    series={thisWeekData.map(item => item.value)}
                    type="donut"
                    height={280}
                  />
                </div>
              ) : (
                <div className="h-[280px] w-full">
                  <ReactApexChart
                    options={createDailyChartOptions(thisWeekData, "This Week")}
                    series={thisWeekData.map(item => item.value)}
                    type="donut"
                    height={280}
                  />
                </div>
              )}
            </TabsContent>
            <TabsContent value="lastWeek">
              {hasData.lastWeek ? (
                <div className="h-[280px] w-full">
                  <ReactApexChart
                    options={createDailyChartOptions(lastWeekData, "Last Week")}
                    series={lastWeekData.map(item => item.value)}
                    type="donut"
                    height={280}
                  />
                </div>
              ) : (
                <div className="h-[280px] w-full">
                  <ReactApexChart
                    options={createDailyChartOptions(lastWeekData, "Last Week")}
                    series={lastWeekData.map(item => item.value)}
                    type="donut"
                    height={280}
                  />
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default PiratedLinksPieCharts;
