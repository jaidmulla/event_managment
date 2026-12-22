import React, { useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { TRANCE_LOGO_URL } from '../../lib/mediaAssets';
import {
  IconAppointment,
  IconCalendar,
  IconClose,
  IconContact,
  IconDashboard,
  IconExternal,
  IconImage,
  IconInbox,
  IconLogOut,
  IconMenu,
  IconSettings,
  ServiceIcon,
} from '../../components/icons/BrandIcons';

export const AdminLayout: React.FC = () => {
  const { user, loading, signOut, isFirebaseConfigured } = useAuth();
  const { inquiries, refreshAdmin } = useData();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    if (user) {
      void refreshAdmin();
    }
  }, [user, refreshAdmin]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: 'var(--text-secondary)' }}>
        Loading workspace…
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  const generalCount = inquiries.filter((i) => i.type === 'general').length;
  const serviceCount = inquiries.filter((i) => i.type === 'service').length;
  const bookingCount = inquiries.filter((i) => i.type === 'booking').length;

  const pageTitle = (() => {
    const p = location.pathname;
    if (p.includes('/admin/services')) return 'Services Management';
    if (p.includes('/admin/events')) return 'Upcoming Events';
    if (p.includes('/admin/banners')) return 'Hero Banners';
    if (p.includes('/admin/inquiries/general')) return 'General Inquiries';
    if (p.includes('/admin/inquiries/service')) return 'Service Inquiries';
    if (p.includes('/admin/inquiries/booking')) return 'Booking Requests';
    if (p.includes('/admin/settings')) return 'Site Settings';
    return 'Dashboard Overview';
  })();

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar ${sidebarOpen ? 'is-open' : ''}`} aria-label="Admin sidebar">
        <div className="admin-sidebar__brand">
          <img src={TRANCE_LOGO_URL} alt="Trance Events" className="admin-sidebar__logo" />
          <button
            type="button"
            className="navbar-toggle admin-menu-btn"
            style={{ marginLeft: 'auto', width: 34, height: 34 }}
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <IconClose size={18} />
          </button>
        </div>

        <nav className="admin-nav">
          <NavLink
            to="/admin"
            end
            className={({ isActive }) => `admin-nav__item ${isActive ? 'is-active' : ''}`}
          >
            <IconDashboard size={18} />
            <span>Overview</span>
          </NavLink>

          <span className="admin-sidebar__section-label">Content</span>

          <NavLink
            to="/admin/services"
            className={({ isActive }) => `admin-nav__item ${isActive ? 'is-active' : ''}`}
          >
            <ServiceIcon iconKey="consultancy" size={18} />
            <span>Services</span>
          </NavLink>

          <NavLink
            to="/admin/events"
            className={({ isActive }) => `admin-nav__item ${isActive ? 'is-active' : ''}`}
          >
            <IconCalendar size={18} />
            <span>Upcoming Events</span>
          </NavLink>

          <NavLink
            to="/admin/banners"
            className={({ isActive }) => `admin-nav__item ${isActive ? 'is-active' : ''}`}
          >
            <IconImage size={18} />
            <span>Hero Banners</span>
          </NavLink>

          <span className="admin-sidebar__section-label">Inquiries</span>

          <NavLink
            to="/admin/inquiries/general"
            className={({ isActive }) => `admin-nav__item ${isActive ? 'is-active' : ''}`}
          >
            <IconContact size={18} />
            <span>General Inquiries</span>
            <span className="admin-nav__count">{generalCount}</span>
          </NavLink>

          <NavLink
            to="/admin/inquiries/service"
            className={({ isActive }) => `admin-nav__item ${isActive ? 'is-active' : ''}`}
          >
            <IconInbox size={18} />
            <span>Service Inquiries</span>
            <span className="admin-nav__count">{serviceCount}</span>
          </NavLink>

          <NavLink
            to="/admin/inquiries/booking"
            className={({ isActive }) => `admin-nav__item ${isActive ? 'is-active' : ''}`}
          >
            <IconAppointment size={18} />
            <span>Booking Requests</span>
            <span className="admin-nav__count">{bookingCount}</span>
          </NavLink>

          <span className="admin-sidebar__section-label">System</span>

          <NavLink
            to="/admin/settings"
            className={({ isActive }) => `admin-nav__item ${isActive ? 'is-active' : ''}`}
          >
            <IconSettings size={18} />
            <span>Settings</span>
          </NavLink>
        </nav>

        <div style={{ paddingTop: 14, borderTop: '1px solid var(--border-silver)', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Link to="/" className="admin-nav__item" style={{ fontSize: '0.84rem' }}>
            <IconExternal size={16} />
            <span>View Public Site</span>
          </Link>
          <button
            type="button"
            className="admin-nav__item"
            style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer', fontSize: '0.84rem' }}
            onClick={() => void signOut()}
          >
            <IconLogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="admin-drawer-backdrop"
          style={{ zIndex: 35, justifyContent: 'flex-start' }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="admin-main">
        <header className="admin-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              type="button"
              className="navbar-toggle admin-menu-btn"
              aria-label="Open admin menu"
              onClick={() => setSidebarOpen(true)}
            >
              <IconMenu size={20} />
            </button>
            <h1 className="admin-topbar__title">{pageTitle}</h1>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className={`badge ${isFirebaseConfigured ? 'badge--green' : 'badge--amber'}`}>
              {isFirebaseConfigured ? 'Firestore Live' : 'Local Preview'}
            </span>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              {user.email}
            </span>
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
