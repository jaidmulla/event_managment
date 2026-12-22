import React from 'react';
import { Link } from 'react-router-dom';
import { TRANCE_LOGO_URL } from '../../lib/mediaAssets';
import { useData } from '../../context/DataContext';
import { publicPhoneHref } from '../../lib/publicContact';
import AnimatedContent from '../ui/AnimatedContent';
import FoldText from '../ui/FoldText';
import './Footer.css';

export const Footer: React.FC = () => {
  const { services, settings } = useData();
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container container--wide">
        <AnimatedContent className="footer-grid" distance={28} stagger={0.07} duration={0.7} threshold={0.05}>
          <div>
            <Link to="/" aria-label="Trance Events and Management">
              <img
                src={TRANCE_LOGO_URL}
                alt="Trance Events and Management"
                className="footer-brand__logo"
              />
            </Link>
            <p className="footer-brand__desc">
              Strategic business consultancy and refined event management — connecting curated
              gifting, live artist coordination, and brand promotions into memorable experiences.
            </p>
          </div>

          <div>
            <h3 className="footer-heading"><FoldText text={"Navigation"} /></h3>
            <ul className="footer-list">
              <li><Link to="/" className="footer-link">Home</Link></li>
              <li><Link to="/services" className="footer-link">Services</Link></li>
              <li><Link to="/contact" className="footer-link">Contact</Link></li>
              <li><Link to="/contact?type=booking" className="footer-link">Request Appointment</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading"><FoldText text={"Published Services"} /></h3>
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
            <h3 className="footer-heading"><FoldText text={"Connect"} /></h3>
            <ul className="footer-list">
              <li className="footer-contact-item">
                <img className="footer-contact-icon" src="/phone.png" alt="" width={20} height={20} decoding="async" />
                {publicPhoneHref(settings.phone) ? <a className="footer-link" href={publicPhoneHref(settings.phone)}>{settings.phone}</a> : <span>{settings.phone}</span>}
              </li>
              <li className="footer-contact-item">
                <img className="footer-contact-icon" src="/gmail.png" alt="" width={20} height={20} decoding="async" />
                <a className="footer-link" href={`mailto:${settings.email}`}>{settings.email}</a>
              </li>
              <li className="footer-contact-item">
                <img className="footer-contact-icon footer-contact-icon--location" src="/Location.png" alt="" width={20} height={20} decoding="async" />
                <span>{settings.address}</span>
              </li>
            </ul>
          </div>
        </AnimatedContent>

        <div className="footer-bottom">
          <span>
            © {year} {settings.companyName}. All rights reserved.
          </span>
          <span className="footer-credit">
            Developed by{' '}
            <a href="https://www.nexvoratechindia.com" target="_blank" rel="noopener noreferrer">NexvoraTechIndia</a>
          </span>

        </div>
      </div>
    </footer>
  );
};
