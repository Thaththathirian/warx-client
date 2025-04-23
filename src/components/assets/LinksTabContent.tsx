
import { TabsContent } from "@/components/ui/tabs";
import PiratedLinksTable from './PiratedLinksTable';
import DetectionTimelineChart from './DetectionTimelineChart';
import PiratedLinksBarChart from './PiratedLinksBarChart';
import PiratedLinksComparisonChart from './PiratedLinksComparisonChart';
import PiratedLinksPieCharts from './PiratedLinksPieCharts';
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
    <TabsContent value="links" className="space-y-8 mt-6">
      <div className="grid grid-cols-1 gap-8">
        <PiratedLinksPieCharts />
      </div>
      
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <div className="h-[400px]">
          <PiratedLinksBarChart />
        </div>
        <div className="h-[400px]">
          <DetectionTimelineChart 
            detectionData={detectionData} 
            timeframe={timeframe} 
            colors={colors} 
          />
        </div>
      </div>
      
      <div className="grid grid-cols-1 gap-8">
        <PiratedLinksComparisonChart />
      </div>
      
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
        <PiratedLinksTable />
      </div>
    </TabsContent>
  );
};

export default LinksTabContent;
