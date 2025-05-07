
import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Image, Calendar } from 'lucide-react';
import NoImageFallback from '@/components/common/NoImageFallback';
import { format } from 'date-fns';

interface AssetPreviewProps {
  imageSrc: string;
  assetName: string;
  className?: string;
  fullHeight?: boolean;
  startDate?: string | Date;
  endDate?: string | Date;
}

const AssetPreview = ({ 
  imageSrc, 
  assetName, 
  className = '', 
  fullHeight = false,
  startDate,
  endDate
}: AssetPreviewProps) => {
  
  // Format dates to the required format
  const formattedStartDate = startDate ? 
    format(new Date(startDate), '[dd MMM yyyy]') : 
    null;
    
  const formattedEndDate = endDate ? 
    format(new Date(endDate), '[dd MMM yyyy]') : 
    null;
    
  return (
    <Card className={`overflow-hidden ${fullHeight ? 'h-full' : ''} ${className}`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Image className="mr-2 h-5 w-5" />
            <h3 className="text-lg font-semibold">Asset Preview</h3>
          </div>
          
          {(formattedStartDate || formattedEndDate) && (
            <div className="flex items-center text-xs text-muted-foreground">
              <Calendar className="mr-1 h-3.5 w-3.5" />
              <span>
                {formattedStartDate && (
                  <span>{formattedStartDate}</span>
                )}
                {formattedStartDate && formattedEndDate && (
                  <span> - </span>
                )}
                {formattedEndDate && (
                  <span>{formattedEndDate}</span>
                )}
              </span>
            </div>
          )}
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
