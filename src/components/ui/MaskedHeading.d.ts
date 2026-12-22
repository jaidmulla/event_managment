import type { ComponentType, HTMLAttributes } from 'react';

declare const MaskedHeading: ComponentType<HTMLAttributes<HTMLElement> & {
  text: string;
  tag?: 'span' | 'h1' | 'h2' | 'h3';
  mediaType?: 'image' | 'video';
  src: string;
  poster?: string;
  fillScale?: number;
  parallax?: number;
  drift?: number;
  brightness?: number;
  saturation?: number;
  reveal?: 'scale' | 'rise' | 'blur' | 'wipe';
  trigger?: 'view' | 'mount' | 'hover';
  duration?: number;
  stagger?: number;
  align?: 'left' | 'center' | 'right';
  weight?: number;
  lineHeight?: number;
  textScale?: number | null;
}>;
export default MaskedHeading;
