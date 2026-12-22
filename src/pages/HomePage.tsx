import React, { lazy, Suspense } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { GlassPanel } from '../components/ui/GlassPanel';
import SlideCommit from '../components/ui/SlideCommit';
import AnimatedContent from '../components/ui/AnimatedContent';
import FoldText from '../components/ui/FoldText';
import { useServiceReveal } from '../components/ui/useServiceReveal';

import {
  IconArrowRight,
  IconCalendar,
  ServiceIcon,
} from '../components/icons/BrandIcons';
import { demoEvents, eventDateLabel } from '../lib/events';
import { isLocalPreviewAllowed } from '../lib/firebase';
import { ImmersiveHero } from '../components/hero/ImmersiveHero';
import { DynamicServiceIcon } from '../components/icons/DynamicServiceIcon';
import { SectionBadgeIcon } from '../components/icons/SectionBadgeIcon';
import './HomePage.css';

const principleIcons: Record<string, string> = {
  'val-clarity': '/Strategic%20Clarity.png',
  'val-precision': '/Execution%20Discipline.png',
  'val-creativity': '/Elevated%20Taste.png',
  'val-partnership': '/Long-Term%20Growth.png',
  'Strategic Clarity': '/Strategic%20Clarity.png',
  'Execution Discipline': '/Execution%20Discipline.png',
  'Elevated Taste': '/Elevated%20Taste.png',
  'Long-Term Growth': '/Long-Term%20Growth.png',
};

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
  const classicHero = params.get('hero') === 'classic' || import.meta.env.VITE_TRANCE_HERO_MODE === 'classic';
  // Public examples are not scheduled or bookable events and never enter the event database.
  const showEventConcepts = eventFeed === 'ready' && events.length === 0 && !isLocalPreviewAllowed();
  const calendarCards = showEventConcepts ? demoEvents() : events;
  const featuredServices = services.slice(0, 3);
  const serviceCardsRef = useServiceReveal(JSON.stringify(featuredServices.map(({ id }) => id)));

  return (
    <>
      {classicHero ? <Suspense fallback={null}><ClassicHomeHero /></Suspense> : <ImmersiveHero publishedSlugs={services.map((service) => service.slug)} /> }

      {/* 2. UPCOMING EVENTS SECTION */}
      <section id="upcoming-events" className="section home-section" aria-labelledby="upcoming-events-heading">
        <div className="container container--wide">
          <AnimatedContent distance={42} duration={0.75} threshold={0.1}>
            <div className="section-head">
              <div className="section-head__copy">
                <span className="eyebrow">
                  <SectionBadgeIcon section="events" />
                  Event Calendar
                </span>
                <h2 id="upcoming-events-heading" tabIndex={-1} className="section-heading"><FoldText text={"Upcoming Events"} /></h2>
                <p className="section-lead">
                  {showEventConcepts
                    ? 'No confirmed public dates have been announced yet. Explore examples of the events Trance can plan for you.'
                    : 'Find dates, venues, and booking options for upcoming public events from Trance.'}
                </p>
              </div>
              <SlideCommit to={showEventConcepts ? "/contact?type=general" : "/contact?type=booking"} label={showEventConcepts ? "Plan With Us" : "Request Booking"} />
            </div>
          </AnimatedContent>

          {eventFeed === 'loading' && <p role="status">Loading upcoming events…</p>}
          {eventFeed === 'error' && <p role="status">Unable to load the event calendar right now. Please check back shortly.</p>}
          {eventFeed === 'ready' && calendarCards.length === 0 ? (
            <AnimatedContent distance={50} scale={0.98} duration={0.8} delay={0.08}>
              <GlassPanel radius="lg" gradientBorder className="events-empty">
                <span className="icon-chip icon-chip--lg">
                  <IconCalendar size={28} />
                </span>
                <div>
                  <h3 className="events-empty__title"><FoldText text={"No public upcoming events announced yet"} /></h3>
                  <p className="events-empty__desc">
                    Confirmed public events will appear here. Planning a private corporate event?
                    Share your brief with our team.
                  </p>
                </div>
                <SlideCommit to="/contact?type=general" label="Plan With Us" />
              </GlassPanel>
            </AnimatedContent>
          ) : calendarCards.length > 0 ? (
            <AnimatedContent className="events-grid" distance={56} duration={0.78} stagger={0.09} threshold={0.08}>
              {calendarCards.map((evt) => {
                const badge = formatEventDateBadge(evt.eventDate);
                return (
                  <GlassPanel key={evt.id} as="article" radius="lg" interactive className="event-card">
                    <div className="event-card__media">
                      <img
                        src={resolveImage(evt.coverMediaId, evt.coverFallbackKey || 'hero-gala')}
                        alt=""
                        loading="lazy" decoding="async"
                        className="event-card__img"
                      />
                      <div className="event-card__overlay" aria-hidden="true" />

                      {!showEventConcepts && <div className="event-date-badge" aria-hidden="true">
                        <div className="event-date-badge__month">{badge.month}</div>
                        <div className="event-date-badge__day">{badge.day}</div>
                      </div>}
                    </div>
                    <div className="event-card__body">
                      <div className="event-card__badges">
                        <span className="badge badge--orange">{evt.category || 'Upcoming Event'}</span>
                      </div>
                      <h3 className="event-card__title"><FoldText text={evt.title} /></h3>
                      <p style={{ fontSize: '0.88rem', lineHeight: 1.6 }}>{evt.summary}</p>
                      <div className="event-card__meta">
                        <div className="event-card__meta-row">
                          <img className="event-card__meta-icon" src="/Time.png" alt="" width={20} height={20} decoding="async" />
                          <span>
                            {showEventConcepts ? "Date not scheduled" : <>{evt.isDemo ? "Sample date: " : ""}<time dateTime={evt.eventDate}>{eventDateLabel(evt.eventDate)}</time>{evt.eventTime && <> · {evt.eventTime}</>}</>}
                          </span>
                        </div>
                        <div className="event-card__meta-row">
                          <img className="event-card__meta-icon event-card__meta-icon--location" src="/Location.png" alt="" width={20} height={20} decoding="async" />
                          <span>{showEventConcepts ? "Venue not scheduled" : evt.location}</span>
                        </div>
                      </div>
                      <div className="event-card__footer">
                        <SlideCommit
                          to={evt.isDemo ? "/contact?type=general" : `/contact?type=booking&event=${encodeURIComponent(evt.id)}`}
                          label={evt.isDemo ? "Plan a similar event" : "Request Booking"}
                          accessibleLabel={evt.isDemo ? undefined : `Request booking for ${evt.title}`}
                        />
                      </div>
                    </div>
                  </GlassPanel>
                );
              })}
            </AnimatedContent>
          ) : null}
        </div>
      </section>

      {/* 3. DISTINCTIVE DYNAMIC SERVICES PREVIEW */}
      <section id="home-services" className="section home-section" aria-labelledby="services-preview-heading">
        <div className="container container--wide">
          <AnimatedContent distance={42} duration={0.75} threshold={0.1}>
            <div className="section-head">
              <div className="section-head__copy">
                <span className="eyebrow">
                  <SectionBadgeIcon section="services" />
                  What We Do
                </span>
                <h2 id="services-preview-heading" className="section-heading"><FoldText text={"Explore Our Services"} /></h2>
                <p className="section-lead">
                  Explore corporate gifting, artist coordination, and on-ground brand promotions.
                  Each service page explains what is included and how to enquire.
                </p>
              </div>
              <SlideCommit to="/services" label="View All Services" />
            </div>
          </AnimatedContent>

          <div ref={serviceCardsRef} className="services-showcase">
            {featuredServices.map((svc, index) => {
              const variantClass =
                index === 0
                  ? 'svc-preview--gifts'
                  : index === 1
                  ? 'svc-preview--artist'
                  : 'svc-preview--promotions';
              return (
                <GlassPanel
                  key={svc.id}
                  as="article"
                  radius="lg"
                  interactive
                  gradientBorder={index === 0}
                  className={`svc-preview service-reveal ${variantClass}`}
                >
                  <div className="svc-preview__media">
                    <img
                      src={resolveImage(svc.coverMediaId, svc.coverFallbackKey)}
                      alt={svc.title}
                      className="svc-preview__img" loading="lazy" decoding="async"
                    />
                  </div>
                  <div className="svc-preview__body">
                    <span className="icon-chip">
                      <DynamicServiceIcon service={svc} size={24} />
                    </span>
                    <h3 className="svc-preview__title"><FoldText text={svc.title} /></h3>
                    <p className="svc-preview__desc">{svc.shortDescription}</p>
                    <SlideCommit to={`/services/${svc.slug}`} label="Explore Service" accessibleLabel={`Explore ${svc.title}`} />
                  </div>
                </GlassPanel>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. ABOUT SECTION (Layered Editorial Composition) */}
      <section id="about" className="section home-section" aria-labelledby="about-heading">
        <div className="container container--wide">
          <div className="about-grid">
            <AnimatedContent className="about-intro" distance={42} duration={0.78} delay={0.08} threshold={0.1}>
                <span className="eyebrow">
                  <SectionBadgeIcon section="about" />
                  About {settings.companyName}
                </span>
                <h2 id="about-heading" className="section-heading"><FoldText text={settings.aboutHeading} /></h2>
            </AnimatedContent>

            <AnimatedContent className="about-visual-wrap" distance={38} wipe="up" scale={0.98} duration={0.92} threshold={0.1}>
              <div className="about-visual">
                <div className="about-image-frame">
                  <img
                    src={resolveImage(undefined, 'about-team')}
                    alt="Team collaborating on an event plan" loading="lazy" decoding="async"
                  />
                </div>
                <GlassPanel variant="strong" radius="lg" className="about-floating-panel">
                  <span className="badge badge--orange" style={{ width: 'fit-content' }}>
                    Trance Approach
                  </span>
                  <div className="about-floating-panel__title">{settings.aboutHighlightTitle}</div>
                  <p className="about-floating-panel__text">{settings.aboutHighlightText}</p>
                </GlassPanel>
              </div>
            </AnimatedContent>

            <AnimatedContent className="about-copy" distance={42} duration={0.78} delay={0.08} threshold={0.1}>
                <p className="section-lead">{settings.aboutBody}</p>

                <div className="about-pillars">
                  <div className="about-pillar">
                    <span className="about-pillar__icon" aria-hidden="true"><img src="/Event%20planning%20.png" alt="" width={22} height={22} decoding="async" /></span>
                    <span>Event planning around your goals, audience, and schedule</span>
                  </div>
                  <div className="about-pillar">
                    <span className="about-pillar__icon" aria-hidden="true"><img className="about-pillar__icon--gifting" src="/Corporate%20gifting,%20artist%20coordination,%20and%20brand%20promotions.png" alt="" width={22} height={22} decoding="async" /></span>
                    <span>Corporate gifting, artist coordination, and brand promotions</span>
                  </div>
                  <div className="about-pillar">
                    <span className="about-pillar__icon" aria-hidden="true"><img src="/Coordination.png" alt="" width={22} height={22} decoding="async" /></span>
                    <span>Coordination with vendors and talent, from briefing to event day</span>
                  </div>
                </div>

                <div style={{ paddingTop: 8 }}>
                  <SlideCommit to="/contact" label="Connect With Our Team" />
                </div>
            </AnimatedContent>
          </div>
        </div>
      </section>

      {/* 5. CORE VALUES, VISION & MISSION (Light Bento + Open Editorial Strip) */}
      <section id="values" className="section home-section" aria-labelledby="purpose-heading">
        <div className="container container--wide">
          <AnimatedContent distance={40} duration={0.75} threshold={0.1}>
            <div className="section-head">
              <div className="section-head__copy">
                <span className="eyebrow">
                  <SectionBadgeIcon section="values" />
                  Purpose &amp; Principles
                </span>
                <h2 id="purpose-heading" className="section-heading"><FoldText text={"Vision, Mission & Core Values"} /></h2>
              </div>
            </div>
          </AnimatedContent>

          <div className="purpose-bento">
            <AnimatedContent className="purpose-statement-col" direction="horizontal" reverse distance={42} duration={0.8}>
              <GlassPanel radius="lg" className="purpose-statement purpose-statement--vision" style={{ height: '100%' }}>
                <span className="icon-chip">
                  <img className="purpose-statement__icon" src="/Our%20Vision.png" alt="" width={36} height={36} loading="lazy" decoding="async" />
                </span>
                <h3 className="purpose-statement__title"><FoldText text={settings.visionTitle} /></h3>
                <p className="purpose-statement__text">{settings.visionText}</p>
              </GlassPanel>
            </AnimatedContent>

            <AnimatedContent className="purpose-statement-col" direction="horizontal" distance={42} duration={0.8} delay={0.08}>
              <GlassPanel radius="lg" className="purpose-statement purpose-statement--mission" style={{ height: '100%' }}>
                <span className="icon-chip">
                  <img className="purpose-statement__icon" src="/Our%20Mission.png" alt="" width={36} height={36} loading="lazy" decoding="async" />
                </span>
                <h3 className="purpose-statement__title"><FoldText text={settings.missionTitle} /></h3>
                <p className="purpose-statement__text">{settings.missionText}</p>
              </GlassPanel>
            </AnimatedContent>

            <AnimatedContent className="values-open-strip" distance={44} stagger={0.08} duration={0.72} threshold={0.08}>
              {settings.coreValues.map((val) => (
                <div key={val.id} className="value-open-item">
                  <span className="icon-chip value-open-item__icon" aria-hidden="true">
                    {principleIcons[val.id] || principleIcons[val.title] ? (
                      <img src={principleIcons[val.id] || principleIcons[val.title]} alt="" width={34} height={34} loading="lazy" decoding="async" />
                    ) : <ServiceIcon iconKey={val.iconKey} size={24} />}
                  </span>
                  <h3 className="value-open-item__title"><FoldText text={val.title} /></h3>
                  <p className="value-open-item__desc">{val.description}</p>
                </div>
              ))}
            </AnimatedContent>
          </div>
        </div>
      </section>

      {/* 6. CLOSING INQUIRY BAND */}
      <section id="home-contact" className="section home-section home-section--cta">
        <div className="container container--wide">
          <AnimatedContent distance={44} scale={0.97} duration={0.82} threshold={0.1}>
            <GlassPanel radius="xl" gradientBorder className="cta-band">
              <div>
                <h2 className="cta-band__title"><FoldText text={"Planning an Event or Brand Activation?"} /></h2>
                <p className="cta-band__desc">
                  Tell us what you are planning, whether it is a corporate event, a gifting campaign,
                  an artist booking, or a brand activation. Request an appointment to discuss your brief.
                </p>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <Link to="/contact?type=booking" className="cta-glass-red cta-glass-red--appointment">
                  <span>Request Appointment</span>
                  <IconArrowRight size={16} className="btn-arrow" />
                </Link>
                <Link to="/services" className="btn btn--glass btn--lg">
                  Explore Services
                </Link>
              </div>
            </GlassPanel>
          </AnimatedContent>
        </div>
      </section>
    </>
  );
};
