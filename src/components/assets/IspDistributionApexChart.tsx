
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
          size: '70%'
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
    },
    title: {
      text: 'ISP Distribution',
      align: 'center',
      style: {
        fontSize: '16px',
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
          fontSize: '10px'
        }
      }
    }]
  };

  // Show message when no data is available
  if (chartData.series.length === 0) {
    return (
      <div className="h-[320px] flex items-center justify-center">
        <p className="text-muted-foreground">No ISP data available</p>
      </div>
    );
  }

  return (
    <div className="h-[320px] w-full flex items-center justify-center">
      <ReactApexChart 
        options={options} 
        series={chartData.series} 
        type="donut" 
        height={320}
        width="100%" 
      />
    </div>
  );
};

export default IspDistributionApexChart;
