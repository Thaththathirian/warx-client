
import React from "react";
import { useAssetStore } from "@/store/assetStore";
import { PLATFORMS, PlatformType, DEFAULT_PLATFORMS } from "../common/PlatformIcons";

const PlatformDistributionBoxes = () => {
  const { assetDetail } = useAssetStore();

  if (!assetDetail) return null;

  // Use detected platforms from asset or fallback to a default set
  const platformList = assetDetail.count.detected.length
    ? assetDetail.count.detected.map(item => ({
        name: item.name,
        color_code: PLATFORMS[item.name]?.color || item.color_code,
        link_count: item.link_count,
      }))
    : DEFAULT_PLATFORMS;

  return (
    <div>
      <div className="font-semibold text-base mb-3">Social Media Platform Distribution</div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {platformList.map((platform) => (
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

export default PlatformDistributionBoxes;
