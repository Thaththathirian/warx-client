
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
      }
    },
    labels: [`Seeders (${seederPercentage}%)`, `Leechers (${leecherPercentage}%)`],
    colors: ['#10b981', '#f43f5e'],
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
              show: true,
              fontSize: '16px',
              offsetY: -10
            },
            value: {
              show: true,
              fontSize: '24px',
              fontWeight: 'bold',
              color: undefined,
              offsetY: 5
            },
            total: {
              show: true,
              label: 'Total',
              fontSize: '16px',
              fontWeight: 'bold',
              color: '#888'
            }
          }
        }
      }
    },
    dataLabels: {
      enabled: true,
      style: {
        fontSize: '14px',
        fontWeight: 'bold',
        colors: ['#fff']
      },
      dropShadow: {
        enabled: true,
        blur: 3,
        opacity: 0.4
      }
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
      fontSize: '14px',
      markers: {
        // Removed both 'width' and 'radius' properties which caused TypeScript errors
        // Using only the properties allowed by ApexMarkers type
        size: 12,
        // Using shape instead of radius to control the marker appearance
        shape: 'circle'
      },
      itemMargin: {
        horizontal: 8,
        vertical: 8
      }
    },
    stroke: {
      width: 2
    },
    tooltip: {
      enabled: true,
      style: {
        fontSize: '14px'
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
          height: 320
        },
        legend: {
          position: 'bottom',
          offsetY: 5
        }
      }
    }],
    grid: {
      padding: {
        bottom: -100
      }
    }
  };

  return (
    <div className="h-[350px] flex items-center justify-center">
      <ReactApexChart 
        options={options} 
        series={series} 
        type="donut" 
        height={350} 
      />
    </div>
  );
};

export default SeederLeecher3DChart;
