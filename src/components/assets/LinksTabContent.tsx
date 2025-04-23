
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
    <TabsContent value="links" className="flex flex-col gap-8 mt-6">
      {/* Pie and Donut Graphs for Content Distribution */}
      <div className="w-full">
        <PiratedLinksPieCharts />
      </div>
      
      {/* Bar Chart and Detection Bar Graph, Full Width Stacked */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <div className="flex-1 min-w-0">
          <PiratedLinksBarChart />
        </div>
        <div className="flex-1 min-w-0">
          <DetectionTimelineChart 
            detectionData={detectionData} 
            timeframe={timeframe} 
            colors={colors}
          />
        </div>
      </div>
      
      {/* Comparison Graph */}
      <div className="w-full">
        <PiratedLinksComparisonChart />
      </div>
      
      {/* Table Always Renders */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
        <PiratedLinksTable />
      </div>
    </TabsContent>
  );
};

export default LinksTabContent;
