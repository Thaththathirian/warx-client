
import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowDown, ArrowUp } from 'lucide-react';
import AnimatedCounter from '@/components/common/AnimatedCounter';
import CircularProgressCountUp from '@/components/common/CircularProgressCountUp';

interface StatCardProps {
  title: string;
  value: string;
  icon?: React.ReactNode;
  description?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  delay?: number;
  animate?: boolean;
  className?: string;
}

const StatCard = ({
  title,
  value,
  icon,
  description = '',
  trend,
  delay = 0,
  animate = false,
  className = ''
}: StatCardProps) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), delay * 100);
    return () => clearTimeout(timer);
  }, [delay]);

  // Parse the value to get the percentage if it ends with %
  const isPercentage = value.endsWith('%');
  const numericValue = parseInt(value.replace(/[^0-9.-]+/g, ''));

  return (
    <Card
      className={`overflow-hidden transition-all duration-500 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      } ${className}`}
    >
      <CardContent className="p-6">
        <div className="flex flex-col">
          <div className="flex justify-between items-start mb-1">
            <p className="text-sm font-medium text-muted-foreground">
              {title}
            </p>
            {icon && <span className="text-muted-foreground">{icon}</span>}
          </div>
          <div className="flex items-baseline mb-1">
            <h4 className="text-2xl font-bold">
              {animate ? (
                <>
                  {isPercentage ? (
                    // If it's a percentage, show the circle progress
                    <div className="flex items-center">
                      <CircularProgressCountUp 
                        value={numericValue} 
                        size="sm" 
                        showLabel={true} 
                        progressColor={
                          trend?.isPositive ? "text-green-500" : "text-amber-500"
                        }
                      />
                    </div>
                  ) : (
                    // Otherwise use regular counter
                    <AnimatedCounter 
                      end={numericValue} 
                      suffix={value.includes('%') ? '%' : ''}
                      prefix={value.startsWith('$') ? '$' : ''} 
                    />
                  )}
                </>
              ) : (
                value
              )}
            </h4>
            {trend && trend.value > 0 && (
              <span
                className={`ml-2 inline-flex items-center text-xs font-medium ${
                  trend.isPositive ? 'text-green-500' : 'text-red-500'
                }`}
              >
                {trend.isPositive ? (
                  <ArrowUp className="w-3 h-3 mr-1" />
                ) : (
                  <ArrowDown className="w-3 h-3 mr-1" />
                )}
                {trend.value}%
              </span>
            )}
          </div>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </div>
      </CardContent>
    </Card>
  );
};

export default StatCard;
