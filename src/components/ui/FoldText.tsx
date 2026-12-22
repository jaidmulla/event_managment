import { useEffect, useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import './FoldText.css';

type FoldTextProps = {
  text: string;
  trigger?: 'mount' | 'scroll';
  delay?: number;
  hoverRefold?: boolean;
  className?: string;
  duration?: number;
  stagger?: number;
  foldAngle?: number;
  creaseShading?: number;
  ease?: string;
  replayOnEnter?: boolean;
  splitBy?: 'char' | 'word';
};

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** React Bits Fold Text paper treatment, tuned for Trance's public headings. */
export default function FoldText({
  text, trigger = 'scroll', delay = 0, hoverRefold = false, className = '',
  duration, stagger, foldAngle = 92, creaseShading = 0.55, ease = 'power2.out', replayOnEnter = true, splitBy = 'char',
}: FoldTextProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useClientLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const pieces = Array.from(root.querySelectorAll<HTMLElement>('.fold-text-piece'));
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
    const mobile = window.matchMedia('(max-width: 640px)');
    const compactHome = () => window.matchMedia('(max-width: 760px)').matches &&
      Boolean(root.closest('.home-section, .site-footer, .services-list-hero, .services-list-section, .services-list-cta, .service-detail-hero, .service-detail-info, .service-detail-gallery, .contact-page-hero, .contact-page-section'));
    let observer: IntersectionObserver | undefined;
    let intro: gsap.core.Tween | undefined;
    let entered = false;
    let unfolded = false;

    const reset = () => {
      intro?.kill();
      gsap.killTweensOf(pieces);
      gsap.set(pieces, { clearProps: 'transform,opacity,--fold-crease' });
    };

    const play = () => {
      if (entered || preference.matches) return;
      entered = true;
      // Keep the same paper fold on phones, with a shorter stagger for long headings.
      const compact = compactHome();
      const foldDuration = duration ?? (compact ? 0.64 : mobile.matches ? 0.9 : 1.0);
      const foldStagger = stagger ?? (compact ? Math.min(0.024, 0.34 / Math.max(1, pieces.length - 1)) : mobile.matches ? 0.032 : trigger === 'mount' ? 0.052 : 0.038);
      intro = gsap.fromTo(
        pieces,
        { rotationX: -foldAngle, opacity: 0, '--fold-crease': creaseShading },
        {
          rotationX: 0, opacity: 1, '--fold-crease': 0,
          ease, duration: foldDuration, delay,
          stagger: foldStagger,
          onComplete: () => {
            gsap.set(pieces, { clearProps: 'transform,opacity,--fold-crease' });
            unfolded = true;
          },
        },
      );
    };

    const leave = () => {
      entered = false;
      unfolded = false;
      reset();
    };

    const honorMotion = () => {
      observer?.disconnect();
      if (entered) leave();
      if (preference.matches) return;
      observer?.observe(root);
      if (trigger === 'mount') {
        const rect = root.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight) play();
      }
    };

    const refold = (event: PointerEvent) => {
      if (!hoverRefold || !unfolded || preference.matches || !canHover.matches || event.pointerType === 'touch') return;
      const distanceTo = pieces.map(piece => {
        const box = piece.parentElement!.getBoundingClientRect();
        return Math.hypot(event.clientX - box.left - box.width / 2, event.clientY - box.top - box.height / 2);
      });
      gsap.to(pieces, {
        rotationX: i => -45 * Math.max(0, 1 - distanceTo[i] / 140),
        '--fold-crease': (i: number) => 0.55 * Math.max(0, 1 - distanceTo[i] / 140),
        duration: 0.28, ease: 'power2.out', overwrite: 'auto',
      });
    };

    const rest = () => {
      if (!unfolded || preference.matches || !canHover.matches) return;
      gsap.to(pieces, {
        rotationX: 0, '--fold-crease': 0, duration: 0.42,
        ease: 'power2.out', overwrite: 'auto', clearProps: 'transform,--fold-crease',
      });
    };

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        if (preference.matches) return;
        for (const entry of entries) {
          // Rearm only after a complete exit, not for small scrolls at the viewport edge.
          if (replayOnEnter && !entry.isIntersecting && entered) leave();
          else if (entry.isIntersecting && entry.intersectionRatio >= 0.08) play();
        }
      }, { threshold: [0, 0.08] });
    }
    honorMotion();

    preference.addEventListener('change', honorMotion);
    if (hoverRefold) {
      root.addEventListener('pointermove', refold);
      root.addEventListener('pointerleave', rest);
    }
    return () => {
      observer?.disconnect();
      preference.removeEventListener('change', honorMotion);
      root.removeEventListener('pointermove', refold);
      root.removeEventListener('pointerleave', rest);
      reset();
    };
  }, [text, trigger, delay, hoverRefold, duration, stagger, foldAngle, creaseShading, ease, replayOnEnter, splitBy]);

  return (
    <span className={`fold-text ${className}`.trim()} ref={ref}>
      <span className="fold-text-sr-only">{text}</span>
      <span className="fold-text-visual" aria-hidden="true">
        {text.split(/(\s+)/u).map((word, index) => !word || /^\s+$/u.test(word) ? word : (
          <span className="fold-text-word" key={index}>
            {(splitBy === 'word' ? [word] : Array.from(word)).map((char, charIndex) => (
              <span className="fold-text-segment" key={charIndex}>
                <span className="fold-text-piece" data-fold-text={char}>{char}</span>
              </span>
            ))}
          </span>
        ))}
      </span>
    </span>
  );
}
