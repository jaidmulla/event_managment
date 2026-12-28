import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { GlassPanel } from '../components/ui/GlassPanel';
import './NotFoundPage.css';

export function NotFoundPage() {
  useEffect(() => {
    const original = document.title;
    document.title = 'Page Not Found | Trance Events and Management';
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, follow';
    document.head.appendChild(robots);
    return () => { document.title = original; robots.remove(); };
  }, []);
  return (
    <section className="not-found">
      <GlassPanel radius="xl" className="not-found__card">
        <p className="not-found__number" aria-hidden="true">404</p>
        <h1>Page Not Found</h1>
        <p>The page you are looking for may have moved or is no longer available.</p>
        <div className="not-found__actions">
          <Link className="not-found__home" to="/">Back to Home</Link>
          <Link className="not-found__secondary" to="/#services">Explore Services</Link>
        </div>
      </GlassPanel>
    </section>
  );
}
