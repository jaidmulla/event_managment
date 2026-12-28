import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { GlassPanel } from '../components/ui/GlassPanel';
import SpecularButton from '../components/ui/SpecularButton';
import SlideCommit from '../components/ui/SlideCommit';
import AnimatedContent from '../components/ui/AnimatedContent';
import FoldText from '../components/ui/FoldText';
import {
  IconArrowLeft,

  IconChevronDown,


} from '../components/icons/BrandIcons';
import { DynamicServiceIcon } from '../components/icons/DynamicServiceIcon';
import { SectionBadgeIcon } from '../components/icons/SectionBadgeIcon';
import { ServiceCoverVideo } from '../components/ui/ServiceCoverVideo';
import { resolveServiceVideoUrl } from '../lib/serviceVideo';
import type { ServiceIconKey } from '../types/models';
import './ServicesPage.css';

const detailServiceIcons: Partial<Record<ServiceIconKey, string>> = {
  gifts: '/Corporate%20Gifting.png',
  artist: '/Artist%20Management.png',
  promotions: '/Brand%20Promotions.png',
  consultancy: '/Business%20Consultancy.png',
  events: '/Event%20Management.png',
  strategy: '/Strategic%20Clarity.png',
  growth: '/Long-Term%20Growth.png',
};

export const ServiceDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { services, resolveImage } = useData();
  const [openAccordion, setOpenAccordion] = useState<number>(0);

  // Only published services are publicly accessible
  const service = services.find((s) => s.slug === slug);

  if (!service) {
    return (
      <section className="section detail-unavailable-section" style={{ paddingTop: 'calc(var(--nav-height) + 4rem)' }}>
        <div className="container">
          <GlassPanel radius="xl" className="detail-unavailable-card" style={{ padding: '3rem', textAlign: 'center', maxWidth: 620, margin: '0 auto' }}>
            <h1 className="section-heading" style={{ fontSize: '1.85rem', marginBottom: 12 }}><FoldText text={"Service not available"} trigger="mount" /></h1>
            <p className="section-lead" style={{ margin: '0 auto 24px' }}>
              This service is either unpublished or could not be found. Browse our currently
              available services below.
            </p>
            <SpecularButton to="/services" size="md" radius={16} lineColor="#ce5411">
              <IconArrowLeft size={16} />
              <span>Back to Services</span>
            </SpecularButton>
          </GlassPanel>
        </div>
      </section>
    );
  }

  const galleryUrls: string[] = [
    ...service.galleryMediaIds.map((id) => resolveImage(id, service.coverFallbackKey)),
    ...service.galleryFallbackKeys.map((key) => resolveImage(undefined, key)),
  ].slice(0, 3);

  return (
    <>
      <section className="page-hero aurora-canvas service-detail-hero">
        <div className="aurora-orb aurora-orb--peach" aria-hidden="true" />
        <div className="aurora-orb aurora-orb--lavender" aria-hidden="true" />

        <div className="container container--wide" style={{ position: 'relative', zIndex: 2 }}>
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to="/services">Services</Link>
            <span>/</span>
            <span style={{ color: 'var(--brand-accessible)', fontWeight: 600 }}>{service.title}</span>
          </nav>

          <div className="detail-hero-grid">
            <AnimatedContent className="detail-hero-intro" trigger="mount" distance={30} delay={0.1}>
                <span className="icon-chip icon-chip--lg">
                  <DynamicServiceIcon service={service} size={detailServiceIcons[service.iconKey] ? 38 : 28} fallbackSrc={detailServiceIcons[service.iconKey]} />
                </span>
                <h1 className="page-hero__title service-page-heading"><FoldText text={service.title} trigger="mount" splitBy="word" /></h1>
                <p className="detail-hero-tagline">
                  {service.tagline}
                </p>
            </AnimatedContent>

            <AnimatedContent className="detail-hero-visual" trigger="mount" distance={36} scale={0.97} duration={0.88}>
              <div className="detail-hero-media" data-parallax>
                <ServiceCoverVideo
                  posterSrc={resolveImage(service.coverMediaId, service.coverFallbackKey)}
                  videoSrc={resolveServiceVideoUrl(service)}
                  alt={service.title}
                  eager
                  halftoneOverlay
                />
              </div>
            </AnimatedContent>

            <AnimatedContent className="detail-hero-body" trigger="mount" distance={30} delay={0.1}>
                <p className="section-lead">{service.shortDescription}</p>

                <div className="detail-hero-actions">
                  <SlideCommit to={`/contact?type=service&service=${encodeURIComponent(service.id)}`} label="Service Inquiry" />
                  <SlideCommit to={`/contact?type=booking&service=${encodeURIComponent(service.id)}`} label="Request Booking" />
                </div>
            </AnimatedContent>
          </div>
        </div>
      </section>

      <section className="section service-detail-info">
        <div className="container container--wide">
          <div className="detail-info-grid">
            <AnimatedContent distance={44} duration={0.8}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <span className="eyebrow">
                  <SectionBadgeIcon section="services" />
                  Service Overview
                </span>
                <h2 className="section-heading detail-section-title"><FoldText text={`How we deliver ${service.title.toLowerCase()}`} /></h2>
                <p className="section-lead">{service.overview}</p>

                <div style={{ marginTop: 12 }}>
                  {service.deliverables.map((item, idx) => {
                    const isOpen = openAccordion === idx;
                    const stepDescriptions = [
                      `We align on your ${service.title.toLowerCase()} objectives, audience tone, quantity or schedule, and approved direction before sourcing begins.`,
                      `Our team prepares curated concepts, schedules, or mockups for your sign-off so every visual and operational detail meets expectations.`,
                      `Production, vendor coordination, quality verification, and timeline tracking are managed directly under one dedicated point of contact.`,
                      `Smooth handover, on-ground supervision, and post-engagement wrap-up keep the experience seamless from start to finish.`,
                    ];
                    return (
                      <div key={item} className="accordion-item">
                        <button
                          type="button"
                          className="accordion-trigger"
                          aria-expanded={isOpen}
                          aria-controls={`detail-deliverable-${idx}`}
                          onClick={() => setOpenAccordion(isOpen ? -1 : idx)}
                        >
                          <span>
                            0{idx + 1}. {item}
                          </span>
                          <IconChevronDown size={18} />
                        </button>
                        <div id={`detail-deliverable-${idx}`} aria-hidden={!isOpen} className={`accordion-panel ${isOpen ? 'is-open' : ''}`}>
                          <div className="accordion-panel__inner">
                            <p className="accordion-panel__text">
                              {stepDescriptions[idx % stepDescriptions.length]}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </AnimatedContent>

            <AnimatedContent direction="horizontal" distance={40} duration={0.8} delay={0.08}>
              <GlassPanel radius="xl" gradientBorder className="detail-highlights-card" style={{ padding: 'clamp(1.75rem, 3vw, 2.5rem)' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: 16 }}><FoldText text={"Key Highlights"} /></h3>
                <ul className="service-feature__highlights" style={{ gap: 14 }}>
                  {service.highlights.map((h) => (
                    <li key={h} style={{ fontSize: '0.94rem' }}>
                      <img className="detail-highlight-icon" src="/checked.png" alt="" width={20} height={20} decoding="async" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>

                <div style={{ marginTop: 28, paddingTop: 20, borderTop: '1px solid var(--border-silver)' }}>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: 14 }}>
                    Preferred dates and appointments are submitted as requests and confirmed directly
                    by the Trance Events and Management team.
                  </p>
                  <SlideCommit to={`/contact?type=service&service=${encodeURIComponent(service.id)}`} label="Start Inquiry" accessibleLabel={`Start ${service.title} Inquiry`} />
                </div>
              </GlassPanel>
            </AnimatedContent>
          </div>
        </div>
      </section>

      <section className="section service-detail-gallery" style={{ paddingTop: '1rem' }}>
        <div className="container container--wide">
          <AnimatedContent distance={38} duration={0.75}>
            <div className="section-head">
              <div className="section-head__copy">
                <span className="eyebrow">
                  <img className="eyebrow-icon section-badge-icon" src="/Elevated%20Taste.png" alt="" aria-hidden="true" width={20} height={20} decoding="async" />
                  Visual Direction
                </span>
                <h2 className="section-heading detail-section-title"><FoldText text={"Gallery & Service Highlights"} /></h2>
              </div>
            </div>
          </AnimatedContent>

          <AnimatedContent className="gallery-grid" distance={46} stagger={0.09} duration={0.8} threshold={0.08}>
            {galleryUrls.map((url, idx) => (
              <div key={`${url}-${idx}`} className="gallery-item">
                <img src={url} alt={`${service.title} highlight ${idx + 1}`} loading="lazy" decoding="async" />
              </div>
            ))}
          </AnimatedContent>
        </div>
      </section>
    </>
  );
};
