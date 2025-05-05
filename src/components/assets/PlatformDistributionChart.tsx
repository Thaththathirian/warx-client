
import React from 'react';
import { PieChart as PieIcon } from 'lucide-react';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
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

  // Series data for ApexCharts
  const series = React.useMemo(() => 
    platformData.map(item => item.value)
  , [platformData]);
  
  // Label data for ApexCharts
  const labels = React.useMemo(() => 
    platformData.map(item => item.name)
  , [platformData]);

  // Colors for the chart
  const colors = React.useMemo(() => 
    platformData.map(item => item.color)
  , [platformData]);

  // Responsive chart height based on container width
  const chartHeight = dimensions?.width 
    ? dimensions.width < 480 ? 280 : dimensions.width < 768 ? 320 : 380
    : 380; // Increased height for larger screens

  // Chart options
  const chartOptions: ApexOptions = React.useMemo(() => ({
    chart: {
      type: 'donut',
      background: 'transparent',
      fontFamily: 'inherit',
      height: chartHeight,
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
    },
    colors: colors,
    labels: labels,
    plotOptions: {
      pie: {
        startAngle: -90,
        endAngle: 270,
        donut: {
          size: '60%',
          background: 'transparent',
          labels: {
            show: true,
            name: {
              show: true,
              fontSize: '15px',
              fontFamily: 'inherit',
              fontWeight: 600,
              offsetY: -10, // Adjust to center vertically
              formatter: function(val) {
                // Handle long platform names by dynamically adjusting font size
                const length = val.length;
                if (length > 15) {
                  return `<span style="font-size: 11px">${val}</span>`;
                } else if (length > 10) {
                  return `<span style="font-size: 12px">${val}</span>`;
                } else if (length > 8) {
                  return `<span style="font-size: 13px">${val}</span>`;
                }
                return val;
              }
            },
            value: {
              show: true,
              fontSize: '16px',
              fontFamily: 'inherit',
              offsetY: 5, // Adjust to center vertically
              formatter: function(val) {
                return val.toString();
              }
            },
            total: {
              show: true,
              label: 'Total',
              color: '#8b5cf6',
              fontWeight: 600,
              formatter: function(w) {
                const total = w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0);
                return total.toString();
              }
            }
          }
        },
        customScale: 1,
        offsetY: 0,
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
      offsetY: 25, // Increased space between chart and legends
      markers: {
        width: 12,
        height: 12,
        offsetX: -3
      },
      formatter: function(val, opts) {
        const value = opts.w.globals.series[opts.seriesIndex];
        const index = opts.seriesIndex;
        const label = opts.w.globals.labels[index] || val;
        
        // Ensure we display the correct platform name with appropriate length
        let displayName = label;
        if (displayName.length > 15) {
          displayName = displayName.substring(0, 13) + '...';
        } else if (displayName.length > 12) {
          displayName = displayName.substring(0, 10) + '...';
        }
        
        return `${displayName} - ${value}`;
      },
      itemMargin: {
        horizontal: 10,
        vertical: 5
      }
    },
    responsive: [
      {
        breakpoint: 1280,
        options: {
          chart: {
            height: 340,
          },
          plotOptions: {
            pie: {
              offsetY: -5, // Center vertically
              donut: {
                labels: {
                  total: {
                    fontSize: '15px',
                  }
                }
              }
            }
          },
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
              offsetY: -5,
              donut: {
                size: '65%',
                labels: {
                  name: { 
                    fontSize: '13px',
                    offsetY: -8,
                    formatter: function(val) {
                      if (val.length > 8) {
                        return `<span style="font-size: 11px">${val}</span>`;
                      }
                      return val;
                    }
                  },
                  value: { 
                    fontSize: '14px',
                    offsetY: 4 
                  },
                  total: {
                    fontSize: '14px',
                  }
                }
              }
            }
          },
          legend: {
            fontSize: '10px',
            offsetY: 18,
            itemMargin: {
              horizontal: 8,
              vertical: 3
            }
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
              offsetY: -10, // Better vertical centering for mobile
              donut: {
                size: '70%',
                labels: {
                  name: { 
                    fontSize: '12px',
                    offsetY: -8,
                    formatter: function(val) {
                      if (val.length > 8) {
                        return `<span style="font-size: 10px">${val}</span>`;
                      }
                      return val;
                    } 
                  },
                  value: { 
                    fontSize: '12px',
                    offsetY: 3 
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
            offsetY: 12, 
            itemMargin: {
              horizontal: 5,
              vertical: 2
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
        fontFamily: 'inherit'
      }
    },
  }), [colors, labels, chartHeight]);

  // Show loading or no data message if needed
  if (platformData.length === 0) {
    return (
      <div ref={containerRef} className="h-[300px] w-full flex items-center justify-center">
        <p className="text-muted-foreground">No platform data available</p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="w-full h-full flex flex-col justify-center">
      <div className="pb-2 pt-6"> {/* Added more space above the chart */}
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
