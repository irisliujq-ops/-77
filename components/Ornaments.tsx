import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DualPosition, PALETTE } from '../types';

interface OrnamentsProps {
  count: number;
  type: 'box' | 'sphere';
  color: string;
  morphProgress: number;
  scaleBase: number;
}

export const Ornaments: React.FC<OrnamentsProps> = ({ 
  count, 
  type, 
  color, 
  morphProgress,
  scaleBase
}) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const tempObject = useMemo(() => new THREE.Object3D(), []);

  // Pre-calculate positions
  const data = useMemo(() => {
    const items: DualPosition[] = [];
    const treeHeight = 11; 
    const treeRadius = 4.8; // Slightly smaller than foliage radius to nestle in, but not too deep

    for (let i = 0; i < count; i++) {
      // Scatter
      const rScatter = 12 * Math.cbrt(Math.random());
      const thetaS = Math.random() * Math.PI * 2;
      const phiS = Math.acos(2 * Math.random() - 1);
      
      const scatter: [number, number, number] = [
        rScatter * Math.sin(phiS) * Math.cos(thetaS),
        rScatter * Math.sin(phiS) * Math.sin(thetaS),
        rScatter * Math.cos(phiS)
      ];

      // Tree
      const h = Math.random();
      const rAtH = (1 - h) * treeRadius; 
      // Push them slightly further out to avoid z-fighting with core needles
      const rShell = rAtH * (0.9 + Math.random() * 0.15); 
      const angle = Math.random() * Math.PI * 2;

      const tree: [number, number, number] = [
        Math.cos(angle) * rShell,
        (h * treeHeight) - (treeHeight / 2),
        Math.sin(angle) * rShell
      ];

      items.push({
        scatter,
        tree,
        rotationScatter: [Math.random() * Math.PI, Math.random() * Math.PI, 0],
        rotationTree: [Math.random() * 0.5, Math.random() * Math.PI * 2, 0], 
        scale: scaleBase * (0.8 + Math.random() * 0.5),
        speed: 0.5 + Math.random()
      });
    }
    return items;
  }, [count, scaleBase]);

  useLayoutEffect(() => {
    if (meshRef.current) {
        const c = new THREE.Color(color);
        for(let i=0; i<count; i++) {
             // Slight variation
             const variated = c.clone().offsetHSL(0, (Math.random() - 0.5) * 0.05, (Math.random() - 0.5) * 0.05);
             meshRef.current.setColorAt(i, variated);
        }
        if (meshRef.current.instanceColor) {
           meshRef.current.instanceColor.needsUpdate = true;
        }
    }
  }, [count, color]);

  useFrame((state) => {
    if (!meshRef.current) return;

    const time = state.clock.elapsedTime;
    const t = morphProgress; 
    
    // Easing function for JS
    const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    for (let i = 0; i < count; i++) {
      const d = data[i];

      // Interpolate Position
      const x = THREE.MathUtils.lerp(d.scatter[0], d.tree[0], ease);
      const y = THREE.MathUtils.lerp(d.scatter[1], d.tree[1], ease);
      const z = THREE.MathUtils.lerp(d.scatter[2], d.tree[2], ease);

      // Add floaty movement
      const floatAmp = THREE.MathUtils.lerp(0.5, 0.05, ease); 
      const floatY = Math.sin(time * d.speed + i) * floatAmp;
      
      tempObject.position.set(x, y + floatY, z);

      // Interpolate Rotation
      const rx = THREE.MathUtils.lerp(d.rotationScatter[0], d.rotationTree[0], ease);
      const ry = THREE.MathUtils.lerp(d.rotationScatter[1], d.rotationTree[1], ease) + time * 0.1; 
      const rz = THREE.MathUtils.lerp(d.rotationScatter[2], d.rotationTree[2], ease);
      
      tempObject.rotation.set(rx, ry, rz);
      tempObject.scale.setScalar(d.scale);
      tempObject.updateMatrix();
      meshRef.current.setMatrixAt(i, tempObject.matrix);
    }
    
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} castShadow receiveShadow>
      {type === 'box' ? <boxGeometry args={[1, 1, 1]} /> : <sphereGeometry args={[0.7, 32, 32]} />}
      <meshStandardMaterial 
        roughness={0.4} // Increased roughness to reduce flickering speculars
        metalness={0.6} // Reduced metalness for softer look
        envMapIntensity={1.5}
        emissive={color} // Add self-glow
        emissiveIntensity={0.3} // Gentle warm glow
        toneMapped={false} // Allow colors to exceed 1.0 slightly for bloom
      />
    </instancedMesh>
  );
};