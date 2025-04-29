
import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { useCountUp } from 'react-countup';

interface CircularProgressCountUpProps {
  value: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

const CircularProgressCountUp = ({
  value,
  size = 'md',
  showLabel = true,
  className,
}: CircularProgressCountUpProps) => {
  const [mounted, setMounted] = useState(false);
  const [progress, setProgress] = useState(0);
  
  const countUpRef = React.useRef(null);
  
  const { start, reset } = useCountUp({
    ref: countUpRef,
    start: 0,
    end: value,
    duration: 1,
    decimals: 0,
    onUpdate: (newValue) => setProgress(Number(newValue)),
    onStart: () => setProgress(0),
    onReset: () => setProgress(0)
  });
  
  useEffect(() => {
    if (mounted) {
      reset();
      start();
    } else {
      setMounted(true);
    }
  }, [value, mounted, reset, start]);

  // Calculate size based on the prop
  const sizeClass = {
    sm: "w-16 h-16",
    md: "w-24 h-24",
    lg: "w-32 h-32"
  }[size];

  return (
    <div className={`relative ${sizeClass} ${className || ''}`}>
      {/* Hidden span for the countUp ref */}
      <span ref={countUpRef} className="sr-only"></span>
      
      <svg className="w-full h-full" viewBox="0 0 100 100">
        {/* Background circle */}
        <circle
          className="text-gray-200 dark:text-gray-700 stroke-current"
          strokeWidth="8"
          cx="50"
          cy="50"
          r="40"
          fill="transparent"
        />
        {/* Progress circle */}
        <circle
          className="text-primary stroke-current"
          strokeWidth="8"
          strokeLinecap="round"
          cx="50"
          cy="50"
          r="40"
          fill="transparent"
          strokeDasharray={`${2 * Math.PI * 40}`}
          strokeDashoffset={`${2 * Math.PI * 40 * (1 - progress / 100)}`}
          transform="rotate(-90 50 50)"
        />
      </svg>
      
      {showLabel && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-lg font-medium">{Math.round(progress)}%</span>
        </div>
      )}
    </div>
  );
};

export default CircularProgressCountUp;
