import React from "react";
import { TabsContent } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Users, Network, Database } from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
// import AssetMap from './AssetMap';
import TorrentClientBarChart from "./TorrentClientBarChart";
import IspDistributionChart from "./IspDistributionChart";
import TorrentClientChart from "./TorrentClientChart";
// import PaginatedLatestPeersTable from './PaginatedLatestPeersTable';
import { useAssetStore } from "@/store/assetStore";
import RadialProgressChart from "./RadialProgressChart";
import LatestPeersTable from "./LatestPeersTable";

const TorrentsTabContent = () => {
  const { assetDetail } = useAssetStore();

  if (!assetDetail) return null;

  const hasTorrentData =
    !!assetDetail.torrent && Object.keys(assetDetail.torrent).length > 0;

  // Prepare ISP data
  const ispData = assetDetail.torrent?.isp_stats
    ? assetDetail.torrent.isp_stats.slice(0, 5).map((item) => ({
        name: item.isp,
        value: item.total,
      }))
    : [];

  // Calculate seeder percentage for the progress chart
  const seederPercentage =
    assetDetail.torrent?.stats?.peer_count &&
    assetDetail.torrent.stats.peer_count > 0
      ? Math.round(
          (assetDetail.torrent.stats.seeder_count /
            assetDetail.torrent.stats.peer_count) *
            100
        )
      : 0;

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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard
              title="Total Peers"
              value={(assetDetail.torrent?.stats?.peer_count || 0).toString()}
              icon={<Users className="h-4 w-4" />}
              delay={0}
            />
            <StatCard
              title="Unique IPs"
              value={(
                assetDetail.torrent?.stats?.unique_ip_count || 0
              ).toString()}
              icon={<Network className="h-4 w-4" />}
              delay={1}
            />
            <StatCard
              title="Torrents"
              value={(
                assetDetail.torrent?.stats?.torrent_count || 0
              ).toString()}
              icon={<Database className="h-4 w-4" />}
              delay={2}
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 lg:min-h-[350px]">
            <Card className="flex items-center justify-center">
              <CardContent className="w-full p-6">
                <h3 className="text-lg font-medium text-center mb-4">
                  Seeder Distribution
                </h3>
                <RadialProgressChart
                  progress={seederPercentage}
                  label="Seeders"
                />
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 lg:min-h-[350px]">
            <div className="h-[350px]">
              <IspDistributionChart ispData={ispData} />
            </div>
            <div className="h-[350px]">
              <TorrentClientChart />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-1">
            {/* <PaginatedLatestPeersTable /> */}
            <LatestPeersTable />
          </div>
        </>
      )}
    </TabsContent>
  );
};

export default TorrentsTabContent;
