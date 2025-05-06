
import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import ReactApexChart from 'react-apexcharts';
import { ApexOptions } from 'apexcharts';
import { useAssetStore } from '@/store/assetStore';
import { useResizeObserver } from '@/hooks/useResizeObserver';
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Skeleton } from '@/components/ui/skeleton';

const PiratedLinksPieCharts = () => {
  const { assetDetail } = useAssetStore();
  const [containerRef, dimensions] = useResizeObserver();
  const [timeframeToday, setTimeframeToday] = useState<'today' | 'yesterday'>('today');
  const [timeframeWeek, setTimeframeWeek] = useState<'this_week' | 'last_week'>('this_week');

  if (!assetDetail) {
    return <div>Loading...</div>;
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
  const todaySeries = timeframeToday === 'today' 
    ? [todayDetected, todayEnforced, todayRemoved]
    : [yesterdayDetected, yesterdayEnforced, yesterdayRemoved];
  
  const weekSeries = timeframeWeek === 'this_week'
    ? [thisWeekDetected, thisWeekEnforced, thisWeekRemoved]
    : [lastWeekDetected, lastWeekEnforced, lastWeekRemoved];

  // Check if we have any data to display
  const hasTodayData = todaySeries.some(value => value > 0);
  const hasWeekData = weekSeries.some(value => value > 0);

  const getTimeframeTitle = () => {
    return {
      today: timeframeToday === 'today' ? 'Today' : 'Yesterday',
      week: timeframeWeek === 'this_week' ? 'This Week' : 'Last Week'
    };
  };

  // Enhanced gradient colors
  const chartColors = ['#6366f1', '#10b981', '#f43f5e'];
  const gradientToColors = ['#8b5cf6', '#059669', '#be123c'];

  const commonChartConfig: Partial<ApexOptions> = {
    chart: {
      type: 'donut',
      fontFamily: 'inherit',
    },
    plotOptions: {
      pie: {
        startAngle: -90,
        endAngle: 90,
        offsetY: 10,
        donut: {
          size: '65%',
          labels: {
            show: true,
            name: {
              show: true
            },
            value: {
              show: true,
              formatter: (val) => val.toString()
            },
            total: {
              show: true,
              label: 'Total',
              formatter: function(w) {
                return w.globals.seriesTotals.reduce((a, b) => a + b, 0).toString();
              }
            }
          }
        }
      }
    },
    states: {
      hover: {
        filter: {
          type: 'darken'
          // Removed the 'value' property that was causing the TypeScript error
        }
      }
    },
    dataLabels: {
      enabled: false
    },
    fill: {
      opacity: 1,
      type: 'gradient',
      gradient: {
        shade: 'light',
        type: 'horizontal',
        shadeIntensity: 0.5,
        gradientToColors: gradientToColors,
        inverseColors: true,
        opacityFrom: 1,
        opacityTo: 1,
        stops: [0, 100]
      }
    },
    grid: {
      padding: {
        bottom: -120
      }
    },
    legend: {
      position: 'bottom',
      formatter: function(val, opts) {
        return val + " - " + opts.w.globals.series[opts.seriesIndex];
      }
    },
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            height: 240
          },
          legend: {
            position: 'bottom',
            fontSize: '10px',
            itemMargin: {
              horizontal: 6,
              vertical: 0
            },
          }
        }
      }
    ]
  };

  const todayOptions: ApexOptions = {
    ...commonChartConfig,
    labels: ['Detected', 'Enforced', 'Removed'],
    colors: chartColors,
    title: {
      text: getTimeframeTitle().today,
      align: 'center',
      style: {
        fontSize: '16px',
        fontWeight: 600,
      }
    }
  };

  const weekOptions: ApexOptions = {
    ...commonChartConfig,
    labels: ['Detected', 'Enforced', 'Removed'],
    colors: chartColors,
    title: {
      text: getTimeframeTitle().week,
      align: 'center',
      style: {
        fontSize: '16px',
        fontWeight: 600,
      }
    }
  };
  
  // Calculate the height based on the container width
  const chartHeight = dimensions?.width 
    ? dimensions.width < 768 ? 240 : 300
    : 300;

  return (
    <Card className="h-full" ref={containerRef}>
      <CardHeader>
        <CardTitle>Detection Comparison</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <div className="flex justify-center mb-4">
            <ToggleGroup
              type="single"
              defaultValue={timeframeToday}
              value={timeframeToday}
              onValueChange={(value) => {
                if (value) setTimeframeToday(value as 'today' | 'yesterday');
              }}
            >
              <ToggleGroupItem value="today" size="sm">Today</ToggleGroupItem>
              <ToggleGroupItem value="yesterday" size="sm">Yesterday</ToggleGroupItem>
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
            <div className="flex items-center justify-center h-[300px] w-full">
              <div className="space-y-2 w-3/4">
                <div className="text-center text-sm text-muted-foreground mb-4">No data for {getTimeframeTitle().today}</div>
                <div className="flex flex-col items-center">
                  <div className="w-40 h-40 rounded-full bg-gray-200 dark:bg-gray-700 opacity-30 mb-4"></div>
                  <Skeleton className="h-[20px] w-4/5 rounded-full bg-gray-200 dark:bg-gray-700" />
                  <Skeleton className="h-[16px] w-3/5 rounded-full bg-gray-200 dark:bg-gray-700 mt-2" />
                  <Skeleton className="h-[16px] w-2/5 rounded-full bg-gray-200 dark:bg-gray-700 mt-2" />
                </div>
              </div>
            </div>
          )}
        </div>
        <div>
          <div className="flex justify-center mb-4">
            <ToggleGroup
              type="single"
              defaultValue={timeframeWeek}
              value={timeframeWeek}
              onValueChange={(value) => {
                if (value) setTimeframeWeek(value as 'this_week' | 'last_week');
              }}
            >
              <ToggleGroupItem value="this_week" size="sm">This Week</ToggleGroupItem>
              <ToggleGroupItem value="last_week" size="sm">Last Week</ToggleGroupItem>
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
            <div className="flex items-center justify-center h-[300px] w-full">
              <div className="space-y-2 w-3/4">
                <div className="text-center text-sm text-muted-foreground mb-4">No data for {getTimeframeTitle().week}</div>
                <div className="flex flex-col items-center">
                  <div className="w-40 h-40 rounded-full bg-gray-200 dark:bg-gray-700 opacity-30 mb-4"></div>
                  <Skeleton className="h-[20px] w-4/5 rounded-full bg-gray-200 dark:bg-gray-700" />
                  <Skeleton className="h-[16px] w-3/5 rounded-full bg-gray-200 dark:bg-gray-700 mt-2" />
                  <Skeleton className="h-[16px] w-2/5 rounded-full bg-gray-200 dark:bg-gray-700 mt-2" />
                </div>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default PiratedLinksPieCharts;
