
import React, { useEffect, useState } from "react";
import ReactApexChart from "react-apexcharts";
import { ApexOptions } from "apexcharts";

interface IspData {
  total: number;
  isp: string;
}

interface IspDistributionPieChartProps {
  ispData: IspData[];
}

const IspDistributionPieChart: React.FC<IspDistributionPieChartProps> = ({
  ispData,
}) => {
  const [chartData, setChartData] = useState<{
    series: number[];
    labels: string[];
  }>({
    series: [],
    labels: [],
  });

  useEffect(() => {
    if (ispData && ispData.length > 0) {
      // Take top 5 ISPs
      const topIsps = [...ispData]
        .sort((a, b) => b.total - a.total)
        .slice(0, 5);
      
      const series = topIsps.map(item => item.total);
      const labels = topIsps.map(item => item.isp);
      
      setChartData({
        series,
        labels,
      });
    }
  }, [ispData]);

  const options: ApexOptions = {
    chart: {
      type: 'pie',
      animations: {
        enabled: true,
        easing: 'easeinout',
        speed: 800
      },
      toolbar: {
        show: false // Remove download options
      },
      events: {
        // Enable tooltip on click for mobile
        dataPointSelection: function(event, chartContext, config) {
          // This creates a click-to-show behavior on mobile devices
          return true;
        }
      }
    },
    labels: chartData.labels,
    colors: ['#8b5cf6', '#6366f1', '#3b82f6', '#10b981', '#f97316'],
    stroke: {
      width: 2,
      colors: ['var(--chart-stroke-color, #fff)']
    },
    dataLabels: {
      enabled: true,
      formatter: function(val: number) {
        return `${val.toFixed(1)}%`;
      },
      style: {
        fontSize: '12px',
        fontWeight: 'bold',
        colors: ['var(--chart-dataLabel-color, #333)']
      },
      dropShadow: {
        enabled: true,
        blur: 3,
        opacity: 0.4
      },
      // Move labels outside with connecting lines
      distributed: false,
      offsetX: 0,
      offsetY: 0,
      position: 'outside' // Move this to the correct location
    },
    plotOptions: {
      pie: {
        expandOnClick: true,
        donut: {
          size: '0%'
        },
        dataLabels: {
          offset: 20,
          minAngleToShowLabel: 10
          // Remove position from here
        }
      }
    },
    fill: {
      opacity: 1
    },
    legend: {
      position: 'bottom',
      fontSize: '12px',
      labels: {
        colors: 'var(--chart-legend-color, #333)'
      },
      itemMargin: {
        horizontal: 8,
        vertical: 3
      },
      formatter: function(seriesName, opts) {
        return [seriesName, ': ', opts.w.globals.series[opts.seriesIndex]].join('');
      },
      offsetY: 0
    },
    tooltip: {
      style: {
        fontSize: '12px'
      },
      custom: function({ series, seriesIndex, dataPointIndex, w }) {
        const value = series[seriesIndex];
        const percent = ((value / series.reduce((a, b) => a + b, 0)) * 100).toFixed(1);
        const label = w.globals.labels[seriesIndex];
        return `
          <div class="custom-tooltip dark:bg-gray-800 bg-white p-2 text-xs rounded-md shadow-md border dark:border-gray-700 border-gray-200">
            <span class="font-medium dark:text-gray-200">${label}</span><br>
            <span class="text-violet-500 dark:text-violet-400 font-semibold">${value} (${percent}%)</span>
          </div>
        `;
      }
    },
    responsive: [{
      breakpoint: 480,
      options: {
        chart: {
          width: '100%',
          height: 300
        },
        legend: {
          position: 'bottom',
          fontSize: '10px',
          offsetY: 0
        },
        dataLabels: {
          fontSize: '9px',
          offset: 12
        }
      }
    }]
  };

  // Show message when no data is available
  if (chartData.series.length === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center">
        <p className="text-muted-foreground">No ISP data available</p>
      </div>
    );
  }

  return (
    <div className="h-[300px] w-full flex items-center justify-center">
      <ReactApexChart 
        options={options} 
        series={chartData.series} 
        type="pie" 
        height={300}
        width="100%" 
      />
    </div>
  );
};

export default IspDistributionPieChart;
