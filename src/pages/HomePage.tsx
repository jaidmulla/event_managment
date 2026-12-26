import React, { lazy, Suspense } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { GlassPanel } from '../components/ui/GlassPanel';
import { SectionDotNav } from '../components/layout/SectionDotNav';
import { IconArrowRight, IconCalendar, ServiceIcon } from '../components/icons/BrandIcons';
import { DynamicServiceIcon } from '../components/icons/DynamicServiceIcon';
import { SectionBadgeIcon } from '../components/icons/SectionBadgeIcon';
import { PRINCIPLE_FLATICON_MAP, SERVICE_FLATICON_MAP } from '../components/icons/serviceIconMap';
import { demoEvents, eventDateLabel } from '../lib/events';
import { publicPhoneHref } from '../lib/publicContact';
import { resolveServiceVideoUrl } from '../lib/serviceVideo';
import { isLocalPreviewAllowed } from '../lib/firebase';
import { SEED_SETTINGS } from '../lib/seedData';
import { ImmersiveHero } from '../components/hero/ImmersiveHero';
import { ServiceCoverVideo } from '../components/ui/ServiceCoverVideo';
import './HomePage.css';

const ClassicHomeHero = lazy(() => import('../components/hero/ClassicHomeHero'));

function formatEventDateBadge(isoDate: string): { month: string; day: string } {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return { month: 'TBD', day: '—' };
  return {
    month: parsed.toLocaleString('en-US', { month: 'short' }),
    day: String(parsed.getDate()).padStart(2, '0'),
  };
}

