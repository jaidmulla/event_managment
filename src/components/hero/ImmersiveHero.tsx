import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { resolveFallbackImage } from '../../lib/mediaAssets';
import { useData } from '../../context/DataContext';
import { SEED_SETTINGS } from '../../lib/seedData';
import { InquiryIcon } from '../icons/InquiryIcon';
import { heroSequence, resolveHeroLink } from './heroSequenceConfig';
import './ImmersiveHero.css';

gsap.registerPlugin(ScrollTrigger);

const VIDEO_SRC = '/Trance-Showreel-HD.mp4';
const POSTER_FALLBACK = resolveFallbackImage('hero-summit');
const HERO = heroSequence[0];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * Always-Alive Auto-Play + Pinned Scroll-Scrubbed Hero Banner:
 * 1. On landing, Trance-Showreel-HD.mp4 immediately AUTO-PLAYS (muted, looping).
 * 2. While actively scrolling inside the pinned hero, playback scrubs smoothly
 *    forward (scroll down) or backward (scroll up).
 * 3. When scrolling pauses inside the hero (~220ms idle), playback seamlessly
 *    RESUMES right from the current frame so the video never looks frozen.
 * 4. Once the pinned hero scroll range completes, the hero unpins cleanly into
 *    the next section (Who We Are).
 */
