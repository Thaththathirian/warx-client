
import React from "react";
import { TabsContent } from "@/components/ui/tabs";
import { useAssetStore } from "@/store/assetStore";
import PlatformDistributionBoxes from "./PlatformDistributionBoxes";
import TorrentActivityChart from "./TorrentActivityChart";
import TopPiratedPlatformsDonutChart from "./TopPiratedPlatformsDonutChart";
import AssetGeoPeerChart from "./AssetMap";
import PiratedLinksPieCharts from "./PiratedLinksPieCharts";
import PiratedLinksBarChart from "./PiratedLinksBarChart";
import DetectionTimelineChart from "./DetectionTimelineChart";
import PiratedLinksTable from "./PiratedLinksTable";
import PiratedLinksComparisonChart from "./PiratedLinksComparisonChart";
import GeoLinksMap from "./GeoLinksMap";
// Comment out this import as requested
// import DetectionActivityGoogleChart from "./DetectionActivityBarChart";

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

       {/* Top Pirated Platforms Chart */}
       <div className="grid grid-cols-1 xl:grid-cols-1 gap-6">
        <div className="flex flex-col h-full">
          <div className="flex-1 flex items-center justify-center w-full">
            <div className="w-full">
              <PiratedLinksPieCharts />
            </div>
          </div>
        </div>
      </div>

      {/* Moved Charts from Links Tab - with flex for equal heights and center content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="flex flex-col h-full">
          <div className="flex-1 flex items-center justify-center w-full h-full">
            <div className="w-full">
              <PiratedLinksBarChart />
            </div>
          </div>
        </div>
        <div className="flex flex-col h-full">
          <div className="flex-1 flex justify-center w-full h-full">
            <div className="w-full">
              <TopPiratedPlatformsDonutChart />
            </div>
          </div>
        </div>
      </div>

      {/* More charts from Links tab - with flex for equal heights and center content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="flex flex-col h-full">
          <div className="flex-1 flex items-center justify-center w-full h-full">
            <div className="w-full">
              <PiratedLinksComparisonChart />
            </div>
          </div>
        </div>
        <div className="flex flex-col h-full">
          <div className="flex-1 flex items-center justify-center w-full h-full">
            <div className="w-full">
              <DetectionTimelineChart
                detectionData={detectionData}
                timeframe={timeframe}
                setTimeframe={setTimeframe}
                colors={colors}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Comment out Detection Activity Chart as per request */}
      {/* <div className="w-full">
        <DetectionActivityGoogleChart
          timeframe={timeframe}
          setTimeframe={setTimeframe}
          detectionData={detectionData || []}
          colors={colors}
        />
      </div> */}

      {/* Pirated Links Table */}
      <div className="w-full">
        <PiratedLinksTable />
      </div>
    </TabsContent>
  );
};

export default OverviewTabContent;
