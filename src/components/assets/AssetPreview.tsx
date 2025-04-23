
import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Image } from 'lucide-react';
import NoImageFallback from '@/components/common/NoImageFallback';

interface AssetPreviewProps {
  imageSrc: string;
  assetName: string;
}

const AssetPreview = ({ imageSrc, assetName }: AssetPreviewProps) => {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex items-center">
          <Image className="mr-2 h-5 w-5" />
          <h3 className="text-lg font-semibold">Asset Preview</h3>
        </div>
      </CardHeader>
      <CardContent>
        <div className="w-full aspect-[4/3] bg-gray-100 dark:bg-gray-800 rounded-xl overflow-hidden min-h-[240px] flex items-center justify-center">
          {imageSrc ? (
            <img 
              src={imageSrc} 
              alt={assetName}
              className="w-full h-full object-contain rounded-lg bg-white dark:bg-gray-900 transition-all duration-200"
              loading="lazy"
            />
          ) : (
            <NoImageFallback className="py-5" />
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default AssetPreview;
