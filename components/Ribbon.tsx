import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DualPosition, PALETTE } from '../types';

interface RibbonProps {
  morphProgress: number;
}

export const Ribbon: React.FC<RibbonProps> = ({ morphProgress }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 300; // Number of segments
  const tempObject = useMemo(() => new THREE.Object3D(), []);

  const data = useMemo(() => {
    const items: DualPosition[] = [];
    const treeHeight = 11.5;
    const treeRadius = 5.2; 

    for (let i = 0; i < count; i++) {
      // 1. Scatter Positions
      const rScatter = 14 * Math.cbrt(Math.random());
      const thetaS = Math.random() * Math.PI * 2;
      const phiS = Math.acos(2 * Math.random() - 1);
      
      const scatter: [number, number, number] = [
        rScatter * Math.sin(phiS) * Math.cos(thetaS),
        rScatter * Math.sin(phiS) * Math.sin(thetaS),
        rScatter * Math.cos(phiS)
      ];

      // 2. Tree Positions (Spiral)
      const t = i / count; // 0 to 1
      const h = t * treeHeight - treeHeight / 2;
      
      // Radius tapers towards top
      const r = (1 - t) * treeRadius + 0.2;
      
      // 5 full rotations
      const angle = t * Math.PI * 10; 
      
      const tree: [number, number, number] = [
        Math.cos(angle) * r,
        h,
        Math.sin(angle) * r
      ];

      // Rotation Calculation for Ribbon alignment
      // Look at the next point to determine tangent
      const nextT = (i + 1) / count;
      const nextH = nextT * treeHeight - treeHeight / 2;
      const nextR = (1 - nextT) * treeRadius + 0.2;
      const nextAngle = nextT * Math.PI * 10;
      const nextPos = new THREE.Vector3(
        Math.cos(nextAngle) * nextR,
        nextH,
        Math.sin(nextAngle) * nextR
      );
      const currentPos = new THREE.Vector3(...tree);
      const tangent = nextPos.sub(currentPos).normalize();
      
      // Create a rotation looking along tangent
      const dummy = new THREE.Object3D();
      dummy.position.copy(currentPos);
      dummy.lookAt(currentPos.clone().add(tangent));
      const rotTree: [number, number, number] = [dummy.rotation.x, dummy.rotation.y, dummy.rotation.z];

      items.push({
        scatter,
        tree,
        rotationScatter: [Math.random() * Math.PI, Math.random() * Math.PI, 0],
        rotationTree: rotTree, 
        scale: 1,
        speed: 0.5 + Math.random()
      });
    }
    return items;
  }, [count]);

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.elapsedTime;
    const t = morphProgress; 
    
    // Easing
    const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    for (let i = 0; i < count; i++) {
      const d = data[i];

      // Pos
      const x = THREE.MathUtils.lerp(d.scatter[0], d.tree[0], ease);
      const y = THREE.MathUtils.lerp(d.scatter[1], d.tree[1], ease);
      const z = THREE.MathUtils.lerp(d.scatter[2], d.tree[2], ease);

      // Gentle float
      const floatAmp = THREE.MathUtils.lerp(0.5, 0.02, ease); 
      const floatY = Math.sin(time * d.speed + i * 0.5) * floatAmp;
      
      tempObject.position.set(x, y + floatY, z);

      // Rot
      if (t > 0.8) {
          tempObject.rotation.set(d.rotationTree[0], d.rotationTree[1], d.rotationTree[2]);
      } else {
         const rx = THREE.MathUtils.lerp(d.rotationScatter[0], d.rotationTree[0], ease) + time * 0.5;
         const ry = THREE.MathUtils.lerp(d.rotationScatter[1], d.rotationTree[1], ease) + time * 0.3;
         tempObject.rotation.set(rx, ry, 0);
      }

      tempObject.scale.setScalar(1);
      tempObject.updateMatrix();
      meshRef.current.setMatrixAt(i, tempObject.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} transparent>
      {/* 
         Wider geometry: Increased width (first arg) from 0.15 to 0.3
         Slightly longer (last arg) 0.6 to 0.65 to ensure overlap
      */}
      <boxGeometry args={[0.3, 0.02, 0.65]} /> 
      <meshStandardMaterial 
        color={PALETTE.pink}
        emissive={PALETTE.pink}
        emissiveIntensity={0.5}
        roughness={0.2}
        metalness={0.1}
        transparent={true}
        opacity={0.85} // Semi-transparent
        toneMapped={false}
        side={THREE.DoubleSide}
      />
    </instancedMesh>
  );
};