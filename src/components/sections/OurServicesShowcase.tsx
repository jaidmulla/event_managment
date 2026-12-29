import React from 'react';
import { Link } from 'react-router-dom';

const SERVICES = [
  {
    index: '01',
    tag: 'Corporate',
    title: 'Gifts',
    slug: 'gifts',
    items: [
      'Custom-branded executive hampers and onboarding kits',
      'Seasonal, conference delegate, and milestone gifting collections',
      'Tasteful packaging with ribbon, monogram, and stationery styling',
      'Coordinated bulk dispatch planning for events and offices',
    ],
  },
  {
    index: '02',
    tag: 'Live Craft',
    title: 'Artist',
    slug: 'artist',
    items: [
      'Acoustic ensembles, vocalists, hosts, and keynote performers',
      'Availability checks, scheduling, and briefing coordination',
      'Soundcheck, stage layout, and AV rider alignment',
      'On-site artist hospitality and run-of-show management',
    ],
  },
  {
    index: '03',
    tag: 'Experiential',
    title: 'Promotions',
    slug: 'promotions',
    items: [
      'Product launch pavilions and exhibition showcase booths',
      'On-ground promoter briefing and guest engagement flow',
      'Visual merchandising, signage, and branded collateral alignment',
      'Venue coordination, setup supervision, and teardown planning',
    ],
  },
];

export const OurServicesShowcase: React.FC = () => {
  return (
    <section
      id="home-services"
      style={{ scrollMarginTop: 110 }}
      className="trance-services-showcase"
      aria-labelledby="our-services-heading"
    >
      <div className="trance-services-inner">
        <header className="trance-services-head">
          <div>
            <p className="trance-services-eyebrow">What We Do</p>
            <h2 id="our-services-heading" className="trance-services-title">
              Our <em>Services</em>
            </h2>
          </div>
          <Link to="/services" className="trance-services-viewall">
            View All Services <span aria-hidden="true">&rarr;</span>
          </Link>
        </header>

        <div className="trance-services-grid">
          {SERVICES.map((service) => (
            <article data-hover-card key={service.slug} className="trance-service-card">
              <div>
                <div className="trance-service-card-top">
                  <span className="trance-service-index">{service.index}</span>
                  <span className="trance-service-tag">{service.tag}</span>
                </div>
                <h3 className="trance-service-name">{service.title}</h3>
                <ul className="trance-service-list">
                  {service.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <Link
                to={`/services/${service.slug}`}
                className="trance-service-cta"
              >
                <span>Explore Service</span>
                <span className="trance-service-cta-arrow" aria-hidden="true">
                  &rarr;
                </span>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
