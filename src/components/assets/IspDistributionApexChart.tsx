
import React, { useEffect, useState } from "react";
import ReactApexChart from "react-apexcharts";
import { ApexOptions } from "apexcharts";

interface IspData {
  total: number;
  isp: string;
}

interface IspDistributionApexChartProps {
  ispData: IspData[];
}

const IspDistributionApexChart: React.FC<IspDistributionApexChartProps> = ({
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
      width: 380,
      type: 'pie',
      animations: {
        enabled: true,
        easing: 'easeinout',
        speed: 800,
        animateGradually: {
          enabled: true,
          delay: 150
        },
        dynamicAnimation: {
          enabled: true,
          speed: 350
        }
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
    plotOptions: {
      pie: {
        expandOnClick: true,
        dataLabels: {
          offset: 20, // Move labels further out
          minAngleToShowLabel: 10 // Only show labels for segments with enough space
          // Remove position from here
        }
      }
    },
    dataLabels: {
      enabled: true,
      formatter: function(val: number) {
        return `${val.toFixed(1)}%`;
      },
      style: {
        fontSize: '12px',
        colors: ['var(--chart-dataLabel-color, #333)'],
        fontWeight: 'bold'
      },
      dropShadow: {
        enabled: true,
        blur: 3,
        opacity: 0.4
      },
      distributed: false,
      offsetX: 0,
      offsetY: 0,
      position: 'outside' // Move this to the correct location
    },
    colors: ['#8b5cf6', '#6366f1', '#3b82f6', '#10b981', '#f97316'],
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'dark',
        type: 'vertical',
        shadeIntensity: 0.5,
        gradientToColors: undefined,
        inverseColors: true,
        opacityFrom: 0.8,
        opacityTo: 0.7,
      }
    },
    legend: {
      formatter: function(val, opts) {
        return val + " - " + opts.w.globals.series[opts.seriesIndex]
      },
      position: 'bottom',
      labels: {
        colors: 'var(--chart-legend-color, #333)'
      },
      itemMargin: {
        horizontal: 8,
        vertical: 3 // Reduced from 6
      }
    },
    title: {
      text: 'ISP Distribution',
      align: 'center',
      style: {
        fontSize: '16px',
        color: 'var(--chart-title-color, #333)'
      }
    },
    responsive: [{
      breakpoint: 480,
      options: {
        chart: {
          width: '100%',
          height: 300 // Increased from 280
        },
        legend: {
          position: 'bottom',
          fontSize: '10px',
          offsetY: 0 // Reduced spacing
        },
        dataLabels: {
          offsetX: 0,
          offsetY: 0,
          style: {
            fontSize: '9px'
          }
        }
      }
    }],
    tooltip: {
      enabled: true,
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
    }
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
        height={300} // Increased from 280
        width="100%" 
      />
    </div>
  );
};

export default IspDistributionApexChart;
