
import React from "react";
import { Facebook, Youtube, Instagram, Twitter, Search, MessageCircle } from "lucide-react";

// Custom Telegram icon component
export const TelegramIcon = () => (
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

// Define platform colors and icons (shared between components)
export const PLATFORMS = {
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
    color: "#FF6B6B", // Salmon color for Cyber Rockers
    icon: <MessageCircle className="transition-transform duration-300 group-hover:scale-125" />
  },

};

// Default icon for social media platforms not in our map
export const DefaultSocialMediaIcon = () => (
  <MessageCircle className="transition-transform duration-300 group-hover:scale-125" />
);

// Type definitions for platforms to assist with future additions
export interface PlatformType {
  name: string;
  color_code: string;
  link_count: number;
}

// Function to register a new platform (for future extensibility)
export const registerPlatform = (name: string, color: string, icon: React.ReactNode) => {
  // This would typically update the PLATFORMS object or a database
  console.log(`Registering new platform: ${name}`);
  // In a real implementation, this would add to the PLATFORMS object or a database
};

export const DEFAULT_PLATFORMS = [
  { name: "Facebook", color_code: PLATFORMS.Facebook.color, link_count: 0 },
  { name: "Twitter", color_code: PLATFORMS.Twitter.color, link_count: 0 },
  { name: "YouTube", color_code: PLATFORMS.YouTube.color, link_count: 0 },
  { name: "Instagram", color_code: PLATFORMS.Instagram.color, link_count: 0 },
  { name: "Telegram", color_code: PLATFORMS.Telegram.color, link_count: 0 },
  { name: "Google", color_code: PLATFORMS.Google.color, link_count: 0 },
  { name: "Cyber Rockers", color_code: PLATFORMS["Cyber Rockers"].color, link_count: 0 },
  { name: "Others", color_code: PLATFORMS.Others.color, link_count: 0 },
];

// Helper function to get icon for a platform
export const getPlatformIcon = (platformName: string) => {
  // Check if we have this platform in our map
  const normalizedName = platformName.trim();
  
  // Try exact match
  if (PLATFORMS[normalizedName]) {
    return PLATFORMS[normalizedName].icon;
  }
  
  // Try case-insensitive match
  const platformKey = Object.keys(PLATFORMS).find(
    key => key.toLowerCase() === normalizedName.toLowerCase()
  );
  
  if (platformKey) {
    return PLATFORMS[platformKey].icon;
  }
  
  // Default icon for social media
  return <DefaultSocialMediaIcon />;
};
