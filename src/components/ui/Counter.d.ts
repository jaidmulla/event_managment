import type { ComponentType, CSSProperties } from 'react';

declare const Counter: ComponentType<{
  value: number;
  fontSize?: number | string;
  fontWeight?: CSSProperties['fontWeight'];
  direction?: 'auto' | 'up' | 'down' | 'shortest';
  duration?: number;
  bounce?: number;
  stagger?: number;
  fade?: number;
  gap?: number;
  decimals?: number;
  minDigits?: number;
  motionBlur?: boolean;
  intro?: boolean;
  tabular?: boolean;
}>;

export default Counter;
