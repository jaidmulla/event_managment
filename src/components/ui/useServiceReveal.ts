import { useEffect, useRef } from 'react';
import './ServiceReveal.css';

// Each card reveals on entry, independent of sections and any asynchronous CMS refresh.
export function useServiceReveal(cardIds: string) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const cards = Array.from(root.querySelectorAll<HTMLElement>('.service-reveal'));
    let observer: IntersectionObserver | undefined;
    const sync = () => {
      observer?.disconnect();
      if (motion.matches) {
        cards.forEach((card) => { card.dataset.serviceReveal = 'shown'; });
        return;
      }
      observer = new IntersectionObserver((entries, currentObserver) => {
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          (target as HTMLElement).dataset.serviceReveal = 'shown';
          currentObserver.unobserve(target);
        });
      });
      cards.forEach((card) => {
        if (card.dataset.serviceReveal === 'shown' || card.dataset.serviceReveal === 'settled') return;
        // Never hide content already on screen during a deep link, resize or page restore.
        if (card.getBoundingClientRect().top < window.innerHeight) {
          card.dataset.serviceReveal = 'settled';
          return;
        }
        card.dataset.serviceReveal = 'pending';
        observer?.observe(card);
      });
    };
    sync();
    motion.addEventListener('change', sync);
    return () => {
      motion.removeEventListener('change', sync);
      observer?.disconnect();
    };
  }, [cardIds]);

  return ref;
}
