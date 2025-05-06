
import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import ReactApexChart from 'react-apexcharts';
import { ApexOptions } from 'apexcharts';
import { useAssetStore } from '@/store/assetStore';
import { useResizeObserver } from '@/hooks/useResizeObserver';

const PiratedLinksPieCharts = () => {
  const { assetDetail } = useAssetStore();
  const [containerRef, dimensions] = useResizeObserver();

  if (!assetDetail) {
    return <div>Loading...</div>;
  }

  // Safely extract period data, using 0 as default for all values
  const todayCount = assetDetail.statistics?.daily_stats?.slice(-1)[0]?.count?.detected || 0;
  const yesterdayCount = assetDetail.statistics?.daily_stats?.slice(-2)[0]?.count?.detected || 0;
  
  const thisWeekCount = assetDetail.statistics?.weekly_stats?.slice(-1)[0]?.count?.detected || 0;
  const lastWeekCount = assetDetail.statistics?.weekly_stats?.slice(-2)[0]?.count?.detected || 0;

  // Ensure we have numeric values
  const todaySeries = [todayCount || 0, yesterdayCount || 0];
  const weekSeries = [thisWeekCount || 0, lastWeekCount || 0];

  const chartConfig: Partial<ApexOptions> = {
    chart: {
      type: 'donut' as const, // Fix: Use 'as const' to specify literal type
      fontFamily: 'inherit',
    },
    plotOptions: {
      pie: {
        donut: {
          size: '60%',
          labels: {
            show: true,
            total: {
              show: true,
              label: 'Total',
              formatter: function(val) {
                // Sum of the series values
                return val.globals.seriesTotals.reduce((a, b) => a + b, 0).toString();
              }
            }
          }
        }
      }
    },
    dataLabels: {
      enabled: false
    },
    fill: {
      opacity: 1,
      type: 'gradient',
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
          }
        }
      }
    ]
  };

  const todayOptions: ApexOptions = {
    ...chartConfig,
    labels: ['Today', 'Yesterday'],
    colors: ['#8b5cf6', '#c4b5fd'],
    title: {
      text: 'Today vs Yesterday',
      align: 'center',
      style: {
        fontSize: '16px',
        fontWeight: 600,
      }
    }
  };

  const weekOptions: ApexOptions = {
    ...chartConfig,
    labels: ['This Week', 'Last Week'],
    colors: ['#10b981', '#a7f3d0'],
    title: {
      text: 'This Week vs Last Week',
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
          <ReactApexChart 
            options={todayOptions} 
            series={todaySeries} 
            type="donut" 
            height={chartHeight} 
          />
        </div>
        <div>
          <ReactApexChart 
            options={weekOptions} 
            series={weekSeries} 
            type="donut" 
            height={chartHeight} 
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default PiratedLinksPieCharts;
