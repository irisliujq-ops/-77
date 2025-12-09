export enum TreeState {
  SCATTERED = 'SCATTERED',
  TREE_SHAPE = 'TREE_SHAPE'
}

export interface DualPosition {
  scatter: [number, number, number];
  tree: [number, number, number];
  rotationScatter: [number, number, number];
  rotationTree: [number, number, number];
  scale: number;
  speed: number; // For animation variation
}

export const PALETTE = {
  emeraldDark: '#011c12',
  emerald: '#064e3b', 
  emeraldLight: '#10b981', 
  gold: '#FCC240', // Richer, more saturated gold
  goldDark: '#B8860B',
  starGold: '#FFE5A0', // Pale but warm gold for star
  white: '#FFFFF0',
  red: '#8B0000',
  ruby: '#9B111E', // Deep luxurious red
  sapphire: '#0F2C67', // Deep blue
  copper: '#C87533', // Metallic copper
  pink: '#F472B6', 
  warmGlow: '#FFF5E1' 
};