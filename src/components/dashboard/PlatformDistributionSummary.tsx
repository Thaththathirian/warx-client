
import React, { useEffect, useState, useMemo } from "react";
import { useAssetStore } from "@/store/assetStore";
import { PLATFORMS, getPlatformIcon } from "../common/PlatformIcons";
import { Skeleton } from "@/components/ui/skeleton";
import { Activity } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

// Add proper type definitions
interface PlatformData {
  name: string;
  color_code: string;
  link_count: number;
}

interface DetectedPlatform {
  name: string;
  color_code?: string;
  link_count: number;
}

const PlatformDistributionSummary = () => {
  const { assets } = useAssetStore();
  const [animateIn, setAnimateIn] = useState(false);
  
  // Trigger animations after component mounts
  useEffect(() => {
    const timer = setTimeout(() => setAnimateIn(true), 100);
    return () => clearTimeout(timer);
  }, []);
  
  // Use React Query to cache data fetching results
  const { data: platformSummary, isLoading } = useQuery({
    queryKey: ['platformDistribution', assets.length],
    queryFn: () => calculatePlatformSummary(assets),
    // Only refetch when assets change
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    enabled: assets.length > 0,
    // Skip refetching on window focus to reduce calls
    refetchOnWindowFocus: false
  });

  // Calculate platform distribution data with proper typing
  const calculatePlatformSummary = (assetData: any[]): PlatformData[] => {
    // Use only assets that already have details loaded
    const assetsWithDetails = assetData.filter(asset => asset._detail);
    
    if (assetsWithDetails.length === 0) {
      return [];
    }
    
    const platformCounts: Record<string, { count: number; color_code: string }> = {};
    
    // Process all assets at once instead of chunking
    assetsWithDetails.forEach(asset => {
      const assetDetail = asset._detail;
      if (!assetDetail?.count?.detected) return;
      
      // Only process top detected platforms for performance
      const topPlatforms = assetDetail.count.detected.slice(0, 8);
      topPlatforms.forEach((platform: DetectedPlatform) => {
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
    return Object.entries(platformCounts)
      .map(([name, data]) => ({
        name,
        color_code: data.color_code,
        link_count: data.count
      }))
      .sort((a, b) => b.link_count - a.link_count)
      .slice(0, 8); // Limit to top 8 platforms
  };

  // Determine responsive grid columns based on platform count
  const gridCols = useMemo(() => {
    if (!platformSummary) return "grid-cols-1 md:grid-cols-2 lg:grid-cols-4";
    return platformSummary.length <= 4 ? 
      "grid-cols-1 md:grid-cols-2 lg:grid-cols-4" : 
      "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";
  }, [platformSummary]);
    
  // Icons for status types - mapping the labels to their corresponding icons
  const statusIcons = {
    detected: <Activity className="w-4 h-4" />
  };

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

  if (!platformSummary || platformSummary.length === 0) {
    return <div className="text-center py-4 text-gray-500">No platform data available</div>;
  }

  return (
    <div>
      <div className="font-semibold text-base mb-3">Social Media Platform Distribution</div>

      {/* Platform Distribution Boxes */}
      <div className={`grid ${gridCols} gap-y-3 gap-x-6`}>
        {platformSummary.map((platform) => {
          // Generate a gradient using the platform color
          const backgroundColor = platform.color_code;
          const gradientStyle = {
            backgroundImage: `linear-gradient(135deg, ${backgroundColor} 0%, ${adjustColor(backgroundColor, -20)} 100%)`,
          };

          return (
            <div
              key={platform.name}
              className={`group relative rounded-md px-4 py-3 flex flex-col items-center transition-all duration-300 hover:shadow-md hover:brightness-110 ${animateIn ? 'opacity-100 transform-none' : 'opacity-0 translate-y-4'}`}
              style={{
                ...gradientStyle,
                transitionDelay: `${platformSummary.indexOf(platform) * 100}ms`, 
                transitionProperty: 'opacity, transform', 
                transitionDuration: '500ms'
              }}
            >
              <div className="absolute right-3 top-3 text-white/70 transition-transform duration-300 opacity-50 group-hover:opacity-100 group-hover:scale-125">
                {getPlatformIcon(platform.name)}
              </div>
              
              <div className="text-white font-bold text-2xl mb-1">
                {platform.link_count}
              </div>
              
              {/* Use display className to show text on larger screens, icons on mobile */}
              <div className="text-white text-sm mt-1 whitespace-nowrap flex items-center gap-1">
                <span className="hidden sm:inline">{platform.name} Links</span>
                <span className="inline sm:hidden">{platform.name}</span>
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
