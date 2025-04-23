
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAssetStore } from '@/store/assetStore';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin } from 'lucide-react';
import GeoChart from './GeoChart';

const AssetMap = () => {
  const { assetDetail } = useAssetStore();
  
  if (!assetDetail?.torrent?.latest_peers || assetDetail?.torrent?.latest_peers.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <MapPin className="h-5 w-5 mr-2" />
            Peer Distribution Map
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="p-6 flex justify-center items-center">
            <p className="text-muted-foreground">No peer data available for map visualization</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Format country data for the GeoChart
  const countryData = assetDetail.torrent.country_stats.map(stat => ({
    country: stat.country,
    country_code: stat.country_code,
    total: stat.total
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <MapPin className="h-5 w-5 mr-2" />
          Peer Distribution Map
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="w-full h-[400px] relative rounded-md overflow-hidden">
          <GeoChart countryData={countryData} height="100%" width="100%" />
        </div>
        
        <div className="flex justify-between mt-2 text-xs text-muted-foreground">
          <div className="flex items-center">
            <span className="inline-block w-3 h-3 bg-green-500 rounded-full mr-1"></span>
            <span>Seeders</span>
          </div>
          <div className="flex items-center">
            <span className="inline-block w-3 h-3 bg-orange-500 rounded-full mr-1"></span>
            <span>Leechers</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AssetMap;
