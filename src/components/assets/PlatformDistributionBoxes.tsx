import React from "react";
import { useAssetStore } from "@/store/assetStore";
import { PLATFORMS, PlatformType, DEFAULT_PLATFORMS, getPlatformIcon } from "../common/PlatformIcons";

const PlatformDistributionBoxes = () => {
  const { assetDetail } = useAssetStore();

  if (!assetDetail) return null;

  // Use detected platforms from asset or fallback to a default set
  const platformList = assetDetail.count.detected.length
    ? assetDetail.count.detected.map(item => ({
        name: item.name,
        color_code: item.color_code || PLATFORMS[item.name]?.color || "#8b5cf6",
        link_count: item.link_count,
        icon: item.icon, // Keep the original icon reference for rendering later
      }))
    : DEFAULT_PLATFORMS;

  // Determine responsive grid columns based on platform count
  const gridCols = platformList.length <= 4 ? 
    "grid-cols-1 sm:grid-cols-2 md:grid-cols-4" : 
    "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4";

  return (
    <div>
      <div className="font-semibold text-base mb-3">Social Media Platform Distribution</div>
      <div className={`grid ${gridCols} gap-3`}>
        {platformList.map((platform) => {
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
                {renderPlatformIcon(platform)}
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

// Helper function to render the platform icon
const renderPlatformIcon = (platform) => {
  // If we have a direct icon from the backend, return it (but this is rarely provided)
  if (platform.icon) {
    return platform.icon;
  }
  
  // Otherwise use our mapping function to get the appropriate icon
  return getPlatformIcon(platform.name);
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

export default PlatformDistributionBoxes;
