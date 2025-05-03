
import React from 'react';
import ReactApexChart from 'react-apexcharts';
import { ApexOptions } from 'apexcharts';

interface RadialProgressChartProps {
  progress: number;
  label?: string;
  height?: number;
}

const RadialProgressChart: React.FC<RadialProgressChartProps> = ({
  progress,
  label = 'Progress',
  height = 350
}) => {
  // Ensure progress is within valid range (0-100)
  const validProgress = Math.min(Math.max(Math.round(progress), 0), 100);
  
  const chartOptions: ApexOptions = {
    chart: {
      height: height,
      type: 'radialBar',
      toolbar: {
        show: false
      },
      animations: {
        enabled: true,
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
    plotOptions: {
      radialBar: {
        startAngle: -135,
        endAngle: 225,
        hollow: {
          margin: 0,
          size: '70%',
          background: '#fff',
          position: 'front',
          dropShadow: {
            enabled: true,
            top: 3,
            left: 0,
            blur: 4,
            opacity: 0.2
          }
        },
        track: {
          background: '#fff',
          strokeWidth: '67%',
          margin: 0,
          dropShadow: {
            enabled: true,
            top: -3,
            left: 0,
            blur: 4,
            opacity: 0.2
          }
        },
        dataLabels: {
          show: true,
          name: {
            offsetY: -10,
            show: true,
            color: '#888',
            fontSize: '17px'
          },
          value: {
            formatter: function(val) {
              // Convert the result to string to match the expected return type
              return parseInt(val.toString()).toString();
            },
            color: '#111',
            fontSize: '36px',
            show: true,
          }
        }
      }
    },
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'dark',
        type: 'horizontal',
        shadeIntensity: 0.5,
        gradientToColors: ['#ABE5A1'],
        inverseColors: true,
        opacityFrom: 1,
        opacityTo: 1,
        stops: [0, 100]
      }
    },
    stroke: {
      lineCap: 'round'
    },
    labels: [label],
  };

  return (
    <div className="radial-progress-chart">
      <ReactApexChart 
        options={chartOptions} 
        series={[validProgress]} 
        type="radialBar" 
        height={height} 
      />
    </div>
  );
};

export default RadialProgressChart;
