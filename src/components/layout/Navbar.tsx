import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { TRANCE_LOGO_URL } from '../../lib/mediaAssets';
import GooeyNav from '../ui/GooeyNav.jsx';
import { InquiryIcon } from '../icons/InquiryIcon';
import './Navbar.css';

type NavItem = { id: string; label: string; to: string; section?: string };
const NAV_ITEMS: readonly NavItem[] = [
  { id: 'home', label: 'Home', to: '/' },
  { id: 'events', label: 'Events', to: '/#upcoming-events', section: 'upcoming-events' },
  { id: 'services', label: 'Services', to: '/services', section: 'home-services' },
  { id: 'about', label: 'About', to: '/#about', section: 'about' },
  { id: 'values', label: 'Values', to: '/#values', section: 'values' },
  { id: 'contact', label: 'Contact', to: '/contact', section: 'home-contact' },
];

export function Navbar() {
  const { pathname } = useLocation();
  const home = pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [section, setSection] = useState('home');

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 24);
      if (!home) return;
      const header = document.querySelector('header.navbar-glass');
      const cutoff = (header?.getBoundingClientRect().bottom ?? 105) + 48;
      let current = 'home';
      for (const item of NAV_ITEMS) {
        if (!item.section) continue;
        const node = document.getElementById(item.section);
        if (node && node.getBoundingClientRect().top <= cutoff) current = item.id;
      }
      setSection(current);
    };
    const queue = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    const main = document.getElementById('main-content');
    const observer = typeof ResizeObserver !== 'undefined' && main ? new ResizeObserver(queue) : null;
    if (observer && main) observer.observe(main);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      observer?.disconnect();
    };
  }, [home]);

  const active = home ? section : pathname.startsWith('/services') ? 'services' : 'contact';

  return (
    <div className={'navbar-wrap' + (scrolled ? ' is-scrolled' : '')}>
      <header className="navbar-glass" aria-label="Trance Events website header">
        <Link to="/" className="navbar-brand" aria-label="Trance Events and Management Home"
          onClick={() => { if (home && !window.location.hash) window.scrollTo({ top: 0, behavior: 'auto' }); }}>
          <img src={TRANCE_LOGO_URL} alt="Trance Events and Management" className="navbar-brand__img" />
        </Link>
        <GooeyNav
          items={NAV_ITEMS}
          activeIndex={NAV_ITEMS.findIndex((item) => item.id === active)}
          activeKind={home && active !== 'home' ? 'location' : 'page'}
          theme="light"
          color="#ffd9b8"
          activeTextColor="#8f370b"
          colors={['#e97333', '#f49959', '#ffd9b8']}
          frame={false}
          particleCount={12}
          spread={20}
          animationTime={570}
          timeVariance={140}
          gooeyness={0.5}
          wobble={0.32}
        />
        <Link to="/contact?type=general" className="navbar-inquiry cta-glass-red" aria-label="Inquire Now">
          <InquiryIcon />
          <span>Inquire Now</span>
        </Link>
      </header>
    </div>
  );
}
