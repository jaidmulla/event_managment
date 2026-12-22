import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ADMIN_LOGIN, LOGO_CLICK_LIMIT, countLogoClick, createAdminEntryState, emptyLogoSequence } from '../../lib/adminRoutes';
import { TRANCE_LOGO_URL } from '../../lib/mediaAssets';
import GooeyNav from '../ui/GooeyNav.jsx';
import { InquiryIcon } from '../icons/InquiryIcon';
import { IconMenu, IconClose } from '../icons/BrandIcons';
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
  const [section, setSection] = useState('home');
  const [compact, setCompact] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 860px)').matches);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 860px)');
    const update = () => { setCompact(media.matches); if (!media.matches) setMenuOpen(false); };
    media.addEventListener('change', update);
    update();
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [key]);
  useEffect(() => {
    if (!menuOpen) return;
    const onOutside = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setMenuOpen(false); toggleRef.current?.focus(); }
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

  const handleLogoClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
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
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const active = home ? section : pathname.startsWith('/services') ? 'services' : 'contact';

  return (
    <div className={'navbar-wrap' + (scrolled ? ' is-scrolled' : '')}>
      <header ref={headerRef} className="navbar-glass" aria-label="Trance Events website header">
        <Link to="/" className="navbar-brand" aria-label="Trance Events and Management Home"
          onClick={handleLogoClick}>
          <img src={TRANCE_LOGO_URL} alt="Trance Events and Management" className="navbar-brand__img" />
        </Link>
        {!compact && <GooeyNav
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
        />}
        <Link to="/contact?type=general" className="navbar-inquiry cta-glass-red" aria-label="Inquire Now" onClick={() => setMenuOpen(false)}>
          <InquiryIcon />
          <span>Inquire Now</span>
        </Link>
        {compact && (
          <>
            <button ref={toggleRef} type="button" className="navbar-mobile-toggle"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-controls="mobile-navigation" aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}>
              {menuOpen ? <IconClose size={23} /> : <IconMenu size={23} />}
            </button>
            <nav id="mobile-navigation" className="navbar-mobile-menu" aria-label="Mobile navigation" hidden={!menuOpen}>
              {NAV_ITEMS.map((item) => (
                <Link key={item.id} to={item.to}
                  aria-current={item.id === active ? (home && active !== 'home' ? 'location' : 'page') : undefined}
                  onClick={() => {
                    setMenuOpen(false);
                    if (item.id === 'home' && home && !window.location.hash) window.scrollTo({ top: 0, behavior: 'auto' });
                  }}>{item.label}</Link>
              ))}
            </nav>
          </>
        )}
      </header>
    </div>
  );
}
