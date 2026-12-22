import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';

interface MagneticLinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string;
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

interface MagneticNativeButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  to?: undefined;
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

export type MagneticButtonProps = MagneticLinkProps | MagneticNativeButtonProps;

/**
 * Subtle magnetic hover interaction for desktop CTAs.
 * Automatically inert on coarse pointers (mobile) and prefers-reduced-motion.
 */
export const MagneticButton: React.FC<MagneticButtonProps> = (props) => {
  const { children, className = 'btn btn--primary', strength = 0.22 } = props;
  const linkRef = useRef<HTMLAnchorElement | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const canAnimate = () => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (window.matchMedia('(pointer: coarse)').matches) return false;
    return true;
  };

  const updateOffset = (el: HTMLElement | null, clientX: number, clientY: number) => {
    if (!canAnimate() || !el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    setOffset({
      x: Math.max(-8, Math.min(8, (clientX - cx) * strength)),
      y: Math.max(-6, Math.min(6, (clientY - cy) * strength)),
    });
  };

  const style: React.CSSProperties =
    offset.x !== 0 || offset.y !== 0
      ? { transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }
      : {};

  if (typeof props.to === 'string') {
    const { to, strength: _s, className: _c, children: _ch, onMouseMove, onMouseLeave, ...anchorRest } = props;
    return (
      <Link
        ref={linkRef}
        to={to}
        className={className}
        style={style}
        onMouseMove={(e) => {
          updateOffset(linkRef.current, e.clientX, e.clientY);
          onMouseMove?.(e);
        }}
        onMouseLeave={(e) => {
          setOffset({ x: 0, y: 0 });
          onMouseLeave?.(e);
        }}
        {...anchorRest}
      >
        {children}
      </Link>
    );
  }

  const {
    to: _to,
    strength: _s,
    className: _c,
    children: _ch,
    type = 'button',
    onMouseMove,
    onMouseLeave,
    ...btnRest
  } = props;

  return (
    <button
      ref={btnRef}
      type={type}
      className={className}
      style={style}
      onMouseMove={(e) => {
        updateOffset(btnRef.current, e.clientX, e.clientY);
        onMouseMove?.(e);
      }}
      onMouseLeave={(e) => {
        setOffset({ x: 0, y: 0 });
        onMouseLeave?.(e);
      }}
      {...btnRest}
    >
      {children}
    </button>
  );
};