export const HomePage: React.FC = () => {
  const { events, eventFeed, services, settings, resolveImage } = useData();
  const [params] = useSearchParams();
  const classicHero =
    params.get('hero') === 'classic' || import.meta.env.VITE_TRANCE_HERO_MODE === 'classic';
  const showEventConcepts =
    eventFeed === 'ready' && events.length === 0 && !isLocalPreviewAllowed();
  const calendarCards = showEventConcepts ? demoEvents() : events;
  const featuredServices = services.slice(0, 3);
  const tagline = settings.tagline?.trim() || SEED_SETTINGS.tagline;

  return (
    <>
      {!classicHero && <SectionDotNav />}

      {/* 1. FULL-BLEED DARK HALFTONE HERO */}
      {classicHero ? (
        <Suspense fallback={null}>
          <ClassicHomeHero />
        </Suspense>
      ) : (
        <ImmersiveHero publishedSlugs={services.map((service) => service.slug)} />
      )}

      {/* 2. WHO WE ARE — White-washed editorial photo band */}
      <section id="about" className="empl-about" aria-labelledby="about-heading">
        <div className="empl-about__bg" aria-hidden="true">
          <img
            src={resolveImage(undefined, 'about-team')}
            alt=""
            loading="lazy"
            decoding="async"
          />
          <div className="empl-about__wash" />
        </div>
        <div className="container container--wide empl-about__content">
          <span className="empl-bar" aria-hidden="true" />
          <span className="eyebrow empl-eyebrow">
            <SectionBadgeIcon section="about" />
            <span>About {settings.companyName}</span>
          </span>
          <h2 id="about-heading" tabIndex={-1} className="section-heading empl-stacked">
            Who{' '}
            <br />
            We Are
          </h2>

          <div className="empl-about__copy">
            <p className="empl-about__lead">{settings.aboutHeading}</p>
            <p>{settings.aboutBody}</p>
            <p>{settings.aboutHighlightText}</p>
          </div>

          <div className="empl-about__pillars">
            <div className="empl-about__pillar">
              <span className="empl-flaticon-chip" aria-hidden="true">
                <img src="/Event%20planning%20.png" alt="" width={26} height={26} decoding="async" />
              </span>
              <span>Event planning around your goals, audience, and schedule</span>
            </div>
            <div className="empl-about__pillar">
              <span className="empl-flaticon-chip" aria-hidden="true">
                <img
                  src="/Corporate%20gifting,%20artist%20coordination,%20and%20brand%20promotions.png"
                  alt=""
                  width={26}
                  height={26}
                  decoding="async"
                />
              </span>
              <span>Corporate gifting, artist coordination, and brand promotions</span>
            </div>
            <div className="empl-about__pillar">
              <span className="empl-flaticon-chip" aria-hidden="true">
                <img src="/Coordination.png" alt="" width={26} height={26} decoding="async" />
              </span>
              <span>End-to-end vendor and talent management from brief to show day</span>
            </div>
          </div>

          <div className="empl-about__actions">
            <Link to="/contact" className="btn btn--primary">
              Connect With Us
              <IconArrowRight size={16} className="btn-arrow" />
            </Link>
          </div>
        </div>
      </section>

      {/* 3. OUR SERVICES — White header + full-bleed dark photo columns */}
      <section id="home-services" className="empl-services" aria-labelledby="services-preview-heading">
        <div className="container container--wide empl-services__head">
          <div>
            <span className="empl-bar" aria-hidden="true" />
            <span className="eyebrow empl-eyebrow">
              <SectionBadgeIcon section="services" />
              <span>What We Do</span>
            </span>
            <h2 id="services-preview-heading" className="section-heading empl-stacked">
              Our{' '}
              <br />
              Services
            </h2>
          </div>
          <Link to="/services" className="btn btn--primary">
            View All Services
            <IconArrowRight size={16} className="btn-arrow" />
          </Link>
        </div>

        <div className="empl-services__strip">
          {featuredServices.map((svc) => (
            <article key={svc.id} className="empl-service-col">
              <ServiceCoverVideo
                posterSrc={resolveImage(svc.coverMediaId, svc.coverFallbackKey)}
                videoSrc={resolveServiceVideoUrl(svc)}
                className="empl-service-col__bg"
              />
              <div className="empl-service-col__scrim" aria-hidden="true" />
              <div className="empl-service-col__content">
                <div className="empl-service-col__icon">
                  <DynamicServiceIcon
                    service={svc}
                    size={44}
                    fallbackSrc={SERVICE_FLATICON_MAP[svc.iconKey]}
                  />
                </div>
                <h3 className="empl-service-col__title">{svc.title}</h3>
                <ul className="empl-service-col__list">
                  {svc.highlights.slice(0, 4).map((item, idx) => (
                    <li key={item}>
                      {idx > 0 && (
                        <span className="empl-service-col__dash" aria-hidden="true">
                          -
                        </span>
                      )}
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  to={`/services/${svc.slug}`}
                  className="empl-service-col__cta"
                  aria-label={`Explore ${svc.title}`}
                >
                  <span>Explore Service</span>
                  <IconArrowRight size={15} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4. UPCOMING EVENTS — Pure White band with sharp editorial cards */}
      <section
        id="upcoming-events"
        className="section empl-events"
        aria-labelledby="upcoming-events-heading"
      >
        <div className="container container--wide">
          <div className="empl-section-head">
            <div>
              <span className="empl-bar" aria-hidden="true" />
              <span className="eyebrow empl-eyebrow">
                <SectionBadgeIcon section="events" />
                <span>Event Calendar</span>
              </span>
              <h2 id="upcoming-events-heading" tabIndex={-1} className="section-heading empl-stacked">
                Upcoming{' '}
                <br />
                Events
              </h2>
              <p className="section-lead empl-section-lead">
                {showEventConcepts
                  ? 'No confirmed public dates have been announced yet. Explore examples of the events Trance can plan for you.'
                  : 'Find dates, venues, and booking options for upcoming public events from Trance.'}
              </p>
            </div>
            <Link
              to={showEventConcepts ? '/contact?type=general' : '/contact?type=booking'}
              className="btn btn--primary"
            >
              {showEventConcepts ? 'Plan With Us' : 'Request Booking'}
              <IconArrowRight size={16} className="btn-arrow" />
            </Link>
          </div>

          {eventFeed === 'loading' && <p role="status">Loading upcoming events…</p>}
          {eventFeed === 'error' && (
            <p role="status">Unable to load the event calendar right now. Please check back shortly.</p>
          )}
          {eventFeed === 'ready' && calendarCards.length === 0 ? (
            <div className="empl-events-empty">
              <span className="icon-chip icon-chip--lg">
                <IconCalendar size={26} />
              </span>
              <div>
                <h3 className="empl-events-empty__title">No public upcoming events announced yet</h3>
                <p className="empl-events-empty__desc">
                  Confirmed public events will appear here. Planning a private corporate event?
                  Share your brief with our team.
                </p>
              </div>
              <Link to="/contact?type=general" className="btn btn--primary">
                Plan With Us
              </Link>
            </div>
          ) : calendarCards.length > 0 ? (
            <div className="events-grid">
              {calendarCards.map((evt) => {
                const badge = formatEventDateBadge(evt.eventDate);
                return (
                  <GlassPanel key={evt.id} as="article" interactive className="event-card">
                    <div className="event-card__media">
                      <img
                        src={resolveImage(evt.coverMediaId, evt.coverFallbackKey || 'hero-gala')}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="event-card__img"
                      />
                      <div className="event-card__overlay" aria-hidden="true" />
                      {!showEventConcepts && (
                        <div className="event-date-badge" aria-hidden="true">
                          <div className="event-date-badge__month">{badge.month}</div>
                          <div className="event-date-badge__day">{badge.day}</div>
                        </div>
                      )}
                    </div>
                    <div className="event-card__body">
                      <div className="event-card__badges">
                        <span className="badge badge--orange">{evt.category || 'Upcoming Event'}</span>
                      </div>
                      <h3 className="event-card__title">{evt.title}</h3>
                      <p className="event-card__summary">{evt.summary}</p>
                      <div className="event-card__meta">
                        <div className="event-card__meta-row">
                          <img
                            className="event-card__meta-icon"
                            src="/Time.png"
                            alt=""
                            width={20}
                            height={20}
                            decoding="async"
                          />
                          <span>
                            {showEventConcepts ? (
                              'Date not scheduled'
                            ) : (
                              <>
                                {evt.isDemo ? 'Sample date: ' : ''}
                                <time dateTime={evt.eventDate}>{eventDateLabel(evt.eventDate)}</time>
                                {evt.eventTime && <> · {evt.eventTime}</>}
                              </>
                            )}
                          </span>
                        </div>
                        <div className="event-card__meta-row">
                          <img
                            className="event-card__meta-icon event-card__meta-icon--location"
                            src="/Location.png"
                            alt=""
                            width={20}
                            height={20}
                            decoding="async"
                          />
                          <span>{showEventConcepts ? 'Venue not scheduled' : evt.location}</span>
                        </div>
                      </div>
                      <div className="event-card__footer">
                        <Link
                          to={
                            evt.isDemo
                              ? '/contact?type=general'
                              : `/contact?type=booking&event=${encodeURIComponent(evt.id)}`
                          }
                          className="btn btn--primary btn--sm"
                          aria-label={evt.isDemo ? undefined : `Request booking for ${evt.title}`}
                        >
                          <span>{evt.isDemo ? 'Plan a similar event' : 'Request Booking'}</span>
                          <IconArrowRight size={14} className="btn-arrow" />
                        </Link>
                      </div>
                    </div>
                  </GlassPanel>
                );
              })}
            </div>
          ) : null}
        </div>
      </section>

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
            <span>Purpose &amp; Principles</span>
          </span>
          <h2 id="purpose-heading" className="section-heading section-heading--light empl-stacked">
            Vision &amp;{' '}
            <br />
            Values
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
