
import { TabsContent } from "@/components/ui/tabs";
import PiratedLinksTable from './PiratedLinksTable';
import DetectionTimelineChart from './DetectionTimelineChart';
import PiratedLinksBarChart from './PiratedLinksBarChart';
import PiratedLinksComparisonChart from './PiratedLinksComparisonChart';
import PiratedLinksPieCharts from './PiratedLinksPieCharts';
import RemovalRateChart from './RemovalRateChart';
import GeoLinksMap from './GeoLinksMap';
import { AssetDetail as AssetDetailType } from '@/store/assetStore';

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
  return (
    <TabsContent value="links" className="space-y-6 mt-6">
      <PiratedLinksPieCharts />
      
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
        <PiratedLinksBarChart />
        <DetectionTimelineChart 
          detectionData={detectionData} 
          timeframe={timeframe} 
          colors={colors} 
        />
      </div>
      
      {/* Interactive Map showing geographical distribution of pirated links */}
      <GeoLinksMap />
      
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
        <PiratedLinksComparisonChart />
        <RemovalRateChart />
      </div>
      
      <PiratedLinksTable />
    </TabsContent>
  );
};

export default LinksTabContent;
