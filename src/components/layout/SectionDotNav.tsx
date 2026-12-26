import { useEffect, useState } from 'react';
import './SectionDotNav.css';

const SECTIONS = [
  { id: 'home-hero', label: 'Home' },
  { id: 'about', label: 'Who We Are' },
  { id: 'home-services', label: 'Our Services' },
  { id: 'upcoming-events', label: 'Upcoming Events' },
  { id: 'values', label: 'Purpose & Values' },
  { id: 'home-contact', label: 'Get In Touch' },
] as const;

/**
 * EMPL-inspired floating right-edge vertical dot navigation for the homepage.
 * Inactive dots render as hollow orange outlines; the active section dot fills solid.
 */
export function SectionDotNav() {
  const [activeId, setActiveId] = useState<string>('home-hero');

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const midpoint = window.innerHeight * 0.42;
      let current: string = SECTIONS[0].id;
      for (const s of SECTIONS) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= midpoint) {
          current = s.id;
        }
      }
      setActiveId(current);
    };
    const queue = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, []);

  const scrollTo = (id: string) => {
    if (id === 'home-hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <nav className="section-dot-nav" aria-label="Section navigation">
      <ul>
        {SECTIONS.map((s) => {
          const isActive = activeId === s.id;
          return (
            <li key={s.id}>
              <button
                type="button"
                className={`section-dot-nav__dot${isActive ? ' is-active' : ''}`}
                aria-label={`Jump to ${s.label}`}
                aria-current={isActive ? 'location' : undefined}
                title={s.label}
                onClick={() => scrollTo(s.id)}
              >
                <span className="section-dot-nav__tooltip" aria-hidden="true">
                  {s.label}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
