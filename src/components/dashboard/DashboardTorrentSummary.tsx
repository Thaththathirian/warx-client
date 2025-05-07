
import React, { useMemo, useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Network, Database } from "lucide-react";
import { useAssetStore } from "@/store/assetStore";
import ThreeJsStatCard from "../assets/ThreeJsStatCard";
import SeederLeecher3DChart from "../assets/SeederLeecher3DChart";
import IspDistributionPieChart from "../assets/IspDistributionPieChart";
import GeographicDistributionChart from "../assets/GeographicDistributionChart";

const DashboardTorrentSummary = () => {
  const { assets } = useAssetStore();
  const [animateIn, setAnimateIn] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimateIn(true);
    }, 300);

    return () => clearTimeout(timer);
  }, []);

  // Calculate aggregated torrent data from all assets
  const aggregatedTorrentData = useMemo(() => {
    if (!assets || assets.length === 0) {
      return {
        peerCount: 0,
        uniqueIpCount: 0,
        torrentCount: 0,
        seederCount: 0,
        leecherCount: 0,
        ispStats: [],
        countryStats: [],
        hasTorrentData: false
      };
    }

    // Initialize aggregate data
    let peerCount = 0;
    let uniqueIpCount = 0;
    let torrentCount = 0;
    let seederCount = 0;
    let leecherCount = 0;
    const ispMap = new Map();
    const countryMap = new Map();
    let hasTorrentData = false;

    // Process each asset
    assets.forEach(asset => {
      if (asset._detail?.torrent && Object.keys(asset._detail.torrent).length > 0) {
        hasTorrentData = true;
        const torrentData = asset._detail.torrent;
        
        // Aggregate stats
        peerCount += torrentData.stats?.peer_count || 0;
        uniqueIpCount += torrentData.stats?.unique_ip_count || 0;
        torrentCount += torrentData.stats?.torrent_count || 0;
        seederCount += torrentData.stats?.seeder_count || 0;
        leecherCount += torrentData.stats?.leecher_count || 0;
        
        // Aggregate ISP data
        if (torrentData.isp_stats && torrentData.isp_stats.length > 0) {
          torrentData.isp_stats.forEach(isp => {
            const currentTotal = ispMap.get(isp.isp) || 0;
            ispMap.set(isp.isp, currentTotal + isp.total);
          });
        }
        
        // Aggregate country data
        if (torrentData.country_stats && torrentData.country_stats.length > 0) {
          torrentData.country_stats.forEach(country => {
            const existing = countryMap.get(country.country_code);
            if (existing) {
              existing.seeders += country.seeders || 0;
              existing.leechers += country.leechers || 0;
              existing.total += country.total || 0;
            } else {
              countryMap.set(country.country_code, {
                country: country.country,
                country_code: country.country_code,
                seeders: country.seeders || 0,
                leechers: country.leechers || 0,
                total: country.total || 0
              });
            }
          });
        }
      }
    });
    
    // Convert map data to arrays
    const ispStats = Array.from(ispMap, ([isp, total]) => ({ isp, total }));
    const countryStats = Array.from(countryMap.values());
    
    return {
      peerCount,
      uniqueIpCount,
      torrentCount,
      seederCount,
      leecherCount,
      ispStats,
      countryStats,
      hasTorrentData
    };
  }, [assets]);

  if (!aggregatedTorrentData.hasTorrentData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Torrent Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-40">
            <p className="text-muted-foreground">No torrent data available across any assets.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Torrent Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ThreeJsStatCard
              title="Total Peers"
              value={aggregatedTorrentData.peerCount.toString()}
              icon={<Users className="h-4 w-4" />}
              iconColor="#8b5cf6"
              animate={animateIn}
              delay={0}
            />
            <ThreeJsStatCard
              title="Unique IPs"
              value={aggregatedTorrentData.uniqueIpCount.toString()}
              icon={<Network className="h-4 w-4" />}
              iconColor="#0ea5e9"
              animate={animateIn}
              delay={0.5}
            />
            <ThreeJsStatCard
              title="Torrents"
              value={aggregatedTorrentData.torrentCount.toString()}
              icon={<Database className="h-4 w-4" />}
              iconColor="#f97316"
              animate={animateIn}
              delay={1}
            />
          </div>
        </CardContent>
      </Card>

      {/* Charts Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Seeder/Leecher Chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Seeder/Leecher Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <SeederLeecher3DChart
              seederCount={aggregatedTorrentData.seederCount}
              leecherCount={aggregatedTorrentData.leecherCount}
            />
          </CardContent>
        </Card>

        {/* ISP Distribution Chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">ISP Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <IspDistributionPieChart ispData={aggregatedTorrentData.ispStats} />
          </CardContent>
        </Card>
      </div>

      {/* Geographic Distribution Chart */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Geographic Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[400px]">
            <GeographicDistributionChart
              countryStats={aggregatedTorrentData.countryStats}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardTorrentSummary;
