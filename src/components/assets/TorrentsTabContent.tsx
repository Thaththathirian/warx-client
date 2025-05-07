
import React, { useState, useEffect } from "react";
import { TabsContent } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Users, Network, Database } from "lucide-react";
import { useAssetStore } from "@/store/assetStore";
import LatestPeersTable from "./LatestPeersTable";
import ThreeJsStatCard from "./ThreeJsStatCard";
import SeederLeecher3DChart from "./SeederLeecher3DChart";
import IspDistributionApexChart from "./IspDistributionApexChart";
import GeographicDistributionChart from "./GeographicDistributionChart";

const TorrentsTabContent = () => {
  const { assetDetail } = useAssetStore();
  const [animateIn, setAnimateIn] = useState(false);

  useEffect(() => {
    // Trigger animations after component mounts
    const timer = setTimeout(() => {
      setAnimateIn(true);
    }, 300);

    return () => clearTimeout(timer);
  }, []);

  if (!assetDetail) return null;

  const hasTorrentData =
    !!assetDetail.torrent && Object.keys(assetDetail.torrent).length > 0;

  return (
    <TabsContent value="torrents" className="space-y-6 mt-6">
      {!hasTorrentData ? (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-center h-40">
              <p className="text-muted-foreground">
                No torrent data available for this asset.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Stat Cards with reduced height */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ThreeJsStatCard
              title="Total Peers"
              value={(assetDetail.torrent?.stats?.peer_count || 0).toString()}
              icon={<Users className="h-4 w-4" />}
              iconColor="#8b5cf6"
              animate={animateIn}
              delay={0}
            />
            <ThreeJsStatCard
              title="Unique IPs"
              value={(
                assetDetail.torrent?.stats?.unique_ip_count || 0
              ).toString()}
              icon={<Network className="h-4 w-4" />}
              iconColor="#0ea5e9"
              animate={animateIn}
              delay={0.5}
            />
            <ThreeJsStatCard
              title="Torrents"
              value={(
                assetDetail.torrent?.stats?.torrent_count || 0
              ).toString()}
              icon={<Database className="h-4 w-4" />}
              iconColor="#f97316"
              animate={animateIn}
              delay={1}
            />
          </div>

          {/* Charts Layout */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Seeder/Leecher Chart */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-medium mb-4">
                  Seeder/Leecher Distribution
                </h3>
                <SeederLeecher3DChart
                  seederCount={assetDetail.torrent?.stats?.seeder_count || 0}
                  leecherCount={assetDetail.torrent?.stats?.leecher_count || 0}
                />
              </CardContent>
            </Card>

            {/* ISP Distribution Chart - now using Polar Area */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-medium mb-4">ISP Distribution</h3>
                <IspDistributionApexChart ispData={assetDetail.torrent?.isp_stats || []} />
              </CardContent>
            </Card>
          </div>

          {/* Geographic Distribution Chart - with updated styling */}
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-medium mb-4">Geographic Distribution</h3>
              <GeographicDistributionChart
                countryStats={assetDetail.torrent?.country_stats || []}
              />
            </CardContent>
          </Card>

          {/* Latest Peers Table */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-1">
            <LatestPeersTable />
          </div>
        </>
      )}
    </TabsContent>
  );
};

export default TorrentsTabContent;
