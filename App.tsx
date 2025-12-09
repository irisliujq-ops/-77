import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Loader } from '@react-three/drei';
import { Experience } from './components/Experience';
import { UI } from './components/UI';
import { TreeState } from './types';

function App() {
  const [treeState, setTreeState] = useState<TreeState>(TreeState.TREE_SHAPE);

  return (
    <div className="relative w-full h-full bg-[#021008]">
      {/* 3D Scene */}
      <Canvas
        shadows
        dpr={[1, 2]} // Optimizing for high-DPI screens
        gl={{ 
          antialias: false, // ToneMapping/Bloom handles smoothing mostly
          stencil: false,
          powerPreference: "high-performance"
        }}
        camera={{ position: [0, 2, 22], fov: 35 }}
      >
        <Suspense fallback={null}>
          <Experience treeState={treeState} />
        </Suspense>
      </Canvas>

      {/* Loading Screen (built-in Drei loader) */}
      <Loader 
        containerStyles={{ background: '#021008' }}
        innerStyles={{ background: '#043927', border: '1px solid #F3E5AB', width: '200px' }}
        barStyles={{ background: '#F3E5AB', height: '2px' }}
        dataStyles={{ color: '#F3E5AB', fontFamily: 'serif', fontSize: '12px', letterSpacing: '0.1em' }}
      />

      {/* UI Overlay */}
      <UI 
        currentState={treeState} 
        onToggle={setTreeState} 
      />
    </div>
  );
}

export default App;