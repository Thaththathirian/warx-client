
import React, { useState } from 'react';
import { PieIcon } from 'lucide-react';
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

  // Responsive chart height based on container width
  const chartHeight = dimensions?.width 
    ? dimensions.width < 480 ? 320 : dimensions.width < 768 ? 360 : 440
    : 440; // Increased height for larger screens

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
          size: '60%',
          background: 'transparent',
          labels: {
            show: true,
            name: {
              show: true,
              fontSize: '14px',
              fontWeight: 600,
              offsetY: -10,
            },
            value: {
              show: true,
              fontSize: '20px',
              fontWeight: 700,
              offsetY: 0,
            },
            total: {
              show: true,
              label: 'Total',
              fontSize: '16px',
              fontWeight: 700,
              color: '#8b5cf6',
              formatter: function() {
                return total.toString();
              }
            }
          }
        },
        customScale: 1,
        offsetY: 10, // Add offset to fix mobile clipping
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
      offsetY: 15, // Space between chart and legends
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
        vertical: 5
      }
    },
    responsive: [
      {
        breakpoint: 1280,
        options: {
          chart: {
            height: 380,
          },
          legend: {
            fontSize: '11px',
            position: 'bottom',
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
            height: 340,
          },
          plotOptions: {
            pie: {
              offsetY: 20, // Further increased offset for mobile to fix clipping
              donut: {
                size: '65%',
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
            offsetY: 10,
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
            height: 300,
          },
          plotOptions: {
            pie: {
              offsetY: 20, // Ensure no clipping on smallest screens
              donut: {
                size: '70%',
              }
            }
          },
          legend: {
            fontSize: '9px',
            offsetY: 8,
            itemMargin: {
              horizontal: 5,
              vertical: 2
            },
            formatter: function(val, opts) {
              const value = opts.w.globals.series[opts.seriesIndex];
              const index = opts.seriesIndex;
              const label = opts.w.globals.labels[index] || val;
              return `${label} - ${value}`;
            },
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
      custom: function({ series, seriesIndex, dataPointIndex, w }) {
        const value = series[seriesIndex];
        const name = w.globals.labels[seriesIndex];
        return `
          <div class="custom-tooltip" style="padding: 6px 8px; background: rgba(0, 0, 0, 0.7); color: white; border-radius: 4px; font-size: 12px;">
            <span>${name}: ${value}</span>
          </div>
        `;
      },
      fixed: {
        enabled: true,
        position: 'topCenter', // For mobile views, ensure tooltip is visible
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
