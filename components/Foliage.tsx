import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../types';

// Custom Shader for the needles
const foliageVertexShader = `
  uniform float uTime;
  uniform float uMorph; // 0.0 to 1.0
  uniform float uPixelRatio;

  attribute vec3 aPositionScatter;
  attribute vec3 aPositionTree;
  attribute float aRandom;

  varying vec3 vColor;
  varying float vAlpha;

  // Cubic Bezier ease-in-out approximation
  float easeInOutCubic(float x) {
    return x < 0.5 ? 4.0 * x * x * x : 1.0 - pow(-2.0 * x + 2.0, 3.0) / 2.0;
  }

  void main() {
    float t = easeInOutCubic(uMorph);
    
    // Add some delay/noise based on random attribute so they don't all move at once
    float localT = clamp(t * 1.2 - aRandom * 0.2, 0.0, 1.0);

    vec3 pos = mix(aPositionScatter, aPositionTree, localT);

    // Breathing effect
    float breath = sin(uTime * 2.0 + aRandom * 10.0) * 0.05;
    if (uMorph > 0.8) {
       // Only breathe when formed as tree
       pos += normal * breath; 
    } else {
       // Float gently when scattered
       pos.y += sin(uTime + aRandom * 100.0) * 0.1;
       pos.x += cos(uTime * 0.5 + aRandom * 50.0) * 0.05;
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Size attenuation
    gl_PointSize = (8.0 + aRandom * 6.0) * uPixelRatio;
    gl_PointSize *= (12.0 / -mvPosition.z);

    // Color mixing based on depth/randomness
    // MUCH BRIGHTER COLORS
    vec3 colorDeep = vec3(0.05, 0.3, 0.15); // Rich green
    vec3 colorMid = vec3(0.1, 0.5, 0.25);   // Brighter green
    
    vColor = mix(colorDeep, colorMid, aRandom);
    
    // Add warm light highlights to tips
    if (aRandom > 0.85) {
      // Warm pale gold/white highlight
      vColor = mix(vColor, vec3(1.0, 0.95, 0.8), 0.7);
    }
  }
`;

const foliageFragmentShader = `
  varying vec3 vColor;
  
  void main() {
    // Circular particle
    vec2 xy = gl_PointCoord.xy - vec2(0.5);
    float ll = length(xy);
    if (ll > 0.5) discard;

    // Soft glow edge
    float alpha = 1.0 - smoothstep(0.2, 0.5, ll);
    
    // Boost alpha for better visibility
    gl_FragColor = vec4(vColor, alpha * 0.8);
  }
`;

interface FoliageProps {
  count: number;
  morphProgress: number; // 0 to 1
}

export const Foliage: React.FC<FoliageProps> = ({ count, morphProgress }) => {
  const meshRef = useRef<THREE.Points>(null);
  const shaderRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uMorph: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    uColorBase: { value: new THREE.Color(PALETTE.emerald) },
    uColorHighlight: { value: new THREE.Color(PALETTE.gold) }
  }), []);

  // Geometry Generation
  const [positionsScatter, positionsTree, randoms] = useMemo(() => {
    const posScatter = new Float32Array(count * 3);
    const posTree = new Float32Array(count * 3);
    const rnds = new Float32Array(count);

    const treeHeight = 12;
    const treeRadius = 5.5; 

    for (let i = 0; i < count; i++) {
      // SCATTER: Random point in a large sphere
      const rScatter = 15 * Math.cbrt(Math.random());
      const thetaScatter = Math.random() * 2 * Math.PI;
      const phiScatter = Math.acos(2 * Math.random() - 1);
      
      posScatter[i * 3] = rScatter * Math.sin(phiScatter) * Math.cos(thetaScatter);
      posScatter[i * 3 + 1] = rScatter * Math.sin(phiScatter) * Math.sin(thetaScatter);
      posScatter[i * 3 + 2] = rScatter * Math.cos(phiScatter);

      // TREE: Stratified Cone Logic
      // Instead of purely random height, use index to distribute height evenly
      // This prevents "gaps" or intermittent sections in the tree
      const hBase = i / count; 
      // Add slight randomness so it doesn't look like perfect layers
      const h = Math.max(0, Math.min(1, hBase + (Math.random() * 0.05 - 0.025)));
      
      // Radius at this height (cone tapers to top)
      const rAtH = (1 - h) * treeRadius; 
      
      // Spiral distribution for X/Z
      const angle = i * 0.1 + (Math.random() * 0.5); 
      // Volume: biased towards surface but filling inside
      const rVol = rAtH * Math.sqrt(0.2 + 0.8 * Math.random());

      posTree[i * 3] = Math.cos(angle) * rVol;
      posTree[i * 3 + 1] = (h * treeHeight) - (treeHeight / 2); // Center Y
      posTree[i * 3 + 2] = Math.sin(angle) * rVol;

      // Random attributes
      rnds[i] = Math.random();
    }

    return [posScatter, posTree, rnds];
  }, [count]);

  useFrame((state) => {
    const material = shaderRef.current;
    if (material && material.uniforms) {
      if (material.uniforms.uTime) {
        material.uniforms.uTime.value = state.clock.elapsedTime;
      }
      if (material.uniforms.uMorph) {
        material.uniforms.uMorph.value = morphProgress;
      }
    }
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positionsTree.length / 3}
          array={positionsTree}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aPositionScatter"
          count={positionsScatter.length / 3}
          array={positionsScatter}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aPositionTree"
          count={positionsTree.length / 3}
          array={positionsTree}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aRandom"
          count={randoms.length}
          array={randoms}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={shaderRef}
        vertexShader={foliageVertexShader}
        fragmentShader={foliageFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending} 
      />
    </points>
  );
};