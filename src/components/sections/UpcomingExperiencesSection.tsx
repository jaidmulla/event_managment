import React, { useEffect, useRef } from 'react';

const STEPS = [
  {
    image:
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
    alt: 'Architectural resort courtyard',
    tilt: '-1.8deg',
    titlePrefix: 'Spaces Shaped by Light & ',
    titleEm: 'Stone',
    copy: 'Every venue is treated as a living canvas—balancing sunlit travertine, natural proportion, and warm ambient lighting to create serene, memorable environments.',
  },
  {
    image:
      'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=80',
    alt: 'Botanical fine dining table',
    tilt: '1.4deg',
    titlePrefix: 'Organic Florals & ',
    titleEm: 'Tactile Dining',
    copy: 'Seasonal botanicals, unbleached cream linens, artisanal ceramics, and curated tasting menus come together in glass pavilions and open-air courtyards.',
  },
  {
    image:
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80',
    alt: 'Five-star hospitality suite',
    tilt: '-1.2deg',
    titlePrefix: 'Quiet Precision Behind ',
    titleEm: 'Every Door',
    copy: 'From pre-opening hotel readiness and executive staffing to VIP concierge protocol, our Pune-based leadership ensures seamless guest stewardship.',
  },
  {
    image:
      'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80',
    alt: 'Grand ballroom gala setup',
    tilt: '0.6deg',
    titlePrefix: 'Celebrations That Linger ',
    titleEm: 'Forever',
    copy: 'Multi-day destination weddings, executive leadership summits, and milestone galas choreographed down to the finest acoustic and culinary detail.',
  },
];

const TILTS = [-1.8, 1.4, -1.2, 0.6];

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export const UpcomingExperiencesSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const photos = Array.from(section.querySelectorAll<HTMLImageElement>('.trance-rhythm-photo'));
    const chapters = Array.from(section.querySelectorAll<HTMLElement>('.trance-rhythm-chapter'));
    const dots = Array.from(section.querySelectorAll<HTMLElement>('.trance-rhythm-dot'));
    const total = photos.length;
    if (!total) return;

    let smoothProgress = 0;
    let rafId: number | null = null;

    const readTargetProgress = () => {
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const scrollable = Math.max(1, section.offsetHeight - vh);
      return clamp01(-rect.top / scrollable);
    };

    const render = (p: number) => {
      const segSpan = 1 / total;
      const overlap = segSpan * 0.32;

      for (let i = 0; i < total; i++) {
        const start = i * segSpan;
        const end = (i + 1) * segSpan;

        let w = 0;
        if (total === 1) {
          w = 1;
        } else if (i === 0) {
          w = p <= end - overlap ? 1 : 1 - smoothstep(end - overlap, end + overlap * 0.4, p);
        } else if (i === total - 1) {
          w = smoothstep(start - overlap * 0.4, start + overlap, p);
        } else {
          const inW = smoothstep(start - overlap * 0.4, start + overlap * 0.6, p);
          const outW = 1 - smoothstep(end - overlap * 0.6, end + overlap * 0.4, p);
          w = Math.min(inW, outW);
        }

        const local = (p - start) / segSpan;
        const tilt = TILTS[i % TILTS.length];
        const yPhoto = (1 - w) * (local < 0.5 ? 28 : -22) + (local - 0.5) * -14 * w;
        const scalePhoto = 0.96 + w * 0.04;
        const rotPhoto = tilt * (0.65 + 0.35 * w);

        const photo = photos[i];
        if (photo) {
          photo.style.opacity = w.toFixed(4);
          photo.style.transform = `translate3d(0, ${yPhoto.toFixed(2)}px, 0) scale(${scalePhoto.toFixed(4)}) rotate(${rotPhoto.toFixed(2)}deg)`;
          photo.style.zIndex = w > 0.08 ? String(Math.round(w * 10) + 1) : '1';
        }

        const chapter = chapters[i];
        if (chapter) {
          const yCopy = (1 - w) * (local < 0.5 ? 24 : -18);
          chapter.style.opacity = w.toFixed(4);
          chapter.style.transform = `translate3d(0, ${yCopy.toFixed(2)}px, 0)`;
          chapter.style.pointerEvents = w > 0.55 ? 'auto' : 'none';
          chapter.style.zIndex = w > 0.55 ? '3' : '1';
        }

        const dot = dots[i];
        if (dot) {
          const active = w > 0.5;
          dot.style.width = active ? '48px' : '28px';
          dot.style.backgroundColor = active ? '#C96F4A' : 'rgba(26, 36, 33, 0.18)';
        }
      }
    };

    const tick = () => {
      const target = readTargetProgress();
      smoothProgress += (target - smoothProgress) * 0.11;
      if (Math.abs(target - smoothProgress) < 0.0005) {
        smoothProgress = target;
      }
      render(smoothProgress);
      rafId = Math.abs(target - smoothProgress) > 0.0005 ? requestAnimationFrame(tick) : null;
    };

    const kick = () => {
      if (rafId === null) rafId = requestAnimationFrame(tick);
    };

    smoothProgress = readTargetProgress();
    render(smoothProgress);

    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick, { passive: true });
    return () => {
      window.removeEventListener('scroll', kick);
      window.removeEventListener('resize', kick);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="upcoming-experiences"
      className="trance-rhythm-pin"
      aria-label="Upcoming Experiences"
    >
      <div className="trance-rhythm-sticky">
        <div className="rhythm-header">
          <div className="rhythm-eyebrow">Upcoming Experiences</div>
          <h2 className="rhythm-heading">
            Curated <em>Moments</em> in Motion
          </h2>
        </div>
        <div className="trance-rhythm-grid">
          <div className="trance-rhythm-media-col">
            {STEPS.map((step, idx) => (
              <img
                key={step.alt}
                src={step.image}
                alt={step.alt}
                className={`trance-rhythm-photo${idx === 0 ? ' is-active' : ''}`}
                style={{ '--rhythm-tilt': step.tilt } as React.CSSProperties}
                data-rhythm-step={idx}
              />
            ))}
          </div>
          <div className="trance-rhythm-copy-col">
            {STEPS.map((step, idx) => (
              <div
                key={step.titleEm}
                className={`trance-rhythm-chapter${idx === 0 ? ' is-active' : ''}`}
                data-rhythm-step={idx}
              >
                <h3>
                  {step.titlePrefix}
                  <em>{step.titleEm}</em>
                </h3>
                <p>{step.copy}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="trance-rhythm-dots" aria-hidden="true">
          {STEPS.map((step, idx) => (
            <span
              key={step.alt}
              className={`trance-rhythm-dot${idx === 0 ? ' is-active' : ''}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
