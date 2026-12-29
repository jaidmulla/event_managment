import './responsive.css'
import './admin-headings.js'
import './admin-login.css'
import './styles/emerald-reference.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/glass.css';
import './styles/global.css';
import './styles/admin.css';
import App from './App';

// Home refreshes restart the cinematic banner. Links to a section still work on normal navigation.
const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
if (window.location.pathname === '/' && navigation?.type === 'reload') {
  const { history, location } = window;
  if ('scrollRestoration' in history) {
    const previous = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    const restoreDefault = () => window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => { history.scrollRestoration = previous; });
    });
    if (document.readyState === 'complete') restoreDefault();
    else window.addEventListener('load', restoreDefault, { once: true });
  }
  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
  window.scrollTo({ top: 0, behavior: 'instant' });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

/* trance-nav-scroll-reveal */
if (typeof window !== 'undefined') {
  const threshold = 120;
  let ticking = false;
  const syncNavVisibility = () => {
    const visible = window.scrollY > threshold;
    document.documentElement.dataset.navVisible = visible ? 'true' : 'false';
    ticking = false;
  };
  syncNavVisibility();
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(syncNavVisibility);
        ticking = true;
      }
    },
    { passive: true }
  );
}

/* trance-hero-auto-rotate */
if (typeof window !== 'undefined') {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heroSlides = [
    {
      heading: 'Grand Spaces & Iconic Celebrations',
      tagline: 'Strategic business consultancy and refined event management — connecting curated gifting, live artist coordination, and brand promotions into memorable experiences.',
    },
    {
      heading: 'Grand Spaces & Iconic Celebrations',
      tagline: 'Bespoke hampers, delegate kits, and calm on-ground coordination tailored for summits, launches, and milestones.',
    },
    {
      heading: 'Grand Spaces & Iconic Celebrations',
      tagline: 'Seamless stage production, acoustic ensembles, and high-impact pavilions engineered for lasting impressions.',
    },
  ];

  let slideIndex = 0;
  const getHeroTargets = () => {
    const hero =
      document.querySelector('#hero, .hero, .hero-section, [class*="hero-section"]') ||
      Array.from(document.querySelectorAll('section')).find((s) => s.querySelector('video'));
    if (!hero) return null;
    const h1 = hero.querySelector('h1');
    const p = hero.querySelector('p');
    if (!h1 || !p) return null;
    return { h1, p };
  };

  if (!reducedMotion) {
    window.setInterval(() => {
      const targets = getHeroTargets();
      if (!targets) return;
      slideIndex = (slideIndex + 1) % heroSlides.length;
      const next = heroSlides[slideIndex];
      document.documentElement.dataset.heroSwap = 'out';
      window.setTimeout(() => {
        targets.h1.textContent = next.heading;
        targets.p.textContent = next.tagline;
        document.documentElement.dataset.heroSwap = 'in';
      }, 380);
    }, 4800);
  }
}

import './valuesIcons';
