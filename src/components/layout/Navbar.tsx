import { useScrollDirection } from "../../hooks/useScrollDirection";
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ADMIN_LOGIN,
  LOGO_CLICK_LIMIT,
  countLogoClick,
  createAdminEntryState,
  emptyLogoSequence,
} from '../../lib/adminRoutes';
import { IconMenu, IconClose } from '../icons/BrandIcons';
import { InquiryIcon } from '../icons/InquiryIcon';
import './Navbar.css';

type NavItem = { id: string; label: string; to: string; section?: string };
const NAV_ITEMS: readonly NavItem[] = [
  { id: 'home', label: 'Home', to: '/' },
  { id: 'about', label: 'About Us', to: '/#about', section: 'about' },
  { id: 'services', label: 'Services', to: '/services', section: 'home-services' },
  { id: 'events', label: 'Events', to: '/#upcoming-events', section: 'upcoming-events' },
  { id: 'values', label: 'Values', to: '/#values', section: 'values' },
  { id: 'contact', label: 'Contact', to: '/contact', section: 'home-contact' },
];

export function Navbar() {
  const { hidden: navHidden } = useScrollDirection(8);
  const { pathname, key } = useLocation();
  const home = pathname === '/';
  const navigate = useNavigate();
  const logoSequence = useRef(emptyLogoSequence());

  useEffect(() => {
    const interrupt = (event: MouseEvent | globalThis.MouseEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest('.navbar-brand')) {
        logoSequence.current = emptyLogoSequence();
      }
    };
    document.addEventListener('click', interrupt, true);
    return () => document.removeEventListener('click', interrupt, true);
  }, []);

  const [scrolled, setScrolled] = useState(false);
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    if (scrolled || !home) setRevealed(true);
  }, [scrolled, home]);
  const [section, setSection] = useState('home');
  const [compact, setCompact] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 920px)').matches
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 920px)');
    const update = () => {
      setCompact(media.matches);
      if (!media.matches) setMenuOpen(false);
    };
    media.addEventListener('change', update);
    update();
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [key]);

  useEffect(() => {
    if (!menuOpen) return;
    const onOutside = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 40);
      if (!home) return;
      const header = document.querySelector('header.navbar-editorial');
      const cutoff = Math.max(header?.getBoundingClientRect().bottom ?? 92, 92) + 80;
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
    const observer =
      typeof ResizeObserver !== 'undefined' && main ? new ResizeObserver(queue) : null;
    if (observer && main) observer.observe(main);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      observer?.disconnect();
    };
  }, [home]);

  const handleLogoClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) {
      return;
    }
    setMenuOpen(false);
    logoSequence.current = countLogoClick(logoSequence.current, Date.now());
    if (logoSequence.current.count >= LOGO_CLICK_LIMIT) {
      event.preventDefault();
      logoSequence.current = emptyLogoSequence();
      navigate(ADMIN_LOGIN, { state: createAdminEntryState() });
      return;
    }
    if (home && !window.location.hash) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const active = home ? section : pathname.startsWith('/services') ? 'services' : 'contact';
  const solidBar = scrolled || !home || menuOpen;

  return (
    <div className={`navbar-wrap${solidBar ? ' is-scrolled' : ''}${home && !revealed && !menuOpen ? ' nav-at-top' : ''}`}>
      <header ref={headerRef} className={`navbar-editorial trance-nav-auto ${navHidden ? "trance-nav-auto--hidden" : ""}`} aria-label="Trance Events website header">
        <div className="navbar-editorial__inner">
          <Link
            to="/"
            className="navbar-brand"
            aria-label="Trance Events and Management Home"
            onClick={handleLogoClick}
          >
            <img
              src="/trance-logo-web.webp"
              alt="Trance Events and Management"
              className="navbar-brand__img"
            />
          </Link>

          {!compact && (
            <nav className="navbar-links" aria-label="Primary navigation">
              {NAV_ITEMS.filter((item) => item.id !== 'home').map((item) => {
                const isActive = item.id === active;
                return (
                  <Link
                    key={item.id}
                    to={item.to}
                    className={`navbar-link${isActive ? ' is-active' : ''}`}
                    aria-current={
                      isActive ? (home && active !== 'home' ? 'location' : 'page') : undefined
                    }
                    onClick={() => {
                      if (item.id === 'home' && home && !window.location.hash) {
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                to="/contact?type=general"
                className="navbar-inquiry"
                aria-label="Inquire Now"
              >
                <InquiryIcon tone="light" />
                <span>Inquire Now</span>
              </Link>
            </nav>
          )}

          {compact && (
            <div className="navbar-mobile-controls">
              <Link
                to="/contact?type=general"
                className="navbar-inquiry navbar-inquiry--mobile"
                aria-label="Inquire Now"
                onClick={() => setMenuOpen(false)}
              >
                Inquire
              </Link>
              <button
                ref={toggleRef}
                type="button"
                className="navbar-mobile-toggle"
                aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-controls="mobile-navigation"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((open) => !open)}
              >
                {menuOpen ? <IconClose size={22} /> : <IconMenu size={22} />}
              </button>
            </div>
          )}
        </div>

        {compact && (
          <nav
            id="mobile-navigation"
            className="navbar-mobile-menu"
            aria-label="Mobile navigation"
            hidden={!menuOpen}
          >
            {NAV_ITEMS.filter((item) => item.id !== 'home').map((item) => (
              <Link
                key={item.id}
                to={item.to}
                className={`navbar-mobile-link${item.id === active ? ' is-active' : ''}`}
                aria-current={
                  item.id === active ? (home && active !== 'home' ? 'location' : 'page') : undefined
                }
                onClick={() => {
                  setMenuOpen(false);
                  if (item.id === 'home' && home && !window.location.hash) {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </header>
    </div>
  );
}
