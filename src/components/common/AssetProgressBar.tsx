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
  
  // Format dates in DD Mmm YYYY format
  const formatDate = (dateString?: string): string => {
    if (!dateString) return '';
    
    try {
      const date = new Date(dateString);
      
      // Check if date is valid
      if (isNaN(date.getTime())) return '';
      
      // Format as DD Mmm YYYY (e.g., 15 Apr 2023)
      const day = date.getDate().toString().padStart(2, '0');
      
      // Get short month name (Jan, Feb, Mar, etc.)
      const month = date.toLocaleString('en-US', { month: 'short' });
      
      const year = date.getFullYear();
      
      return `${day} ${month} ${year}`;
    } catch (error) {
      console.error('Error formatting date:', error);
      return '';
    }
  };

  const formattedStartDate = formatDate(startDate);
  const formattedEndDate = formatDate(endDate);

  return (
    <div className={`w-full space-y-3 ${className}`}>
      <div className="relative">
        <Progress 
          value={safeValue}
          className={`h-3 ${animated ? 'progress-animated' : ''} bg-muted/20`}
        />
        
        {showPercentage && (
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-xs font-semibold text-white bg-black/50 px-2 py-0.5 rounded-full">
            {Math.round(safeValue)}%
          </div>
        )}
      </div>
      
      {/* Date labels with formatted dates */}
      {(formattedStartDate || formattedEndDate) && (
        <div className="flex justify-between text-xs text-white pt-1">
          {formattedStartDate && <div>{formattedStartDate}</div>}
          {formattedEndDate && <div>{formattedEndDate}</div>}
        </div>
      )}
      
      <style>{`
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
            rgba(255, 255, 255, 0.2),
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
      `}</style>
    </div>
  );
};

export default AssetProgressBar;