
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
  detected: '#8b5cf6',
  enforced: '#10b981',
  removed: '#f43f5e',
};  

export function AssetDetail({ asset, onBack }: AssetDetailProps) {
  const { assetDetail, isLoadingDetail } = useAssetStore();   
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [activeTab, setActiveTab] = useState<'overview' | 'torrents' | 'links'>('overview');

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

// Replace your current calculateProgress function with this:

const calculateProgress = () => {
  if (!assetDetail?.asset?.start_date || !assetDetail?.asset?.end_date) {
    console.log("Missing date information");
    return 0;
  }
  
  try {
    // Basic date parsing using native Date constructor
    const startDate = new Date(assetDetail.asset.start_date);
    const endDate = new Date(assetDetail.asset.end_date);
    const currentDate = new Date();
    
    // Check for valid dates
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      console.log("Invalid date format");
      return 0;
    }
    
    // Simple calculation just like your original code
    const totalDays = (endDate.getTime() - startDate.getTime()) / (1000 * 3600 * 24);
    const daysPassed = (currentDate.getTime() - startDate.getTime()) / (1000 * 3600 * 24);
    
    // Add a quick log to see what's happening
    console.log("Progress:", { 
      startDate: startDate.toISOString(), 
      endDate: endDate.toISOString(),
      totalDays, 
      daysPassed, 
      percent: Math.round((daysPassed / totalDays) * 100)
    });
    
    // Exact same formula as your original code with protection for edge cases
    if (totalDays <= 0) return 0;  // Prevent division by zero
    if (daysPassed < 0) return 0;  // Not started yet
    
    return Math.min(Math.max(Math.round((daysPassed / totalDays) * 100), 0), 100);
  } catch (error) {
    console.error("Progress calculation error:", error);
    return 0;
  }
};

  if (isLoadingDetail) {
    return <AssetDetailSkeleton onBack={onBack} />;
  }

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
          value={assetDetail?.count.totals.detected?.toString() || '0'}
          icon={<Activity className="h-4 w-4" />}
          delay={0}
        />
        <StatCard
          title="Enforcements"
          value={assetDetail?.count.totals.enforced?.toString() || '0'}
          icon={<Shield className="h-4 w-4" />}
          delay={1}
        />
        <StatCard
          title="Removals"
          value={assetDetail?.count.totals.removed?.toString() || '0'}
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
        <OverviewTabContent 
          detectionData={getActivityData()} 
          timeframe={timeframe} 
          setTimeframe={setTimeframe} 
          colors={COLORS}
        />
        <TorrentsTabContent />
        <LinksTabContent 
          assetDetail={assetDetail} 
          detectionData={getActivityData()} 
          timeframe={timeframe} 
          colors={COLORS}
        />
      </Tabs>
    </div>
  );
}
