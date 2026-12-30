import React, { useEffect, useState } from 'react';
import slideTeam from '../../assets/images/about-team.jpg';
import slideGala from '../../assets/images/hero-gala.jpg';
import slideSummit from '../../assets/images/hero-summit.jpg';
import { Link } from 'react-router-dom';
import './AboutSection.css';

const PILLARS = [
  {
    num: '01',
    title: 'Strategic Clarity',
    desc: 'Every brief is anchored to clear business objectives, budgets, and timelines before production begins.',
  },
  {
    num: '02',
    title: 'Curated Execution',
    desc: 'Bespoke corporate gifting, live artist coordination, and experiential promotions managed under one roof.',
  },
  {
    num: '03',
    title: 'Seamless Delivery',
    desc: 'Single-point leadership from initial consultation and sample approval to on-ground supervision.',
  },
];

const ABOUT_SLIDES = [
  'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=80',
  slideTeam,
  slideGala,
  slideSummit,
];

export const AboutSection: React.FC = () => {
  const [slide, setSlide] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setSlide((i) => (i + 1) % ABOUT_SLIDES.length), 4000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section id="about" className="trance-about" aria-labelledby="about-heading">
      <div className="trance-about-inner">
        <div className="trance-about-media">
          <div className="about-heading-left">
          <p className="trance-about-eyebrow">About Trance Events &amp; Management</p>
          <h2 id="about-heading" className="trance-about-title">
            Who <em>We Are</em>
          </h2>
          </div>
          <div className="trance-about-frame">
            {ABOUT_SLIDES.map((src, i) => (
              <img
                key={src}
                src={src}
                alt={i === slide ? 'Trance Events and Management team and events' : ''}
                className={`about-slide${i === slide ? ' is-on' : ''}`}
              />
            ))}
          </div>
          <div className="trance-about-stat">
            <span className="trance-about-stat-val">Pune</span>
            <span className="trance-about-stat-lbl">Hospitality &amp; Event Studio</span>
          </div>
        </div>

        <div className="trance-about-content">
          <p className="trance-about-lead">
            Strategic consultancy meets refined event execution.
          </p>
          <p className="trance-about-copy">
            Trance Events and Management brings business clarity and creative sensibility together under one roof. Whether you are planning a signature corporate gathering, sourcing bespoke brand gifts, coordinating live artists, or rolling out an experiential promotion, our team builds structured plans anchored to your objectives.
          </p>
          <p className="trance-about-copy">
            Every brief moves cleanly from consultation and scope approval to on-ground execution and post-event follow-through.
          </p>

          <div className="trance-about-pillars">
            {PILLARS.map((p) => (
              <div key={p.num} className="trance-about-pillar">
                <span className="trance-about-pillar-num">{p.num}</span>
                <div>
                  <h3 className="trance-about-pillar-title">{p.title}</h3>
                  <p className="trance-about-pillar-desc">{p.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="trance-about-actions">
            <Link to="/services" className="trance-about-btn-primary">
              Explore Services <span aria-hidden="true">&rarr;</span>
            </Link>
            <Link to="/contact" className="trance-about-btn-secondary">
              Request Consultation
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
