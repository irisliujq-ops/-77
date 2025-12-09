import React, { useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Environment, Float, Sparkles, ContactShadows } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, ToneMapping } from '@react-three/postprocessing';
import { easing } from 'maath';
import * as THREE from 'three';
import { TreeState, PALETTE } from '../types';
import { Foliage } from './Foliage';
import { Ornaments } from './Ornaments';
import { Ribbon } from './Ribbon';
import { Star } from './Star';

interface ExperienceProps {
  treeState: TreeState;
}

export const Experience: React.FC<ExperienceProps> = ({ treeState }) => {
  const { camera } = useThree();
  const [morphProgress, setMorphProgress] = useState(0);
  
  // Ref to hold the mutable state for dampening so velocity is preserved
  const dampState = useRef({ value: 0 });

  // Animate the morph value smoothly
  useFrame((state, delta) => {
    const target = treeState === TreeState.TREE_SHAPE ? 1 : 0;
    
    // Smooth dampening towards target
    easing.damp(
      dampState.current,
      'value',
      target,
      1.5, // Smooth time
      delta
    );
    
    setMorphProgress(dampState.current.value);
  });

  return (
    <>
      {/* Background Color */}
      <color attach="background" args={['#021008']} />

      {/* --- Controls --- */}
      <OrbitControls 
        minPolarAngle={0} 
        maxPolarAngle={Math.PI / 1.6} 
        minDistance={8}
        maxDistance={30}
        autoRotate={treeState === TreeState.TREE_SHAPE}
        autoRotateSpeed={0.5}
        enablePan={false}
      />

      {/* --- Lighting --- */}
      <ambientLight intensity={1.5} color={PALETTE.emeraldLight} />
      
      {/* Fill Lights */}
      <pointLight position={[5, 5, 5]} intensity={5} color={PALETTE.warmGlow} distance={20} decay={2} />
      <pointLight position={[-5, -2, -5]} intensity={4} color={PALETTE.gold} distance={20} decay={2} />
      
      {/* Center Fill */}
      <pointLight position={[0, 0, 2]} intensity={2.5} color={PALETTE.emerald} distance={10} decay={2} />

      {/* Rim Light */}
      <spotLight 
        position={[10, 20, 5]} 
        angle={0.4} 
        penumbra={1} 
        intensity={12} 
        color={PALETTE.warmGlow} 
        castShadow
        shadow-bias={-0.0001}
      />

      {/* --- Environment --- */}
      <Environment preset="city" />

      {/* --- Scene Content --- */}
      <group position={[0, -2, 0]}>
        
        {/* The Foliage (Particles) - Increased to 22,000 */}
        <Foliage count={22000} morphProgress={morphProgress} />
        
        {/* Pink Ribbon */}
        <Ribbon morphProgress={morphProgress} />

        {/* Tree Topper (5-Point Star) */}
        <Star morphProgress={morphProgress} />

        {/* Golden Ornaments - Main high-saturation gold */}
        <Ornaments 
          count={160} 
          type="sphere" 
          color={PALETTE.gold} 
          morphProgress={morphProgress} 
          scaleBase={0.6}
        />

        {/* --- Jewel Toned Gift Boxes (Smaller & Varied) --- */}
        {/* Ruby Boxes */}
        <Ornaments 
          count={20} 
          type="box" 
          color={PALETTE.ruby} 
          morphProgress={morphProgress} 
          scaleBase={0.6} // Smaller boxes
        />
        {/* Copper Boxes */}
        <Ornaments 
          count={20} 
          type="box" 
          color={PALETTE.copper} 
          morphProgress={morphProgress} 
          scaleBase={0.6} 
        />
        {/* Sapphire Boxes */}
        <Ornaments 
          count={20} 
          type="box" 
          color={PALETTE.sapphire} 
          morphProgress={morphProgress} 
          scaleBase={0.6} 
        />
        
        {/* Emerald Ornaments - Increased to 120 */}
        <Ornaments 
          count={120} 
          type="sphere" 
          color={PALETTE.emeraldLight} 
          morphProgress={morphProgress} 
          scaleBase={0.4}
        />

        {/* Ambient Sparkles */}
        <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
            <Sparkles 
              count={300} 
              scale={16} 
              size={5} 
              speed={0.3} 
              opacity={0.6} 
              color={PALETTE.warmGlow}
            />
        </Float>

        <ContactShadows 
          opacity={0.6} 
          scale={20} 
          blur={2} 
          far={4} 
          resolution={256} 
          color="#000000" 
        />
      </group>

      {/* --- Post Processing --- */}
      <EffectComposer disableNormalPass>
        <Bloom 
          luminanceThreshold={0.85} 
          mipmapBlur 
          intensity={1.0} 
          radius={0.6}
        />
        <Vignette eskil={false} offset={0.1} darkness={0.4} /> 
        <ToneMapping adaptive={false} resolution={256} middleGrey={0.7} maxLuminance={16.0} averageLuminance={1.0} adaptationRate={1.0} />
      </EffectComposer>
    </>
  );
};