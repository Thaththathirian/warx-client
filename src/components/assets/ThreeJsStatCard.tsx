
import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";

interface ThreeJsStatCardProps {
  title: string;
  value: string;
  icon?: React.ReactNode;
  iconColor?: string;
  animate?: boolean;
  delay?: number;
}

const ThreeJsStatCard: React.FC<ThreeJsStatCardProps> = ({
  title,
  value,
  icon,
  iconColor = "#8b5cf6", 
  animate = true,
  delay = 0,
}) => {
  const [hovering, setHovering] = React.useState(false);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: delay * 0.3, duration: 0.5 }}
    >
      <Card 
        className="overflow-hidden relative h-[140px] cursor-pointer"
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
      >
        <CardContent className="p-6 flex flex-col h-full">
          <h3 className="text-sm font-medium z-10">{title}</h3>
          <div className="mt-2 text-2xl font-bold z-10">{value}</div>
          
          {/* Card background with gradient */}
          <div 
            className="absolute inset-0 opacity-80 z-0" 
            style={{
              background: `linear-gradient(135deg, ${iconColor}22 0%, ${iconColor}55 100%)`,
              borderRadius: 'inherit',
              transition: 'all 0.3s ease',
              transform: hovering ? 'scale(1.05)' : 'scale(1)'
            }}
          />
          
          {/* Icon */}
          <div 
            className={`absolute top-6 right-6 transform transition-transform duration-300 ${
              hovering ? 'scale-110' : 'scale-100'
            }`}
            style={{
              color: iconColor,
              opacity: 0.7
            }}
          >
            {icon}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default ThreeJsStatCard;
