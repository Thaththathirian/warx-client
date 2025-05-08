import React, { useState } from 'react';
import ReactApexChart from 'react-apexcharts';
import { ApexOptions } from 'apexcharts';
import { useResizeObserver } from '@/hooks/useResizeObserver';

interface PlatformDistributionChartProps {
  platformData: Array<{
    name: string;
    value: number;
    color: string;
    icon: string;
  }>;
}

const PlatformDistributionChart = ({ platformData }: PlatformDistributionChartProps) => {
  const [containerRef, dimensions] = useResizeObserver();
  const [selectedSlice, setSelectedSlice] = useState<number | null>(null);

  // Series data for ApexCharts
  const series = React.useMemo(() => 
    platformData.map(item => item.value)
  , [platformData]);
  
  // Label data for ApexCharts
  const labels = React.useMemo(() => 
    platformData.map(item => item.name)
  , [platformData]);

  // Colors for the chart with potential darkened selected slice
  const colors = React.useMemo(() => 
    platformData.map((item, index) => {
      // Darken the color if this slice is selected
      return selectedSlice === index 
        ? adjustColor(item.color, -30) // Darken the selected slice
        : item.color;
    })
  , [platformData, selectedSlice]);

  // Calculate total for center display
  const total = React.useMemo(() => 
    platformData.reduce((sum, item) => sum + item.value, 0)
  , [platformData]);

  // Responsive chart height based on container width with improved mobile sizing
  const chartHeight = dimensions?.width 
    ? dimensions.width < 380 ? 260 : dimensions.width < 480 ? 300 : dimensions.width < 768 ? 340 : 400
    : 400;

  // Chart options with improved mobile spacing
  const chartOptions: ApexOptions = React.useMemo(() => ({
    chart: {
      type: 'donut',
      background: 'transparent',
      fontFamily: 'inherit',
      foreColor: 'var(--chart-axis-color, #333)',
      height: chartHeight,
      offsetY: 0, // Reset any offset at base level
      animations: {
        enabled: true,
        speed: 500,
        animateGradually: {
          enabled: true,
          delay: 150
        },
        dynamicAnimation: {
          enabled: true,
          speed: 350
        }
      },
      events: {
        dataPointSelection: (event, chartContext, config) => {
          const sliceIndex = config.dataPointIndex;
          setSelectedSlice(prevSlice => prevSlice === sliceIndex ? null : sliceIndex);
        },
        dataPointMouseEnter: (event, chartContext, config) => {
          // Set pointer cursor on hover
          event.target.style.cursor = 'pointer';
        }
      },
    },
    colors: colors,
    labels: labels,
    plotOptions: {
      pie: {
        startAngle: -90,
        endAngle: 270,
        donut: {
          size: '65%', // Slightly larger donut hole for better mobile appearance
          background: 'transparent',
          labels: {
            show: true,
            name: {
              show: true,
              fontSize: '14px',
              fontWeight: 600,
              offsetY: -10,
              // foreColor: 'var(--chart-axis-color, #333)'
            },
            value: {
              show: true,
              fontSize: '16px',
              fontWeight: 700,
              offsetY: 0,
              // foreColor: 'var(--chart-axis-color, #333)'
            },
            total: {
              show: true,
              label: 'Total',
              fontSize: '17px',
              fontWeight: 700,
              // color: '#8b5cf6',
              // foreColor: 'var(--chart-axis-color, #333)',
              formatter: function() {
                return total.toString();
              }
            }
          }
        },
        customScale: 1,
        offsetY: 0, // Reset base offsetY
      },
    },
    dataLabels: {
      enabled: false,
    },
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'light',
        type: "vertical",
        shadeIntensity: 0.5,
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
      fontFamily: 'inherit',
      offsetY: 6, // Reduced space between chart and legends
      labels: {
        foreColor: 'var(--chart-axis-color, #333)'
      },
      markers: {
        width: 12,
        height: 12,
        offsetX: -3
      },
      onItemHover: {
        highlightDataSeries: true,
      },
      formatter: function(val, opts) {
        const value = opts.w.globals.series[opts.seriesIndex];
        const index = opts.seriesIndex;
        const label = opts.w.globals.labels[index] || val;
        
        // Ensure we display the full platform name
        return `${label} - ${value}`;
      },
      itemMargin: {
        horizontal: 10,
        vertical: 4
      }
    },
    responsive: [
      {
        breakpoint: 1280,
        options: {
          chart: {
            height: 360,
          },
          legend: {
            fontSize: '11px',
            position: 'bottom',
            offsetY: 4, // Reduced space
            formatter: function(val, opts) {
              const value = opts.w.globals.series[opts.seriesIndex];
              const index = opts.seriesIndex;
              const label = opts.w.globals.labels[index] || val;
              return `${label} - ${value}`;
            },
          }
        }
      },
      {
        breakpoint: 768,
        options: {
          chart: {
            height: 320,
          },
          plotOptions: {
            pie: {
              offsetY: 10, // Small offset for medium screens
              donut: {
                size: '68%',
                labels: {
                  total: {
                    fontSize: '14px',
                  }
                }
              }
            }
          },
          legend: {
            fontSize: '10px',
            offsetY: 3, // Reduced space
            itemMargin: {
              horizontal: 8,
              vertical: 3
            },
            formatter: function(val, opts) {
              const value = opts.w.globals.series[opts.seriesIndex];
              const index = opts.seriesIndex;
              const label = opts.w.globals.labels[index] || val;
              return `${label} - ${value}`;
            },
          }
        }
      },
      {
        breakpoint: 480,
        options: {
          chart: {
            height: 280,
          },
          plotOptions: {
            pie: {
              offsetY: 5, // Small offset for small screens
              donut: {
                size: '70%',
                labels: {
                  show: true,
                  name: {
                    offsetY: -8, // Adjust label position
                  },
                  value: {
                    offsetY: 0,
                    fontSize: '16px',
                  },
                  total: {
                    fontSize: '13px',
                  }
                }
              }
            }
          },
          legend: {
            fontSize: '9px',
            offsetY: 2, // Minimal space on mobile
            itemMargin: {
              horizontal: 5,
              vertical: 2
            },
            formatter: function(val, opts) {
              const value = opts.w.globals.series[opts.seriesIndex];
              const index = opts.seriesIndex;
              const label = opts.w.globals.labels[index] || val;
              // Try to shorten label if too long for mobile
              const displayLabel = label.length > 12 ? label.substring(0, 10) + '...' : label;
              return `${displayLabel} - ${value}`;
            },
          }
        }
      },
      {
        breakpoint: 380,
        options: {
          chart: {
            height: 240,
          },
          plotOptions: {
            pie: {
              offsetY: 0, // No offset for extra small screens
              donut: {
                size: '72%', // Larger hole size for smallest screens
                labels: {
                  name: {
                    fontSize: '12px',
                    offsetY: -5,
                  },
                  value: {
                    fontSize: '15px',
                    offsetY: 0,
                  },
                  total: {
                    fontSize: '12px',
                  }
                }
              }
            }
          },
          legend: {
            fontSize: '8px',
            offsetY: 0, // No space on smallest screens
            itemMargin: {
              horizontal: 4,
              vertical: 1
            }
          }
        }
      }
    ],
    tooltip: {
      enabled: true,
      y: {
        formatter: function(value) {
          return value.toString();
        }
      },
      style: {
        fontSize: '12px',
      },
      fixed: {
        enabled: true,
        position: 'topCenter',
        offsetY: 60,
      },
    },
  }), [colors, labels, chartHeight, total, selectedSlice]);

  // Helper function to darken color
  function adjustColor(color: string, amount: number): string {
    return color.replace(/^#/, '').match(/.{1,2}/g)?.map(hex => {
      let num = parseInt(hex, 16) + amount;
      if (num > 255) num = 255;
      if (num < 0) num = 0;
      return num.toString(16).padStart(2, '0');
    }).join('') || color;
  }

  // Show loading or no data message if needed
  if (platformData.length === 0) {
    return (
      <div ref={containerRef} className="h-[240px] w-full flex items-center justify-center">
        <p className="text-muted-foreground">No platform data available</p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="w-full h-full flex flex-col">
      <div className="py-1 flex-1 flex items-center justify-center"> {/* Added consistent padding above/below chart */}
        <ReactApexChart 
          options={chartOptions}
          series={series}
          type="donut"
          height={chartHeight}
        />
      </div>
    </div>
  );
};

export default PlatformDistributionChart;