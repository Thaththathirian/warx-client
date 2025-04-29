// mockAssetStore.js - Use this file for development testing
// Import this instead of the real assetStore during development

export const mockAssetDetail = {
  // Asset details
  id: "asset123456",
  name: "Sample Movie Title",
  description: "This is a sample movie for development testing",
  image_url: "https://example.com/poster.jpg",
  
  // Detection count data for the TopPiratedPlatformsDonutChart
  count: {
    detected: [
      { name: "YouTube", link_count: 156, color_code: "#FF0000" },
      { name: "Facebook", link_count: 92, color_code: "#1877F2" },
      { name: "Twitter", link_count: 75, color_code: "#1DA1F2" },
      { name: "Instagram", link_count: 48, color_code: "#E4405F" },
      { name: "TikTok", link_count: 34, color_code: "#000000" },
      { name: "Telegram", link_count: 27, color_code: "#26A5E4" },
      { name: "Reddit", link_count: 19, color_code: "#FF4500" },
      { name: "Pinterest", link_count: 12, color_code: "#E60023" }
    ],
    enforced: [
      { name: "YouTube", link_count: 120, color_code: "#FF0000" },
      { name: "Facebook", link_count: 67, color_code: "#1877F2" },
      { name: "Twitter", link_count: 53, color_code: "#1DA1F2" },
      { name: "Instagram", link_count: 31, color_code: "#E4405F" },
      { name: "TikTok", link_count: 22, color_code: "#000000" },
      { name: "Telegram", link_count: 14, color_code: "#26A5E4" },
      { name: "Reddit", link_count: 11, color_code: "#FF4500" },
      { name: "Pinterest", link_count: 8, color_code: "#E60023" }
    ],
    removed: [
      { name: "YouTube", link_count: 98, color_code: "#FF0000" },
      { name: "Facebook", link_count: 41, color_code: "#1877F2" },
      { name: "Twitter", link_count: 38, color_code: "#1DA1F2" },
      { name: "Instagram", link_count: 29, color_code: "#E4405F" },
      { name: "TikTok", link_count: 18, color_code: "#000000" },
      { name: "Telegram", link_count: 12, color_code: "#26A5E4" },
      { name: "Reddit", link_count: 7, color_code: "#FF4500" },
      { name: "Pinterest", link_count: 5, color_code: "#E60023" }
    ]
  },
  
  // Statistics data for PiratedLinksPieCharts
  statistics: {
    today: {
      detected: 57,
      enforced: 32,
      removed: 24
    },
    yesterday: {
      detected: 63,
      enforced: 28,
      removed: 19
    },
    this_week: {
      detected: 312,
      enforced: 189,
      removed: 143
    },
    last_week: {
      detected: 287,
      enforced: 172,
      removed: 131
    }
  },
  
  // Data for DetectionActivityGoogleChart
  detection_activity: {
    daily: [
      { name: "Apr 22", detected: 48, enforced: 27, removed: 18 },
      { name: "Apr 23", detected: 52, enforced: 31, removed: 22 },
      { name: "Apr 24", detected: 63, enforced: 37, removed: 28 },
      { name: "Apr 25", detected: 59, enforced: 33, removed: 24 },
      { name: "Apr 26", detected: 71, enforced: 41, removed: 31 },
      { name: "Apr 27", detected: 57, enforced: 35, removed: 29 },
      { name: "Apr 28", detected: 44, enforced: 30, removed: 21 }
    ],
    weekly: [
      { name: "Week 1", detected: 287, enforced: 172, removed: 131 },
      { name: "Week 2", detected: 312, enforced: 189, removed: 143 },
      { name: "Week 3", detected: 342, enforced: 201, removed: 156 },
      { name: "Week 4", detected: 298, enforced: 182, removed: 139 }
    ],
    monthly: [
      { name: "Jan", detected: 1245, enforced: 823, removed: 642 },
      { name: "Feb", detected: 1178, enforced: 754, removed: 574 },
      { name: "Mar", detected: 1327, enforced: 912, removed: 698 },
      { name: "Apr", detected: 1215, enforced: 842, removed: 631 }
    ]
  }
};

// Mock useAssetStore hook
export const useAssetStore = () => {
  return {
    assetDetail: mockAssetDetail,
    loading: false,
    error: null,
    fetchAssetDetail: (id) => console.log(`Fetching asset ${id}...`),
    clearAssetDetail: () => console.log("Clearing asset detail...")
  };
};

// Usage instructions:
/*
1. Create a file named 'mockAssetStore.js' and paste this code
2. In your component file, change the import from:
   import { useAssetStore } from "@/store/assetStore";
   
   To:
   import { useAssetStore } from "./mockAssetStore"; // For development
   // import { useAssetStore } from "@/store/assetStore"; // For production

3. Now your components will use this mock data during development
4. Switch back to the real import for production
*/