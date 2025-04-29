
// mockAssetStore.js - Use this file for development testing
// Import this instead of the real assetStore during development

export const mockAssetDetail = {
  // Asset details
  asset: {
    id: 123456,
    name: "Blockbuster Movie 2025",
    description: "A high-profile action movie for development testing",
    image: "https://picsum.photos/800/1200", // Random placeholder image
    torrent_id: 7890,
    start_date: "2025-01-15",
    end_date: "2025-07-15",
    status: "active",
    project_id: 42,
    created_at: "2025-01-10T08:00:00Z",
    updated_at: "2025-04-28T14:30:00Z"
  },

  statistics: {
    daily_stats: [
      { day: "2025-04-22", count: { detected: 48, enforced: 27, removed: 18 } },
      { day: "2025-04-23", count: { detected: 52, enforced: 31, removed: 22 } },
      { day: "2025-04-24", count: { detected: 63, enforced: 37, removed: 28 } },
      { day: "2025-04-25", count: { detected: 59, enforced: 33, removed: 24 } },
      { day: "2025-04-26", count: { detected: 71, enforced: 41, removed: 31 } },
      { day: "2025-04-27", count: { detected: 57, enforced: 35, removed: 29 } },
      { day: "2025-04-28", count: { detected: 44, enforced: 30, removed: 21 } }
    ],
    weekly_stats: [
      { week: "Week 13", count: { detected: 287, enforced: 172, removed: 131 } },
      { week: "Week 14", count: { detected: 312, enforced: 189, removed: 143 } },
      { week: "Week 15", count: { detected: 342, enforced: 201, removed: 156 } },
      { week: "Week 16", count: { detected: 298, enforced: 182, removed: 139 } }
    ],
    monthly_stats: [
      { month: "Jan 2025", count: { detected: 1245, enforced: 823, removed: 642 } },
      { month: "Feb 2025", count: { detected: 1178, enforced: 754, removed: 574 } },
      { month: "Mar 2025", count: { detected: 1327, enforced: 912, removed: 698 } },
      { month: "Apr 2025", count: { detected: 1215, enforced: 842, removed: 631 } }
    ],
    today: { detected: 57, enforced: 32, removed: 24 },
    yesterday: { detected: 63, enforced: 28, removed: 19 },
    this_week: { detected: 312, enforced: 189, removed: 143 },
    last_week: { detected: 287, enforced: 172, removed: 131 },
    start_date: "2025-01-15",
    end_date: "2025-07-15"
  },
  
  // Detection count data for the TopPiratedPlatformsDonutChart
  count: {
    detected: [
      { name: "YouTube", link_count: 156, color_code: "#FF0000", icon: "youtube" },
      { name: "Facebook", link_count: 92, color_code: "#1877F2", icon: "facebook" },
      { name: "Twitter", link_count: 75, color_code: "#1DA1F2", icon: "twitter" },
      { name: "Instagram", link_count: 48, color_code: "#E4405F", icon: "instagram" },
      { name: "TikTok", link_count: 34, color_code: "#000000", icon: "tiktok" },
      { name: "Telegram", link_count: 27, color_code: "#26A5E4", icon: "telegram" },
      { name: "Reddit", link_count: 19, color_code: "#FF4500", icon: "reddit" },
      { name: "Pinterest", link_count: 12, color_code: "#E60023", icon: "pinterest" }
    ],
    enforced: [
      { name: "YouTube", link_count: 120, color_code: "#FF0000", icon: "youtube" },
      { name: "Facebook", link_count: 67, color_code: "#1877F2", icon: "facebook" },
      { name: "Twitter", link_count: 53, color_code: "#1DA1F2", icon: "twitter" },
      { name: "Instagram", link_count: 31, color_code: "#E4405F", icon: "instagram" },
      { name: "TikTok", link_count: 22, color_code: "#000000", icon: "tiktok" },
      { name: "Telegram", link_count: 14, color_code: "#26A5E4", icon: "telegram" },
      { name: "Reddit", link_count: 11, color_code: "#FF4500", icon: "reddit" },
      { name: "Pinterest", link_count: 8, color_code: "#E60023", icon: "pinterest" }
    ],
    removed: [
      { name: "YouTube", link_count: 98, color_code: "#FF0000", icon: "youtube" },
      { name: "Facebook", link_count: 41, color_code: "#1877F2", icon: "facebook" },
      { name: "Twitter", link_count: 38, color_code: "#1DA1F2", icon: "twitter" },
      { name: "Instagram", link_count: 29, color_code: "#E4405F", icon: "instagram" },
      { name: "TikTok", link_count: 18, color_code: "#000000", icon: "tiktok" },
      { name: "Telegram", link_count: 12, color_code: "#26A5E4", icon: "telegram" },
      { name: "Reddit", link_count: 7, color_code: "#FF4500", icon: "reddit" },
      { name: "Pinterest", link_count: 5, color_code: "#E60023", icon: "pinterest" }
    ],
    totals: {
      detected: 463,
      enforced: 326,
      removed: 248
    },
    grand_total: 1037
  },
  
  // Data for maps and geo distribution
  torrent: {
    activity: [
      { date: "2025-04-22", unique_ips: 1240 },
      { date: "2025-04-23", unique_ips: 1356 },
      { date: "2025-04-24", unique_ips: 1489 },
      { date: "2025-04-25", unique_ips: 1267 },
      { date: "2025-04-26", unique_ips: 1105 },
      { date: "2025-04-27", unique_ips: 983 },
      { date: "2025-04-28", unique_ips: 1342 }
    ],
    client_stats: [
      { client: "uTorrent", count: 3245 },
      { client: "BitTorrent", count: 2876 },
      { client: "qBittorrent", count: 1982 },
      { client: "Transmission", count: 1654 },
      { client: "Deluge", count: 843 },
      { client: "Other", count: 1234 }
    ],
    country_stats: [
      { country: "United States", country_code: "US", leechers: 1245, seeders: 876, total: 2121 },
      { country: "Brazil", country_code: "BR", leechers: 876, seeders: 543, total: 1419 },
      { country: "India", country_code: "IN", leechers: 754, seeders: 432, total: 1186 },
      { country: "Russia", country_code: "RU", leechers: 678, seeders: 398, total: 1076 },
      { country: "United Kingdom", country_code: "GB", leechers: 567, seeders: 321, total: 888 },
      { country: "Germany", country_code: "DE", leechers: 432, seeders: 287, total: 719 },
      { country: "France", country_code: "FR", leechers: 387, seeders: 254, total: 641 },
      { country: "Canada", country_code: "CA", leechers: 319, seeders: 213, total: 532 },
      { country: "Australia", country_code: "AU", leechers: 276, seeders: 178, total: 454 },
      { country: "Spain", country_code: "ES", leechers: 245, seeders: 167, total: 412 }
    ],
    isp_stats: [
      { isp: "Comcast", count: 1876 },
      { isp: "AT&T", count: 1543 },
      { isp: "Verizon", count: 1321 },
      { isp: "Charter", count: 987 },
      { isp: "Deutsche Telekom", count: 876 },
      { isp: "BT", count: 765 },
      { isp: "Telefonica", count: 654 },
      { isp: "Orange", count: 543 }
    ],
    latest_peers: Array.from({ length: 20 }, (_, i) => ({
      ip: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      port: Math.floor(Math.random() * 60000) + 1000,
      client: ["uTorrent", "BitTorrent", "qBittorrent", "Transmission", "Deluge"][Math.floor(Math.random() * 5)],
      country: ["United States", "Brazil", "India", "Russia", "United Kingdom", "Germany", "France"][Math.floor(Math.random() * 7)],
      country_code: ["US", "BR", "IN", "RU", "GB", "DE", "FR"][Math.floor(Math.random() * 7)],
      city: ["New York", "Los Angeles", "London", "Paris", "Berlin", "Moscow", "Mumbai", "São Paulo"][Math.floor(Math.random() * 8)],
      isp: ["Comcast", "AT&T", "Verizon", "Deutsche Telekom", "BT", "Telefonica"][Math.floor(Math.random() * 6)],
      seeder: Math.random() > 0.5,
      leecher: Math.random() > 0.5,
      last_seen: new Date(Date.now() - Math.floor(Math.random() * 86400000)).toISOString(),
      geo: {
        latitude: (Math.random() * 180) - 90,
        longitude: (Math.random() * 360) - 180
      }
    })),
    stats: {
      leecher_count: 8750,
      peer_count: 14287,
      seeder_count: 5537,
      torrent_count: 24,
      unique_ip_count: 11834
    },
    country_distribution: [
      { country: "United States", country_code: "US", total: 2121 },
      { country: "Brazil", country_code: "BR", total: 1419 },
      { country: "India", country_code: "IN", total: 1186 },
      { country: "Russia", country_code: "RU", total: 1076 },
      { country: "United Kingdom", country_code: "GB", total: 888 },
      { country: "Germany", country_code: "DE", total: 719 },
      { country: "France", country_code: "FR", total: 641 },
      { country: "Canada", country_code: "CA", total: 532 },
      { country: "Australia", country_code: "AU", total: 454 },
      { country: "Spain", country_code: "ES", total: 412 }
    ],
    project: {
      created_at: "2025-01-10T08:00:00Z",
      description: "Blockbuster movie monitoring project",
      id: 42,
      image_url: "https://picsum.photos/800/600",
      name: "Project Phoenix"
    },
    success: true
  },

  // Data for detection activity charts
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
    isLoading: false,
    isLoadingDetail: false,
    error: null,
    fetchAssetDetail: (id) => console.log(`Fetching asset ${id}...`),
    clearAssetDetail: () => console.log("Clearing asset detail..."),
    getAssetDetail: (id) => console.log(`Getting asset detail for ${id}...`),
    getAssets: (page, limit) => console.log(`Getting assets: page ${page}, limit ${limit}...`),
    selectAsset: (asset) => console.log(`Selecting asset: ${asset?.name || 'none'}...`)
  };
};

// Usage instructions:
/*
1. In your component file, change the import from:
   import { useAssetStore } from "@/store/assetStore";
   
   To:
   import { useAssetStore } from "./development/mockAssetStore"; // For development
   // import { useAssetStore } from "@/store/assetStore"; // For production

2. Now your components will use this mock data during development
3. Switch back to the real import for production
*/
