
import React from 'react';
import { Progress } from "@/components/ui/progress";

interface AssetProgressBarProps {
  value: number;
  animated?: boolean;
  showPercentage?: boolean;
  className?: string;
  startDate?: string;
  endDate?: string;
}

const AssetProgressBar: React.FC<AssetProgressBarProps> = ({ 
  value, 
  animated = true, 
  showPercentage = true,
  className = '',
  startDate,
  endDate
}) => {
  // Ensure we have a valid number
  const safeValue = isNaN(value) ? 0 : Math.min(Math.max(value, 0), 100);
  
  return (
    <div className={`w-full space-y-2 ${className}`}>
      <div className="relative">
        <Progress 
          value={safeValue} 
          className={`h-2.5 ${animated ? 'progress-animated' : ''} bg-muted/30`}
        />
        
        {showPercentage && (
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-xs font-semibold text-white bg-black/50 px-2 py-0.5 rounded-full">
            {Math.round(safeValue)}%
          </div>
        )}
      </div>
      
      {/* Date labels */}
      {(startDate || endDate) && (
        <div className="flex justify-between text-xs text-muted-foreground pt-1">
          {startDate && <div>{new Date(startDate).toLocaleDateString()}</div>}
          {endDate && <div>{new Date(endDate).toLocaleDateString()}</div>}
        </div>
      )}

      <style>
        {`
        .progress-animated::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(
            to right,
            transparent,
            rgba(255, 255, 255, 0.3),
            transparent
          );
          animation: shimmer 2s infinite;
        }
        
        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
        `}
      </style>
    </div>
  );
};

export default AssetProgressBar;
