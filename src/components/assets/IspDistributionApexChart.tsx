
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
      type: 'donut',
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
      }
    },
    labels: chartData.labels,
    plotOptions: {
      pie: {
        startAngle: -90,
        endAngle: 270,
        donut: {
          size: '65%',
          labels: {
            show: true,
            name: {
              show: true,
              fontSize: '14px',
              offsetY: -10,
              color: 'var(--chart-label-color, #333)'
            },
            value: {
              show: true,
              fontSize: '16px', // Reduced from 18px
              color: 'var(--chart-value-color, #333)'
            },
            total: {
              show: true,
              label: 'Total',
              fontSize: '13px',
              color: 'var(--chart-total-color, #888)'
            }
          }
        }
      }
    },
    dataLabels: {
      enabled: false
    },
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
    colors: ['#8b5cf6', '#6366f1', '#3b82f6', '#10b981', '#f97316'],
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
        type="donut" 
        height={300} // Increased from 280
        width="100%" 
      />
    </div>
  );
};

export default IspDistributionApexChart;
