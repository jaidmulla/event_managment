import React from 'react';

type GlassVariant = 'default' | 'strong' | 'subtle' | 'solid';
type GlassRadius = 'md' | 'lg' | 'xl';

export interface GlassPanelProps extends React.HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'article' | 'aside' | 'header' | 'nav' | 'footer';
  variant?: GlassVariant;
  radius?: GlassRadius;
  interactive?: boolean;
  gradientBorder?: boolean;
  children: React.ReactNode;
}

/**
 * Reusable Trance Fresh Glass surface component.
 * Uses CSS variables from tokens.css with automatic solid fallback for browsers
 * without backdrop-filter support. Use variant="solid" inside another GlassPanel
 * to prevent nested backdrop filters.
 */
export const GlassPanel: React.FC<GlassPanelProps> = ({
  as: Tag = 'div',
  variant = 'default',
  radius = 'md',
  interactive = false,
  gradientBorder = false,
  className = '',
  children,
  ...rest
}) => {
  const classes = [
    'glass-panel',
    variant !== 'default' ? `glass-panel--${variant}` : '',
    radius !== 'md' ? `glass-panel--${radius}` : '',
    interactive ? 'glass-panel--interactive' : '',
    gradientBorder ? 'gradient-border-card' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Tag className={classes} {...rest}>
      {children}
    </Tag>
  );
};
