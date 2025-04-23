
import { useState } from 'react';
import { useAssetStore, Asset } from '@/store/assetStore';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import StatCard from '@/components/dashboard/StatCard';
import { Activity } from 'lucide-react';
import { Shield, Check } from './icons/CustomIcons';
import { AssetHeader } from './AssetHeader';
import OverviewTabContent from './OverviewTabContent';
import TorrentsTabContent from './TorrentsTabContent';
import LinksTabContent from './LinksTabContent';
import AssetDetailSkeleton from './AssetDetailSkeleton';

interface AssetDetailProps {
  asset: Asset;
  onBack: () => void;
}

const COLORS = {
  detected: '#8b5cf6', // Updated to a purple tone
  enforced: '#10b981', // Updated to a green tone
  removed: '#f43f5e',  // Updated to a red tone
};

export function AssetDetail({ asset, onBack }: AssetDetailProps) {
  const { assetDetail, isLoadingDetail } = useAssetStore();   
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [activeTab, setActiveTab] = useState<'overview' | 'torrents' | 'links'>('overview');

  // Get the activity data based on the selected timeframe
  const getActivityData = () => {
    if (!assetDetail) return [];
    
    switch (timeframe) {
      case 'daily':
        return assetDetail.statistics.daily_stats.map(item => ({
          name: item.day,
          detected: item.count.detected,
          enforced: item.count.enforced,
          removed: item.count.removed,
        }));
      case 'weekly':
        return assetDetail.statistics.weekly_stats.map(item => ({
          name: item.week,
          detected: item.count.detected,
          enforced: item.count.enforced,
          removed: item.count.removed,
        }));
      case 'monthly':
        return assetDetail.statistics.monthly_stats.map(item => ({
          name: item.month,
          detected: item.count.detected,
          enforced: item.count.enforced,
          removed: item.count.removed,
        }));
      default:
        return [];
    }
  };

  // Calculate completion percentage based on days passed
  const calculateProgress = () => {
    if (!assetDetail) return 0;
    
    const startDate = new Date(assetDetail.asset.start_date);
    const endDate = new Date(assetDetail.asset.end_date);
    const currentDate = new Date();
    
    const totalDays = (endDate.getTime() - startDate.getTime()) / (1000 * 3600 * 24);
    const daysPassed = (currentDate.getTime() - startDate.getTime()) / (1000 * 3600 * 24);
    
    return Math.min(Math.max(Math.round((daysPassed / totalDays) * 100), 0), 100);
  };

  if (isLoadingDetail) {
    return <AssetDetailSkeleton onBack={onBack} />;
  }

  if (!assetDetail) {
    return (
      <div className="space-y-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-center h-40">
            <p className="text-muted-foreground">No data available for this asset.</p>
          </div>
        </div>
      </div>
    );
  }

  const detectionData = getActivityData();
  const hasTorrentData = !!assetDetail.torrent && Object.keys(assetDetail.torrent).length > 0;

  return (
    <div className="space-y-6">
      <AssetHeader 
        asset={asset} 
        assetDetail={assetDetail}
        calculateProgress={calculateProgress}
        onBack={onBack}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Detections"
          value={assetDetail.count.totals.detected.toString()}
          icon={<Activity className="h-4 w-4" />}
          delay={0}
        />
        <StatCard
          title="Enforcements"
          value={assetDetail.count.totals.enforced.toString()}
          icon={<Shield className="h-4 w-4" />}
          delay={1}
        />
        <StatCard
          title="Removals"
          value={assetDetail.count.totals.removed.toString()}
          icon={<Check className="h-4 w-4" />}
          delay={2}
        />
      </div>
      
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'overview' | 'torrents' | 'links')}>
        <TabsList className="bg-gray-100 dark:bg-gray-800 p-1 mb-2">
          <TabsTrigger 
            value="overview"
            className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700 rounded-md"
          >
            Overview
          </TabsTrigger>
          <TabsTrigger 
            value="torrents" 
            disabled={!hasTorrentData}
            className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700 rounded-md"
          >
            Torrent Data
          </TabsTrigger>
          <TabsTrigger 
            value="links"
            className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700 rounded-md"
          >
            Pirated Links
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <OverviewTabContent 
          detectionData={detectionData} 
          timeframe={timeframe} 
          setTimeframe={setTimeframe} 
          colors={COLORS}
        />

        {/* Torrents Tab */}
        <TorrentsTabContent />

        {/* Pirated Links Tab */}
        <LinksTabContent 
          assetDetail={assetDetail}
          detectionData={detectionData} 
          timeframe={timeframe} 
          colors={COLORS}
        />
      </Tabs>
    </div>
  );
}
