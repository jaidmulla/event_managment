import './PublicBackground.css';

// The shared dot pattern is painted once by CSS instead of redrawing a
// full-viewport WebGL canvas on every frame while visitors scroll.
export function PublicBackground() {
  return <div className="public-backdrop" aria-hidden="true" />;
}