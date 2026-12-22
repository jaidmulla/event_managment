import type { ComponentType } from 'react';

declare const Antigravity: ComponentType<{
  colors?: string[];
  colorMode?: 'conic' | 'radial' | 'random' | 'flow';
  count?: number;
  magnetRadius?: number;
  ringRadius?: number;
  particleSize?: number;
  particleShape?: 'capsule' | 'sphere' | 'box' | 'tetrahedron';
  waveSpeed?: number;
  pulseSpeed?: number;
  colorSpeed?: number;
  fieldStrength?: number;
  ambient?: number;
  interactive?: boolean;
  clickRipple?: boolean;
  intro?: boolean;
  lightMode?: boolean;
  opacity?: number;
  maxDevicePixelRatio?: number;
}>;
export default Antigravity;
