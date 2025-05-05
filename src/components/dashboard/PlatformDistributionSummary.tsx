import React, { useEffect, useState } from "react";
import { useAssetStore } from "@/store/assetStore";
import { PLATFORMS, getPlatformIcon } from "../common/PlatformIcons";
import { Skeleton } from "@/components/ui/skeleton";
import ReactApexChart from "react-apexcharts";
import { ApexOptions } from "apexcharts";

const PlatformDistributionSummary = () => {
  const { assets } = useAssetStore();
  const [platformSummary, setPlatformSummary] = useState<Array<{ name: string; color_code: string; link_count: number }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    if (!assets || assets.length === 0) {
      setIsLoading(false);
      return;
    }
    
    // Calculate platform summary with optimized performance
    const calculatePlatformSummary = () => {
      setIsLoading(true);
      
      // Use only assets that already have details loaded
      const assetsWithDetails = assets.filter(asset => asset._detail);
      
      if (assetsWithDetails.length === 0) {
        setPlatformSummary([]);
        setIsLoading(false);
        return;
      }
      
      const platformCounts: Record<string, { count: number, color_code: string }> = {};
      
      // Process all assets at once instead of chunking to reduce rendering cycles
      assetsWithDetails.forEach(asset => {
        const assetDetail = asset._detail;
        if (!assetDetail?.count?.detected) return;
        
        // Only process top detected platforms for performance
        const topPlatforms = assetDetail.count.detected.slice(0, 8);
        topPlatforms.forEach(platform => {
          if (!platformCounts[platform.name]) {
            platformCounts[platform.name] = { 
              count: 0, 
              color_code: platform.color_code || PLATFORMS[platform.name]?.color || '#999999'
            };
          }
          platformCounts[platform.name].count += platform.link_count;
        });
      });
      
      // Convert to array format and sort by count
      const summary = Object.entries(platformCounts)
        .map(([name, data]) => ({
          name,
          color_code: data.color_code,
          link_count: data.count
        }))
        .sort((a, b) => b.link_count - a.link_count)
        .slice(0, 8); // Limit to top 8 platforms
      
      setPlatformSummary(summary);
      setIsLoading(false);
    };
    
    // Use requestAnimationFrame to defer processing after the main UI renders
    requestAnimationFrame(() => calculatePlatformSummary());
  }, [assets]);

  // ApexChart configurations for donut chart
  const chartOptions = React.useMemo<ApexOptions>(() => {
    if (platformSummary.length === 0) return {} as ApexOptions;
    
    return {
      chart: {
        type: 'donut',
        fontFamily: 'inherit',
        animations: {
          enabled: true,
          speed: 500
        }
      },
      plotOptions: {
        pie: {
          startAngle: -90,
          endAngle: 270,
          donut: {
            size: '60%',
            labels: {
              show: true,
              name: {
                show: true,
                fontSize: '14px'
              },
              value: {
                show: true,
                fontSize: '16px',
                formatter: function(val) {
                  return val.toString();
                }
              },
              total: {
                show: true,
                label: 'Total',
                formatter: function(w) {
                  return w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0).toString();
                }
              }
            }
          }
        }
      },
      dataLabels: {
        enabled: false
      },
      fill: {
        type: 'gradient'
      },
      legend: {
        formatter: function(val, opts) {
          return val + " - " + opts.w.globals.series[opts.seriesIndex];
        },
        position: 'bottom',
        fontSize: '12px',
        offsetY: 5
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
            offsetY: 5,
            fontSize: '10px'
          }
        }
      }],
      tooltip: {
        y: {
          formatter: function(val) {
            return val + " links";
          }
        }
      },
      colors: platformSummary.map(platform => platform.color_code)
    };
  }, [platformSummary]);

  // Generate series data from platform summary
  const chartSeries = React.useMemo(() => {
    return platformSummary.map(platform => platform.link_count);
  }, [platformSummary]);

  // Generate labels from platform summary
  const chartLabels = React.useMemo(() => {
    return platformSummary.map(platform => platform.name);
  }, [platformSummary]);

  // Determine responsive grid columns based on platform count
  const gridCols = platformSummary.length <= 4 ? 
    "grid-cols-1 sm:grid-cols-2 md:grid-cols-4" : 
    "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4";

  if (isLoading) {
    return (
      <div>
        <div className="font-semibold text-base mb-3">Social Media Platform Distribution</div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (platformSummary.length === 0) {
    return <div className="text-center py-4 text-gray-500">No platform data available</div>;
  }

  return (
    <div>
      <div className="font-semibold text-base mb-3">Social Media Platform Distribution</div>
      
      {/* ApexChart Donut Chart */}
      <div className="w-full h-[300px] mb-4">
        <ReactApexChart 
          options={{
            ...chartOptions,
            labels: chartLabels
          }}
          series={chartSeries}
          type="donut"
          height={300}
          width="100%"
        />
      </div>

      {/* Platform Distribution Boxes - Keep this for reference and clickable/hover effects */}
      <div className={`grid ${gridCols} gap-3`}>
        {platformSummary.map((platform) => {
          // Generate a gradient using the platform color
          const backgroundColor = platform.color_code;
          const gradientStyle = {
            backgroundImage: `linear-gradient(135deg, ${backgroundColor} 0%, ${adjustColor(backgroundColor, -20)} 100%)`,
          };

          return (
            <div
              key={platform.name}
              className="group relative rounded-md px-4 py-3 flex flex-col items-center transition-all duration-300 hover:shadow-md hover:brightness-110"
              style={gradientStyle}
            >
              <div className="absolute right-3 top-3 text-white/70 transition-transform duration-300 opacity-50 group-hover:opacity-100 group-hover:scale-125">
                {getPlatformIcon(platform.name)}
              </div>
              
              <div className="text-white font-bold text-2xl mb-1">
                {platform.link_count}
              </div>
              
              <div className="text-white text-sm mt-1 whitespace-nowrap">
                {platform.name} Links
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Helper function to adjust color brightness
function adjustColor(color: string, amount: number): string {
  // Remove # if present
  color = color.replace('#', '');
  
  // Parse the color
  const R = parseInt(color.substring(0, 2), 16);
  const G = parseInt(color.substring(2, 4), 16);
  const B = parseInt(color.substring(4, 6), 16);
  
  // Adjust each component
  const newR = Math.max(0, Math.min(255, R + amount));
  const newG = Math.max(0, Math.min(255, G + amount));
  const newB = Math.max(0, Math.min(255, B + amount));
  
  // Convert back to hex
  return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
}

export default PlatformDistributionSummary;
