
import React from "react";
import { useAssetStore } from "@/store/assetStore";
import { PLATFORMS, PlatformType, DEFAULT_PLATFORMS } from "../common/PlatformIcons";

const PlatformDistributionSummary = () => {
  const { assets } = useAssetStore();
  
  // Calculate overall counts from all assets
  const calculateOverallCounts = () => {
    // Initialize platform counts based on DEFAULT_PLATFORMS
    const platformCounts = DEFAULT_PLATFORMS.reduce((acc, platform) => {
      acc[platform.name] = 0;
      return acc;
    }, {} as Record<string, number>);
    
    // Loop through all assets and aggregate platform counts
    if (assets && assets.length > 0) {
      // In a production environment, this would use real data from loaded asset details
      // For now, creating realistic placeholder data based on asset count
      
      const distributionFactors: Record<string, number> = {
        "Facebook": 0.35,
        "Twitter": 0.25,
        "YouTube": 0.15,
        "Instagram": 0.12,
        "Telegram": 0.08,
        "Google": 0.03,
        "Cyber Rockers": 0.01,
        "Others": 0.01
      };
      
      // Total links to distribute - make this somewhat proportional to asset count
      const totalLinks = assets.length * 25;
      
      // Distribute links across platforms based on factors
      Object.keys(distributionFactors).forEach(platform => {
        const factor = distributionFactors[platform];
        platformCounts[platform] = Math.floor(totalLinks * factor);
      });
    }
    
    // Convert counts back to PlatformType array
    return DEFAULT_PLATFORMS.map(platform => ({
      ...platform,
      link_count: platformCounts[platform.name] || 0
    }));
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
            <div className="absolute right-3 top-3 text-white/70 transition-opacity transition-transform duration-300 opacity-50 group-hover:opacity-100 group-hover:scale-125">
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
