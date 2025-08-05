
import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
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
  asset?: Asset;
  onBack: () => void;
}

export function AssetDetail({ asset, onBack }: AssetDetailProps) {
  const { assetDetail, isLoadingDetail, getAssetDetail } = useAssetStore();   
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [activeTab, setActiveTab] = useState<'overview' | 'torrents' | 'links'>('overview');
  const detailsFetchedRef = useRef(false);
  const activityDataRef = useRef<any[]>([]);

  // Fetch asset detail once when component mounts
  useEffect(() => {
    if (asset && asset.id && (!assetDetail || assetDetail.asset?.id !== asset.id) && !detailsFetchedRef.current) {
      detailsFetchedRef.current = true;
      getAssetDetail(asset.id);
    }
  }, [asset, assetDetail, getAssetDetail]);

  // Reset the ref when asset changes
  useEffect(() => {
    if (asset && assetDetail?.asset?.id === asset.id) {
      detailsFetchedRef.current = true;
    } else {
      detailsFetchedRef.current = false;
    }
  }, [asset, assetDetail]);

  // Use memoized function that doesn't cause re-renders
  const getActivityData = useCallback(() => {
    if (!assetDetail) return [];
    
    // We're only generating this data once per timeframe
    if (activityDataRef.current.length > 0) {
      return activityDataRef.current;
    }
    
    let result = [];
    switch (timeframe) {
      case 'daily':
        result = assetDetail.statistics.daily_stats.map(item => ({
          name: item.day,
          detected: item.count.detected,
          enforced: item.count.enforced,
          removed: item.count.removed,
        }));
        break;
      case 'weekly':
        result = assetDetail.statistics.weekly_stats.map(item => ({
          name: item.week,
          detected: item.count.detected,
          enforced: item.count.enforced,
          removed: item.count.removed,
        }));
        break;
      case 'monthly':
        result = assetDetail.statistics.monthly_stats.map(item => ({
          name: item.month,
          detected: item.count.detected,
          enforced: item.count.enforced,
          removed: item.count.removed,
        }));
        break;
      default:
        result = [];
    }
    
    activityDataRef.current = result;
    return result;
  }, [assetDetail, timeframe]);

  // Reset cached data when timeframe changes
  useEffect(() => {
    activityDataRef.current = [];
  }, [timeframe]);

  // Improved progress calculation function
  const calculateProgress = useCallback(() => {
    if (!assetDetail?.asset?.start_date || !assetDetail?.asset?.end_date) {
      // console.log("Missing start or end date, can't calculate progress");
      return 0;
    }
    
    try {
      // Parse dates safely
      const startDate = new Date(assetDetail.asset.start_date);
      const endDate = new Date(assetDetail.asset.end_date);
      const currentDate = new Date();
      
      // Check for valid dates
      if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
        console.error("Invalid date format in asset data:", {
          start: assetDetail.asset.start_date,
          end: assetDetail.asset.end_date
        });
        return 0;
      }

      // Log dates for debugging
      // console.log("Dates for progress calculation:", {
      //   start: startDate.toISOString(),
      //   end: endDate.toISOString(),
      //   current: currentDate.toISOString()
      // });
      
      // Simple calculation based on dates
      const totalDays = (endDate.getTime() - startDate.getTime()) / (1000 * 3600 * 24);
      const daysPassed = (currentDate.getTime() - startDate.getTime()) / (1000 * 3600 * 24);
      
      // console.log("Progress calculation:", {
      //   totalDays,
      //   daysPassed,
      //   progressPercent: (daysPassed / totalDays) * 100
      // });
      
      // Handle edge cases
      if (totalDays <= 0) return 0;  // Prevent division by zero
      if (daysPassed < 0) return 0;  // Not started yet
      if (daysPassed > totalDays) return 100; // Already completed
      
      const progress = Math.min(Math.max(Math.round((daysPassed / totalDays) * 100), 0), 100);
      // console.log("Final calculated progress:", progress);
      return progress;
    } catch (error) {
      console.error("Progress calculation error:", error);
      return 0;
    }
  }, [assetDetail]);

  // Process activity data just once per render
  const activityData = useMemo(() => getActivityData(), [getActivityData]);

  if (isLoadingDetail) {
    return <AssetDetailSkeleton onBack={onBack} />;
  }

  const getGradientClass = (type: 'detected' | 'enforced' | 'removed') => {
    // These classes should be defined in your tailwind.config.js or CSS
    if (type === 'detected') return 'bg-gradient-to-r from-blue-400 to-blue-600';
    if (type === 'enforced') return 'bg-gradient-to-r from-green-400 to-green-600';
    if (type === 'removed') return 'bg-gradient-to-r from-orange-400 to-orange-600';
    return '';
  };

  // Safely get the current asset from either the prop or assetDetail,
  // ensuring it has all required fields by providing defaults
  const currentAsset: Asset = asset || (assetDetail?.asset ? {
    id: assetDetail.asset.id,
    name: assetDetail.asset.name,
    description: assetDetail.asset.description || '',
    image: assetDetail.asset.image || '',
    torrent_id: assetDetail.asset.torrent_id || null,
    start_date: assetDetail.asset.start_date || '',
    end_date: assetDetail.asset.end_date || '',
    status: assetDetail.asset.status || 'unknown',
    project_id: assetDetail.asset.project_id || 0,
    created_at: assetDetail.asset.created_at || '',
    updated_at: assetDetail.asset.updated_at || '',
  } : {
    id: 0,
    name: 'Unknown Asset',
    description: '',
    image: '',
    torrent_id: null,
    start_date: '',
    end_date: '',
    status: 'unknown',
    project_id: 0,
    created_at: '',
    updated_at: '',
  });

  return (
    <div className="space-y-6">
      <AssetHeader 
        asset={currentAsset} 
        assetDetail={assetDetail}
        calculateProgress={calculateProgress}
        onBack={onBack}
      />

      {!assetDetail ? (
        <div className="text-center py-8">
          <p className="text-muted-foreground">Loading asset details...</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              title="Total Detections"
              value={assetDetail?.count.totals.detected?.toString() || '0'}
              icon={<Activity className="h-4 w-4 text-white" />}
              delay={0}
              className={`${getGradientClass('detected')} text-white`}
            />
            <StatCard
              title="Enforcements"
              value={assetDetail?.count.totals.enforced?.toString() || '0'}
              icon={<Shield className="h-4 w-4 text-white" />}
              delay={1}
              className={`${getGradientClass('enforced')} text-white`}
            />
            <StatCard
              title="Removals"
              value={assetDetail?.count.totals.removed?.toString() || '0'}
              icon={<Check className="h-4 w-4 text-white" />}
              delay={2}
              className={`${getGradientClass('removed')} text-white`}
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
              {/* <TabsTrigger 
                value="torrents" 
                className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700 rounded-md"
              >
                Torrent Data
              </TabsTrigger> */}
              {/* <TabsTrigger 
                value="links" 
                className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700 rounded-md"
              >
                Links
              </TabsTrigger> */}
            </TabsList>
            
            <OverviewTabContent 
              detectionData={activityData} 
              timeframe={timeframe} 
              setTimeframe={setTimeframe} 
              colors={COLORS}
            />
            {/* <TorrentsTabContent /> */}
            <LinksTabContent 
              assetDetail={assetDetail} 
              detectionData={activityData} 
              timeframe={timeframe} 
              setTimeframe={setTimeframe}
              colors={COLORS}
            />
          </Tabs>
        </>
      )}
    </div>
  );
}

const COLORS = {
  detected: '#8b5cf6',
  enforced: '#10b981',
  removed: '#f43f5e',
};
