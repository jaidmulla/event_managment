import type { ComponentType } from 'react';
declare const ParticleText: ComponentType<{
  text: string;
  className?: string;
  inlineLayout?: boolean;
  color?: string;
  highlightColor?: string;
  highlightMode?: 'motion' | 'always' | 'none';
  particleSize?: number;
  density?: number;
  scatter?: number;
  gatherDuration?: number;
  stagger?: number;
  idleDrift?: number;
  pointerRepel?: number;
  repelRadius?: number;
  clickBurst?: boolean;
  glow?: boolean;
}>;
export default ParticleText;

