import React from 'react';
import { TabsContent } from "@/components/ui/tabs";
import PiratedLinksBarChart from './PiratedLinksBarChart';
import AssetPreview from './AssetPreview';
import CountryDistributionChart from './CountryDistributionChart';
import PlatformDistributionBoxes from './PlatformDistributionBoxes'; // <-- New
import TorrentActivityChart from './TorrentActivityChart';
import { useAssetStore } from '@/store/assetStore';
import DetectionBarChart from './DetectionBarChart'; // <-- New Graph (see below)
import DetectionActivityBarChart from "./DetectionActivityBarChart";
import TopPiratedPlatformsDonutChart from "./TopPiratedPlatformsDonutChart";
import AssetMap from "./AssetMap";

interface OverviewTabContentProps {
  detectionData: any[];
  timeframe: "daily" | "weekly" | "monthly";
  setTimeframe: (timeframe: "daily" | "weekly" | "monthly") => void;
  colors: {
    detected: string;
    enforced: string;
    removed: string;
  };
}

const OverviewTabContent = ({
  detectionData,
  timeframe,
  setTimeframe,
  colors,
}: OverviewTabContentProps) => {
  const { assetDetail } = useAssetStore();

  if (!assetDetail) return null;
  
  // Transform country data to match expected format in CountryDistributionChart
  const countryData = assetDetail.torrent?.country_stats
    ? assetDetail.torrent.country_stats.map(item => ({
        name: item.country || 'Unknown',
        total: item.total,
        seeders: item.seeders,
        leechers: item.leechers,
        country_code: item.country_code
      })).slice(0, 10)
    : [];

  const torrentActivityData = assetDetail.torrent?.activity
    ? assetDetail.torrent.activity.map(item => ({
        name: item.date,
        uniqueIPs: item.unique_ips,
      }))
    : [];

  const hasTorrentData = !!assetDetail.torrent && Object.keys(assetDetail.torrent).length > 0;

  return (
    <TabsContent value="overview" className="flex flex-col gap-8 mt-6">

      {/* Detection Activity Modern View (Stacked Bar) */}
      <div className="w-full">
        <DetectionActivityBarChart
          timeframe={timeframe}
          setTimeframe={setTimeframe}
          detectionData={detectionData}
          colors={colors}
        />
      </div>

      {/* Social Platform Distribution Boxes + Donut View side by side */}
      <div className="flex flex-col md:flex-row gap-8">
        <div className="flex-1 min-w-0">
          <PlatformDistributionBoxes />
        </div>
        <div className="flex-1 min-w-0">
          <TopPiratedPlatformsDonutChart />
        </div>
      </div>

      {/* Asset Preview Full Width */}
      <div className="max-w-xl w-full mx-auto">
        <AssetPreview
          imageSrc={assetDetail.asset.image}
          assetName={assetDetail.asset.name}
        />
      </div>   

      {/* Peer Distribution Map (Geographic) */}
      <div className="w-full">
        <AssetMap />
      </div>

      {/* Torrent Activity */}
      <div className="w-full">
        {hasTorrentData ? (
          <TorrentActivityChart
            torrentActivityData={torrentActivityData}
            stats={assetDetail.torrent.stats}
          />
        ) : (
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-8 text-center h-full flex items-center justify-center min-h-[200px]">
            <p className="text-muted-foreground">No torrent activity available</p>
          </div>
        )}
      </div>
    </TabsContent>
  );
};

export default OverviewTabContent;
