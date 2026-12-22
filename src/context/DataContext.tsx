import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  fetchBanners,
  fetchEvents,
  fetchInquiries,
  fetchMediaMap,
  fetchServices,
  fetchSettings,
  watchPublishedEvents,
  watchPublishedServices,
} from '../lib/repository';
import { eventDay, nextEventDayAt, upcomingEvents } from '../lib/events';
import { resolveFallbackImage } from '../lib/mediaAssets';
import { SEED_BANNERS, SEED_SERVICES, SEED_SETTINGS } from '../lib/seedData';
import type {
  EventItem,
  HeroBanner,
  InquiryRecord,
  MediaDocument,
  ServiceItem,
  SiteSettings,
} from '../types/models';

interface DataContextValue {
  services: ServiceItem[]; // published only
  allServices: ServiceItem[]; // includes hidden (admin)
  adminContentReady: boolean;
  events: EventItem[]; // published and upcoming only
  eventFeed: 'loading' | 'ready' | 'error';
  eventToday: string;
  allEvents: EventItem[]; // includes draft/archived (admin)
  banners: HeroBanner[]; // published only
  allBanners: HeroBanner[]; // includes hidden (admin)
  mediaMap: Record<string, MediaDocument>;
  settings: SiteSettings;
  inquiries: InquiryRecord[];
  loading: boolean;
  error: string | null;
  refreshPublic: () => Promise<void>;
  refreshAdmin: () => Promise<void>;
  resolveImage: (mediaId?: string, fallbackKey?: string) => string;
}

const DataContext = createContext<DataContextValue | null>(null);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [services, setServices] = useState<ServiceItem[]>(
    SEED_SERVICES.filter((s) => s.visibility === 'published')
  );
  const [allServices, setAllServices] = useState<ServiceItem[]>(SEED_SERVICES);
  const [adminContentReady, setAdminContentReady] = useState(false);
  const [publishedEvents, setPublishedEvents] = useState<EventItem[]>([]);
  const [eventFeed, setEventFeed] = useState<'loading' | 'ready' | 'error'>('loading');
  const [today, setToday] = useState(eventDay);
  const events = useMemo(() => upcomingEvents(publishedEvents, today), [publishedEvents, today]);
  const [allEvents, setAllEvents] = useState<EventItem[]>([]);
  const [banners, setBanners] = useState<HeroBanner[]>(
    SEED_BANNERS.filter((b) => b.visibility === 'published')
  );
  const [allBanners, setAllBanners] = useState<HeroBanner[]>(SEED_BANNERS);
  const [mediaMap, setMediaMap] = useState<Record<string, MediaDocument>>({});
  const [settings, setSettings] = useState<SiteSettings>(SEED_SETTINGS);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshPublic = useCallback(async () => {
    try {
      setError(null);
      const [pubServices, pubBanners, siteSettings] = await Promise.all([
        fetchServices(false),
        fetchBanners(false),
        fetchSettings(),
      ]);
      setServices(pubServices);
      setBanners(pubBanners);
      setSettings(siteSettings);
      const ids = [
        ...[...pubServices, ...pubBanners].flatMap(({ coverMediaId }) => coverMediaId ? [coverMediaId] : []),
        ...pubServices.flatMap(({ galleryMediaIds, iconMediaId }) => [...(galleryMediaIds ?? []), ...(iconMediaId ? [iconMediaId] : [])]),
      ];
      const media = await fetchMediaMap(ids);
      if (Object.keys(media).length) setMediaMap((previous) => ({ ...previous, ...media }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load website content.');
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshAdmin = useCallback(async () => {
    try {
      setError(null);
      const [svcAll, eventsAll, bnrAll, siteSettings, inqAll] = await Promise.all([
        fetchServices(true),
        fetchEvents(true),
        fetchBanners(true),
        fetchSettings(),
        fetchInquiries(),
      ]);
      const ids = [
        ...[...svcAll, ...eventsAll, ...bnrAll].flatMap(item => item.coverMediaId ? [item.coverMediaId] : []),
        ...svcAll.flatMap(item => [...(item.galleryMediaIds ?? []), ...(item.iconMediaId ? [item.iconMediaId] : [])]),
      ];
      const media = await fetchMediaMap(ids);
      setAllEvents(eventsAll);
      setAllServices(svcAll);
      setServices(svcAll.filter((s) => s.visibility === 'published'));
      setAllBanners(bnrAll);
      setBanners(bnrAll.filter((b) => b.visibility === 'published'));
      setMediaMap(media);
      setSettings(siteSettings);
      setInquiries(inqAll);
      setAdminContentReady(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublic();
  }, [refreshPublic]);

  useEffect(() => {
    let active = true;
    let revision = 0;
    const unsubscribe = watchPublishedServices(items => {
      const current = ++revision;
      const ids = items.flatMap(item => [item.coverMediaId, item.iconMediaId, ...(item.galleryMediaIds ?? [])].filter((id): id is string => Boolean(id)));
      void fetchMediaMap(ids).then(media => {
        if (!active || current !== revision) return;
        setMediaMap(previous => ({ ...previous, ...media }));
        setServices(items);
      }).catch(() => { if (active && current === revision) setServices(items); });
    }, () => { /* Keep the last successful service feed. */ });
    return () => { active = false; unsubscribe(); };
  }, []);

  useEffect(() => {
    let active = true;
    let revision = 0;
    const unsubscribe = watchPublishedEvents((items) => {
      setPublishedEvents(items);
      setEventFeed('ready');
      const current = ++revision;
      // Keep event photos in sync when another tab publishes an updated cover.
      if (items.some((event) => event.coverMediaId)) {
        const ids = items.flatMap(({ coverMediaId }) => coverMediaId ? [coverMediaId] : []);
        void fetchMediaMap(ids).then((media) => {
          if (active && current === revision) setMediaMap((previous) => ({ ...previous, ...media }));
        }).catch(() => { /* Each card retains its fallback picture. */ });
      }
    }, () => setEventFeed('error'));
    let dayTimer = 0;
    const updateDay = () => {
      window.clearTimeout(dayTimer);
      const now = new Date();
      setToday(eventDay(now));
      dayTimer = window.setTimeout(updateDay, Math.max(1, nextEventDayAt(now) - now.getTime()));
    };
    updateDay();
    window.addEventListener('focus', updateDay);
    document.addEventListener('visibilitychange', updateDay);
    return () => {
      active = false;
      unsubscribe();
      window.clearTimeout(dayTimer);
      window.removeEventListener('focus', updateDay);
      document.removeEventListener('visibilitychange', updateDay);
    };
  }, []);

  const resolveImage = useCallback(
    (mediaId?: string, fallbackKey?: string): string => {
      if (mediaId && mediaMap[mediaId]?.dataUrl) {
        return mediaMap[mediaId].dataUrl;
      }
      return resolveFallbackImage(fallbackKey);
    },
    [mediaMap]
  );

  return (
    <DataContext.Provider
      value={{
        services,
        allServices,
        adminContentReady,
        events,
        eventFeed,
        eventToday: today,
        allEvents,
        banners,
        allBanners,
        mediaMap,
        settings,
        inquiries,
        loading,
        error,
        refreshPublic,
        refreshAdmin,
        resolveImage,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) {
    throw new Error('useData must be used inside DataProvider');
  }
  return ctx;
}
