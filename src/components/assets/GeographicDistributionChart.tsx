
import React, { useEffect, useState } from "react";
import ReactApexChart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import { useIsMobile } from "@/hooks/use-mobile";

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
  const isMobile = useIsMobile();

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
      },
      events: {
        // Enable tooltip on click for mobile
        click: function(event, chartContext, config) {
          // This provides better mobile experience
          return true;
        }
      }
    },
    responsive: [{
      breakpoint: 1280,
      options: {
        plotOptions: {
          bar: {
            horizontal: false,
            borderRadius: 6
          }
        },
        legend: {
          position: 'bottom',
          fontSize: '12px'
        }
      }
    }, {
      breakpoint: 768,
      options: {
        plotOptions: {
          bar: {
            horizontal: false,
            borderRadius: 4
          }
        },
        legend: {
          position: 'bottom',
          fontSize: '10px',
          itemMargin: {
            horizontal: 8,
            vertical: 2
          }
        },
        xaxis: {
          labels: {
            rotate: -45,
            style: {
              fontSize: '9px'
            }
          }
        }
      }
    }, {
      breakpoint: 480,
      options: {
        plotOptions: {
          bar: {
            horizontal: false,
            borderRadius: 4
          }
        },
        chart: {
          height: 300
        },
        legend: {
          position: 'bottom',
          fontSize: '9px',
          itemMargin: {
            horizontal: 6,
            vertical: 2
          },
          offsetY: 5 // Reduced to remove extra bottom space
        },
        xaxis: {
          labels: {
            rotate: -45,
            trim: true,
            style: {
              fontSize: '8px'
            }
          }
        },
        yaxis: {
          labels: {
            style: {
              fontSize: '9px'
            }
          }
        },
        tooltip: {
          style: {
            fontSize: '10px', // Smaller font for tooltip on mobile
          }
        }
      }
    }],
    plotOptions: {
      bar: {
        horizontal: false,
        borderRadius: 8,
        borderRadiusApplication: 'end',
        borderRadiusWhenStacked: 'last',
        columnWidth: '80%',
        dataLabels: {
          total: {
            enabled: true,
            style: {
              fontSize: '12px', // Reduced from 13px
              fontWeight: 700,
              color: 'var(--chart-datalabels-color, #333)'
            },
            formatter: function(val) {
              // Fix: Convert val to number explicitly before using toFixed
              return isMobile ? Number(val).toFixed(0) : val.toString();
            }
          }
        }
      },
    },
    xaxis: {
      categories: formattedData.categories,
      labels: {
        trim: true,
        hideOverlappingLabels: true,
        style: {
          fontSize: isMobile ? '10px' : '12px',
          colors: 'var(--chart-axis-color, #333)'
        }
      },
      title: {
        // text: 'Countries',
        style: {
          color: 'var(--chart-axis-title-color, #555)',
          fontSize: '13px'
        }
      }
    },
    yaxis: {
      title: {
        text: 'Peer Count',
        style: {
          color: 'var(--chart-axis-title-color, #555)', 
          fontSize: '13px'
        }
      },
      labels: {
        style: {
          fontSize: isMobile ? '10px' : '12px',
          colors: 'var(--chart-axis-title-color, #333)'
        },
        formatter: function(val) {
          // Fix: Convert val to number explicitly before using toFixed
          if (isMobile) {
            return Number(val).toFixed(0);
          }
          return val.toString();
        }
      }
    },
    legend: {
      position: 'bottom',
      offsetY: 5, // Reduced from 10 to remove extra bottom space
      fontSize: isMobile ? '10px' : '13px',
      labels: {
        colors: 'var(--chart-legend-color, #333)'
      },
      itemMargin: {
        horizontal: 10,
        vertical: 3 // Reduced from 5
      }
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
      align: 'center',
      style: {
        fontSize: '16px',
        color: 'var(--chart-title-color, #333)'
      },
      margin: 0, // Reduced margin
    },
    tooltip: {
      enabled: true,
      shared: true,
      intersect: false,
      style: {
        fontSize: isMobile ? '10px' : '11px', // Reduced tooltip font size
      },
      theme: 'light', // Always use light theme for tooltip for better contrast
      custom: undefined,
      y: {
        formatter: function(val, opts) {
          const dataPointIndex = opts.dataPointIndex;
          const seriesIndex = opts.seriesIndex;
          const seriesName = opts.w.globals.seriesNames[seriesIndex];
          
          return `${seriesName}: ${val}`;
        }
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
      <div className="h-[340px] flex items-center justify-center">
        <p className="text-muted-foreground">No geographic data available</p>
      </div>
    );
  }

  return (
    <div className="h-320px md:h-[350px] w-full overflow-hidden">
      <ReactApexChart 
        options={options} 
        series={series} 
        type="bar" 
        height={340} // Reduced from 350
        width="100%" 
      />
    </div>
  );
};

export default GeographicDistributionChart;
