import React from 'react';
import { useData } from '../context/DataContext';
import { GlassPanel } from '../components/ui/GlassPanel';
import SlideCommit from '../components/ui/SlideCommit';
import AnimatedContent from '../components/ui/AnimatedContent';
import FoldText from '../components/ui/FoldText';
import { useServiceReveal } from '../components/ui/useServiceReveal';
import { IconCheck } from '../components/icons/BrandIcons';
import { DynamicServiceIcon } from '../components/icons/DynamicServiceIcon';
import { SectionBadgeIcon } from '../components/icons/SectionBadgeIcon';
import './ServicesPage.css';

export const ServicesPage: React.FC = () => {
  const { services, resolveImage } = useData();
  const serviceCardsRef = useServiceReveal(JSON.stringify(services.map(({ id }) => id)));

  return (
    <>
      <section className="page-hero aurora-canvas services-list-hero">
        <div className="aurora-orb aurora-orb--peach" aria-hidden="true" />
        <div className="aurora-orb aurora-orb--ice" aria-hidden="true" />
        <div className="container container--wide">
          <AnimatedContent className="page-hero__inner" trigger="mount" distance={30} stagger={0.08} blur={3}>
            <span className="eyebrow">
              <SectionBadgeIcon section="services" />
              What We Do
            </span>
            <h1 className="page-hero__title service-page-heading"><FoldText text={"Our Services"} trigger="mount" splitBy="word" /></h1>
            <p className="section-lead">
              Explore corporate gifts, live artist coordination, and on-ground promotions for launches,
              exhibitions, and corporate events.
            </p>
          </AnimatedContent>
        </div>
      </section>

      <section className="section services-list-section" style={{ paddingTop: '2.5rem' }}>
        <div className="container container--wide">
          <div ref={serviceCardsRef} className="services-stack">
            {services.map((svc, idx) => {
              const variant =
                idx % 3 === 0 ? 'peach' : idx % 3 === 1 ? 'lavender' : 'ice';
              const isPanoramic = variant === 'ice';
              const imgUrl = resolveImage(svc.coverMediaId, svc.coverFallbackKey);

              return (
                <div key={svc.id} className="service-reveal">
                  <GlassPanel
                    as="article"
                    radius="xl"
                    interactive
                    gradientBorder={idx === 0}
                    className={`service-feature service-feature--${variant}`}
                  >
                    <div className="service-feature__media">
                      <img src={imgUrl} alt={svc.title} className="service-feature__img" loading={idx === 0 ? "eager" : "lazy"} decoding="async" />
                      <span className="service-feature__index">0{idx + 1}</span>
                    </div>

                    <div className="service-feature__content">
                      {isPanoramic ? (
                        <>
                          <div className="service-feature__primary">
                            <div className="service-feature__header">
                              <span className="icon-chip">
                                <DynamicServiceIcon service={svc} size={24} />
                              </span>
                              <div className="service-feature__identity">
                                <h2 className="service-feature__title"><FoldText text={svc.title} /></h2>
                                <div className="service-feature__tagline">{svc.tagline}</div>
                              </div>
                            </div>
                            <p className="service-feature__desc">{svc.shortDescription}</p>
                            <div className="service-feature__actions">
                              <SlideCommit to={`/services/${svc.slug}`} label="Explore Service" accessibleLabel={`Explore ${svc.title}`} />
                              <SlideCommit to={`/contact?type=service&service=${encodeURIComponent(svc.id)}`} label="Inquire" accessibleLabel={`Inquire About ${svc.title}`} />
                            </div>
                          </div>

                          <ul className="service-feature__highlights">
                            {svc.highlights.slice(0, 4).map((item) => (
                              <li key={item}>
                                <IconCheck size={16} />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </>
                      ) : (
                        <>
                          <div className="service-feature__header">
                            <span className="icon-chip">
                              <DynamicServiceIcon service={svc} size={24} />
                            </span>
                            <div className="service-feature__identity">
                              <h2 className="service-feature__title"><FoldText text={svc.title} /></h2>
                              <div className="service-feature__tagline">{svc.tagline}</div>
                            </div>
                          </div>
                          <p className="service-feature__desc">{svc.shortDescription}</p>
                          <ul className="service-feature__highlights">
                            {svc.highlights.slice(0, 3).map((item) => (
                              <li key={item}>
                                <IconCheck size={16} />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                          <div className="service-feature__actions">
                            <SlideCommit to={`/services/${svc.slug}`} label="Explore Service" accessibleLabel={`Explore ${svc.title}`} />
                            <SlideCommit to={`/contact?type=service&service=${encodeURIComponent(svc.id)}`} label="Inquire" accessibleLabel={`Inquire About ${svc.title}`} />
                          </div>
                        </>
                      )}
                    </div>
                  </GlassPanel>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section services-list-cta" style={{ paddingTop: '1rem' }}>
        <div className="container container--wide">
          <AnimatedContent distance={40} scale={0.97} duration={0.8}>
            <GlassPanel radius="xl" className="cta-band">
              <div>
                <h2 className="cta-band__title"><FoldText text={"Need help choosing a service?"} /></h2>
                <p className="cta-band__desc">
                  Share your event date, audience, or objective and our consultancy team will
                  recommend the right scope.
                </p>
              </div>
              <SlideCommit to="/contact?type=general" label="Send an Inquiry" />
            </GlassPanel>
          </AnimatedContent>
        </div>
      </section>
    </>
  );
};
