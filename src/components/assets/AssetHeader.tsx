
import { useEffect, useState } from "react";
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

  // Calculate progress when component mounts or when assetDetail changes
  useEffect(() => {
    if (assetDetail?.asset) {
      try {
        const calculatedProgress = calculateProgress();

        console.log("Progress calculation in AssetHeader:", {
          calculatedValue: calculatedProgress,
          isNaN: isNaN(calculatedProgress),
          assetData: {
            startDate: assetDetail.asset.start_date,
            endDate: assetDetail.asset.end_date,
            current: new Date().toISOString(),
          },
        });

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
                  <div className="space-y-2 mb-3 sm:mb-0">
                    <div className="text-muted-foreground">
                      Project ID: {assetDetail.asset.project_id}
                    </div>

                    <div className="text-sm">
                      <div>
                        <span className="text-muted-foreground">
                          Start Date:{" "}
                        </span>
                        <span>
                          {new Date(
                            assetDetail.asset.start_date
                          ).toLocaleDateString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">
                          End Date:{" "}
                        </span>
                        <span>
                          {new Date(
                            assetDetail.asset.end_date
                          ).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Progress circle in its own column */}
                  <div className="flex justify-start sm:justify-end">
                    <CircularProgressCountUp
                      value={progressValue}
                      size={isMobile ? "sm" : "md"}
                      className={`${
                        isMobile ? "max-w-[90px]" : "max-w-[110px]"
                      } transition-all duration-300`}
                    />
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
