
import React from "react";
import { useAssetStore } from "@/store/assetStore";
import { Facebook, Youtube, Instagram, Twitter, Search, MessageCircle } from "lucide-react";
import { Telegram } from "lucide-react";

// Define platform colors matching the image
const PLATFORMS = {
  Facebook: {
    color: "#4267B2", // Facebook blue
    icon: <Facebook className="transition-transform duration-300 group-hover:scale-125" />
  },
  Twitter: {
    color: "#1DA1F2", // Twitter blue
    icon: <Twitter className="transition-transform duration-300 group-hover:scale-125" />
  },
  YouTube: {
    color: "#FF0000", // YouTube red
    icon: <Youtube className="transition-transform duration-300 group-hover:scale-125" />
  },
  Instagram: {
    color: "#E1306C", // Instagram pink/purple gradient
    icon: <Instagram className="transition-transform duration-300 group-hover:scale-125" />
  },
  Telegram: {
    color: "#0088cc", // Telegram blue
    icon: <Telegram className="transition-transform duration-300 group-hover:scale-125" />
  },
  Google: {
    color: "#34A853", // Google green
    icon: <Search className="transition-transform duration-300 group-hover:scale-125" />
  },
  "Cyber Rockers": {
    color: "#FF6B6B", // Salmon color for Cyber Rockers
    icon: <MessageCircle className="transition-transform duration-300 group-hover:scale-125" />
  },
  Others: {
    color: "#FFA500", // Orange for Others
    icon: <div className="text-2xl font-bold transition-transform duration-300 group-hover:scale-125">X</div>
  }
};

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
    : [
        { name: "Facebook", color_code: PLATFORMS.Facebook.color, link_count: 0 },
        { name: "Twitter", color_code: PLATFORMS.Twitter.color, link_count: 0 },
        { name: "YouTube", color_code: PLATFORMS.YouTube.color, link_count: 0 },
        { name: "Instagram", color_code: PLATFORMS.Instagram.color, link_count: 0 },
        { name: "Telegram", color_code: PLATFORMS.Telegram.color, link_count: 0 },
        { name: "Google", color_code: PLATFORMS.Google.color, link_count: 0 },
        { name: "Cyber Rockers", color_code: PLATFORMS["Cyber Rockers"].color, link_count: 0 },
        { name: "Others", color_code: PLATFORMS.Others.color, link_count: 0 },
      ];

  return (
    <div>
      <div className="font-semibold text-base mb-3">Social Media Platform Distribution</div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-3">
        {platformList.map((platform) => (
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

export default PlatformDistributionBoxes;
