import { useEffect, useRef, useState } from 'react';
import './ServiceCoverVideo.css';

type Props = {
  posterSrc: string;
  videoSrc?: string;
  alt?: string;
  className?: string;
  eager?: boolean;
  halftoneOverlay?: boolean;
};

/**
 * Reusable background cover media for service cards & detail hero:
 * - Always paints the poster <img> immediately (zero black flash).
 * - Crossfades in the muted looping <video> once decoded.
 * - Auto-plays when visible in viewport and pauses when off-screen or tab is hidden.
 * - Honors prefers-reduced-motion by keeping the crisp static poster image.
 */
export function ServiceCoverVideo({
  posterSrc,
  videoSrc,
  alt = '',
  className = '',
  eager = false,
  halftoneOverlay = false,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [readySrc, setReadySrc] = useState<string | null>(null);

  const activeVideo = videoSrc && failedSrc !== videoSrc ? videoSrc : '';
  const isReady = Boolean(activeVideo) && readySrc === activeVideo;

  useEffect(() => {
    const wrap = wrapRef.current;
    const video = videoRef.current;
    if (!wrap || !video || !activeVideo) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      try {
        video.pause();
      } catch {
        // Ignore pause errors in jsdom.
      }
      return;
    }

    video.muted = true;
    video.defaultMuted = true;
    let inView = true;

    const syncPlayback = () => {
      if (document.hidden || !inView) {
        try {
          video.pause();
        } catch {
          // Ignore pause errors in jsdom.
        }
        return;
      }
      const attempt = video.play();
      if (attempt && typeof attempt.catch === 'function') {
        attempt.catch(() => {
          // Autoplay blocked or jsdom stubbed play(); poster remains visible.
        });
      }
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inView = entries.some((entry) => entry.isIntersecting);
              syncPlayback();
            },
            { threshold: 0.08 }
          )
        : null;

    observer?.observe(wrap);
    document.addEventListener('visibilitychange', syncPlayback);
    syncPlayback();

    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      try {
        video.pause();
      } catch {
        // Ignore pause errors in jsdom.
      }
    };
  }, [activeVideo]);

  return (
    <div ref={wrapRef} className={`service-cover-media${className ? ` ${className}` : ''}`}>
      <img
        src={posterSrc}
        alt={alt}
        className="service-cover-media__img"
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
      {activeVideo && (
        <video
          key={activeVideo}
          ref={videoRef}
          className={`service-cover-media__video${isReady ? ' is-ready' : ''}`}
          src={activeVideo}
          poster={posterSrc}
          autoPlay
          muted
          loop
          playsInline
          preload={eager ? 'auto' : 'metadata'}
          disablePictureInPicture
          controlsList="nodownload noplaybackrate"
          aria-hidden="true"
          onLoadedData={() => setReadySrc(activeVideo)}
          onError={() => setFailedSrc(activeVideo)}
        />
      )}
      {halftoneOverlay && (
        <>
          <div className="service-cover-media__grade" aria-hidden="true" />
          <div className="service-cover-media__halftone" aria-hidden="true" />
        </>
      )}
    </div>
  );
}
