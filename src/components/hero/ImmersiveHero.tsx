import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { resolveFallbackImage } from '../../lib/mediaAssets';
import { IconArrowRight } from '../icons/BrandIcons';
import { InquiryIcon } from '../icons/InquiryIcon';
import { isInquiryCta } from '../../lib/inquiryCta';
import FoldText from '../ui/FoldText';
import { chapterAt, heroImage, heroSequence, resolveHeroLink } from './heroSequenceConfig';
import './ImmersiveHero.css';

gsap.registerPlugin(ScrollTrigger);

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const ease = (n: number) => n * n * (3 - 2 * n);
const FALLBACK = resolveFallbackImage('hero-summit');
const FIRST = heroImage(heroSequence[0].file);
const total = heroSequence.length;

export function ImmersiveHero({ publishedSlugs }: { publishedSlugs: readonly string[] }) {
  const stage = useRef<HTMLElement>(null);
  const layers = useRef<Array<HTMLImageElement | null>>([]);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);

  // The poster is in the initial HTML. Fetch nearby chapters first, then progressively fill the rest.
  useEffect(() => {
    let timer = 0;
    const queue = (start: number) => {
      if (document.hidden) return;
      const current = layers.current[start];
      if (current && !current.hasAttribute('src')) current.src = heroImage(heroSequence[start].file);
      if (start + 1 < total) timer = window.setTimeout(() => queue(start + 1), 310);
    };
    const start = () => {
      window.clearTimeout(timer);
      if (!document.hidden) timer = window.setTimeout(() => queue(1), 160);
    };
    const poster = layers.current[0];
    if (poster?.complete) start();
    else poster?.addEventListener('load', start, { once: true });
    document.addEventListener('visibilitychange', start);
    return () => {
      window.clearTimeout(timer);
      poster?.removeEventListener('load', start);
      document.removeEventListener('visibilitychange', start);
    };
  }, []);

  useEffect(() => {
    for (const index of [active, active + 1, active - 1]) {
      const img = layers.current[index];
      if (img && !img.hasAttribute('src')) img.src = heroImage(heroSequence[index].file);
    }
  }, [active]);

  useLayoutEffect(() => {
    const node = stage.current;
    if (!node || !window.matchMedia) return;
    const media = gsap.matchMedia(node);
    media.add({
      desktop: '(min-width: 1024px)',
      tablet: '(min-width: 761px) and (max-width: 1023px)',
      phone: '(max-width: 760px)',
      reduced: '(prefers-reduced-motion: reduce)',
      shortLandscape: '(max-height: 500px) and (orientation: landscape)',
    }, ({ conditions }) => {
      if (!conditions || conditions.reduced || conditions.shortLandscape || !node.getBoundingClientRect().height) return;
      const clock = { position: 0 };
      const multiplier = conditions.desktop ? 6 : conditions.tablet ? 3.15 : 2.1;
      const visuals = layers.current.slice();
      let last = -1;
      let prevCurrent = -1;
      let prevUpcoming = -1;
      let prevFallback = -1;
      const amount = conditions.phone ? .35 : conditions.tablet ? .65 : 1;

      const positionShot = (index: number, camera: number, enter: number, opacity: number) => {
        const image = visuals[index];
        if (!image) return;
        const shot = heroSequence[index];
        const slideX = shot.reveal === 'left' ? -2.2 : shot.reveal === 'right' ? 2.2 : 0;
        const slideY = shot.reveal === 'up' ? 1.8 : 0;
        const x = ((camera - .24) * shot.travel + slideX * (1 - enter)) * amount;
        const y = ((camera - .2) * -.8 + slideY * (1 - enter)) * amount;
        const scale = 1.055 + camera * shot.scale * amount;
        image.style.transform = 'translate3d(' + x + '%, ' + y + '%, 0) scale(' + scale + ')';
        image.style.opacity = String(opacity);
      };
      const setVisible = (index: number, depth: number) => {
        const image = visuals[index];
        if (!image) return;
        image.style.visibility = 'visible';
        image.style.zIndex = String(depth);
        image.style.willChange = 'transform, opacity';
      };
      const draw = () => {
        const p = clamp(clock.position);
        const i = chapterAt(p);
        const scene = heroSequence[i];
        const local = clamp((p - scene.start) / (scene.end - scene.start));
        const next = heroSequence[i + 1];
        const windowSize = conditions.phone ? .042 : .052;
        const approach = next ? ease(clamp((p - (next.start - windowSize)) / windowSize)) : 0;
        const currentReady = visuals[i]?.hasAttribute('data-ready');
        const upcoming = approach > 0 && visuals[i + 1]?.hasAttribute('data-ready') ? i + 1 : -1;
        const fallback = !currentReady && i > 0 ? i - 1 : -1;

        // Promote only active layers; cross-dissolve using composited opacity and movement.
        if (i !== prevCurrent || upcoming !== prevUpcoming || fallback !== prevFallback) {
          for (const n of [prevCurrent, prevUpcoming, prevFallback]) {
            if (n < 0 || n === i || n === upcoming || n === fallback) continue;
            const image = visuals[n];
            if (image) {
              image.style.visibility = 'hidden';
              image.style.removeProperty('will-change');
            }
          }
          setVisible(fallback, 1);
          setVisible(i, 2);
          setVisible(upcoming, 3);
          prevCurrent = i;
          prevUpcoming = upcoming;
          prevFallback = fallback;
        }
        if (fallback >= 0) positionShot(fallback, 1, 1, 1);
        positionShot(i, ease(local), 1, 1);
        if (upcoming >= 0) positionShot(upcoming, 0, approach, approach);
        if (panel.current) {
          panel.current.style.setProperty('--story-copy-lift', (approach * 4) + 'px');
          panel.current.style.setProperty('--story-copy-alpha', String(1 - approach * .10));
        }
        if (i !== last) {
          last = i;
          setActive(i);
        }
      };
      node.dataset.enhanced = 'true';
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: node, pin: true, pinSpacing: true, start: 'top top',
          end: () => '+=' + Math.round(node.getBoundingClientRect().height * multiplier),
          scrub: conditions.phone ? .32 : conditions.tablet ? .45 : .57, invalidateOnRefresh: true, anticipatePin: 1,
        },
      });
      timeline.to(clock, { position: 1, duration: 1, ease: 'none', onUpdate: draw }, 0);
      trigger.current = timeline.scrollTrigger ?? null;
      draw();
      return () => {
        trigger.current = null;
        delete node.dataset.enhanced;
        const frame = panel.current;
        frame?.style.removeProperty('--story-copy-lift');
        frame?.style.removeProperty('--story-copy-alpha');
        visuals.forEach((img) => img?.removeAttribute('style'));
      };
    });
    return () => media.revert();
  }, []);

  const chooseChapter = (index: number) => {
    const scroll = trigger.current;
    if (scroll) {
      const start = heroSequence[index].start + (index === 0 ? 0 : .009);
      window.scrollTo({ top: Math.ceil(scroll.start + (scroll.end - scroll.start) * start), behavior: 'smooth' });
      return;
    }
    setActive(index);
  };

  const current = heroSequence[active];
  const primaryTo = resolveHeroLink(current.to, publishedSlugs);
  const terminal = active === 0 || active === total - 1;

  return (
    <section ref={stage} className="trance-story" aria-label="From Vision to Experience" data-chapter={current.id}>
      <div className="trance-story__viewport">
        <div className="trance-story__depth" aria-hidden="true">
          <img className="trance-story__underlay" src={FIRST} alt="" decoding="async" onError={(event) => {
            if (event.currentTarget.getAttribute('src') !== FALLBACK) event.currentTarget.src = FALLBACK;
          }} />
          {heroSequence.map((chapter, index) => (
            <img ref={(img) => { layers.current[index] = img; }} key={chapter.id} className="trance-story__shot"
              src={index === 0 ? FIRST : undefined} alt="" width="1600" height="900" decoding="async"
              data-selected={active === index ? 'true' : undefined}
              {...(index === 0 ? { fetchpriority: 'high' } : {})}
              data-focal={chapter.focal}
              onLoad={(event) => event.currentTarget.setAttribute('data-ready', '')}
              onError={(event) => {
                if (event.currentTarget.getAttribute('src') !== FALLBACK) event.currentTarget.src = FALLBACK;
              }} />
          ))}
        </div>
        <div className="trance-story__grade" aria-hidden="true" />
        <div className="trance-story__body">
          <div className="trance-story__copy" ref={panel}>

            <span className="trance-story__eyebrow"><span className="trance-story__badge-icon" aria-hidden="true"><img key={current.badgeIcon} src={current.badgeIcon} alt="" width="22" height="22" decoding="async" /></span>{current.label}</span>
            <h1>
              <FoldText key={current.id} text={current.title} trigger="mount"
                splitBy="word" duration={0.62} stagger={0.075} foldAngle={82} creaseShading={0.34}
                ease="power3.out" replayOnEnter={false} />
            </h1>
            <p>{current.description}</p>
            <div className="trance-story__actions">
              <Link className="trance-story__cta trance-story__cta--primary" to={primaryTo}>{isInquiryCta(primaryTo) && <InquiryIcon />}{current.cta}{!isInquiryCta(primaryTo) && <IconArrowRight size={17} />}</Link>
              {terminal && <Link className="trance-story__cta" to="/services">Explore Our Services</Link>}
            </div>
          </div>
          <nav className="trance-story__chapters" aria-label="Hero chapters (reduced motion)">
            <span className="trance-story__chapters-label" aria-hidden="true">THE EXPERIENCE</span>
            {heroSequence.map((chapter, index) => (
              <button type="button" className="trance-story__chapter" key={chapter.id}
                onClick={() => chooseChapter(index)} aria-current={index === active ? 'step' : undefined}
                aria-label={chapter.name + ' chapter'} title={chapter.name}>
                <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <span className="trance-story__chapter-name">{chapter.name}</span>
              </button>
            ))}
          </nav>
          <div className="trance-story__footer">
            <Link className="trance-story__skip" to="/#upcoming-events" onClick={(event) => {
              if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
              window.requestAnimationFrame(() => document.getElementById('upcoming-events-heading')?.focus({ preventScroll: true }));
            }}>Skip experience <IconArrowRight size={15} /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
