import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import './ServicesPage.css';

export const ServicesPage: React.FC = () => {
  const { services, resolveImage } = useData();
  const visibleServices = services.filter((s: any) => s.published !== false && s.visible !== false);

  const [hoveredImg, setHoveredImg] = useState<string | null>(null);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });

  return (
    <main className="services-index-page" aria-labelledby="services-index-heading">
      <div className="services-index-container">
        <header className="services-index-header">
          <div>
            <p className="services-index-eyebrow">Core Disciplines</p>
            <h1 id="services-index-heading" className="services-index-title">
              Services Index
            </h1>
          </div>
          <p className="services-index-subtitle">
            Hover or focus each service pillar to preview our hospitality and event orchestration work.
          </p>
        </header>

        <ul className="services-index-list">
          {visibleServices.map((service, index) => {
            const num = String(index + 1).padStart(2, '0');
            const img = resolveImage(service.coverMediaId, service.coverFallbackKey);
            return (
              <li key={service.id || service.slug}>
                <Link
                  to={`/services/${service.slug}`}
                  className="services-index-row"
                  style={{ '--row-bg': `url("${img}")` } as React.CSSProperties}
                  onMouseEnter={() => setHoveredImg(img)}
                  onMouseLeave={() => setHoveredImg(null)}
                  onMouseMove={(e) => setCursorPos({ x: e.clientX, y: e.clientY })}
                  onFocus={() => setHoveredImg(img)}
                  onBlur={() => setHoveredImg(null)}
                >
                  <span className="services-index-num">{num}</span>
                  <h2 className="services-index-name">{service.title}</h2>
                  <p className="services-index-desc">
                    {service.shortDescription || (service as any).description || ''}
                  </p>
                  <span className="services-index-arrow" aria-hidden="true">
                    &rarr;
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {hoveredImg && (
        <div
          className="services-index-preview is-visible"
          style={{ left: cursorPos.x, top: cursorPos.y }}
          aria-hidden="true"
        >
          <img src={hoveredImg} alt="" />
        </div>
      )}
    </main>
  );
};

export default ServicesPage;
