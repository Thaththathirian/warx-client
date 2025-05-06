import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAssetStore } from '@/store/assetStore';
import { FileText, Link, Search, ShieldCheck, Trash2 } from 'lucide-react';
import { getPlatformIcon } from '../common/PlatformIcons';

const PiratedLinksTable = () => {
  const { assetDetail } = useAssetStore();

  if (!assetDetail) {
    return null;
  }

  // Group data by platform for consolidated view
  const platformMap = new Map();
  
  // Process detected links
  assetDetail.count.detected.forEach(item => {
    if (!platformMap.has(item.name)) {
      platformMap.set(item.name, {
        name: item.name,
        color_code: item.color_code,
        icon: item.icon,
        detected: item.link_count,
        enforced: 0,
        removed: 0
      });
    } else {
      const platform = platformMap.get(item.name);
      platform.detected = item.link_count;
    }
  });
  
  // Process enforced links
  assetDetail.count.enforced.forEach(item => {
    if (!platformMap.has(item.name)) {
      platformMap.set(item.name, {
        name: item.name,
        color_code: item.color_code,
        icon: item.icon,
        detected: 0,
        enforced: item.link_count,
        removed: 0
      });
    } else {
      const platform = platformMap.get(item.name);
      platform.enforced = item.link_count;
    }
  });
  
  // Process removed links
  assetDetail.count.removed.forEach(item => {
    if (!platformMap.has(item.name)) {
      platformMap.set(item.name, {
        name: item.name,
        color_code: item.color_code,
        icon: item.icon,
        detected: 0,
        enforced: 0,
        removed: item.link_count
      });
    } else {
      const platform = platformMap.get(item.name);
      platform.removed = item.link_count;
    }
  });
  
  const consolidatedPlatforms = Array.from(platformMap.values());
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Link className="h-5 w-5 mr-2" />
          Pirated Content Distribution
        </CardTitle>
      </CardHeader>
      <CardContent>
        {consolidatedPlatforms.length === 0 ? (
          <div className="flex justify-center items-center p-6">
            <p className="text-muted-foreground">No pirated links data available</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Platform</TableHead>
                <TableHead className="text-right">
                  {/* Desktop view - text labels */}
                  <span className="hidden md:inline">Detected/Enforced/Removed</span>
                  {/* Mobile view - icons */}
                  <div className="md:hidden flex items-center justify-end space-x-3">
                    <Search className="h-4 w-4 text-blue-500" />
                    <ShieldCheck className="h-4 w-4 text-green-500" />
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </div>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {consolidatedPlatforms.map((platform, index) => (
                <TableRow key={`${platform.name}-${index}`}>
                  <TableCell className="font-medium">
                    <div className="flex items-center">
                      {platform.icon ? (
                        <img src={platform.icon} alt={platform.name} className="h-4 w-4 mr-2" />
                      ) : (
                        <div className="h-4 w-4 mr-2" style={{ color: platform.color_code }}>
                          {getPlatformIcon(platform.name)}
                        </div>
                      )}
                      {platform.name}
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-bold">
                    <span className="text-blue-500">{platform.detected}</span>
                    <span className="mx-1">/</span>
                    <span className="text-green-500">{platform.enforced}</span>
                    <span className="mx-1">/</span>
                    <span className="text-red-500">{platform.removed}</span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};

export default PiratedLinksTable;