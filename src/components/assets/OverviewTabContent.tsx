import React from "react";
import { TabsContent } from "@/components/ui/tabs";
import AssetPreview from "./AssetPreview";
import PlatformDistributionBoxes from "./PlatformDistributionBoxes";
import TorrentActivityChart from "./TorrentActivityChart";
import { useAssetStore } from "@/store/assetStore";
import DetectionActivityGoogleChart from "./DetectionActivityBarChart"; // Updated import
import TopPiratedPlatformsDonutChart from "./TopPiratedPlatformsDonutChart";
import AssetGeoPeerChart from "./AssetMap";
import NoImageFallback from "../common/NoImageFallback";
import PiratedLinksPieCharts from "./PiratedLinksPieCharts";
import PiratedLinksBarChart from "./PiratedLinksBarChart";
import DetectionTimelineChart from "./DetectionTimelineChart";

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
    ? assetDetail.torrent.activity.map((item) => ({
        name: item.date,
        uniqueIPs: item.unique_ips,
      }))
    : [];

  const hasTorrentData =
    !!assetDetail.torrent && Object.keys(assetDetail.torrent).length > 0;

  return (
    <TabsContent value="overview" className="flex flex-col gap-6 mt-6">
      {/* Social Platform Distribution Boxes */}
      <div className="w-full">
        <PlatformDistributionBoxes />
      </div>

      <TabsContent value="links" className="space-y-6 mt-6">
        <PiratedLinksPieCharts />

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
          <PiratedLinksBarChart />
          <DetectionTimelineChart
            detectionData={detectionData}
            timeframe={timeframe}
            colors={colors}
          />
          {/* </div> */}
        </div>
      </TabsContent>

      {/* Top Pirated Platforms Chart */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-3">
          <TopPiratedPlatformsDonutChart />
        </div>
      </div>

      {/* Detection Activity Chart - Now below Top Pirated Platforms */}
      <div className="w-full">
        <DetectionActivityGoogleChart
          timeframe={timeframe}
          setTimeframe={setTimeframe}
          detectionData={detectionData || []}
          colors={colors}
        />
      </div>

      {/* Peer Distribution Map */}
      <div className="w-full">
        {hasTorrentData ? (
          <div className="h-[300px]">
            <AssetGeoPeerChart />
          </div>
        ) : (
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-8 text-center h-[200px] flex items-center justify-center">
            <p className="text-muted-foreground">
              No geographic data available
            </p>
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
            <p className="text-muted-foreground">
              No torrent activity available
            </p>
          </div>
        )}
      </div>
    </TabsContent>
  );
};

export default OverviewTabContent;
