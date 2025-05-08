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
        show: false
      },
      events: {
        dataPointSelection: function(event, chartContext, config) {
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
        colors: ['var(--chart-legend-color, #333)']
      },
      dropShadow: {
        enabled: false // Removed the blur effect
      },
      offsetX: 0, 
      offsetY: 15 // Increased offset to prevent clipping
    },
    plotOptions: {
      pie: {
        expandOnClick: true,
        donut: {
          size: '0%'
        },
        dataLabels: {
          offset: 30, // Increased offset
          minAngleToShowLabel: 10,
        },
        customScale: 0.9 // Scale down pie slightly to make room for labels
      }
    },
    fill: {
      opacity: 1
    },
    legend: {
      position: 'bottom',
      fontSize: '12px',
      labels: {
        colors: 'var(--chart-legend-color, #333)',
        useSeriesColors: false
      },
      itemMargin: {
        horizontal: 8,
        vertical: 3
      },
      formatter: function(seriesName, opts) {
        // Made the count bold
        return `${seriesName}: <strong>${opts.w.globals.series[opts.seriesIndex]}</strong>`;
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
          width: '100%'
        },
        legend: {
          position: 'bottom',
          fontSize: '10px',
          offsetY: 0
        },
        dataLabels: {
          fontSize: '9px',
          offset: 20,
          style: {
            fontSize: '9px'
          }
        },
        plotOptions: {
          pie: {
            dataLabels: {
              offset: 25
            }
          }
        }
      }
    }]
  };

  if (chartData.series.length === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center">
        <p className="text-muted-foreground">No ISP data available</p>
      </div>
    );
  }

  // Calculate dynamic height based on number of items (5 items + buffer)
  const legendItemsCount = chartData.labels.length;
  const dynamicHeight = 300 + Math.max(0, legendItemsCount - 3) * 20;

  return (
    <div className="w-full" style={{ paddingTop: '20px' }}> {/* Added padding top */}
      <ReactApexChart 
        options={options} 
        series={chartData.series} 
        type="pie" 
        height={dynamicHeight} // Dynamic height
        width="100%" 
      />
    </div>
  );
};

export default IspDistributionPieChart;