
import React, { useEffect, useState, useRef } from 'react';
import { useCountUp } from 'react-countup';

interface CircularProgressCountUpProps {
  value: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  responsive?: boolean;
  showLabel?: boolean;
  className?: string;
  strokeWidth?: number | { sm?: number; md?: number; lg?: number; xl?: number };
  trackColor?: string;
  progressColor?: string;
  textSize?: string;
}

// Define the type for OnUpdateArgs from react-countup
interface OnUpdateArgs {
  frameVal: number;
  reset: () => void;
  pauseResume: () => void;
  start: (newEndVal?: number) => void;
  update: (newEndVal: number) => void;
}

const CircularProgressCountUp = ({
  value = 0,
  size = 'md',
  responsive = true,
  showLabel = true,
  className = '',
  strokeWidth = 8,
  trackColor = 'text-gray-200 dark:text-gray-700',
  progressColor = 'text-primary',
  textSize = 'text-lg sm:text-xl'
}: CircularProgressCountUpProps) => {
  // Force value to be a number and never NaN
  const safeValue = typeof value === 'number' && !isNaN(value) ? Math.min(Math.max(value, 0), 100) : 0;
  const [progress, setProgress] = useState(safeValue); // Initialize with safeValue
  const countUpRef = useRef<HTMLSpanElement>(null);
  const prevValueRef = useRef(safeValue);
  const updateRequested = useRef(false);
  
  console.log("CircularProgressCountUp rendering with value:", value, "safeValue:", safeValue);
  
  const { start, update, reset } = useCountUp({
    ref: countUpRef,
    start: 0,
    end: safeValue,
    duration: 1.5,
    decimals: 0,
    onUpdate: (value: number | OnUpdateArgs) => {
      // Handle both possible types from useCountUp
      if (typeof value === 'number') {
        console.log("CountUp onUpdate called with number value:", value);
        setProgress(value);
      } else {
        // Handle OnUpdateArgs object case
        const numValue = value.frameVal;
        console.log("CountUp onUpdate called with object value, frameVal:", numValue);
        setProgress(numValue);
      }
    },
    onReset: () => {
      console.log("CountUp onReset called");
    },
    onStart: () => {
      console.log("CountUp onStart called with end value:", safeValue);
    },
    onEnd: () => {
      console.log("CountUp animation completed with value:", safeValue);
      // Ensure the final state is set correctly when animation ends
      setProgress(safeValue);
    }
  });

  // Reset and update the count when value changes
  useEffect(() => {
    console.log("useEffect triggered with safeValue:", safeValue, "prevValue:", prevValueRef.current);
    
    // Only update if the value actually changed
    if (prevValueRef.current !== safeValue && !updateRequested.current) {
      console.log("Value changed, updating animation");
      updateRequested.current = true;
      
      // Use setTimeout to ensure we're not updating in the middle of a render cycle
      setTimeout(() => {
        reset();
        // Ensure progress is immediately visible by setting it first
        setProgress(safeValue);
        update(safeValue);
        prevValueRef.current = safeValue;
        updateRequested.current = false;
        console.log("Animation reset and updated to:", safeValue);
      }, 0);
    }
  }, [safeValue, update, reset]);

  // Size configuration
  const sizeConfig = {
    sm: {
      container: 'w-20 h-20',
      radius: 32,
      stroke: typeof strokeWidth === 'number' ? strokeWidth : strokeWidth.sm || 6
    },
    md: {
      container: 'w-32 h-32',
      radius: 40,
      stroke: typeof strokeWidth === 'number' ? strokeWidth : strokeWidth.md || 8
    },
    lg: {
      container: 'w-40 h-40',
      radius: 45,
      stroke: typeof strokeWidth === 'number' ? strokeWidth : strokeWidth.lg || 10
    },
    xl: {
      container: 'w-48 h-48',
      radius: 50,
      stroke: typeof strokeWidth === 'number' ? strokeWidth : strokeWidth.xl || 12
    }
  };

  // Responsive configuration
  const responsiveConfig = {
    container: 'w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40',
    radius: {
      base: 32,
      sm: 36,
      md: 40,
      lg: 45
    },
    stroke: {
      base: typeof strokeWidth === 'number' ? strokeWidth : strokeWidth.sm || 6,
      sm: typeof strokeWidth === 'number' ? strokeWidth : strokeWidth.md || 8,
      md: typeof strokeWidth === 'number' ? strokeWidth : strokeWidth.lg || 10,
      lg: typeof strokeWidth === 'number' ? strokeWidth : strokeWidth.xl || 12
    }
  };

  const currentConfig = responsive ? responsiveConfig : sizeConfig[size];
  const radius = responsive ? responsiveConfig.radius.md : sizeConfig[size].radius;
  const stroke = responsive ? responsiveConfig.stroke.md : sizeConfig[size].stroke;

  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress / 100);
  
  console.log("Rendering progress circle with:", { 
    progress, 
    circumference, 
    strokeDashoffset,
    radius,
    stroke
  });

  return (
    <div 
      className={`relative ${responsive ? responsiveConfig.container : sizeConfig[size].container} ${className}`}
      style={{minHeight: "80px", minWidth: "80px"}}
    >
      <span ref={countUpRef} className="sr-only">
        Progress: {progress}%
      </span>
      
      <svg className="w-full h-full" viewBox="0 0 100 100">
        {/* Background track circle */}
        <circle
          className={`${trackColor} stroke-current`}
          strokeWidth={stroke}
          cx="50"
          cy="50"
          r={radius}
          fill="transparent"
        />
        
        {/* Progress circle */}
        <circle
          className={`${progressColor} stroke-current`}
          strokeWidth={stroke}
          strokeLinecap="round"
          cx="50"
          cy="50"
          r={radius}
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transform="rotate(-90 50 50)"
          style={{transition: "stroke-dashoffset 0.5s ease"}}
        />
      </svg>
      
      {showLabel && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`${textSize} font-medium`}>
            {`${Math.round(progress)}%`}
          </span>
        </div>
      )}
    </div>
  );
};

export default React.memo(CircularProgressCountUp);
