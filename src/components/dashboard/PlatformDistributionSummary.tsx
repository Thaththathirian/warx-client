
import React from "react";
import { useAssetStore } from "@/store/assetStore";
import { PLATFORMS, PlatformType, DEFAULT_PLATFORMS } from "../common/PlatformIcons";

const PlatformDistributionSummary = () => {
  const { assets } = useAssetStore();
  
  // Calculate overall counts from all assets
  const calculateOverallCounts = () => {
    // Initialize platform counts
    const platformCounts = {
      Facebook: 0,
      Twitter: 0,
      YouTube: 0,
      Instagram: 0,
      Telegram: 0,
      Google: 0,
      "Cyber Rockers": 0,
      Others: 0
    };
    
    // Loop through all assets and aggregate platform counts
    if (assets && assets.length > 0) {
      // This would use real data in production by fetching details for each asset
      // For now return placeholder data if no real data exists yet
      return DEFAULT_PLATFORMS.map(platform => ({
        ...platform,
        link_count: Math.floor(Math.random() * 70) + 10 // Placeholder random counts
      }));
    }
    
    return DEFAULT_PLATFORMS;
  };

  const platformSummary = calculateOverallCounts();

  return (
    <div>
      <div className="font-semibold text-base mb-3">Social Media Platform Distribution</div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {platformSummary.map((platform) => (
          <div
            key={platform.name}
            className="group relative rounded-md px-4 py-3 flex flex-col items-center transition-all duration-300 hover:shadow-md hover:brightness-110"
            style={{ 
              backgroundColor: platform.color_code,
            }}
          >
            <div className="absolute right-3 top-3 text-white/70 transition-opacity duration-300 opacity-50 group-hover:opacity-100">
              {PLATFORMS[platform.name]?.icon}
            </div>
            
            <div className="text-white font-bold text-2xl mb-1">
              {platform.link_count}
            </div>
            
            <div className="text-white text-sm mt-1 whitespace-nowrap">
              {platform.name} Links
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PlatformDistributionSummary;
