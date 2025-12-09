import React from 'react';
import { TreeState } from '../types';
import { Sparkles, Trees, RotateCw } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface UIProps {
  currentState: TreeState;
  onToggle: (state: TreeState) => void;
}

export function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

export const UI: React.FC<UIProps> = ({ currentState, onToggle }) => {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-8 z-10">
      
      {/* Header */}
      <header className="flex flex-col items-center mt-4 opacity-90">
        <h1 className="text-4xl md:text-6xl font-serif text-[#FFD700] drop-shadow-[0_0_10px_rgba(255,215,0,0.5)] tracking-widest uppercase text-center" style={{ fontFamily: '"Cinzel", serif' }}>
          Merry Christmas
        </h1>
        <div className="h-[1px] w-24 bg-gradient-to-r from-transparent via-[#FFD700] to-transparent mt-4 mb-2"></div>
        <p className="text-emerald-100/60 font-serif italic text-sm tracking-widest uppercase">
          Holiday Interactive Experience
        </p>
      </header>

      {/* Controls */}
      <div className="mb-12 flex flex-col items-center gap-4 pointer-events-auto">
        <div className="bg-black/30 backdrop-blur-md border border-[#FFD700]/30 rounded-full p-2 flex gap-2 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
            
            <button
              onClick={() => onToggle(TreeState.SCATTERED)}
              className={cn(
                "group relative flex items-center gap-2 px-6 py-3 rounded-full transition-all duration-500 overflow-hidden",
                currentState === TreeState.SCATTERED 
                  ? "bg-[#043927] text-[#FFD700] shadow-[inset_0_0_20px_rgba(0,0,0,0.5)] ring-1 ring-[#FFD700]/50" 
                  : "hover:bg-white/5 text-white/70 hover:text-white"
              )}
            >
              <Sparkles className="w-4 h-4" />
              <span className="font-serif tracking-widest text-xs uppercase font-bold">Chaos</span>
              {currentState === TreeState.SCATTERED && (
                 <span className="absolute inset-0 bg-gradient-to-r from-transparent via-[#FFD700]/10 to-transparent animate-shimmer" />
              )}
            </button>

            <button
              onClick={() => onToggle(TreeState.TREE_SHAPE)}
              className={cn(
                "group relative flex items-center gap-2 px-6 py-3 rounded-full transition-all duration-500 overflow-hidden",
                currentState === TreeState.TREE_SHAPE 
                  ? "bg-[#043927] text-[#FFD700] shadow-[inset_0_0_20px_rgba(0,0,0,0.5)] ring-1 ring-[#FFD700]/50" 
                  : "hover:bg-white/5 text-white/70 hover:text-white"
              )}
            >
               <span className="absolute inset-0 bg-gradient-to-r from-transparent via-[#FFD700]/10 to-transparent animate-shimmer opacity-0 group-hover:opacity-100" />
              <Trees className="w-4 h-4" />
              <span className="font-serif tracking-widest text-xs uppercase font-bold">Form</span>
            </button>
        </div>
        
        <p className="text-[#FFD700]/40 text-[10px] font-serif tracking-[0.2em] uppercase">
          Drag to Rotate &bull; Scroll to Zoom
        </p>
      </div>

      {/* Decorative Corners */}
      <div className="fixed top-8 left-8 w-16 h-16 border-t border-l border-[#FFD700]/20 pointer-events-none" />
      <div className="fixed top-8 right-8 w-16 h-16 border-t border-r border-[#FFD700]/20 pointer-events-none" />
      <div className="fixed bottom-8 left-8 w-16 h-16 border-b border-l border-[#FFD700]/20 pointer-events-none" />
      <div className="fixed bottom-8 right-8 w-16 h-16 border-b border-r border-[#FFD700]/20 pointer-events-none" />

      {/* Signature */}
      <div className="fixed bottom-4 right-8 text-[#FFD700]/30 font-serif italic text-[10px] tracking-widest pointer-events-none">
        made by Iris
      </div>

    </div>
  );
};