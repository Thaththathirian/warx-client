
import React, { useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { motion } from "framer-motion";
import * as THREE from "three";

// 3D Cube component
const Cube = ({ 
  color, 
  scale = [1, 1, 1], 
  position = [0, 0, 0], 
  hovering 
}: { 
  color: string; 
  scale?: [number, number, number]; 
  position?: [number, number, number]; 
  hovering: boolean; 
}) => {
  const mesh = useRef<THREE.Mesh>(null!);

  // Animate the cube
  useFrame((state, delta) => {
    if (mesh.current) {
      mesh.current.rotation.x += delta * 0.2;
      mesh.current.rotation.y += delta * 0.25;
      
      if (hovering) {
        // Use a more compatible way to set scale
        const scaleValue = 1.05 + Math.sin(state.clock.elapsedTime * 2) * 0.05;
        mesh.current.scale.x = scaleValue;
        mesh.current.scale.y = scaleValue;
        mesh.current.scale.z = scaleValue;
      } else {
        mesh.current.scale.x = 1;
        mesh.current.scale.y = 1;
        mesh.current.scale.z = 1;
      }
    }
  });

  return (
    <mesh ref={mesh} position={position as any} scale={scale as any}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
};

// Icon 3D wrapper
const Icon3D = ({ children, hovering }: { children: React.ReactNode; hovering: boolean }) => {
  const ref = useRef<HTMLDivElement>(null);
  
  return (
    <div 
      ref={ref} 
      className={`absolute top-6 right-6 transform transition-transform duration-300 ${hovering ? 'scale-110' : 'scale-100'}`}
    >
      {children}
    </div>
  );
};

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
  const [hovering, setHovering] = useState(false);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: delay * 0.3, duration: 0.5 }}
    >
      <Card 
        className="overflow-hidden relative h-[180px] cursor-pointer"
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
      >
        <CardContent className="p-6 flex flex-col h-full">
          <h3 className="text-sm font-medium z-10">{title}</h3>
          <div className="mt-2 text-2xl font-bold z-10">{value}</div>
          
          {/* 3D Canvas background */}
          <div className="absolute inset-0 opacity-80 z-0">
            <Canvas>
              <PerspectiveCamera makeDefault position={[0, 0, 5]} />
              <ambientLight intensity={0.5} />
              <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} />
              <Cube 
                color={iconColor} 
                scale={[1.5, 1.5, 1.5]} 
                position={[1.5, 0, 0]} 
                hovering={hovering} 
              />
              <OrbitControls 
                enableZoom={false} 
                enablePan={false} 
                enableRotate={hovering} 
              />
            </Canvas>
          </div>
          
          {/* Icon */}
          <Icon3D hovering={hovering}>
            <div className="opacity-70 text-white">
              {icon}
            </div>
          </Icon3D>
        </CardContent>
      </Card>
    </motion.div>
  );
};

// Need to add this import at the top to fix the useFrame error
import { useFrame } from '@react-three/fiber';

export default ThreeJsStatCard;
