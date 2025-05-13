
import React from 'react';
import { TabsContent } from "@/components/ui/tabs";
import { Activity } from 'lucide-react';
import { Shield, Check } from './icons/CustomIcons';
import PiratedLinksTable from './PiratedLinksTable';
import DetectionTimelineChart from './DetectionTimelineChart';
import PiratedLinksBarChart from './PiratedLinksBarChart';
import PiratedLinksComparisonChart from './PiratedLinksComparisonChart';
import PiratedLinksPieCharts from './PiratedLinksPieCharts';
import AssetDetailsInfo from './AssetDetailsInfo';

interface LinksTabContentProps {
  assetDetail: any;
  detectionData: Array<{
    name: string;
    detected: number;
    enforced: number;
    removed: number;
  }>;
  timeframe: "daily" | "weekly" | "monthly";
  setTimeframe: (timeframe: "daily" | "weekly" | "monthly") => void;
  colors: {
    detected: string;
    enforced: string;
    removed: string;
  };
}

const LinksTabContent: React.FC<LinksTabContentProps> = ({ assetDetail, detectionData, timeframe, setTimeframe, colors }) => {
  return (
    <TabsContent value="links" className="space-y-6 mt-6">
      <PiratedLinksPieCharts />
      
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
        <PiratedLinksBarChart />
        <DetectionTimelineChart 
          detectionData={detectionData} 
          timeframe={timeframe} 
          setTimeframe={setTimeframe}
          colors={colors} 
        />
      </div>
      
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6" style={{ gridAutoRows: "1fr" }}>
        <PiratedLinksComparisonChart />
        {/* <OtherComponent /> */}
      </div>
      
      <PiratedLinksTable />
    </TabsContent>
  );
};

export default LinksTabContent;
