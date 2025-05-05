import React, { useEffect, useState } from "react";
import { useAssetStore } from "@/store/assetStore";
import { PLATFORMS, getPlatformIcon } from "../common/PlatformIcons";
import { Skeleton } from "@/components/ui/skeleton";

// Define types for platform data
interface PlatformData {
  name: string;
  color_code: string;
  link_count: number;
  startAngle?: number;
  endAngle?: number;
  percentage?: number;
}

const PlatformDonutChart = () => {
  const { assets } = useAssetStore();
  const [platformData, setPlatformData] = useState<PlatformData[]>([]);
  const [activeSegment, setActiveSegment] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [tooltip, setTooltip] = useState<{visible: boolean, content: string, x: number, y: number}>({
    visible: false,
    content: '',
    x: 0,
    y: 0
  });
  
  // Function to sanitize platform names and remove any HTML tags
  const sanitizePlatformName = (name: string): string => {
    if (!name) return '';
    // Replace any HTML tags with their text content
    return name.replace(/<[^>]*>([^<]*)<\/[^>]*>/g, '$1');
  };
  
  // Calculate segments for the donut chart
  const total = platformData.reduce((sum, platform) => sum + platform.link_count, 0);
  
  let currentAngle = 0;
  const segments = platformData.map((platform, index) => {
    const percentage = platform.link_count / total;
    const startAngle = currentAngle;
    const endAngle = currentAngle + percentage * 2 * Math.PI;
    currentAngle = endAngle;
    
    return {
      ...platform,
      startAngle,
      endAngle,
      percentage
    };
  });
  
  useEffect(() => {
    if (!assets || assets.length === 0) {
      setIsLoading(false);
      return;
    }
    
    // Calculate platform summary with optimized performance
    const calculatePlatformData = () => {
      setIsLoading(true);
      
      // Use only assets that already have details loaded
      const assetsWithDetails = assets.filter(asset => asset._detail);
      
      if (assetsWithDetails.length === 0) {
        setPlatformData([]);
        setIsLoading(false);
        return;
      }
      
      const platformCounts: Record<string, { count: number, color_code: string }> = {};
      
      // Process all assets at once to reduce rendering cycles
      assetsWithDetails.forEach(asset => {
        const assetDetail = asset._detail;
        if (!assetDetail?.count?.detected) return;
        
        // Only process top detected platforms for performance
        const topPlatforms = assetDetail.count.detected.slice(0, 8);
        topPlatforms.forEach((platform: any) => {
          if (!platformCounts[platform.name]) {
            platformCounts[platform.name] = { 
              count: 0, 
              color_code: platform.color_code || PLATFORMS[platform.name]?.color || '#999999'
            };
          }
          platformCounts[platform.name].count += platform.link_count;
        });
      });
      
      // Convert to array format and sort by count
      const summary = Object.entries(platformCounts)
        .map(([name, data]) => ({
          name: sanitizePlatformName(name), // Sanitize name to remove HTML tags
          color_code: data.color_code,
          link_count: data.count
        }))
        .sort((a, b) => b.link_count - a.link_count)
        .slice(0, 6); // Limit to top 6 platforms for better visualization
      
      setPlatformData(summary);
      setIsLoading(false);
    };
    
    // Use requestAnimationFrame to defer processing after the main UI renders
    requestAnimationFrame(() => calculatePlatformData());
  }, [assets]);

  // SVG properties
  const size = 350;
  const centerX = size / 2;
  const centerY = size / 2;
  const outerRadius = size * 0.4;
  const innerRadius = outerRadius * 0.6;
  
  // Calculate path for a donut segment
  const createSegmentPath = (segment: PlatformData): string => {
    const startX = centerX + Math.cos(segment.startAngle!) * outerRadius;
    const startY = centerY + Math.sin(segment.startAngle!) * outerRadius;
    const endX = centerX + Math.cos(segment.endAngle!) * outerRadius;
    const endY = centerY + Math.sin(segment.endAngle!) * outerRadius;
    
    const innerStartX = centerX + Math.cos(segment.startAngle!) * innerRadius;
    const innerStartY = centerY + Math.sin(segment.startAngle!) * innerRadius;
    const innerEndX = centerX + Math.cos(segment.endAngle!) * innerRadius;
    const innerEndY = centerY + Math.sin(segment.endAngle!) * innerRadius;
    
    const largeArcFlag = segment.percentage! > 0.5 ? 1 : 0;
    
    return [
      `M ${startX} ${startY}`, // Move to outer start point
      `A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${endX} ${endY}`, // Outer arc
      `L ${innerEndX} ${innerEndY}`, // Line to inner end point
      `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${innerStartX} ${innerStartY}`, // Inner arc
      "Z" // Close path
    ].join(" ");
  };
  
  // Handle mouse movement for tooltip positioning
  const handleMouseMove = (e: React.MouseEvent, segment: PlatformData) => {
    setTooltip({
      visible: true,
      content: `${segment.name}: ${segment.link_count}`,
      x: e.clientX,
      y: e.clientY
    });
  };
  
  const handleMouseLeave = () => {
    setTooltip({
      ...tooltip,
      visible: false
    });
  };
  
  // We're removing this function since we're no longer truncating text
  // to ensure full platform names are visible in legends and center display

  if (isLoading) {
    return (
      <div>
        <div className="font-semibold text-base mb-3">Platform Distribution</div>
        <div className="flex justify-center">
          <Skeleton className="h-80 w-80 rounded-full" />
        </div>
      </div>
    );
  }

  if (platformData.length === 0) {
    return <div className="text-center py-4 text-gray-500">No platform data available</div>;
  }

  return (
    <div className="w-full">
      <div className="font-semibold text-base mb-3">Platform Distribution</div>
      <div className="flex flex-col items-center">
        {/* Tooltip */}
        {tooltip.visible && (
          <div 
            className="fixed bg-black text-white px-2 py-1 rounded text-sm z-50 pointer-events-none"
            style={{ 
              left: `${tooltip.x + 10}px`, 
              top: `${tooltip.y - 20}px`,
              transform: 'translate(-50%, -100%)'
            }}
          >
            {tooltip.content}
          </div>
        )}
        
        <div className="relative">
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
            {/* Segments */}
            {segments.map((segment, index) => {
              const path = createSegmentPath(segment);
              
              return (
                <path
                  key={index}
                  d={path}
                  fill={segment.color_code}
                  stroke="#fff"
                  strokeWidth="1"
                  onMouseEnter={() => setActiveSegment(index)}
                  onMouseLeave={() => {
                    setActiveSegment(null);
                    handleMouseLeave();
                  }}
                  onMouseMove={(e) => handleMouseMove(e, segment)}
                  className="transition-all duration-200 cursor-pointer"
                  style={{
                    opacity: activeSegment === null || activeSegment === index ? 1 : 0.7,
                    transform: activeSegment === index ? 'scale(1.03)' : 'scale(1)',
                    transformOrigin: `${centerX}px ${centerY}px`
                  }}
                />
              );
            })}
            
            {/* Center hole with static content */}
            <circle cx={centerX} cy={centerY} r={innerRadius} fill="white" />
            
            {/* Static center content */}
            <g>
              <text
                x={centerX}
                y={centerY - 15}
                textAnchor="middle"
                fontSize="14"
                fontWeight="500"
                fill="#333"
              >
                Total Links
              </text>
              <text
                x={centerX}
                y={centerY + 20}
                textAnchor="middle"
                fontSize="20"
                fontWeight="600"
                fill="#333"
              >
                {total}
              </text>
            </g>
          </svg>
        </div>
        
        {/* Legend - Horizontal layout with flex-wrap to prevent clipping */}
        <div className="flex flex-wrap justify-center gap-4 mt-4 px-2 w-full">
          {platformData.map((platform, index) => (
            <div 
              key={index} 
              className="flex items-center space-x-2 cursor-pointer py-1"
              onMouseEnter={() => setActiveSegment(index)}
              onMouseLeave={() => {
                setActiveSegment(null);
                handleMouseLeave();
              }}
              onMouseMove={(e) => handleMouseMove(e, platform)}
              title={`${platform.name}: ${platform.link_count} links`}
            >
              <div 
                className="w-3 h-3 rounded-full flex-shrink-0" 
                style={{ backgroundColor: platform.color_code }}
              />
              <div className="text-sm whitespace-nowrap">
                {platform.name} - {platform.link_count}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PlatformDonutChart;