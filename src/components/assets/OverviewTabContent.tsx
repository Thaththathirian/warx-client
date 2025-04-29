import React from 'react';
import { TabsContent } from "@/components/ui/tabs";
import AssetPreview from './AssetPreview';
import PlatformDistributionBoxes from './PlatformDistributionBoxes';
import TorrentActivityChart from './TorrentActivityChart';
import { useAssetStore } from '@/store/assetStore';
import DetectionActivityGoogleChart from "./DetectionActivityBarChart"; // Updated import
import TopPiratedPlatformsDonutChart from "./TopPiratedPlatformsDonutChart";
import AssetGeoPeerChart from "./AssetMap";
import NoImageFallback from '../common/NoImageFallback';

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
  
  const torrentActivityData = assetDetail.torrent?.activity
    ? assetDetail.torrent.activity.map(item => ({
        name: item.date,
        uniqueIPs: item.unique_ips,
      }))
    : [];

  const hasTorrentData = !!assetDetail.torrent && Object.keys(assetDetail.torrent).length > 0;

  return (
    <TabsContent value="overview" className="flex flex-col gap-6 mt-6">
      {/* Detection Activity Chart - Now using Google Charts */}
      <div className="w-full">
        <DetectionActivityGoogleChart
          timeframe={timeframe}
          setTimeframe={setTimeframe}
          detectionData={detectionData || []}
          colors={colors}
        />
      </div>

      {/* Social Platform Distribution Boxes */}
      <div className="w-full">
        <PlatformDistributionBoxes />
      </div>

      {/* Top Pirated Platforms Chart + Asset Preview side by side */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <TopPiratedPlatformsDonutChart />
        </div>                                                                                                                                                                        
        <div className="md:col-span-1">
          {assetDetail.asset.image ? (
            <AssetPreview
              imageSrc={assetDetail.asset.image}
              assetName={assetDetail.asset.name}
            />
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm h-full flex items-center justify-center p-6">
              <NoImageFallback className="w-full h-full" />
            </div>
          )}
        </div>
      </div>

      {/* Peer Distribution Map */}
      <div className="w-full">
        {hasTorrentData ? (
          <div className="h-[300px]">
            <AssetGeoPeerChart />
          </div>
        ) : (
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-8 text-center h-[200px] flex items-center justify-center">
            <p className="text-muted-foreground">No geographic data available</p>
          </div>
        )}
      </div>

      {/* Torrent Activity */}
      <div className="w-full">
        {hasTorrentData ? (
          <TorrentActivityChart
            torrentActivityData={torrentActivityData}
            stats={assetDetail.torrent.stats}
          />
        ) : (
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-8 text-center h-[200px] flex items-center justify-center">
            <p className="text-muted-foreground">No torrent activity available</p>
          </div>
        )}
      </div>
    </TabsContent>
  );
};

export default OverviewTabContent;