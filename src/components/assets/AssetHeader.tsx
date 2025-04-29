
import { useState } from 'react';
import { Asset } from '@/store/assetStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft } from 'lucide-react';
import CircularProgressCountUp from '@/components/common/CircularProgressCountUp';
import AssetPreview from './AssetPreview';

interface AssetHeaderProps {
  asset: Asset;
  onBack: () => void;
  assetDetail: any; // Using any type to avoid duplicating the entire type structure
  calculateProgress: () => number;
}

export function AssetHeader({ asset, onBack, assetDetail, calculateProgress }: AssetHeaderProps) {
  const progressValue = calculateProgress();
  
  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onBack}
          className="flex items-center"
        >
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back to all assets
        </Button>
        <Badge variant={asset.status === 'active' ? 'success' : 'outline'}>
          {asset.status}
        </Badge>
      </div>

      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            {/* Asset details (left side) */}
            <div className="md:col-span-8 space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold">{assetDetail.asset.name}</h2>
                  <div className="text-sm text-muted-foreground">
                    Project ID: {assetDetail.asset.project_id}
                  </div>
                </div>
                <p className="text-gray-600 dark:text-gray-300 mt-2">{assetDetail.asset.description}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Start Date:</span>
                  <p>{new Date(assetDetail.asset.start_date).toLocaleDateString()}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">End Date:</span>
                  <p>{new Date(assetDetail.asset.end_date).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
            
            {/* Timeline progress (center) */}
            <div className="md:col-span-1 flex justify-center">
              <CircularProgressCountUp value={progressValue} size="md" />
            </div>
            
            {/* Asset preview (right side) */}
            <div className="md:col-span-3 h-36 md:h-full">
              {assetDetail.asset.image ? (
                <AssetPreview 
                  imageSrc={assetDetail.asset.image}
                  assetName={assetDetail.asset.name}
                />
              ) : null}
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
