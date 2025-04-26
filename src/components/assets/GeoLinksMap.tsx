
import React, { useEffect, useState, useMemo } from 'react';
import { MapContainer, TileLayer, CircleMarker, Tooltip, useMap } from 'react-leaflet';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useTheme } from 'next-themes';
import { MapPin, Globe } from 'lucide-react';
import { useAssetStore } from '@/store/assetStore';
import 'leaflet/dist/leaflet.css';

// Define types for our map data
interface MapDataPoint {
  lat: number;
  lng: number;
  count: number;
  platform: string;
  country: string;
}

interface Cluster {
  lat: number;
  lng: number;
  count: number;
  platforms: Record<string, number>;
}

// This component will handle the clustering logic when zooming
const ClusteringLogic: React.FC<{ data: MapDataPoint[], minZoom: number }> = ({ data, minZoom = 2 }) => {
  const map = useMap();
  const [zoom, setZoom] = useState(map.getZoom());
  
  useEffect(() => {
    const updateZoom = () => {
      setZoom(map.getZoom());
    };
    
    map.on('zoom', updateZoom);
    return () => {
      map.off('zoom', updateZoom);
    };
  }, [map]);

  // Logic for clustering markers based on the zoom level
  const clusteredData = useMemo(() => {
    // Simple hash function to group nearby coordinates
    const hashCoordinate = (lat: number, lng: number, precision: number) => {
      const factor = Math.pow(10, precision);
      return `${Math.floor(lat * factor) / factor},${Math.floor(lng * factor) / factor}`;
    };

    const clusters: Record<string, Cluster> = {};
    const zoomFactor = Math.max(1, zoom - minZoom + 1);
    // Precision increases with zoom level (1 at minZoom, 5 at zoom level 7)
    const precision = Math.min(5, Math.floor(zoomFactor / 2) + 1);
    
    data.forEach(item => {
      const hash = hashCoordinate(item.lat, item.lng, precision);
      
      if (!clusters[hash]) {
        clusters[hash] = {
          lat: parseFloat(hash.split(',')[0]),
          lng: parseFloat(hash.split(',')[1]),
          count: 0,
          platforms: {}
        };
      }
      
      clusters[hash].count += item.count;
      
      // Aggregate platforms data
      if (!clusters[hash].platforms[item.platform]) {
        clusters[hash].platforms[item.platform] = 0;
      }
      clusters[hash].platforms[item.platform] += item.count;
    });
    
    return Object.values(clusters);
  }, [data, zoom, minZoom]);

  return (
    <>
      {clusteredData.map((cluster, idx) => {
        const radius = Math.min(20, Math.max(5, Math.log(cluster.count + 1) * 4));
        
        // Get the top 2 platforms for this cluster
        const topPlatforms = Object.entries(cluster.platforms)
          .sort(([, countA], [, countB]) => countB - countA)
          .slice(0, 2);
        
        const tooltipContent = (
          <div>
            <div className="font-bold">{cluster.count} pirated links</div>
            <div className="text-sm">
              {topPlatforms.map(([platform, count]) => (
                <div key={platform}>
                  {platform}: {count} {count === 1 ? 'link' : 'links'}
                </div>
              ))}
              {Object.keys(cluster.platforms).length > 2 && (
                <div>+ {Object.keys(cluster.platforms).length - 2} more platforms</div>
              )}
            </div>
          </div>
        );

        return (
          <CircleMarker
            key={`cluster-${idx}`}
            center={[cluster.lat, cluster.lng]}
            radius={radius}
            fillColor="#6366f1"
            fillOpacity={0.7}
            color="#4338ca"
            weight={1}
          >
            <Tooltip permanent={false} direction="top" opacity={0.9} className="custom-tooltip">
              {tooltipContent}
            </Tooltip>
          </CircleMarker>
        );
      })}
    </>
  );
};

const GeoLinksMap = () => {
  const { assetDetail } = useAssetStore();
  const { theme } = useTheme();

  // Generate mock data based on assetDetail
  const generateMapData = (): MapDataPoint[] => {
    if (!assetDetail) return [];
    
    const mapData: MapDataPoint[] = [];

    // Countries with their coordinates for mapping
    const countryCoords: Record<string, [number, number]> = {
      'United States': [37.0902, -95.7129],
      'United Kingdom': [55.3781, -3.4360],
      'Canada': [56.1304, -106.3468],
      'Australia': [-25.2744, 133.7751],
      'Germany': [51.1657, 10.4515],
      'France': [46.2276, 2.2137],
      'India': [20.5937, 78.9629],
      'Brazil': [-14.2350, -51.9253],
      'Japan': [36.2048, 138.2529],
      'China': [35.8617, 104.1954],
      'Russia': [61.5240, 105.3188],
      'South Africa': [-30.5595, 22.9375],
      'Mexico': [23.6345, -102.5528],
      'Spain': [40.4637, -3.7492],
      'Italy': [41.8719, 12.5674],
    };
    
    // Create data points based on detected links
    assetDetail.count.detected.forEach(platform => {
      const totalLinks = platform.link_count;
      const linkPerCountry = Math.max(1, Math.floor(totalLinks / 15)); // Distribute links across countries
      
      Object.entries(countryCoords).forEach(([country, [lat, lng]], idx) => {
        // Add some randomness to prevent perfect overlap
        const randomLat = lat + (Math.random() * 10 - 5);
        const randomLng = lng + (Math.random() * 10 - 5);
        
        mapData.push({
          lat: randomLat,
          lng: randomLng,
          count: linkPerCountry + Math.floor(Math.random() * 5),
          platform: platform.name,
          country
        });
      });
    });
    
    // If no data is generated, add fallback random data
    if (mapData.length === 0) {
      const platforms = ['YouTube', 'Facebook', 'Twitter', 'Instagram', 'TikTok'];
      
      for (let i = 0; i < 50; i++) {
        const randomLat = (Math.random() * 140) - 70;
        const randomLng = (Math.random() * 360) - 180;
        const randomPlatform = platforms[Math.floor(Math.random() * platforms.length)];
        
        mapData.push({
          lat: randomLat,
          lng: randomLng,
          count: Math.floor(Math.random() * 10) + 1,
          platform: randomPlatform,
          country: 'Unknown'
        });
      }
    }
    
    return mapData;
  };

  const mapData = generateMapData();
  
  if (!assetDetail || mapData.length === 0) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Globe className="h-5 w-5 mr-2" />
            Geographical Link Distribution
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-[400px]">
          <div className="text-center">
            <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground">No geographical data available for pirated links.</p>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Globe className="h-5 w-5 mr-2" />
          Geographical Link Distribution
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0 pt-2 h-[400px]">
        <MapContainer 
          center={[20, 0]} 
          zoom={2} 
          className={`h-full w-full rounded-b-lg ${theme === 'dark' ? 'map-tiles-dark' : ''}`}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClusteringLogic data={mapData} minZoom={2} />
        </MapContainer>
      </CardContent>
    </Card>
  );
};

export default GeoLinksMap;
