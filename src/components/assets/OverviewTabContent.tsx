
import React from 'react';
import { TabsContent } from "@/components/ui/tabs";
import PiratedLinksBarChart from './PiratedLinksBarChart';
import AssetPreview from './AssetPreview';
import CountryDistributionChart from './CountryDistributionChart';
import PlatformDistributionBoxes from './PlatformDistributionBoxes'; // <-- New
import TorrentActivityChart from './TorrentActivityChart';
import { useAssetStore } from '@/store/assetStore';
import DetectionBarChart from './DetectionBarChart'; // <-- New Graph (see below)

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

  // Layout: each main graph in full row, consistent across assets.
  return (
    <TabsContent value="overview" className="flex flex-col gap-8 mt-6">
      {/* New Stacked Bar Chart for Detection Activity */}
      <div className="w-full">
        <DetectionBarChart
          timeframe={timeframe}
          setTimeframe={setTimeframe}
          detectionData={detectionData}
          colors={colors}
        />
      </div>

      {/* Social Platform Distribution as Boxes */}
      <div className="w-full">
        <PlatformDistributionBoxes />
      </div>

      {/* Top Pirated Platforms & Asset Preview - both full row, stacked on mobile */}
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 min-w-0">
          <PiratedLinksBarChart />
        </div>
        <div className="flex-1 lg:max-w-xs min-w-0">
          <AssetPreview
            imageSrc={assetDetail.asset.image}
            assetName={assetDetail.asset.name}
          />
        </div>
      </div>

      {/* Geographic Distribution - always shows, even if no data */}
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 min-w-0">
          {hasTorrentData && countryData.length > 0 ? (
            <CountryDistributionChart countryData={countryData} />
          ) : (
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-8 text-center h-full flex items-center justify-center min-h-[300px]">
              <p className="text-muted-foreground">No country distribution data available</p>
            </div>
          )}
        </div>
      </div>

      {/* Torrent Activity (full width bottom) */}
      <div className="w-full">
        {hasTorrentData ? (
          <TorrentActivityChart
            torrentActivityData={torrentActivityData}
            stats={assetDetail.torrent.stats}
          />
        ) : (
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-8 text-center h-full flex items-center justify-center min-h-[220px]">
            <p className="text-muted-foreground">No torrent activity available</p>
          </div>
        )}
      </div>
    </TabsContent>
  );
};

export default OverviewTabContent;
