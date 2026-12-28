import React from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import SlideCommit from '../components/ui/SlideCommit';
import AnimatedContent from '../components/ui/AnimatedContent';
import FoldText from '../components/ui/FoldText';
import { IconArrowRight } from '../components/icons/BrandIcons';
import { DynamicServiceIcon } from '../components/icons/DynamicServiceIcon';
import { SERVICE_FLATICON_MAP } from '../components/icons/serviceIconMap';
import { SectionBadgeIcon } from '../components/icons/SectionBadgeIcon';
import { ServiceCoverVideo } from '../components/ui/ServiceCoverVideo';
import { resolveServiceVideoUrl } from '../lib/serviceVideo';
import './ServicesPage.css';

export const ServicesPage: React.FC = () => {
  const { services, settings, resolveImage } = useData();

  return (
    <>
      <section className="page-hero services-list-hero">
        <div className="container container--wide">
          <AnimatedContent className="page-hero__inner" trigger="mount" distance={30} stagger={0.08}>
            <span className="eyebrow">
              <SectionBadgeIcon section="services" />
              <span>What We Do</span>
            </span>
            <h1 className="page-hero__title service-page-heading">
              <FoldText text="Our Services" trigger="mount" splitBy="word" />
            </h1>
            <p className="section-lead">
              Explore event planning and consultancy alongside corporate gifting, live artist coordination,
              and on-ground promotions. Published service pages show their current scope and deliverables.
            </p>
          </AnimatedContent>
        </div>
      </section>

      {/* Edge-to-edge single-row dark video columns matching the Home Page Services strip */}
      <section className="services-strip-section" aria-label="Published services">
        <AnimatedContent className="services-strip-grid" stagger={0.08} distance={18} duration={0.55}>
          {services.map((svc, idx) => {
            const imgUrl = resolveImage(svc.coverMediaId, svc.coverFallbackKey);
            return (
              <article key={svc.id} className="services-strip-col">
                <ServiceCoverVideo
                  posterSrc={imgUrl}
                  videoSrc={resolveServiceVideoUrl(svc)}
                  alt=""
                  className="services-strip-col__bg"
                  eager={idx < 3}
                  halftoneOverlay
                />
                <div className="services-strip-col__scrim" aria-hidden="true" />
                <div className="services-strip-col__content">
                  <div className="services-strip-col__icon">
                    <DynamicServiceIcon
                      service={svc}
                      size={44}
                      fallbackSrc={SERVICE_FLATICON_MAP[svc.iconKey]}
                    />
                  </div>
                  <h2 className="services-strip-col__title">{svc.title}</h2>
                  <p className="services-strip-col__description">{svc.shortDescription}</p>
                  <div className="services-strip-col__deliverables">
                    <h3>Scope &amp; deliverables</h3>
                    <ul>
                      {svc.deliverables.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  </div>
                  <div className="services-strip-col__actions">
                    <Link
                      to={`/services/${svc.slug}`}
                      className="services-strip-col__cta"
                      aria-label={`Explore ${svc.title}`}
                    >
                      <span>Explore Service</span>
                      <IconArrowRight size={15} />
                    </Link>
                    <Link
                      to={`/contact?type=service&service=${encodeURIComponent(svc.id)}`}
                      className="services-strip-col__cta services-strip-col__cta--primary"
                      aria-label={`Inquire About ${svc.title}`}
                    >
                      <span>Inquire</span>
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </AnimatedContent>
      </section>

      <section className="section services-details-section">
        <div className="container container--wide">
          <AnimatedContent className="services-details-heading" distance={24} duration={0.55}>
            <span className="eyebrow">
              <SectionBadgeIcon section="services" />
              <span>From Brief to Event Day</span>
            </span>
            <h2 className="section-heading">How it works</h2>
            <p className="section-lead">
              Start with a clear brief, review the scope, and use the inquiry form to share the next step you need.
            </p>
          </AnimatedContent>

          <AnimatedContent className="services-process-grid" stagger={0.08} distance={16} duration={0.55}>
            <article className="services-process-card">
              <span className="services-process-card__index">01</span>
              <h3>Share your brief</h3>
              <p>Choose a general, service, or booking inquiry and tell us your objectives and requirements.</p>
            </article>
            <article className="services-process-card">
              <span className="services-process-card__index">02</span>
              <h3>Align on scope</h3>
              <p>{settings.aboutHighlightText}</p>
            </article>
            <article className="services-process-card">
              <span className="services-process-card__index">03</span>
              <h3>Confirm the request</h3>
              <p>A preferred booking date and time are requests, not reservations; availability is confirmed separately.</p>
            </article>
            <article className="services-process-card">
              <span className="services-process-card__index">04</span>
              <h3>Coordinate the event</h3>
              <p>Work moves from the approved scope to on-ground execution and post-event follow-through.</p>
            </article>
          </AnimatedContent>

          <AnimatedContent className="services-advisory-grid" stagger={0.08} distance={16} duration={0.55}>
            <article className="services-advisory-card">
              <h3>Event planning</h3>
              <p>{settings.aboutBody}</p>
              <div className="services-advisory-card__deliverables">
                <h4>Scope &amp; deliverables</h4>
                <ul>
                  <li>Plan around your goals, audience, and schedule</li>
                  <li>Structured plans anchored to your objectives</li>
                  <li>Vendor and talent coordination from brief to show day</li>
                  <li>On-ground execution and post-event follow-through</li>
                </ul>
              </div>
            </article>
            <article className="services-advisory-card">
              <h3>Business consultancy</h3>
              <p>{settings.aboutHeading}</p>
              <p>{settings.aboutBody}</p>
              <div className="services-advisory-card__deliverables">
                <h4>Scope &amp; deliverables</h4>
                <ul>
                  <li>Business planning and market research</li>
                  <li>Sales and marketing solutions</li>
                  <li>Creative direction and execution aligned to approved objectives and timelines</li>
                </ul>
              </div>
            </article>
          </AnimatedContent>

          <AnimatedContent distance={16} duration={0.55}>
            <div className="services-calendar-callout">
              <div>
                <span className="eyebrow">Event calendar</span>
                <h3>Browse published public dates</h3>
                <p>Upcoming event details and booking options are listed on the home page when available.</p>
                <ul className="services-calendar-callout__details">
                  <li>Published event categories and descriptions</li>
                  <li>Date, time, venue, and location when provided</li>
                  <li>Booking requests open an inquiry; availability is confirmed separately</li>
                </ul>
              </div>
              <Link to="/#upcoming-events" className="btn btn--primary">
                View event calendar
                <IconArrowRight size={16} />
              </Link>
            </div>
          </AnimatedContent>

          <section className="services-faq" aria-labelledby="services-faq-heading">
            <div className="services-details-heading">
              <span className="eyebrow">Before you inquire</span>
              <h2 id="services-faq-heading" className="section-heading">Frequently asked</h2>
            </div>
            <div className="services-faq__list">
              <details>
                <summary>Does a submitted booking request confirm a date?</summary>
                <p>No. A preferred date and time are requests; the team confirms availability separately.</p>
              </details>
              <details>
                <summary>What happens after I submit an inquiry?</summary>
                <p>A successful submission displays a reference ID. The form also indicates when email notification is not confirmed.</p>
              </details>
              <details>
                <summary>Can I ask about a specific service or event?</summary>
                <p>Yes. Use the inquiry link on a published service or event to open the form with that item selected.</p>
              </details>
            </div>
          </section>
        </div>
      </section>

      <section className="section services-list-cta">
        <div className="container container--wide">
          <AnimatedContent distance={36} scale={0.98} duration={0.75}>
            <div className="cta-band">
              <div>
                <h2 className="cta-band__title">Need help choosing a service?</h2>
                <p className="cta-band__desc">
                  Share your event date, audience, or objective and our consultancy team will
                  recommend the right scope.
                </p>
              </div>
              <SlideCommit to="/contact?type=general" label="Send an Inquiry" />
            </div>
          </AnimatedContent>
        </div>
      </section>
    </>
  );
};