export function ImmersiveHero({ publishedSlugs }: { publishedSlugs: readonly string[] }) {
  const { settings } = useData();
  const tagline = settings.tagline?.trim() || SEED_SETTINGS.tagline;
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [readyDuration, setReadyDuration] = useState<number>(0);

  // Capture duration once video metadata arrives so scroll scrub distance matches the showreel.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || videoFailed) return;

    video.muted = true;
    video.defaultMuted = true;

    const handleMetadata = () => {
      if (Number.isFinite(video.duration) && video.duration > 0.25) {
        setReadyDuration(video.duration);
      }
    };

    if (video.readyState >= 1) handleMetadata();
    video.addEventListener('loadedmetadata', handleMetadata);
    return () => {
      video.removeEventListener('loadedmetadata', handleMetadata);
    };
  }, [videoFailed]);

  // Auto-play on load -> hand off seamlessly to pinned scroll scrubbing on scroll.
  useLayoutEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video || videoFailed || !window.matchMedia) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      try {
        video.pause();
      } catch {
        // Ignore pause errors in restricted environments / jsdom.
      }
      return;
    }

    const media = gsap.matchMedia(section);
    media.add(
      {
        desktop: '(min-width: 1024px)',
        tablet: '(min-width: 761px) and (max-width: 1023px)',
        phone: '(max-width: 760px)',
        shortLandscape: '(max-height: 480px) and (orientation: landscape)',
      },
      ({ conditions }) => {
        if (!conditions || conditions.shortLandscape || !section.getBoundingClientRect().height) {
          return;
        }

        const duration = readyDuration > 0 ? readyDuration : 12;
        const pxPerSecond = conditions.desktop ? 190 : conditions.tablet ? 135 : 88;
        const minDist = conditions.desktop ? 1900 : conditions.tablet ? 1300 : 760;
        const maxDist = conditions.desktop ? 3400 : conditions.tablet ? 2100 : 1250;
        const scrollDistance = Math.min(maxDist, Math.max(minDist, Math.round(duration * pxPerSecond)));

        let mode: 'autoplay' | 'scrub' = 'autoplay';
        let heroVisible = window.scrollY <= scrollDistance;
        let targetProgress = 0;
        let currentProgress = 0;
        let pendingSeek = false;
        let rafId = 0;
        let resumeTimer = 0;
        let lastFrameTime = 0;

        const clearResumeTimer = () => {
          if (resumeTimer) {
            window.clearTimeout(resumeTimer);
            resumeTimer = 0;
          }
        };

        const safePlay = () => {
          if (document.hidden || !heroVisible) return;
          video.muted = true;
          const attempt = video.play();
          if (attempt && typeof attempt.catch === 'function') {
            attempt.catch(() => {
              // Autoplay blocked or jsdom stubbed play(); poster remains visible.
            });
          }
        };

        const safePause = () => {
          try {
            video.pause();
          } catch {
            // Ignore pause errors in jsdom.
          }
        };

        const applyVideoTime = (progress: number) => {
          if (!Number.isFinite(video.duration) || video.duration <= 0) return;
          const endTime = Math.max(0, video.duration - 0.04);
          const nextTime = clamp01(progress) * endTime;

          if (video.seeking) {
            pendingSeek = true;
            return;
          }
          if (Math.abs(video.currentTime - nextTime) > 0.015) {
            try {
              video.currentTime = nextTime;
            } catch {
              // Ignore seek errors on unsupported / jsdom elements.
            }
          }
        };

        const resumeAutoplay = () => {
          clearResumeTimer();
          if (document.hidden || !heroVisible) return;
          mode = 'autoplay';
          if (rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = 0;
          }
          pendingSeek = false;
          lastFrameTime = 0;
          safePlay();
        };

        const scheduleResume = () => {
          clearResumeTimer();
          resumeTimer = window.setTimeout(resumeAutoplay, 220);
        };

        const tick = (now: number) => {
          rafId = 0;
          if (mode !== 'scrub') {
            lastFrameTime = 0;
            return;
          }
          const dt = lastFrameTime ? Math.min(0.064, (now - lastFrameTime) / 1000) : 1 / 60;
          lastFrameTime = now;

          const alpha = 1 - Math.exp(-dt * 12);
          currentProgress += (targetProgress - currentProgress) * alpha;
          if (Math.abs(targetProgress - currentProgress) < 0.0008) {
            currentProgress = targetProgress;
          }

          applyVideoTime(currentProgress);

          if (Math.abs(targetProgress - currentProgress) >= 0.0008 || pendingSeek) {
            rafId = window.requestAnimationFrame(tick);
          } else {
            lastFrameTime = 0;
          }
        };

        const wakeLoop = () => {
          if (!rafId && mode === 'scrub') {
            rafId = window.requestAnimationFrame(tick);
          }
        };

        const onSeeked = () => {
          if (mode === 'scrub' && pendingSeek) {
            pendingSeek = false;
            applyVideoTime(currentProgress);
            wakeLoop();
          }
        };

        const onVisibilityChange = () => {
          if (document.hidden) {
            clearResumeTimer();
            safePause();
          } else if (heroVisible && mode === 'autoplay') {
            safePlay();
          }
        };

        video.addEventListener('seeked', onSeeked);
        document.addEventListener('visibilitychange', onVisibilityChange);

        let lastScrollPos = window.scrollY;

        const st = ScrollTrigger.create({
          trigger: section,
          pin: true,
          pinSpacing: true,
          start: 'top top',
          end: () => `+=${scrollDistance}`,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const scrollPos = self.scroll();
            const moved = Math.abs(scrollPos - lastScrollPos) > 1.5;
            lastScrollPos = scrollPos;
            heroVisible = self.progress < 0.998;
            if (!moved) return;

            const p = clamp01(self.progress);
            if (mode !== 'scrub') {
              mode = 'scrub';
              safePause();
              currentProgress =
                Number.isFinite(video.duration) && video.duration > 0
                  ? clamp01(video.currentTime / video.duration)
                  : p;
            }
            targetProgress = p;
            wakeLoop();
            if (heroVisible) {
              scheduleResume();
            }
          },
          onLeave: () => {
            heroVisible = false;
            clearResumeTimer();
            safePause();
          },
          onEnterBack: () => {
            heroVisible = true;
            scheduleResume();
          },
          onRefresh: (self) => {
            heroVisible = self.progress < 0.998;
            if (mode === 'scrub') {
              targetProgress = clamp01(self.progress);
              currentProgress = targetProgress;
              applyVideoTime(currentProgress);
            }
          },
        });

        // Start playing immediately when visible on landing.
        if (heroVisible) {
          safePlay();
        }

        return () => {
          clearResumeTimer();
          if (rafId) window.cancelAnimationFrame(rafId);
          video.removeEventListener('seeked', onSeeked);
          document.removeEventListener('visibilitychange', onVisibilityChange);
          st.kill();
        };
      }
    );

    if (readyDuration > 0) {
      ScrollTrigger.refresh();
    }

    return () => media.revert();
  }, [readyDuration, videoFailed]);

  const primaryTo = resolveHeroLink(HERO.to, publishedSlugs);

  return (
    <section
      id="home-hero"
      ref={sectionRef}
      className="trance-story"
      aria-label="Trance Events and Management Showreel Banner"
    >
      <div className="trance-story__viewport">
        <div className="trance-story__depth" aria-hidden="true">
          {!videoFailed ? (
            <video
              ref={videoRef}
              className="trance-story__video"
              src={VIDEO_SRC}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              disablePictureInPicture
              controlsList="nodownload noplaybackrate"
              onError={() => setVideoFailed(true)}
            />
          ) : (
            <img
              className="trance-story__underlay"
              src={POSTER_FALLBACK}
              alt=""
              width="1600"
              height="900"
              decoding="async"
            />
          )}
        </div>

        {/* EMPL-inspired dark scrim + halftone dot-matrix texture overlay */}
        <div className="trance-story__grade" aria-hidden="true" />
        <div className="trance-story__halftone" aria-hidden="true" />

        <div className="trance-story__body">
          <div className="trance-story__copy">
            <span className="trance-story__eyebrow">
              <span className="trance-story__badge-icon" aria-hidden="true">
                <img
                  src={HERO.badgeIcon}
                  alt=""
                  width="24"
                  height="24"
                  decoding="async"
                />
              </span>
              <span>{HERO.label}</span>
            </span>

            <h1 className="trance-story__headline">{HERO.title}</h1>
            <div className="trance-story__rule" aria-hidden="true" />

            <div className="trance-story__lockup">
              <span className="trance-story__amp" aria-hidden="true">&amp;</span>
              <div className="trance-story__subblock">
                {tagline && <p className="trance-story__tagline">{tagline}</p>}
                <p className="trance-story__desc">{HERO.description}</p>
              </div>
            </div>

            <div className="trance-story__actions">
              <Link className="trance-story__cta trance-story__cta--primary" to={primaryTo}>
                <InquiryIcon tone="light" />
                <span>{HERO.cta}</span>
              </Link>
              <Link className="trance-story__cta trance-story__cta--outline" to="/#services">
                Explore Services
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
