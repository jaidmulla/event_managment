import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import SpecularButton from '../ui/SpecularButton';
import AnimatedContent from '../ui/AnimatedContent';
import MaskedHeading from '../ui/MaskedHeading.jsx';
import { IconArrowLeft, IconArrowRight } from '../icons/BrandIcons';
import { InquiryIcon } from '../icons/InquiryIcon';
import { isInquiryCta } from '../../lib/inquiryCta';
import { resolveHeroHeadingImages } from '../../lib/mediaAssets';
import { SEED_SETTINGS } from '../../lib/seedData';

const HERO_MASK = {
  mediaType: 'image',
  align: 'center',
  reveal: 'scale',
  trigger: 'view',
  duration: 0.60,
  stagger: 0.035,
  weight: 800,
  tracking: -0.032,
  lineHeight: 1.12,
  textScale: null,
  fillScale: 1.03,
  parallax: 0,
  drift: 0,
  brightness: 0.58,
  saturation: 0.85,
} as const;

export default function ClassicHomeHero() {
  const { banners, settings, resolveImage } = useData();
  const tagline = settings.tagline?.trim() || SEED_SETTINGS.tagline;
  const [activeSlide, setActiveSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const isPaused = isHovered || hasFocus;


  const slideCount = Math.max(1, banners.length);
  const slideIndex = activeSlide % slideCount;
  const currentBanner = banners[slideIndex];

  useEffect(() => {
    if (slideCount <= 1 || isPaused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slideCount);
    }, 6800);
    return () => window.clearInterval(timer);
  }, [slideCount, isPaused]);

  const bannerImage = currentBanner ? resolveImage(currentBanner.coverMediaId, currentBanner.coverFallbackKey) : '';
  const [headingImage, accentImage] = resolveHeroHeadingImages(currentBanner?.coverFallbackKey, bannerImage);

  return (
    <>
      {/* 1. CINEMATIC GLASS HERO SECTION */}
      <section
        className="hero"
        aria-label="Featured highlights"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocus={() => setHasFocus(true)}
        onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setHasFocus(false); }}
      >
        {currentBanner && (
          <div className="container container--wide">
            <div className="hero__grid">
              <AnimatedContent
                key={`copy-${currentBanner.id}`}
                className="hero__copy"
                trigger="mount"
                distance={32}
                duration={0.75}
                stagger={0.08}
                blur={4}
                ease="power3.out"
              >
                <h1 className="hero__title" data-skip-content-reveal aria-label={`${currentBanner.headingLine1} ${currentBanner.headingLine2}`}>
                  <MaskedHeading tag="span" text={currentBanner.headingLine1} src={headingImage} {...HERO_MASK} />
                  <MaskedHeading tag="span" text={currentBanner.headingLine2} src={accentImage} className="hero__title-accent" {...HERO_MASK} />
                </h1>

                {tagline && <span className="eyebrow">{tagline}</span>}

                <p className="hero__sub">{currentBanner.subheadline}</p>

              </AnimatedContent>

              <AnimatedContent key={`image-${currentBanner.id}`} trigger="mount" distance={18} duration={0.65} delay={0.08} ease="power3.out">
                <figure className="hero__visual">
                  <div className="hero__frame">
                    <img src={bannerImage} alt={currentBanner.captionTitle} className="hero__image" {...{ fetchpriority: 'high' }} decoding="async" />
                  </div>
                  <figcaption className="hero__caption">
                    <div className="hero__caption-title">{currentBanner.captionTitle}</div>
                    <p className="hero__caption-sub">{currentBanner.captionSubtitle}</p>
                  </figcaption>
                </figure>
              </AnimatedContent>

              <AnimatedContent className="hero__actions" trigger="mount" distance={12} duration={0.55} delay={0.12} ease="power3.out">
                <div className="hero__ctas">
                  <SpecularButton to={currentBanner.primaryCtaTo} size="lg" radius={18} lineColor="#ce5411">
                    {isInquiryCta(currentBanner.primaryCtaTo) && <InquiryIcon />}
                    <span>{currentBanner.primaryCtaLabel}</span>
                    {!isInquiryCta(currentBanner.primaryCtaTo) && <IconArrowRight size={17} className="btn-arrow" />}
                  </SpecularButton>
                  <Link to={currentBanner.secondaryCtaTo} className="btn btn--ghost-light btn--lg">
                    {isInquiryCta(currentBanner.secondaryCtaTo) && <InquiryIcon tone="dark" />}
                    {currentBanner.secondaryCtaLabel}
                  </Link>
                </div>

                {slideCount > 1 && (
                  <div className="hero__controls" role="group" aria-label="Slide controls">
                    <button
                      type="button"
                      className="hero__nav-btn"
                      aria-label="Previous slide"
                      onClick={() => setActiveSlide((prev) => (prev - 1 + slideCount) % slideCount)}
                    >
                      <IconArrowLeft size={16} />
                    </button>
                    <button
                      type="button"
                      className="hero__nav-btn"
                      aria-label="Next slide"
                      onClick={() => setActiveSlide((prev) => (prev + 1) % slideCount)}
                    >
                      <IconArrowRight size={16} />
                    </button>

                    <div className="hero__dots">
                      {banners.map((b, idx) => (
                        <button
                          key={b.id}
                          type="button"
                          className={`hero__dot ${idx === slideIndex ? 'is-active' : ''}`}
                          aria-label={`Show slide ${idx + 1}: ${b.headingLine1}`}
                          aria-current={idx === slideIndex ? 'true' : undefined}
                          onClick={() => setActiveSlide(idx)}
                        />
                      ))}
                    </div>

                    <span className="hero__slide-counter">
                      {String(slideIndex + 1).padStart(2, '0')} / {String(slideCount).padStart(2, '0')}
                    </span>
                  </div>
                )}
              </AnimatedContent>
            </div>
          </div>
        )}
      </section>

    </>
  );
}
