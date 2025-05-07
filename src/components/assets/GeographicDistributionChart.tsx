
import React, { useEffect, useState } from "react";
import ReactApexChart from "react-apexcharts";
import { ApexOptions } from "apexcharts";

interface CountryStats {
  country: string;
  country_code: string;
  leechers: number;
  seeders: number;
  total: number;
}

interface GeographicDistributionChartProps {
  countryStats: CountryStats[];
}

const GeographicDistributionChart: React.FC<GeographicDistributionChartProps> = ({
  countryStats,
}) => {
  const [chartData, setChartData] = useState<{
    seeders: number[];
    leechers: number[];
    countries: string[];
  }>({
    seeders: [],
    leechers: [],
    countries: [],
  });

  useEffect(() => {
    if (countryStats && countryStats.length > 0) {
      // Take top 7 countries by total count
      const topCountries = [...countryStats]
        .sort((a, b) => b.total - a.total)
        .slice(0, 7);
      
      const seeders = topCountries.map(item => item.seeders);
      const leechers = topCountries.map(item => item.leechers);
      const countries = topCountries.map(item => item.country);
      
      setChartData({
        seeders,
        leechers,
        countries,
      });
    }
  }, [countryStats]);

  const options: ApexOptions = {
    chart: {
      type: 'bar',
      height: 380,
      stacked: false,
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
    colors: ['#10b981', '#f43f5e'],
    plotOptions: {
      bar: {
        horizontal: true,
        dataLabels: {
          position: 'top',
        },
        borderRadius: 4
      }
    },
    dataLabels: {
      enabled: true,
      offsetX: -6,
      style: {
        fontSize: '12px',
        colors: ['#fff']
      }
    },
    stroke: {
      show: true,
      width: 1,
      colors: ['#fff']
    },
    tooltip: {
      shared: true,
      intersect: false
    },
    xaxis: {
      categories: chartData.countries,
      labels: {
        style: {
          fontSize: '12px'
        }
      }
    },
    yaxis: {
      title: {
        text: 'Countries'
      }
    },
    legend: {
      position: 'bottom',
      horizontalAlign: 'center'
    },
    title: {
      text: 'Seeder/Leecher by Country',
      align: 'center',
      style: {
        fontSize: '16px'
      }
    }
  };

  const series = [
    {
      name: 'Seeders',
      data: chartData.seeders
    },
    {
      name: 'Leechers',
      data: chartData.leechers
    }
  ];

  // Show message when no data is available
  if (chartData.seeders.length === 0) {
    return (
      <div className="h-[380px] flex items-center justify-center">
        <p className="text-muted-foreground">No geographic data available</p>
      </div>
    );
  }

  return (
    <div className="h-[380px] overflow-hidden">
      <ReactApexChart 
        options={options} 
        series={series} 
        type="bar" 
        height={380} 
      />
    </div>
  );
};

export default GeographicDistributionChart;
