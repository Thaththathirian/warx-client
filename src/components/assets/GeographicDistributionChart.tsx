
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
  const [formattedData, setFormattedData] = useState<{
    seeders: { name: string; data: number[] };
    leechers: { name: string; data: number[] };
    categories: string[];
  }>({
    seeders: { name: 'Seeders', data: [] },
    leechers: { name: 'Leechers', data: [] },
    categories: [],
  });

  useEffect(() => {
    if (countryStats && countryStats.length > 0) {
      // Take top 6 countries by total count
      const topCountries = [...countryStats]
        .sort((a, b) => b.total - a.total)
        .slice(0, 6);
      
      const seederData = topCountries.map(item => item.seeders);
      const leecherData = topCountries.map(item => item.leechers);
      const countryNames = topCountries.map(item => item.country);
      
      setFormattedData({
        seeders: { name: 'Seeders', data: seederData },
        leechers: { name: 'Leechers', data: leecherData },
        categories: countryNames,
      });
    }
  }, [countryStats]);

  const options: ApexOptions = {
    chart: {
      type: 'bar',
      height: 350,
      stacked: true,
      toolbar: {
        show: false // Remove download options
      },
      zoom: {
        enabled: false
      }
    },
    responsive: [{
      breakpoint: 480,
      options: {
        legend: {
          position: 'bottom',
          offsetY: 0
        }
      }
    }],
    plotOptions: {
      bar: {
        horizontal: false,
        borderRadius: 8,
        borderRadiusApplication: 'end',
        borderRadiusWhenStacked: 'last',
        dataLabels: {
          total: {
            enabled: true,
            style: {
              fontSize: '13px',
              fontWeight: 700
            }
          }
        }
      },
    },
    xaxis: {
      categories: formattedData.categories,
      labels: {
        style: {
          fontSize: '12px'
        }
      }
    },
    yaxis: {
      title: {
        text: 'Peer Count'
      },
      labels: {
        style: {
          fontSize: '12px'
        }
      }
    },
    legend: {
      position: 'bottom',
      offsetY: 10,
      fontSize: '13px'
    },
    fill: {
      opacity: 1,
      type: 'gradient',
      gradient: {
        shade: 'light',
        type: "vertical",
        shadeIntensity: 0.4,
        opacityFrom: 0.9,
        opacityTo: 0.8,
        stops: [0, 90, 100]
      }
    },
    colors: ['#22c55e', '#f97316'], // Green for seeders, Orange for leechers
    title: {
      text: 'Seeders and Leechers by Country',
      align: 'center',
      style: {
        fontSize: '16px'
      }
    }
  };

  const series = [
    formattedData.seeders,
    formattedData.leechers
  ];

  // Show message when no data is available
  if (formattedData.categories.length === 0) {
    return (
      <div className="h-[380px] flex items-center justify-center">
        <p className="text-muted-foreground">No geographic data available</p>
      </div>
    );
  }

  return (
    <div className="h-[380px] w-full overflow-hidden">
      <ReactApexChart 
        options={options} 
        series={series} 
        type="bar" 
        height={380}
        width="100%" 
      />
    </div>
  );
};

export default GeographicDistributionChart;
