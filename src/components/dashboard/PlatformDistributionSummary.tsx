
import React from "react";
import { useAssetStore } from "@/store/assetStore";
import { PLATFORMS, PlatformType, DEFAULT_PLATFORMS, getPlatformIcon } from "../common/PlatformIcons";

const PlatformDistributionSummary = () => {
  const { assets } = useAssetStore();
  
  // Calculate overall counts from all assets
  const calculateOverallCounts = () => {
    // Initialize platform counts with zeros
    const platformCounts: Record<string, { count: number, color_code: string }> = {};
    
    // Loop through all assets and aggregate platform counts
    if (assets && assets.length > 0) {
      // In a real application, we would load each asset's details and sum up platform counts
      // For now, we'll create a placeholder until we have that functionality
      assets.forEach(asset => {
        // Assume we have access to asset details through assetDetail in a real scenario
        const assetDetail = { 
          count: { 
            detected: DEFAULT_PLATFORMS.map(p => ({
              name: p.name,
              color_code: p.color_code,
              link_count: Math.floor(Math.random() * 10) + 1 // Placeholder
            }))
          } 
        };
        
        if (assetDetail?.count?.detected) {
          assetDetail.count.detected.forEach(platform => {
            if (!platformCounts[platform.name]) {
              platformCounts[platform.name] = { 
                count: 0, 
                color_code: platform.color_code 
              };
            }
            platformCounts[platform.name].count += platform.link_count;
          });
        }
      });
    }
    
    // Convert to array format expected by the component
    return Object.entries(platformCounts).map(([name, data]) => ({
      name,
      color_code: data.color_code,
      link_count: data.count
    }));
  };

  const platformSummary = calculateOverallCounts();
  
  // Determine responsive grid columns based on platform count
  const gridCols = platformSummary.length <= 4 ? 
    "grid-cols-1 sm:grid-cols-2 md:grid-cols-4" : 
    "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4";

  return (
    <div>
      <div className="font-semibold text-base mb-3">Social Media Platform Distribution</div>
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
              <div className="absolute right-3 top-3 text-white/70 transition-opacity transition-transform duration-300 opacity-50 group-hover:opacity-100 group-hover:scale-125">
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
