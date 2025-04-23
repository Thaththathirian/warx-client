
import React from 'react';
import { TabsContent } from "@/components/ui/tabs";
import EnhancedDetectionActivityChart from './EnhancedDetectionActivityChart';
import PiratedLinksBarChart from './PiratedLinksBarChart';
import AssetPreview from './AssetPreview';
import CountryDistributionChart from './CountryDistributionChart';
import PlatformDistributionChart from './PlatformDistributionChart';
import TorrentActivityChart from './TorrentActivityChart';
import AssetDetailsInfo from './AssetDetailsInfo';
import { useAssetStore } from '@/store/assetStore';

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
  colors 
}: OverviewTabContentProps) => {
  const { assetDetail } = useAssetStore();
  
  if (!assetDetail) return null;

  const platformData = assetDetail.count.detected.map(item => ({
    name: item.name,
    value: item.link_count,
    color: item.color_code,
    icon: item.icon,
  }));

  const countryData = assetDetail.torrent?.country_stats
    ? assetDetail.torrent.country_stats
        .slice(0, 10)
        .map(item => ({
          name: item.country,
          total: item.total,
          seeders: item.seeders,
          leechers: item.leechers,
          country_code: item.country_code,
        }))
    : [];

  const torrentActivityData = assetDetail.torrent?.activity
    ? assetDetail.torrent.activity.map(item => ({
        name: item.date,
        uniqueIPs: item.unique_ips,
      }))
    : [];

  const hasTorrentData = !!assetDetail.torrent && Object.keys(assetDetail.torrent).length > 0;

  return (
    <TabsContent value="overview" className="space-y-8 mt-6">
      <div className="grid grid-cols-1 gap-8">
        <EnhancedDetectionActivityChart 
          timeframe={timeframe} 
          setTimeframe={setTimeframe} 
          detectionData={detectionData} 
          colors={colors} 
        />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <PiratedLinksBarChart />
        </div>
        <div className="lg:col-span-1">
          <AssetPreview 
            imageSrc={assetDetail.asset.image} 
            assetName={assetDetail.asset.name} 
          />
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {hasTorrentData && countryData.length > 0 ? (
            <CountryDistributionChart countryData={countryData} />
          ) : (
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-8 text-center h-full flex items-center justify-center">
              <p className="text-muted-foreground">No country distribution data available</p>
            </div>
          )}
        </div>
        
        <div className="lg:col-span-1">
          <PlatformDistributionChart platformData={platformData} />
        </div>
      </div>
      
      {hasTorrentData && (
        <div className="grid grid-cols-1">
          <TorrentActivityChart 
            torrentActivityData={torrentActivityData} 
            stats={assetDetail.torrent.stats} 
          />
        </div>
      )}
    </TabsContent>
  );
};

export default OverviewTabContent;
