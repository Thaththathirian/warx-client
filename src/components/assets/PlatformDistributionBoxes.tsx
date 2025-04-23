
import React from "react";
import { useAssetStore } from "@/store/assetStore";
import { Facebook, Youtube, Instagram, Twitter } from "lucide-react";

const PLATFORM_COLORS = [
  "#8b5cf6", // Purple
  "#0ea5e9", // Blue
  "#f43f5e", // Red
  "#f97316", // Orange
  "#10b981", // Green
  "#eab308", // Yellow
];

const ICONS: Record<string, React.ReactNode> = {
  Facebook: <Facebook className="inline w-4 h-4 mr-1" />,
  YouTube: <Youtube className="inline w-4 h-4 mr-1" />,
  Instagram: <Instagram className="inline w-4 h-4 mr-1" />,
  Twitter: <Twitter className="inline w-4 h-4 mr-1" />
};

const PlatformDistributionBoxes = () => {
  const { assetDetail } = useAssetStore();

  if (!assetDetail) return null;

  const platformList = assetDetail.count.detected.length
    ? assetDetail.count.detected
    : [
        { name: "Facebook", color_code: "#8b5cf6", link_count: 0 },
        { name: "YouTube", color_code: "#0ea5e9", link_count: 0 },
        { name: "Instagram", color_code: "#f43f5e", link_count: 0 },
        { name: "Twitter", color_code: "#f97316", link_count: 0 },
      ];

  return (
    <div>
      <div className="font-semibold text-base mb-2">Social Media Platform Distribution</div>
      <div className="flex flex-wrap gap-3">
        {platformList.map((item, idx) => (
          <div
            key={item.name}
            className="rounded-lg px-5 py-4 flex flex-col items-center shadow hover:scale-105 transition-transform w-36 min-w-fit"
            style={{
              background: item.color_code || PLATFORM_COLORS[idx % PLATFORM_COLORS.length],
            }}
          >
            <div className="text-white font-bold text-xl mb-1">{item.link_count || 0}</div>
            <div className="flex items-center text-white text-sm mt-1">
              {ICONS[item.name] || null}
              <span>{item.name}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PlatformDistributionBoxes;
