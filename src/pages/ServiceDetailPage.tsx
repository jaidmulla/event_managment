import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { NotFoundPage } from './NotFoundPage';
import serviceGifts from '../assets/images/service-gifts.jpg';
import serviceGiftsDetail from '../assets/images/service-gifts-detail.jpg';
import serviceArtist from '../assets/images/service-artist.jpg';
import serviceArtistDetail from '../assets/images/service-artist-detail.jpg';
import servicePromotions from '../assets/images/service-promotions.jpg';
import servicePromotionsDetail from '../assets/images/service-promotions-detail.jpg';
import './ServiceDetailPage.css';

const SERVICE_GALLERY_FALLBACKS: Record<string, string[]> = {
  gifts: [
    serviceGifts,
    serviceGiftsDetail,
    'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1200&q=80',
  ],
  artist: [serviceArtist, serviceArtistDetail, '/og/hero-poster.jpg'],
  promotions: [servicePromotions, servicePromotionsDetail, '/og/hero-poster.jpg'],
};


export const ServiceDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { services } = useData();

  const service = services.find(
    (s) => s.slug === slug && s.visibility === 'published'
  );

  if (!service) {
    return <NotFoundPage />;
  }

  const gallery = (service.galleryMediaIds && service.galleryMediaIds.length > 0)
    ? service.galleryMediaIds
    : (SERVICE_GALLERY_FALLBACKS[service.slug] || ['/og/hero-poster.jpg']);

  const steps = service.deliverables && service.deliverables.length > 0
    ? service.deliverables
    : [
        'Curation & theme proposal aligned to your brief',
        'Sample approval and branding mockups',
        'Packaging assembly & quality verification',
        'Event-day or multi-location handover coordination',
      ];

  const heroImg = gallery[0] || '/og/hero-poster.jpg';

  return (
    <main className="sd-page">
      <section data-service-hero className="sd-hero">
        <img src={heroImg} alt="" className="sd-hero-bg" aria-hidden="true" />
        <div className="sd-hero-scrim" aria-hidden="true" />
        <div className="sd-container">
          <Link to="/services" className="sd-breadcrumb">
            <span aria-hidden="true">&larr;</span> All Services
          </Link>
          <h1 className="sd-title">{service.title}</h1>
          <p className="sd-tagline">{service.tagline}</p>
          <p className="sd-lead">{service.shortDescription}</p>
          <div className="sd-hero-actions">
            <Link to="/contact" className="sd-btn-primary">
              Request Consultation <span aria-hidden="true">&rarr;</span>
            </Link>
            <a href="#service-overview" className="sd-btn-secondary">
              How We Deliver
            </a>
          </div>
        </div>
      </section>

      <section id="service-overview" className="sd-body">
        <div className="sd-container">
          <div className="sd-grid">
            <div>
              <p className="sd-eyebrow">Service Overview</p>
              <h2 className="sd-section-title">
                How we deliver {service.title.toLowerCase()}
              </h2>
              <p className="sd-overview-copy">{service.overview}</p>

              <div className="sd-steps">
                {steps.map((step, idx) => (
                  <article key={step} className="sd-step-card">
                    <span className="sd-step-num">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <h3 className="sd-step-title">{step}</h3>
                      <p className="sd-step-desc">
                        Coordinated directly under one dedicated point of contact so every visual, vendor, and schedule detail aligns with your brief.
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <aside className="sd-highlights-card" aria-label="Key Highlights">
              <h2 className="sd-highlights-title">Key Highlights</h2>
              <ul className="sd-highlights-list">
                {service.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="sd-note">
                Preferred dates and appointments are submitted as requests and confirmed directly by the Trance Events and Management team.
              </p>
              <Link to="/contact" className="sd-btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                Inquire About {service.title}
              </Link>
            </aside>
          </div>

          <section data-gap-fix className="sd-gallery-section" aria-label="Visual Direction">
            <p data-gap-label className="sd-eyebrow">Visual Direction</p>
            <h2 className="sd-section-title">Gallery &amp; Service Highlights</h2>
            <div className="sd-gallery-grid">
              {gallery.map((src, idx) => (
                <div key={`${src}-${idx}`} className="sd-gallery-item">
                  <img src={src} alt={`${service.title} highlight ${idx + 1}`} />
                </div>
              ))}
            </div>
          </section>
        </div>
      </section>
    </main>
  );
};

export default ServiceDetailPage;
