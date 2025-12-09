import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { PALETTE } from '../types';

interface StarProps {
  morphProgress: number;
}

export const Star: React.FC<StarProps> = ({ morphProgress }) => {
  const groupRef = useRef<THREE.Group>(null);
  
  // Scatter pos
  const scatterPos = new THREE.Vector3(5, 8, 5);
  // Tree pos (Top of tree, approx height 12/2 = 6)
  const treePos = new THREE.Vector3(0, 6.5, 0);

  // Generate 5-point star shape
  const starGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    const points = 5;
    // Made smaller: 0.9 -> 0.7
    const outerRadius = 0.7; 
    const innerRadius = 0.35;

    for (let i = 0; i < points * 2; i++) {
      const r = (i % 2 === 0) ? outerRadius : innerRadius;
      // Rotate by PI/2 to make the top point straight up
      const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2; 
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r; 
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();

    const extrudeSettings = {
      depth: 0.15, // Slightly thinner to match smaller size
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.05,
      bevelThickness: 0.05
    };

    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }, []);

  useFrame((state) => {
    if (!groupRef.current) return;
    
    const t = morphProgress;
    const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    // Position Interp
    groupRef.current.position.lerpVectors(scatterPos, treePos, ease);

    // Rotation
    // Spin slowly
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.5;
    
    // Scale pulse
    const scale = THREE.MathUtils.lerp(0.5, 1.2, ease) + Math.sin(state.clock.elapsedTime * 2) * 0.05;
    groupRef.current.scale.setScalar(scale);
  });

  return (
    <group ref={groupRef}>
      {/* 5-Pointed Star Mesh */}
      <mesh geometry={starGeometry} rotation={[0, 0, Math.PI]}> 
        <meshStandardMaterial 
          color={PALETTE.starGold} // Use specific star color
          emissive={PALETTE.starGold}
          emissiveIntensity={1.2} 
          toneMapped={false}
          roughness={0.2}
          metalness={0.9}
        />
      </mesh>
      
      {/* Local Sparkles for the star */}
      <Sparkles count={30} scale={3} size={6} speed={0.4} opacity={1} color={PALETTE.white} />
    </group>
  );
};