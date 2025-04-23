
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAssetStore } from '@/store/assetStore';
import { Skeleton } from '@/components/ui/skeleton';
import { Info } from 'lucide-react';

// Import Leaflet only on the client side
const MapComponent = React.lazy(() => import('./MapComponent'));

const AssetMap = () => {
  const { assetDetail } = useAssetStore();
  const [isLoading, setIsLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    // Set loading to false after a short delay to ensure the map has time to initialize
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);

    return () => {
      clearTimeout(timer);
      setIsMounted(false);
    };
  }, []);

  if (!assetDetail?.torrent?.latest_peers || assetDetail?.torrent?.latest_peers.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Info className="h-5 w-5 mr-2" />
            Map Visualization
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

  // Filter out peers without valid coordinates
  const validPeers = assetDetail.torrent.latest_peers
    .filter(peer => peer.geo?.latitude && peer.geo?.longitude);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Info className="h-5 w-5 mr-2" />
          Peer Distribution Map
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="w-full h-[400px] relative rounded-md overflow-hidden">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/80">
              <Skeleton className="w-[300px] h-[300px] rounded-full opacity-20" />
            </div>
          )}
          
          {isMounted && (
            <React.Suspense fallback={
              <div className="absolute inset-0 flex items-center justify-center bg-background/80">
                <Skeleton className="w-[300px] h-[300px] rounded-full opacity-20" />
              </div>
            }>
              <MapComponent peers={validPeers} />
            </React.Suspense>
          )}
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
