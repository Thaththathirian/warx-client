
import { useEffect, useState, useMemo } from "react";
import { Asset } from "@/store/assetStore";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Activity, Shield, Check } from "lucide-react";
import AssetPreview from "./AssetPreview";
import { useIsMobile } from "@/hooks/use-mobile";
import AssetProgressBar from "@/components/common/AssetProgressBar";

interface AssetHeaderProps {
  asset: Asset;
  onBack: () => void;
  assetDetail: any;
  calculateProgress: () => number;
}

export function AssetHeader({
  asset,
  onBack,
  assetDetail,
  calculateProgress,
}: AssetHeaderProps) {
  // Use local state to track the progress value
  const [progressValue, setProgressValue] = useState(0);
  const isMobile = useIsMobile();

  // Calculate and update progress when assetDetail changes
  useEffect(() => {
    if (assetDetail?.asset) {
      try {
        const calculatedProgress = calculateProgress();

        // Ensure the result is a valid number
        if (isNaN(calculatedProgress)) {
          console.error("Invalid progress value (NaN)");
          setProgressValue(0);
        } else {
          // Make sure progress is between 0-100
          const clampedProgress = Math.min(
            Math.max(calculatedProgress, 0),
            100
          );
          setProgressValue(clampedProgress);
        }
      } catch (error) {
        console.error("Error setting progress value:", error);
        setProgressValue(0);
      }
    }
  }, [assetDetail, calculateProgress]);

  // Memoize project details to prevent unnecessary re-renders
  const projectDetails = useMemo(() => {
    if (!assetDetail?.asset) return null;
    
    return (
      <div className="space-y-3 mb-3 sm:mb-0">
        <div className="text-sm grid gap-3">
          <div>
            <span className="text-gray-300 font-medium mr-2">Start Date:</span>
            <span className="text-white">
              {new Date(assetDetail.asset.start_date).toLocaleDateString()}
            </span>
          </div>
          <div>
            <span className="text-gray-300 font-medium mr-2">End Date:</span>
            <span className="text-white">
              {new Date(assetDetail.asset.end_date).toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>
    );
  }, [assetDetail]);

  // Add a check to see if assetDetail and assetDetail.asset exist
  if (!assetDetail || !assetDetail.asset) {
    // Return a loading state or simplified header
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
          <Badge variant="outline">
            {asset?.status || "loading"}
          </Badge>
        </div>

        <Card className="mb-6">
          <CardContent className="p-4 flex items-center justify-center">
            <div className="py-6 text-center text-muted-foreground">
              Loading asset details...
            </div>
          </CardContent>
        </Card>
      </>
    );
  }

  const imageSrc = assetDetail.asset.image;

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
        <Badge variant={asset.status === "active" ? "success" : "outline"}>
          {asset.status}
        </Badge>
      </div>

      <Card className="mb-6 overflow-hidden">
        <CardContent className="p-0 relative">
          {/* Background image layer with darker overlay */}
          <div className="absolute inset-0 w-full h-full opacity-30 bg-black">
            {imageSrc ? (
              <img 
                src={imageSrc}
                alt={assetDetail.asset.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900"></div>
            )}
            {/* Darker overlay for better text visibility */}
            <div className="absolute inset-0 bg-black opacity-75"></div>
          </div>

          {/* Content layer */}
          <div className="relative z-10 p-4 md:p-6">
            <div className="grid grid-cols-1 gap-4">
              {/* Asset details section */}
              <div className="flex flex-col">
                <div className="flex-1 text-white">
                  <h2 className="text-xl font-semibold mb-3 text-white">
                    {assetDetail.asset.name}
                  </h2>
                  <p className="mt-2 mb-4 text-white">
                    {assetDetail.asset.description}
                  </p>

                  {/* Project details with increased spacing */}
                  <div className="mt-4 space-y-4">
                    {projectDetails}

                    {/* Progress Bar */}
                    <div className="w-full pt-2">
                      <AssetProgressBar 
                        value={progressValue}
                        animated={true}
                        showPercentage={true}
                        startDate={assetDetail.asset.start_date}
                        endDate={assetDetail.asset.end_date}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
