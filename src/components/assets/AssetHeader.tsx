import { useEffect, useState, useMemo, useRef } from "react";
import { Asset } from "@/store/assetStore";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft } from "lucide-react";
import CircularProgressCountUp from "@/components/common/CircularProgressCountUp";
import AssetPreview from "./AssetPreview";
import { useIsMobile } from "@/hooks/use-mobile";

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
  const progressCalculated = useRef(false);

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
          console.log("Progress calculated and setting in state:", clampedProgress);
          setProgressValue(clampedProgress);
        }
      } catch (error) {
        console.error("Error setting progress value:", error);
        setProgressValue(0);
      }
    }
  }, [assetDetail, calculateProgress]);

  // Reset calculation flag when asset changes
  useEffect(() => {
    if (!assetDetail?.asset || assetDetail?.asset?.id !== asset?.id) {
      progressCalculated.current = false;
    }
  }, [assetDetail, asset]);

  // Memoize project details to prevent unnecessary re-renders
  const projectDetails = useMemo(() => {
    if (!assetDetail?.asset) return null;
    
    return (
      <div className="space-y-2 mb-3 sm:mb-0">
        <div className="text-muted-foreground">
          Project ID: {assetDetail.asset.project_id}
        </div>

        <div className="text-sm">
          <div>
            <span className="text-muted-foreground">Start Date: </span>
            <span>
              {new Date(assetDetail.asset.start_date).toLocaleDateString()}
            </span>
          </div>
          <div>
            <span className="text-muted-foreground">End Date: </span>
            <span>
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

      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Left column - Asset details */}
            <div className="md:col-span-8 flex flex-col">
              <div className="flex-1">
                <h2 className="text-xl font-semibold">
                  {assetDetail.asset.name}
                </h2>
                <p className="mt-2">{assetDetail.asset.description}</p>

                {/* Responsive container for project info and progress indicator */}
                <div className="mt-4 flex sm:flex-row sm:items-center justify-between">
                  {/* Project details column */}
                  {projectDetails}

                  {/* Progress circle in its own column */}
                  <div className="flex justify-start sm:justify-end">
                    <CircularProgressCountUp
                      value={progressValue}
                      size={isMobile ? "sm" : "md"}
                      showLabel={true}
                      className={`${
                        isMobile ? "max-w-[90px]" : "max-w-[180px]"
                      } transition-all duration-300`}
                    />
                  </div>
                  {/* Debug info (remove in production) */}
                  <div className="hidden">
                    Progress Value: {progressValue}
                  </div>
                </div>
              </div>
            </div>

            {/* Right column - Asset preview */}
            <div className="md:col-span-4 h-full md:h-full flex items-center justify-center">
              {assetDetail.asset.image && (
                <div className="w-full h-full flex items-center justify-center">
                  <AssetPreview
                    imageSrc={assetDetail.asset.image}
                    assetName={assetDetail.asset.name}
                  />
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}