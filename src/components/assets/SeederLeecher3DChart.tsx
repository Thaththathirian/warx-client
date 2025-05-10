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
      },
      toolbar: {
        show: false
      }
    },
    labels: [`Seeders (${seederPercentage}%)`, `Leechers (${leecherPercentage}%)`],
    colors: ['#10b981', '#f43f5e'],
    plotOptions: {
      pie: {
        customScale: 0.9, // Scale down pie slightly to make room for labels
        offsetY: 0, // Center the chart vertically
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
      enabled: false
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
        colors: 'var(--chart-legend-color, #333)',
        useSeriesColors: false
      },
      itemMargin: {
        horizontal: 8,
        vertical: 18
      },
      formatter: function(seriesName, opts) {
        // Made the count bold, similar to IspDistributionPieChart
        return `${seriesName.split(' ')[0]}: <strong>${opts.w.globals.series[opts.seriesIndex]}</strong>`;
      },
      offsetY: 0
    },
    stroke: {
      width: 2,
      colors: ['var(--chart-stroke-color, #fff)']
    },
    tooltip: {
      enabled: true,
      style: {
        fontSize: '12px'
      },
      custom: function({ series, seriesIndex, dataPointIndex, w }) {
        const value = series[seriesIndex];
        const percent = ((value / series.reduce((a, b) => a + b, 0)) * 100).toFixed(1);
        const label = w.globals.labels[seriesIndex].split(' ')[0];
        return `
          <div class="custom-tooltip dark:bg-gray-800 bg-white p-2 text-xs rounded-md shadow-md border dark:border-gray-700 border-gray-200">
            <span class="font-medium dark:text-gray-200">${label}</span><br>
            <span class="text-${seriesIndex === 0 ? 'green' : 'red'}-500 dark:text-${seriesIndex === 0 ? 'green' : 'red'}-400 font-semibold">${value} (${percent}%)</span>
          </div>
        `;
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
          offsetY: 0,
          fontSize: '10px'
        },
        plotOptions: {
          pie: {
            customScale: 0.85
          }
        }
      }
    }]
  };

  if (seederCount === 0 && leecherCount === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center">
        <p className="text-muted-foreground">No seeder/leecher data available</p>
      </div>
    );
  }

  return (
    <div className="w-full" style={{ paddingTop: '20px' }}>
      <ReactApexChart 
        options={options} 
        series={series} 
        type="donut" 
        height={300}
        width="100%" 
      />
    </div>
  );
};

export default SeederLeecher3DChart;