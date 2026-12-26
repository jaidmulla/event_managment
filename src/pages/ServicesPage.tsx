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
  const { services, resolveImage } = useData();

  return (
    <>
      <section className="page-hero services-list-hero">
        <div className="container container--wide">
          <AnimatedContent className="page-hero__inner" trigger="mount" distance={30} stagger={0.08} blur={3}>
            <span className="eyebrow">
              <SectionBadgeIcon section="services" />
              <span>What We Do</span>
            </span>
            <h1 className="page-hero__title service-page-heading">
              <FoldText text="Our Services" trigger="mount" splitBy="word" />
            </h1>
            <p className="section-lead">
              Explore corporate gifts, live artist coordination, and on-ground promotions for launches,
              exhibitions, and corporate events.
            </p>
          </AnimatedContent>
        </div>
      </section>

      {/* Edge-to-edge single-row dark video columns matching the Home Page Services strip */}
      <section className="services-strip-section" aria-label="Published services">
        <div className="services-strip-grid">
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
                  <ul className="services-strip-col__list">
                    {svc.highlights.slice(0, 4).map((item, hIdx) => (
                      <li key={item}>
                        {hIdx > 0 && (
                          <span className="services-strip-col__dash" aria-hidden="true">
                            -
                          </span>
                        )}
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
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
