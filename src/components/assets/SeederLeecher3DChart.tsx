
import React from "react";
import ReactApexChart from "react-apexcharts";
import { ApexOptions } from "apexcharts";

interface SeederLeecher3DChartProps {
  seederCount: number;
  leecherCount: number;
}

const SeederLeecher3DChart: React.FC<SeederLeecher3DChartProps> = ({
  seederCount,
  leecherCount,
}) => {
  const series = [seederCount, leecherCount];
  const total = seederCount + leecherCount;
  
  const seederPercentage = total > 0 ? Math.round((seederCount / total) * 100) : 0;
  const leecherPercentage = total > 0 ? Math.round((leecherCount / total) * 100) : 0;

  const chartLabelColor =
  getComputedStyle(document.documentElement).getPropertyValue('--chart-label-color')?.trim() || '#333';
  
  const options: ApexOptions = {
    chart: {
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
        show: false // Remove download option
      }
    },
    labels: [`Seeders (${seederPercentage}%)`, `Leechers (${leecherPercentage}%)`],
    colors: ['#10b981', '#f43f5e'],
    plotOptions: {
      pie: {
        offsetY: 10,
        donut: {
          size: '65%',
          labels: {
            show: true,
            name: {
              show: true,
              fontSize: '14px',
              offsetY: -5,
              color: 'var(--chart-label-color, #333)'
            },
            value: {
              show: true,
              fontSize: '16px',
              fontWeight: 'bold',
              color: 'var(--chart-value-color, #333)',
              offsetY: 0
            },
            total: {
              show: true,
              label: 'Total',
              fontSize: '14px',
              fontWeight: 'bold',
              color: 'var(--chart-total-color, #888)'
            }
          }
        }
      }
    },
    dataLabels: {
      enabled: false // Disabling outer labels for cleaner look
    },
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'light',
        shadeIntensity: 0.4,
        inverseColors: false,
        type: 'vertical',
        opacityFrom: 1,
        opacityTo: 0.8,
        stops: [0, 100]
      }
    },
    legend: {
      show: true,
      position: 'bottom',
      horizontalAlign: 'center',
      fontSize: '12px',
      labels: {
        colors: 'var(--chart-legend-color, #333)'
      },
      itemMargin: {
        horizontal: 8,
        vertical: 2 // Reduced from 3
      },

      offsetY: 15, // Negative value to reduce space
    },
    stroke: {
      width: 2
    },
    tooltip: {
      enabled: true,
      style: {
        fontSize: '12px'
      },
      y: {
        formatter: function(val) {
          return val.toString();
        }
      }
    },
    responsive: [{
      breakpoint: 480,
      options: {
        chart: {
          width: '100%',
          height: 260
        },
        legend: {
          position: 'bottom',
          offsetY: 15
        }
      }
    }]
  };

  return (
    // <div className="h-[260px] flex items-center justify-center">
    <div className="w-full h-full min-h-[260px] flex flex-col items-center justify-center">
      <ReactApexChart 
        options={options} 
        series={series} 
        type="donut" 
        height={260}
        width="100%"
      />
    </div>
  );
};

export default SeederLeecher3DChart;
