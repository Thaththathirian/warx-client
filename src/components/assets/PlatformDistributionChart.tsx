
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
    ? dimensions.width < 480 ? 260 : dimensions.width < 768 ? 300 : 360
    : 360; // Increased height for larger screens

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
              fontSize: '14px',
              fontFamily: 'inherit',
              offsetY: 10,
              formatter: function(val) {
                // Always show the full platform name with appropriate font size
                const length = val.length;
                if (length > 15) {
                  return `<span style="font-size: 10px">${val}</span>`;
                } else if (length > 10) {
                  return `<span style="font-size: 12px">${val}</span>`;
                }
                return val;
              }
            },
            value: {
              show: true,
              fontSize: '16px',
              fontFamily: 'inherit',
              formatter: function(val) {
                return val.toString();
              }
            },
            total: {
              show: true,
              label: 'Total',
              color: '#8b5cf6',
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
      offsetY: 20, // Increased space between chart and legends
      formatter: function(val, opts) {
        const value = opts.w.globals.series[opts.seriesIndex];
        // Show proper platform name with appropriate length
        let displayName = val;
        if (val.length > 15) {
          displayName = val.substring(0, 13) + '...';
        } else if (val.length > 12) {
          displayName = val.substring(0, 10) + '...';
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
            height: 320,
          },
        }
      },
      {
        breakpoint: 768,
        options: {
          chart: {
            height: 300,
          },
          plotOptions: {
            pie: {
              offsetY: 5,
              donut: {
                size: '65%',
                labels: {
                  name: { 
                    fontSize: '12px',
                    formatter: function(val) {
                      if (val.length > 10) {
                        return `<span style="font-size: 10px">${val}</span>`;
                      }
                      return val;
                    }
                  },
                  value: { fontSize: '14px' },
                }
              }
            }
          },
          legend: {
            fontSize: '10px',
            offsetY: 15,
            itemMargin: {
              horizontal: 6,
              vertical: 3
            }
          }
        }
      },
      {
        breakpoint: 480,
        options: {
          chart: {
            height: 260,
          },
          plotOptions: {
            pie: {
              offsetY: 0, // Removed vertical space on mobile
              donut: {
                size: '70%',
                labels: {
                  name: { 
                    fontSize: '10px',
                    formatter: function(val) {
                      if (val.length > 8) {
                        return `<span style="font-size: 8px">${val}</span>`;
                      }
                      return val;
                    } 
                  },
                  value: { fontSize: '12px' },
                }
              }
            }
          },
          legend: {
            fontSize: '9px',
            offsetY: 10, // Less space on mobile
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
      <div className="pb-2 pt-5"> {/* Added more space above the chart */}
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
