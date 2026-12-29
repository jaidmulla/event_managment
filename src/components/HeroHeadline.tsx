import { useEffect, useState } from 'react';
import './HeroHeadline.css';

// Edit these lines to change the headlines.
const LINES = [
  'Grand Spaces & Iconic Celebrations',
  'Architectural Venues & Unforgettable Galas',
  'Dream Weddings, Beautifully Planned',
  'Corporate Events That Leave a Mark',
];

export function HeroHeadline() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % LINES.length), 4000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="home-headline" role="heading" aria-level={1}>
      {LINES.map((line, i) => (
        <span key={line} className={i === index ? 'is-active' : ''} aria-hidden={i !== index}>{line}</span>
      ))}
    </div>
  );
}
