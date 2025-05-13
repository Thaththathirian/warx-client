
import { useEffect, useState, memo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import AnimatedCounter from "@/components/common/AnimatedCounter";
import CircularProgressCountUp from "@/components/common/CircularProgressCountUp";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  description?: string;
  delay?: number;
  animate?: boolean;
  className?: string;
}

// Memoize the StatCard component to prevent unnecessary rerenders
const StatCard = memo(({
  title,
  value,
  icon,
  description = "",
  delay = 0,
  animate = false,
  className = "",
}: StatCardProps) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), delay * 100);
    return () => clearTimeout(timer);
  }, [delay]);

  // Ensure value is a string for processing
  const stringValue = typeof value === "number" ? value.toString() : value;
  const isPercentage = stringValue.endsWith("%");
  const numericValue = parseInt(stringValue.replace(/[^0-9.-]+/g, "")) || 0;

  // Determine gradient based on title (case-insensitive)
  const getGradientClass = () => {
    const lowerTitle = title.toLowerCase();
    
    if (lowerTitle.includes('enforcement') || lowerTitle.includes('enforced')) {
      return 'bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/10';
    }
    
    if (lowerTitle.includes('removal') || lowerTitle.includes('removed')) {
      return 'bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/10';
    }
    
    if (lowerTitle.includes('protection') || lowerTitle.includes('coverage')) {
      return 'bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/10';
    }
    
    if (lowerTitle.includes('actions') || lowerTitle.includes('total')) {
      return 'bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/10';
    }
    
    return '';
  };

  return (
    <Card
      className={cn(`overflow-hidden transition-all duration-500 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      } ${getGradientClass()}`, className)}
    >
      <CardContent className="p-4 md:p-6 h-full">
        <div className="flex flex-col h-full justify-between">
          <div className="flex justify-between items-center w-full">
            <p className="text-sm font-medium">{title}</p>
            {icon && <span className="text-muted-foreground">{icon}</span>}
          </div>
          
          <div className="my-2">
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
                        progressColor="text-blue-500"
                      />
                    </div>
                  ) : (
                    // Otherwise use regular counter
                    <AnimatedCounter
                      end={numericValue}
                      suffix={stringValue.includes("%") ? "%" : ""}
                      prefix={stringValue.startsWith("$") ? "$" : ""}
                    />
                  )}
                </>
              ) : (
                stringValue
              )}
            </h4>
          </div>
          
          {description && (
            <p className="text-xs text-muted-foreground">{description}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
});

// Add display name for better debugging
StatCard.displayName = "StatCard";

export default StatCard;
