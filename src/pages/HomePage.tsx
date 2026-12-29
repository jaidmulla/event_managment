import { HeroHeadline } from '../components/HeroHeadline';
import { AboutSection } from '../components/sections/AboutSection';
import { OurServicesShowcase } from '../components/sections/OurServicesShowcase';
import { UpcomingExperiencesSection } from '../components/sections/UpcomingExperiencesSection';
import '../styles/emerald-reference.css';
import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { SectionDotNav } from '../components/layout/SectionDotNav';
import { IconArrowRight, ServiceIcon } from '../components/icons/BrandIcons';
import { SectionBadgeIcon } from '../components/icons/SectionBadgeIcon';
import { PRINCIPLE_FLATICON_MAP } from '../components/icons/serviceIconMap';
import { publicPhoneHref } from '../lib/publicContact';
import { SEED_SETTINGS } from '../lib/seedData';
import './HomePage.css';
import { UpcomingEventsSection } from "../components/sections/UpcomingEventsSection";


export const HomePage: React.FC = () => {
  const { settings, resolveImage } = useData();
  const [params] = useSearchParams();
  const classicHero =
    params.get('hero') === 'classic' || import.meta.env.VITE_TRANCE_HERO_MODE === 'classic';
  const tagline = settings.tagline?.trim() || SEED_SETTINGS.tagline;

  return (
    <>
              {!classicHero && <SectionDotNav />}

      {/* 1. FULL-BLEED DARK HALFTONE HERO */}
      {classicHero }

      {/* 2. WHO WE ARE — White-washed editorial photo band */}
            <section id="hero" className="hero-section on-dark">
        <div className="ambient-orb ambient-orb-1" aria-hidden="true" />
        <div className="ambient-orb ambient-orb-2" aria-hidden="true" />
        <video
          id="heroVideo"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/og/hero-poster.jpg"
          aria-hidden="true"
        >
          <source src="/og/gemini_generated_video_4610ee01.mp4" type="video/mp4" />
        </video>
        <div className="hero-scrim" aria-hidden="true" />
        <div className="hero-content">
          <p className="eyebrow-dark">Trance Events &amp; Management</p>
          <HeroHeadline />
          <p className="hero-subtitle">
            Luxury hotel management, bespoke weddings, corporate summits, and grand galas curated with calm architectural precision.
          </p>
          <div className="hero-actions">
            <a href="#events" className="btn-primary-gold">Explore Calendar</a>
            <Link to="/contact" className="btn-outline-light">Book Consultation</Link>
          </div>
        </div>
      </section>
        <UpcomingExperiencesSection />
              <AboutSection />
      <OurServicesShowcase />
      <UpcomingEventsSection />


      {/* 3. OUR SERVICES — White header + full-bleed dark photo columns */}
      

      {/* 4. UPCOMING EVENTS — Pure White band with sharp editorial cards */}
            
      {/* 5. PURPOSE & CORE VALUES — Full-bleed dark photo band + charcoal cards */}
      <section id="values" className="empl-values" aria-labelledby="purpose-heading">
        <div className="empl-values__bg" aria-hidden="true">
          <img
            src={resolveImage(undefined, 'hero-summit')}
            alt=""
            loading="lazy"
            decoding="async"
          />
          <div className="empl-values__scrim" />
        </div>
        <div className="container container--wide empl-values__content">
          <span className="empl-bar" aria-hidden="true" />
          <span className="eyebrow empl-eyebrow empl-eyebrow--light">
            <SectionBadgeIcon section="values" />
            <span data-values-label>Purpose &amp; Principles</span>
          </span>
          <h2 data-values-title id="purpose-heading" className="section-heading section-heading--light empl-stacked">
            Vision &amp;{' '}{' '}Values
          </h2>

          <div className="empl-statements">
            <div className="empl-statement">
              <div className="empl-statement__head">
                <span className="empl-flaticon-chip empl-flaticon-chip--light" aria-hidden="true">
                  <img src="/Our%20Vision.png" alt="" width={30} height={30} loading="lazy" decoding="async" />
                </span>
                <h3 className="empl-statement__title">{settings.visionTitle}</h3>
              </div>
              <p className="empl-statement__text">{settings.visionText}</p>
            </div>
            <div className="empl-statement">
              <div className="empl-statement__head">
                <span className="empl-flaticon-chip empl-flaticon-chip--light" aria-hidden="true">
                  <img src="/Our%20Mission.png" alt="" width={30} height={30} loading="lazy" decoding="async" />
                </span>
                <h3 className="empl-statement__title">{settings.missionTitle}</h3>
              </div>
              <p className="empl-statement__text">{settings.missionText}</p>
            </div>
          </div>

          <div className="empl-values-grid">
            {settings.coreValues.map((val) => {
              const iconSrc = PRINCIPLE_FLATICON_MAP[val.id] || PRINCIPLE_FLATICON_MAP[val.title];
              return (
                <div key={val.id} className="empl-value-card">
                  <div className="empl-value-card__icon" aria-hidden="true">
                    {iconSrc ? (
                      <img src={iconSrc} alt="" width={36} height={36} loading="lazy" decoding="async" />
                    ) : (
                      <ServiceIcon iconKey={val.iconKey} size={28} />
                    )}
                  </div>
                  <h3 className="empl-value-card__title">{val.title}</h3>
                  <p className="empl-value-card__desc">{val.description}</p>
                </div>
);
            })}
          </div>
        </div>
      </section>

      {/* 6. GET IN TOUCH — Balanced 2-column editorial layout */}
      <section id="home-contact" className="section empl-contact" aria-labelledby="home-contact-heading">
        <div className="container container--wide">
          <div className="empl-contact__layout">
            <div className="empl-contact__left">
              <span className="empl-bar" aria-hidden="true" />
              <span className="eyebrow empl-eyebrow">
                <img
                  className="eyebrow-icon section-badge-icon"
                  src="/communication.png"
                  alt=""
                  width={20}
                  height={20}
                  decoding="async"
                />
                <span>Let&apos;s Connect</span>
              </span>
              <h2 id="home-contact-heading" className="section-heading empl-stacked">
                Get In{' '}
                <br />
                Touch
              </h2>
              {tagline && <p className="empl-contact__tagline">{tagline}</p>}

              <div className="empl-contact__info">
                <div className="empl-contact__group">
                  <span className="empl-tag">Contact Us</span>
                  <div className="empl-contact__direct">
                    <span className="empl-contact__direct-item">
                      <img src="/phone.png" alt="" width={22} height={22} decoding="async" />
                      {publicPhoneHref(settings.phone) ? (
                        <a href={publicPhoneHref(settings.phone)}>{settings.phone}</a>
                      ) : (
                        <span>{settings.phone}</span>
                      )}
                    </span>
                    <span className="empl-contact__direct-item">
                      <img src="/gmail.png" alt="" width={22} height={22} decoding="async" />
                      <a href={`mailto:${settings.email}`}>{settings.email}</a>
                    </span>
                  </div>
                </div>

                <div className="empl-contact__details">
                  <div>
                    <span className="empl-tag">Our Office</span>
                    <div className="empl-contact__detail-row">
                      <img src="/Location.png" alt="" width={24} height={24} decoding="async" />
                      <div>
                        <p className="empl-contact__city">{settings.companyName}</p>
                        <p className="empl-contact__addr">{settings.address}</p>
                      </div>
                    </div>
                  </div>
                  <div>
                    <span className="empl-tag">Business Hours</span>
                    <div className="empl-contact__detail-row">
                      <img src="/Time.png" alt="" width={24} height={24} decoding="async" />
                      <div>
                        <p className="empl-contact__city">Consultation</p>
                        <p className="empl-contact__addr">{settings.businessHours}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="empl-contact__actions">
                  <Link to="/contact?type=general" className="btn btn--primary">
                    Send an Inquiry
                    <IconArrowRight size={15} className="btn-arrow" />
                  </Link>
                  <Link to="/services" className="btn btn--glass">
                    Explore Services
                  </Link>
                </div>
              </div>
            </div>

            <div className="empl-contact__right">
              <Link to="/contact?type=booking" className="empl-contact__block-cta">
                <span className="empl-contact__block-icon-wrap" aria-hidden="true">
                  <img
                    className="empl-contact__block-icon"
                    src="/Event%20Calendar.png"
                    alt=""
                    width={28}
                    height={28}
                    decoding="async"
                  />
                </span>
                <span className="empl-contact__block-copy">
                  <span className="empl-contact__block-title">Request Appointment</span>
                  <span className="empl-contact__block-sub">
                    Schedule a consultation for events, gifting, artists, or brand promotions.
                  </span>
                </span>
                <IconArrowRight size={20} className="empl-contact__block-arrow" />
              </Link>

              {settings.mapEmbedUrl && (
                <div className="empl-contact__map">
                  <iframe
                    title="Trance Events and Management location map"
                    src={settings.mapEmbedUrl}
                    width="100%"
                    height="100%"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
);
};
