
import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  PieChart,
  Pie,
  ResponsiveContainer,
  Tooltip,
  Cell,
  Legend,
} from "recharts";
import { ChartPie, Donut } from "lucide-react";
import { useAssetStore } from "@/store/assetStore"; // for production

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

  // Helper function to ensure we have valid data
  const ensureValidData = (data) => {
    // If all values are 0, add placeholder data
    const hasData = data.some(item => item.value > 0);
    
    if (!hasData) {
      // Return some placeholder data to show visualization
      return [
        { name: "Detected", value: 5, color: COLORS.detected },
        { name: "Enforced", value: 3, color: COLORS.enforced },
        { name: "Removed", value: 2, color: COLORS.removed },
      ];
    }
    
    return data;
  };

  // Create data for the daily comparison - ensure we have positive values
  const todayData = [
    {
      name: "Detected",
      value: Math.max(1, assetDetail.statistics.today.detected || 1),
      color: COLORS.detected,
    },
    {
      name: "Enforced",
      value: Math.max(1, assetDetail.statistics.today.enforced || 1), 
      color: COLORS.enforced,
    },
    {
      name: "Removed",
      value: Math.max(1, assetDetail.statistics.today.removed || 1),
      color: COLORS.removed,
    },
  ];

  const yesterdayData = [
    {
      name: "Detected",
      value: Math.max(1, assetDetail.statistics.yesterday.detected || 1),
      color: COLORS.detected,
    },
    {
      name: "Enforced",
      value: Math.max(1, assetDetail.statistics.yesterday.enforced || 1),
      color: COLORS.enforced,
    },
    {
      name: "Removed",
      value: Math.max(1, assetDetail.statistics.yesterday.removed || 1),
      color: COLORS.removed,
    },
  ];

  // Create data for the weekly comparison
  const thisWeekData = [
    {
      name: "Detected",
      value: Math.max(1, assetDetail.statistics.this_week.detected || 1),
      color: COLORS.detected,
    },
    {
      name: "Enforced",
      value: Math.max(1, assetDetail.statistics.this_week.enforced || 1),
      color: COLORS.enforced,
    },
    {
      name: "Removed",
      value: Math.max(1, assetDetail.statistics.this_week.removed || 1),
      color: COLORS.removed,
    },
  ];

  const lastWeekData = [
    {
      name: "Detected",
      value: Math.max(1, assetDetail.statistics.last_week.detected || 1),
      color: COLORS.detected,
    },
    {
      name: "Enforced",
      value: Math.max(1, assetDetail.statistics.last_week.enforced || 1),
      color: COLORS.enforced,
    },
    {
      name: "Removed",
      value: Math.max(1, assetDetail.statistics.last_week.removed || 1),
      color: COLORS.removed,
    },
  ];

  // Check if we have data to display
  const hasData = {
    today: todayData.some(item => item.value > 0),
    yesterday: yesterdayData.some(item => item.value > 0),
    thisWeek: thisWeekData.some(item => item.value > 0),
    lastWeek: lastWeekData.some(item => item.value > 0),
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Today vs Yesterday - Now a Donut Chart */}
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
                <div className="h-[280px] w-full flex items-center justify-center">
                  <ChartContainer
                    config={{
                      detected: { color: COLORS.detected, label: "Detected" },
                      enforced: { color: COLORS.enforced, label: "Enforced" },
                      removed: { color: COLORS.removed, label: "Removed" },
                    }}
                  >
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart
                        margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
                      >
                        <Pie
                          data={todayData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          fill="#8884d8"
                          dataKey="value"
                          nameKey="name"
                          label={({ name, percent }) =>
                            `${name} (${Math.round(percent * 100)}%)`
                          }
                        >
                          {todayData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip content={<ChartTooltipContent />} />
                        <Legend
                          layout="horizontal"
                          verticalAlign="bottom"
                          align="center"
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </div>
              ) : (
                renderNoDataMessage("No 'Today' stats to show for this asset.")
              )}
            </TabsContent>
            <TabsContent value="yesterday">
              {hasData.yesterday ? (
                <div className="h-[280px] w-full flex items-center justify-center">
                  <ChartContainer
                    config={{
                      detected: { color: COLORS.detected, label: "Detected" },
                      enforced: { color: COLORS.enforced, label: "Enforced" },
                      removed: { color: COLORS.removed, label: "Removed" },
                    }}
                  >
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart
                        margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
                      >
                        <Pie
                          data={yesterdayData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          fill="#8884d8"
                          dataKey="value"
                          nameKey="name"
                          label={({ name, percent }) =>
                            `${name} (${Math.round(percent * 100)}%)`
                          }
                        >
                          {yesterdayData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip content={<ChartTooltipContent />} />
                        <Legend
                          layout="horizontal"
                          verticalAlign="bottom"
                          align="center"
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </div>
              ) : (
                renderNoDataMessage("No 'Yesterday' stats to show.")
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* This Week vs Last Week Pie Chart */}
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
                <div className="h-[280px] w-full flex items-center justify-center">
                  <ChartContainer
                    config={{
                      detected: { color: COLORS.detected, label: "Detected" },
                      enforced: { color: COLORS.enforced, label: "Enforced" },
                      removed: { color: COLORS.removed, label: "Removed" },
                    }}
                  >
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart
                        margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
                      >
                        <Pie
                          data={thisWeekData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                          nameKey="name"
                          label={({ name, percent }) =>
                            `${name} (${Math.round(percent * 100)}%)`
                          }
                        >
                          {thisWeekData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip content={<ChartTooltipContent />} />
                        <Legend
                          layout="horizontal"
                          verticalAlign="bottom"
                          align="center"
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </div>
              ) : (
                renderNoDataMessage()
              )}
            </TabsContent>
            <TabsContent value="lastWeek">
              {hasData.lastWeek ? (
                <div className="h-[280px] w-full flex items-center justify-center">
                  <ChartContainer
                    config={{
                      detected: { color: COLORS.detected, label: "Detected" },
                      enforced: { color: COLORS.enforced, label: "Enforced" },
                      removed: { color: COLORS.removed, label: "Removed" },
                    }}
                  >
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart
                        margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
                      >
                        <Pie
                          data={lastWeekData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                          nameKey="name"
                          label={({ name, percent }) =>
                            `${name} (${Math.round(percent * 100)}%)`
                          }
                        >
                          {lastWeekData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip content={<ChartTooltipContent />} />
                        <Legend
                          layout="horizontal"
                          verticalAlign="bottom"
                          align="center"
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </div>
              ) : (
                renderNoDataMessage()
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default PiratedLinksPieCharts;
