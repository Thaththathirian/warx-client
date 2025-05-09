
import React, { useEffect, useState } from 'react';
import CountUp from 'react-countup';

interface AnimatedCounterProps {
  end: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
}

const AnimatedCounter = ({
  end,
  duration = 1.5,
  prefix = '',
  suffix = '',
  decimals = 0,
  className = ''
}: AnimatedCounterProps) => {
  const [shouldAnimate, setShouldAnimate] = useState(false);
  
  useEffect(() => {
    // Delay animation start to ensure it happens after mounting
    const timer = setTimeout(() => {
      setShouldAnimate(true);
    }, 100);
    
    return () => clearTimeout(timer);
  }, []);

  return (
    <span className={className}>
      {shouldAnimate ? (
        <CountUp
          start={0}
          end={end}
          duration={duration}
          separator=","
          decimals={decimals}
          prefix={prefix}
          suffix={suffix}
        />
      ) : (
        prefix + '0' + suffix
      )}
    </span>
  );
};

export default AnimatedCounter;
