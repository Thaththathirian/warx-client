
import { TabsContent } from "@/components/ui/tabs";
import DetectionTimelineChart from './DetectionTimelineChart';
import PiratedLinksBarChart from './PiratedLinksBarChart';
import PiratedLinksComparisonChart from './PiratedLinksComparisonChart';
import PiratedLinksPieCharts from './PiratedLinksPieCharts';
import RemovalRateChart from './RemovalRateChart';
import GeoLinksMap from './GeoLinksMap';
import { AssetDetail as AssetDetailType } from '@/store/assetStore';
import TopPiratedPlatformsDonutChart from './TopPiratedPlatformsDonutChart';
import PiratedLinksTable from './PiratedLinksTable';
import { useState } from 'react';

interface LinksTabContentProps {
  assetDetail: AssetDetailType;
  detectionData: Array<{
    name: string;
    detected: number;
    enforced: number;
    removed: number;
  }>;
  timeframe: 'daily' | 'weekly' | 'monthly';
  colors: {
    detected: string;
    enforced: string;
    removed: string;
  };
}

const LinksTabContent = ({ 
  assetDetail, 
  detectionData, 
  timeframe, 
  colors 
}: LinksTabContentProps) => {
  const [localTimeframe, setLocalTimeframe] = useState<'daily' | 'weekly' | 'monthly'>(timeframe);

  return (
    <TabsContent value="links" className="space-y-6">
      <div className="text-xl font-semibold mb-4">
        Pirated Links Analysis
      </div>
      
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <TopPiratedPlatformsDonutChart />
        <PiratedLinksPieCharts />
      </div>
      
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <PiratedLinksBarChart />
        <DetectionTimelineChart 
          detectionData={detectionData} 
          timeframe={localTimeframe} 
          setTimeframe={setLocalTimeframe}
          colors={colors} 
        />
      </div>
      
      <GeoLinksMap />
      
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <PiratedLinksComparisonChart />
        <RemovalRateChart />
      </div>
      
      <PiratedLinksTable />
    </TabsContent>
  );
};

export default LinksTabContent;
