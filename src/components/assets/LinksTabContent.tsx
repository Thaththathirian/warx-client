
import React, { useState } from 'react';
import { TabsContent } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import PiratedLinksTable from './PiratedLinksTable';
import PiratedLinksPieCharts from './PiratedLinksPieCharts';
import PiratedLinksBarChart from './PiratedLinksBarChart';
import PiratedLinksComparisonChart from './PiratedLinksComparisonChart';
import GeoLinksMap from './GeoLinksMap';
import PlatformDistributionChart from './PlatformDistributionChart';
import TopPiratedPlatformsDonutChart from './TopPiratedPlatformsDonutChart';
import DetectionTimelineChart from './DetectionTimelineChart';
import CountryDistributionChart from './CountryDistributionChart';
import RadialProgressChart from './RadialProgressChart';
// import DetectionActivityGoogleChart from './DetectionActivityBarChart'; // Commented out as requested

interface LinksTabContentProps {
  assetDetail: any;
  detectionData: any[];
  timeframe: "daily" | "weekly" | "monthly";
  setTimeframe: (timeframe: "daily" | "weekly" | "monthly") => void;
  colors: {
    detected: string;
    enforced: string;
    removed: string;
  };
}

const LinksTabContent: React.FC<LinksTabContentProps> = ({ 
  assetDetail,
  detectionData,
  timeframe,
  setTimeframe,
  colors 
}) => {
  // Create a local timeframe state for the timeline chart only
  const [localTimeframe, setLocalTimeframe] = useState(timeframe);
  
  // Use the main timeframe only for the DetectionTimelineChart
  // PiratedLinksComparisonChart will not be affected by timeframe changes
  
  if (!assetDetail) return null;

  // Calculate enforcement progress 
  const enforcementRate = assetDetail.count?.totals?.detected > 0
    ? Math.round((assetDetail.count.totals.enforced / assetDetail.count.totals.detected) * 100)
    : 0;

  // Prepare country data for the chart
  const countryData = assetDetail.links?.country_stats
    ? assetDetail.links.country_stats.slice(0, 10).map(item => ({
        name: item.country_name,
        total: item.count,
        seeders: Math.floor(item.count * 0.6), // Example calculation
        leechers: Math.floor(item.count * 0.4), // Example calculation
        country_code: item.country_code,
      }))
    : [];

  // Prepare platform data for the chart
  const platformData = assetDetail.links?.platform_stats || [];

  // Update local timeframe when parent timeframe changes
  React.useEffect(() => {
    setLocalTimeframe(timeframe);
  }, [timeframe]);

  // Pass localTimeframe to DetectionTimelineChart, but continue to call the parent's setTimeframe
  // This ensures the parent component knows about timeframe changes, but PiratedLinksComparisonChart
  // doesn't get affected
  const handleTimeframeChange = (newTimeframe: "daily" | "weekly" | "monthly") => {
    setLocalTimeframe(newTimeframe);
    setTimeframe(newTimeframe); // Notify parent component
  };

  return (
    <TabsContent value="links" className="space-y-6 mt-6">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <DetectionTimelineChart
          detectionData={detectionData}
          timeframe={localTimeframe}
          setTimeframe={handleTimeframeChange}
          colors={colors}
        />
        <Card className="flex items-center justify-center">
          <CardContent className="w-full p-6">
            <h3 className="text-lg font-medium text-center mb-4">Enforcement Progress</h3>
            <RadialProgressChart progress={enforcementRate} label="Enforced" />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 lg:min-h-[350px]">
        <TopPiratedPlatformsDonutChart />
        <PlatformDistributionChart platformData={platformData} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 lg:min-h-[350px]">
        <div className="h-[350px]">
          <CountryDistributionChart countryData={countryData} />
        </div>
        <div className="h-[350px]">
          <GeoLinksMap />
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <PiratedLinksTable />
        </CardContent>
      </Card>
    </TabsContent>
  );
};

export default LinksTabContent;
