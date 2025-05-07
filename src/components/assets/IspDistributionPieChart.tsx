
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
      style: {
        fontSize: '12px',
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
        vertical: 3 // Reduced spacing
      },
      offsetY: 0 // Removed extra bottom space
    },
    tooltip: {
      style: {
        fontSize: '12px'
      },
      y: {
        formatter: (val) => val.toString()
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
