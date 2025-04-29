
import React from "react";
import { useAssetStore } from "@/store/assetStore";
import { Facebook, Youtube, Instagram, Twitter, Search, MessageCircle } from "lucide-react";

// Custom Telegram icon component
const TelegramIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="transition-transform duration-300 group-hover:scale-125"
  >
    <path d="m22 3-7.09 16.78a2 2 0 0 1-3.71 0L4 3"/>
    <path d="M6.59 12.25C15.52 9.17 16.01 9.03 18.15 8.02c1.39-.65 1.39-1.02 1.39-1.68 0-.53-.39-.67-1.21-.73-.51-.23-2.11-.43-4.82.37C7.01 8.76 5.91 13.08 5.91 13.08"/>
    <path d="M8.5 17.25 7 15l1.5-2.25L12 14l5-2"/>
  </svg>
);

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
    icon: <TelegramIcon />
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
    
    // This would typically come from aggregating data across all assets
    // For now, we'll use mock data since we don't have the actual aggregation logic
    
    // Placeholder logic - in a real app, this would loop through assets and count platforms
    return [
      { name: "Facebook", color_code: PLATFORMS.Facebook.color, link_count: 48 },
      { name: "Twitter", color_code: PLATFORMS.Twitter.color, link_count: 32 },
      { name: "YouTube", color_code: PLATFORMS.YouTube.color, link_count: 64 },
      { name: "Instagram", color_code: PLATFORMS.Instagram.color, link_count: 53 },
      { name: "Telegram", color_code: PLATFORMS.Telegram.color, link_count: 27 },
      { name: "Google", color_code: PLATFORMS.Google.color, link_count: 41 },
      { name: "Cyber Rockers", color_code: PLATFORMS["Cyber Rockers"].color, link_count: 19 },
      { name: "Others", color_code: PLATFORMS.Others.color, link_count: 23 },
    ];
  };

  const platformSummary = calculateOverallCounts();

  return (
    <div>
      <div className="font-semibold text-base mb-3">Social Media Platform Distribution</div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-3">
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
