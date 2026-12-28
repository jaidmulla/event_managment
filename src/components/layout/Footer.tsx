import React from 'react';
import { Link } from 'react-router-dom';
import { TRANCE_LOGO_LIGHT_URL } from '../../lib/mediaAssets';
import { useData } from '../../context/DataContext';
import { publicPhoneHref } from '../../lib/publicContact';
import { SEED_SETTINGS } from '../../lib/seedData';
import './Footer.css';

export const Footer: React.FC = () => {
  const { services, settings } = useData();
  const year = new Date().getFullYear();
  const tagline = settings.tagline?.trim() || SEED_SETTINGS.tagline;

  return (
    <footer className="site-footer">
      <div className="container container--wide">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" aria-label="Trance Events and Management">
              <img
                src={TRANCE_LOGO_LIGHT_URL}
                alt="Trance Events and Management"
                className="footer-brand__logo"
              />
            </Link>
            {tagline && <p className="footer-brand__tagline">{tagline}</p>}
            <p className="footer-brand__desc">
              Strategic business consultancy and refined event management — connecting curated
              gifting, live artist coordination, and brand promotions into memorable experiences.
            </p>
          </div>

          <div>
            <h3 className="footer-heading">Navigation</h3>
            <ul className="footer-list">
              <li><Link to="/" className="footer-link">Home</Link></li>
              <li><Link to="/#services" className="footer-link">Services</Link></li>
              <li><Link to="/contact" className="footer-link">Contact</Link></li>
              <li><Link to="/contact?type=booking" className="footer-link">Request Appointment</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Published Services</h3>
            <ul className="footer-list">
              {services.map((svc) => (
                <li key={svc.id}>
                  <Link to={`/services/${svc.slug}`} className="footer-link">
                    {svc.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Connect</h3>
            <ul className="footer-list">
              <li className="footer-contact-item">
                <span className="footer-contact-icon-wrap" aria-hidden="true">
                  <img className="footer-contact-icon" src="/phone.png" alt="" width={18} height={18} decoding="async" />
                </span>
                {publicPhoneHref(settings.phone) ? (
                  <a className="footer-link" href={publicPhoneHref(settings.phone)}>{settings.phone}</a>
                ) : (
                  <span>{settings.phone}</span>
                )}
              </li>
              <li className="footer-contact-item">
                <span className="footer-contact-icon-wrap" aria-hidden="true">
                  <img className="footer-contact-icon" src="/gmail.png" alt="" width={18} height={18} decoding="async" />
                </span>
                <a className="footer-link" href={`mailto:${settings.email}`}>{settings.email}</a>
              </li>
              <li className="footer-contact-item">
                <span className="footer-contact-icon-wrap" aria-hidden="true">
                  <img className="footer-contact-icon" src="/Location.png" alt="" width={18} height={18} decoding="async" />
                </span>
                <span>{settings.address}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span className="footer-copy">
            © {year} | {settings.companyName}. All rights reserved.
          </span>
          <span className="footer-credit">
            Developed by{' '}
            <a
              href="https://www.nexvoratechindia.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              NexvoraTechIndia
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
};
