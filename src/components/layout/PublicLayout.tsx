import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { PublicBackground } from './PublicBackground';
import './PublicCta.css';

export const PublicLayout: React.FC = () => {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        const frame = window.requestAnimationFrame(() => {
          const top = target.getBoundingClientRect().top + window.scrollY - (Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0);
          window.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
        });
        return () => window.cancelAnimationFrame(frame);
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash, key]);

  return (
    <div className="public-layout" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <PublicBackground />
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" tabIndex={-1} style={{ flex: 1 }} className="page-transition" key={pathname}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};
