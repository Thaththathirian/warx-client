
import React, { useState, useEffect } from 'react';
import CountUp, { CountUpProps } from 'react-countup';

interface CountUpOnUpdateArgs {
  frameVal: number;
  update: boolean;
}

type OnUpdateArgs = {
  start: number;
  end: number;
  progress: number;
  frameVal: number;
  [key: string]: number;
};

interface CircularProgressCountUpProps {
  value: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
  progressColor?: string;
}

const CircularProgressCountUp: React.FC<CircularProgressCountUpProps> = ({
  value,
  size = 'md',
  showLabel = true,
  className = '',
  progressColor = 'text-primary',
}) => {
  const [progress, setProgress] = useState(0);
  
  // Ensure the value is a valid number
  const safeValue = isNaN(value) ? 0 : Math.min(Math.max(value, 0), 100);

  // Size variants
  const sizeClasses = {
    sm: 'w-16 h-16 text-sm',
    md: 'w-24 h-24 text-lg',
    lg: 'w-32 h-32 text-xl',
  };

  // Handle the CountUp onUpdate
  const handleUpdate = (args: number | OnUpdateArgs) => {
    let newValue: number;
    
    if (typeof args === 'number') {
      // Direct number value
      newValue = args;
    } else if (typeof args === 'object' && args !== null) {
      // Object with frameVal property (OnUpdateArgs)
      if ('frameVal' in args) {
        newValue = args.frameVal;
      } else if ('progress' in args) {
        // Calculate based on progress if frameVal is not available
        newValue = args.progress * safeValue;
      } else {
        return; // Unable to determine value, exit
      }
    } else {
      return; // Invalid args type, exit
    }

    // Update state with the numeric value
    setProgress(Number(newValue));
  };

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div className={`relative flex items-center justify-center ${sizeClasses[size]}`}>
        {/* Progress ring background */}
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            strokeWidth="6"
            className="text-muted-foreground/10 stroke-current"
          />
          
          {/* Progress ring foreground - using direct values to avoid NaN errors */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={283} // 2 * π * 45
            strokeDashoffset={283 - (283 * progress) / 100} // Calculate offset based on progress
            className={`${progressColor} stroke-current transform -rotate-90 origin-center transition-all duration-300`}
          />
        </svg>
        
        {/* Percentage text */}
        {showLabel && (
          <div className="absolute flex flex-col items-center justify-center">
            <CountUp
              start={0}
              end={safeValue}
              duration={2}
              decimals={0}
              onUpdate={handleUpdate}
              suffix="%"
              className="font-medium"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default CircularProgressCountUp;
