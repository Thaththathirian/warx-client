
import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Image } from 'lucide-react';
import NoImageFallback from '@/components/common/NoImageFallback';

interface AssetPreviewProps {
  imageSrc: string;
  assetName: string;
  className?: string;
  fullHeight?: boolean;
}

const AssetPreview = ({ imageSrc, assetName, className = '', fullHeight = false }: AssetPreviewProps) => {
  return (
    <Card className={`overflow-hidden ${fullHeight ? 'h-full' : ''} ${className}`}>
      <CardHeader className="pb-2">
        <div className="flex items-center">
          <Image className="mr-2 h-5 w-5" />
          <h3 className="text-lg font-semibold">Asset Preview</h3>
        </div>
      </CardHeader>
      <CardContent>
        <div className="w-full h-full bg-gray-100 dark:bg-gray-800 rounded-xl overflow-hidden flex items-center justify-center p-2">
          {imageSrc ? (
            <div className="w-full h-full flex items-center justify-center relative">
              {/* Slightly darker overlay for better text contrast */}
              <div className="absolute inset-0 w-full h-full bg-black opacity-70"></div>
              <img 
                src={imageSrc} 
                alt={assetName}
                className="w-full h-full max-h-[500px] object-contain rounded-lg z-10"
                loading="lazy"
              />
            </div>
          ) : (
            <NoImageFallback className="py-12 h-[500px]" />
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default AssetPreview;
