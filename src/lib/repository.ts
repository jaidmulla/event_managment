import { loadFirebase, isFirebaseConfigured, isLocalPreviewAllowed } from './firebase';
import { sendInquiryViaFormSubmit } from './formSubmit';
import { SEED_BANNERS, SEED_SERVICES, SEED_SETTINGS, refreshDefaultBannerCopy } from './seedData';
import { demoEvents, eventDay, isEventDate, normalizeEventTime } from './events';
import type { CompressedImageResult } from './imageCompressor';
import { mutatePreviewEvents, readPreviewCovers, readPreviewEvents } from './localEventStore';
import { generateReferenceId } from './validation';
import { hasServicePreviewStorage, mutatePreviewServices, readPreviewServiceMedia, readPreviewServices } from './localServiceStore';
import { gifChunkId, joinServiceGif, splitServiceGif, validGifChunkCount } from './serviceGifChunks';
import type { MediaRecord } from './serviceGifChunks';
import type {
  EmailDeliveryStatus,
  EventItem,
  HeroBanner,
  InquiryFormInput,
  InquiryRecord,
  InquiryStatus,
  MediaDocument,
  ServiceItem,
  SiteSettings,
} from '../types/models';

const STORAGE_KEYS = {
  services: 'trance_services_v1',
  events: 'trance_events_v1',
  banners: 'trance_banners_v1',
  media: 'trance_media_v1',
  inquiries: 'trance_inquiries_v1',
  settings: 'trance_settings_v1',
};

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts
  }
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/* ---- Services ---- */
export async function fetchServices(includeHidden = false): Promise<ServiceItem[]> {
  if (isFirebaseConfigured) {
    const { db, collection, getDocs, orderBy, query, where } = await loadFirebase();
    const ref = collection(db, 'services');
    const q = includeHidden
      ? query(ref, orderBy('displayOrder', 'asc'))
      : query(ref, where('visibility', '==', 'published'), orderBy('displayOrder', 'asc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) }));
  }
  const legacy = readLocal<ServiceItem[]>(STORAGE_KEYS.services, SEED_SERVICES);
  const all = hasServicePreviewStorage() ? (await readPreviewServices()) ?? legacy : legacy;
  const sorted = [...all].sort((a, b) => a.displayOrder - b.displayOrder);
  return includeHidden ? sorted : sorted.filter((s) => s.visibility === 'published');
}

const SERVICE_CHANGE = 'trance:services-changed';
function notifyServiceChange() {
  window.dispatchEvent(new Event(SERVICE_CHANGE));
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const channel = new BroadcastChannel(SERVICE_CHANGE);
      channel.postMessage('updated');
      channel.close();
    }
  } catch { /* Same-tab and focus listeners continue to work. */ }
}

export async function saveService(service: ServiceItem, gif?: CompressedImageResult): Promise<ServiceItem> {
  const payload: ServiceItem = {
    ...service,
    id: service.id || makeId('svc'),
    updatedAt: new Date().toISOString(),
  };
  const media: MediaDocument | undefined = gif && {
    ...gif, id: makeId('med'), entityType: 'service', entityId: payload.id, createdAt: payload.updatedAt,
  };
  if (media) payload.iconMediaId = media.id;
  if (isFirebaseConfigured) {
    const { db, doc, writeBatch } = await loadFirebase();
    const { id, ...rest } = payload;
    const clean = Object.fromEntries(Object.entries(rest).filter(([, value]) => value !== undefined));
    const batch = writeBatch(db);
    if (media) {
      // Up to 5 MB of original GIF data, split into <950 KB Firestore documents.
      // Manifest, chunks and service pointer commit atomically.
      for (const { id: mediaId, ...image } of splitServiceGif(media)) {
        batch.set(doc(db, 'media', mediaId), image);
      }
    }
    batch.set(doc(db, 'services', id), clean, { merge: true });
    await batch.commit();
    return payload;
  }
  const all = readLocal<ServiceItem[]>(STORAGE_KEYS.services, SEED_SERVICES);
  if (hasServicePreviewStorage()) {
    try {
      await mutatePreviewServices(all, services => [...services.filter(s => s.id !== payload.id), payload], media);
    } catch {
      throw new Error('Service could not be saved: browser storage is full or unavailable. Your previous service was kept.');
    }
    notifyServiceChange();
    return payload;
  }
  const idx = all.findIndex((s) => s.id === payload.id);
  if (idx >= 0) all[idx] = payload;
  else all.push(payload);
  const oldMedia = localStorage.getItem(STORAGE_KEYS.media);
  let mediaSaved = false;
  try {
    if (media) {
      const list = readLocal<MediaDocument[]>(STORAGE_KEYS.media, []);
      localStorage.setItem(STORAGE_KEYS.media, JSON.stringify([...list, media]));
      mediaSaved = true;
    }
    localStorage.setItem(STORAGE_KEYS.services, JSON.stringify(all));
  } catch {
    if (mediaSaved) {
      if (oldMedia === null) localStorage.removeItem(STORAGE_KEYS.media);
      else localStorage.setItem(STORAGE_KEYS.media, oldMedia);
    }
    throw new Error('Service could not be saved: browser storage is full or unavailable. Your previous service was kept.');
  }
  notifyServiceChange();
  return payload;
}

// Existing service media remain valid; watch only published records.
export function watchPublishedServices(onServices: (services: ServiceItem[]) => void, onError: () => void) {
  if (isFirebaseConfigured) {
    let active = true;
    let stop: (() => void) | undefined;
    void loadFirebase().then(({ db, collection, query, where, orderBy, onSnapshot }) => {
      if (!active) return;
      const published = query(collection(db, 'services'), where('visibility', '==', 'published'), orderBy('displayOrder', 'asc'));
      stop = onSnapshot(published, snap => onServices(snap.docs.map(d => ({ ...d.data(), id: d.id } as ServiceItem))), onError);
    }).catch(() => { if (active) onError(); });
    return () => { active = false; stop?.(); };
  }
  let active = true;
  const refresh = () => { void fetchServices().then(items => { if (active) onServices(items); }, onError); };
  const storageChanged = (event: StorageEvent) => { if (event.key === STORAGE_KEYS.services) refresh(); };
  let channel: BroadcastChannel | undefined;
  try {
    if (hasServicePreviewStorage() && typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(SERVICE_CHANGE);
      channel.onmessage = refresh;
    }
  } catch { /* Local focus and storage listeners remain active. */ }
  window.addEventListener(SERVICE_CHANGE, refresh);
  window.addEventListener('storage', storageChanged);
  window.addEventListener('focus', refresh);
  return () => {
    active = false;
    channel?.close();
    window.removeEventListener(SERVICE_CHANGE, refresh);
    window.removeEventListener('storage', storageChanged);
    window.removeEventListener('focus', refresh);
  };
}

export async function deleteService(id: string): Promise<void> {
  if (isFirebaseConfigured) {
    const { db, deleteDoc, doc } = await loadFirebase();
    await deleteDoc(doc(db, 'services', id));
    return;
  }
  const all = readLocal<ServiceItem[]>(STORAGE_KEYS.services, SEED_SERVICES);
  if (hasServicePreviewStorage()) await mutatePreviewServices(all, services => services.filter(s => s.id !== id));
  else localStorage.setItem(STORAGE_KEYS.services, JSON.stringify(all.filter(s => s.id !== id)));
  notifyServiceChange();
}

/* ---- Upcoming Events ---- */
const EVENT_CHANGE = 'trance:events-changed';
const DEMOS_INITIALIZED = 'trance_events_demo_initialized_v1';

function isLocalEventPreview(): boolean {
  return import.meta.env.DEV || ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
}

function legacyEvents(): EventItem[] {
  // Do not rewrite these keys: they may be at quota, and other legacy content
  // should remain unchanged. The first edit copies events into IndexedDB.
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEYS.events) ?? '[]');
    if (Array.isArray(stored) && (stored.length || localStorage.getItem(DEMOS_INITIALIZED))) {
      return stored;
    }
  } catch { /* Start with the samples if legacy storage is unavailable. */ }
  return demoEvents();
}

async function readLocalEvents(): Promise<EventItem[]> {
  if (!isLocalEventPreview()) return [];
  return (await readPreviewEvents()) ?? legacyEvents();
}

async function updateLocalEvents(mutate: (events: EventItem[]) => EventItem[], cover?: MediaDocument) {
  if (!isLocalEventPreview()) throw new Error('Configure Firebase before saving live events.');
  try {
    await mutatePreviewEvents(legacyEvents(), mutate, cover);
  } catch (err) {
    if (err instanceof DOMException && err.name === 'QuotaExceededError') {
      throw new Error('This device is out of space for the cover. The existing event was kept.');
    }
    throw err;
  }
  window.dispatchEvent(new Event(EVENT_CHANGE));
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const channel = new BroadcastChannel(EVENT_CHANGE);
      channel.postMessage('updated');
      channel.close();
    }
  } catch { /* Other tabs recheck when focused. */ }
}

export async function fetchEvents(includeAll = false): Promise<EventItem[]> {
  if (isFirebaseConfigured) {
    const { db, collection, getDocs, query, where } = await loadFirebase();
    const ref = collection(db, 'events');
    const q = includeAll ? ref : query(ref, where('visibility', '==', 'published'));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ ...(d.data() as Omit<EventItem, 'id'>), id: d.id }))
      .sort((a, b) => (a.eventDate ?? '').localeCompare(b.eventDate ?? ''));
  }
  const sorted = (await readLocalEvents()).sort((a, b) => a.eventDate.localeCompare(b.eventDate));
  return includeAll ? sorted : sorted.filter((e) => e.visibility === 'published');
}

export function watchPublishedEvents(onEvents: (events: EventItem[]) => void, onError: () => void) {
  if (isFirebaseConfigured) {
    let active = true;
    let stop: (() => void) | undefined;
    void loadFirebase().then(({ db, query, collection, where, onSnapshot }) => {
      if (!active) return;
      const published = query(collection(db, 'events'), where('visibility', '==', 'published'));
      stop = onSnapshot(published, (snap) => {
        onEvents(snap.docs
          .map((d) => ({ ...(d.data() as Omit<EventItem, 'id'>), id: d.id }))
          .filter((e) => !e.isDemo));
      }, onError);
    }).catch(() => { if (active) onError(); });
    return () => { active = false; stop?.(); };
  }
  let revision = 0;
  const refresh = () => {
    const current = ++revision;
    void fetchEvents().then((events) => {
      if (current === revision) onEvents(events);
    }, () => {
      if (current === revision) onError();
    });
  };
  let channel: BroadcastChannel | undefined;
  try {
    if (isLocalEventPreview() && typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(EVENT_CHANGE);
      channel.onmessage = refresh;
    }
  } catch { /* Same-tab and focus notifications still work. */ }
  window.addEventListener(EVENT_CHANGE, refresh);
  window.addEventListener('focus', refresh);
  refresh();
  return () => {
    ++revision;
    channel?.close();
    window.removeEventListener(EVENT_CHANGE, refresh);
    window.removeEventListener('focus', refresh);
  };
}

export async function saveEvent(event: EventItem, cover?: CompressedImageResult): Promise<EventItem> {
  if (!event.title.trim() || !isEventDate(event.eventDate)) {
    throw new Error('Enter an event title and a valid date.');
  }
  const eventTime = normalizeEventTime(event.eventTime);
  if (!eventTime && (event.eventTime.trim() || event.visibility === 'published')) {
    throw new Error('Enter a valid start time (IST) to publish the event.');
  }
  if (event.visibility === 'published' && event.eventDate < eventDay()) {
    throw new Error('To publish an upcoming event, choose today or a future date.');
  }
  const now = new Date().toISOString();
  const payload: EventItem = {
    ...event,
    title: event.title.trim(),
    location: event.location.trim(),
    summary: event.summary.trim(),
    category: event.category.trim(),
    eventTime: eventTime ?? '',
    id: event.id || makeId('evt'),
    createdAt: event.createdAt || now,
    updatedAt: now,
  };
  const media: MediaDocument | undefined = cover && {
    ...cover, id: makeId('med'), entityType: 'event', entityId: payload.id, createdAt: now,
  };
  if (media) payload.coverMediaId = media.id;

  if (isFirebaseConfigured) {
    const { db, doc, writeBatch } = await loadFirebase();
    if (payload.isDemo) throw new Error('Sample events cannot be saved to the live database.');
    const { id, ...rest } = payload;
    const clean = Object.fromEntries(Object.entries(rest).filter(([, value]) => value !== undefined));
    const batch = writeBatch(db);
    if (media) {
      const { id: mediaId, ...image } = media;
      batch.set(doc(db, 'media', mediaId), image);
    }
    batch.set(doc(db, 'events', id), clean, { merge: true });
    await batch.commit();
    return payload;
  }

  await updateLocalEvents((events) => [
    ...events.filter((record) => record.id !== payload.id),
    payload,
  ], media);
  return payload;
}

export async function deleteEvent(id: string): Promise<void> {
  if (isFirebaseConfigured) {
    const { db, deleteDoc, doc } = await loadFirebase();
    await deleteDoc(doc(db, 'events', id));
    return;
  }
  await updateLocalEvents((events) => events.filter((e) => e.id !== id));
}

/* ---- Hero Banners ---- */
export async function fetchBanners(includeHidden = false): Promise<HeroBanner[]> {
  if (isFirebaseConfigured) {
    const { db, collection, getDocs, orderBy, query, where } = await loadFirebase();
    const ref = collection(db, 'banners');
    const q = includeHidden
      ? query(ref, orderBy('displayOrder', 'asc'))
      : query(ref, where('visibility', '==', 'published'), orderBy('displayOrder', 'asc'));
    const snap = await getDocs(q);
    if (snap.empty) return SEED_BANNERS;
    return snap.docs.map((d) => refreshDefaultBannerCopy({ id: d.id, ...(d.data() as Omit<HeroBanner, 'id'>) }));
  }
  const all = readLocal<HeroBanner[]>(STORAGE_KEYS.banners, SEED_BANNERS);
  const sorted = all.map(refreshDefaultBannerCopy).sort((a, b) => a.displayOrder - b.displayOrder);
  return includeHidden ? sorted : sorted.filter((b) => b.visibility === 'published');
}

export async function saveBanner(banner: HeroBanner): Promise<HeroBanner> {
  const payload: HeroBanner = {
    ...banner,
    id: banner.id || makeId('bnr'),
    updatedAt: new Date().toISOString(),
  };
  if (isFirebaseConfigured) {
    const { db, doc, setDoc } = await loadFirebase();
    const { id, ...rest } = payload;
    await setDoc(doc(db, 'banners', id), rest, { merge: true });
    return payload;
  }
  const all = readLocal<HeroBanner[]>(STORAGE_KEYS.banners, SEED_BANNERS);
  const idx = all.findIndex((b) => b.id === payload.id);
  if (idx >= 0) all[idx] = payload;
  else all.push(payload);
  writeLocal(STORAGE_KEYS.banners, all);
  return payload;
}

export async function deleteBanner(id: string): Promise<void> {
  if (isFirebaseConfigured) {
    const { db, deleteDoc, doc } = await loadFirebase();
    await deleteDoc(doc(db, 'banners', id));
    return;
  }
  const all = readLocal<HeroBanner[]>(STORAGE_KEYS.banners, SEED_BANNERS);
  writeLocal(
    STORAGE_KEYS.banners,
    all.filter((b) => b.id !== id)
  );
}

/* ---- Separate Media Collection (Compressed Base64, No Firebase Storage!) ---- */
export async function fetchMediaMap(ids?: readonly string[]): Promise<Record<string, MediaDocument>> {
  const selected = ids ? new Set(ids.filter(Boolean)) : undefined;
  if (selected?.size === 0) return {};
  if (isFirebaseConfigured) {
    const { db, collection, doc, getDoc, getDocs } = await loadFirebase();
    const docs = selected
      ? (await Promise.allSettled(Array.from(selected, (id) => getDoc(doc(db, 'media', id)))))
        .flatMap((result) => result.status === 'fulfilled' && result.value.exists() ? [result.value] : [])
      : (await getDocs(collection(db, 'media'))).docs;
    const records = new Map<string, MediaRecord>(docs.map(d => [d.id, { ...d.data(), id: d.id } as MediaRecord]));
    const map: Record<string, MediaDocument> = {};
    await Promise.all([...records.values()].map(async record => {
      if (record.chunkOf) return;
      if (record.chunkCount === undefined) { map[record.id] = record; return; }
      if (!validGifChunkCount(record.chunkCount)) return;
      const parts = await Promise.all(Array.from({ length: record.chunkCount }, async (_, index) => {
        const id = gifChunkId(record.id, index);
        if (records.has(id)) return records.get(id);
        if (!selected) return undefined;
        try {
          const snap = await getDoc(doc(db, 'media', id));
          return snap.exists() ? { ...snap.data(), id: snap.id } as MediaRecord : undefined;
        } catch { return undefined; }
      }));
      const joined = joinServiceGif(record, parts);
      if (joined) map[record.id] = joined;
    }));
    return map;
  }
  const list = readLocal<MediaDocument[]>(STORAGE_KEYS.media, []);
  const map: Record<string, MediaDocument> = {};
  list.forEach((m) => {
    if (!selected || selected.has(m.id)) map[m.id] = m;
  });
  if (hasServicePreviewStorage()) {
    try {
      for (const media of await readPreviewServiceMedia(selected)) map[media.id] = media;
    } catch { /* Legacy images remain available if IndexedDB is inaccessible. */ }
  }
  if (isLocalEventPreview()) {
    try {
      for (const cover of await readPreviewCovers()) if (!selected || selected.has(cover.id)) map[cover.id] = cover;
    } catch { /* Legacy media remains available if IndexedDB is blocked. */ }
  }
  return map;
}

export async function saveMediaDocument(
  media: Omit<MediaDocument, 'id' | 'createdAt'>
): Promise<MediaDocument> {
  const payload: MediaDocument = {
    ...media,
    id: makeId('med'),
    createdAt: new Date().toISOString(),
  };
  if (isFirebaseConfigured) {
    const { db, doc, setDoc } = await loadFirebase();
    const { id, ...rest } = payload;
    await setDoc(doc(db, 'media', id), rest);
    return payload;
  }
  const list = readLocal<MediaDocument[]>(STORAGE_KEYS.media, []);
  list.push(payload);
  try {
    localStorage.setItem(STORAGE_KEYS.media, JSON.stringify(list));
  } catch {
    throw new Error('Browser storage is full for this preview image. Connect Firebase (.env) or upload a smaller image.');
  }
  return payload;
}

export async function deleteMediaDocument(id: string): Promise<void> {
  if (isFirebaseConfigured) {
    const { db, deleteDoc, doc } = await loadFirebase();
    await deleteDoc(doc(db, 'media', id));
    return;
  }
  const list = readLocal<MediaDocument[]>(STORAGE_KEYS.media, []);
  writeLocal(
    STORAGE_KEYS.media,
    list.filter((m) => m.id !== id)
  );
}

/* ---- Site Settings ---- */
function normalizeContactSettings(values: Partial<SiteSettings>): SiteSettings {
  const settings = { ...SEED_SETTINGS, ...values };
  // Upgrade only the former placeholders; keep subsequent admin edits intact.
  if (!settings.phone?.trim() || settings.phone === 'Approved business phone (update in Admin)') settings.phone = SEED_SETTINGS.phone;
  if (!settings.email?.trim() || settings.email === 'contact@tranceevents.com') settings.email = SEED_SETTINGS.email;
  if (!settings.notificationEmail?.trim() || settings.notificationEmail === 'contact@tranceevents.com') settings.notificationEmail = SEED_SETTINGS.notificationEmail;
  const legacyAddress = !settings.address?.trim() || settings.address === 'Approved office address (update in Admin Settings)';
  if (legacyAddress) {
    settings.address = SEED_SETTINGS.address;
    if (!settings.mapEmbedUrl?.trim()) settings.mapEmbedUrl = SEED_SETTINGS.mapEmbedUrl;
  }
  return settings;
}

export async function fetchSettings(): Promise<SiteSettings> {
  if (isFirebaseConfigured) {
    const { db, doc, getDoc } = await loadFirebase();
    const snap = await getDoc(doc(db, 'settings', 'site'));
    if (!snap.exists()) return SEED_SETTINGS;
    return normalizeContactSettings(snap.data() as Partial<SiteSettings>);
  }
  return normalizeContactSettings(readLocal<SiteSettings>(STORAGE_KEYS.settings, SEED_SETTINGS));
}

export async function saveSettings(settings: SiteSettings): Promise<SiteSettings> {
  const payload: SiteSettings = { ...settings, updatedAt: new Date().toISOString() };
  if (isFirebaseConfigured) {
    const { db, doc, setDoc } = await loadFirebase();
    await setDoc(doc(db, 'settings', 'site'), payload, { merge: true });
    return payload;
  }
  writeLocal(STORAGE_KEYS.settings, payload);
  return payload;
}

/* ---- Inquiries & Booking Requests ---- */
export async function fetchInquiries(): Promise<InquiryRecord[]> {
  if (isFirebaseConfigured) {
    const { db, collection, getDocs, orderBy, query } = await loadFirebase();
    const q = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InquiryRecord, 'id'>) }));
  }
  const all = readLocal<InquiryRecord[]>(STORAGE_KEYS.inquiries, []);
  return [...all].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function submitInquiry(
  input: InquiryFormInput,
  notificationEmail: string
): Promise<InquiryRecord> {
  const now = new Date().toISOString();
  const record: InquiryRecord = {
    id: makeId('inq'),
    referenceId: generateReferenceId(),
    type: input.type,
    fullName: input.fullName.trim(),
    phone: input.phone.trim(),
    email: input.email.trim(),
    serviceId: input.serviceId || undefined,
    serviceTitle: input.serviceTitle || undefined,
    eventId: input.eventId || undefined,
    eventTitle: input.eventTitle || undefined,
    preferredDate: input.preferredDate || undefined,
    preferredTime: input.preferredTime || undefined,
    message: input.message.trim(),
    status: 'new',
    internalNotes: '',
    emailStatus: 'pending',
    createdAt: now,
    updatedAt: now,
  };

  if (!isFirebaseConfigured && !isLocalPreviewAllowed()) {
    throw new Error('Online inquiries are temporarily unavailable. Please contact our team by phone or email.');
  }
  // STEP 1: Save record FIRST so notification failures never lose inquiries.
  if (isFirebaseConfigured) {
    const { db, doc, setDoc } = await loadFirebase();
    const { id, ...rest } = record;
    const clean = Object.fromEntries(
      Object.entries(rest).filter(([, v]) => v !== undefined)
    );
    await setDoc(doc(db, 'inquiries', id), clean);
  } else {
    const all = readLocal<InquiryRecord[]>(STORAGE_KEYS.inquiries, []);
    all.unshift(record);
    localStorage.setItem(STORAGE_KEYS.inquiries, JSON.stringify(all));
  }

  // STEP 2: Attempt email notification and update delivery status flag.
  const delivery = await sendInquiryViaFormSubmit(record, notificationEmail);
  record.emailStatus = delivery.status;
  record.emailLastError = delivery.error;
  record.updatedAt = new Date().toISOString();

  // Only persist email status update locally or when authenticated admin retries;
  // public Firestore rules disallow public updates after create.
  if (!isFirebaseConfigured) {
    const all = readLocal<InquiryRecord[]>(STORAGE_KEYS.inquiries, []);
    const idx = all.findIndex((i) => i.id === record.id);
    if (idx >= 0) {
      all[idx] = record;
      writeLocal(STORAGE_KEYS.inquiries, all);
    }
  }

  return record;
}

export async function updateInquiry(
  id: string,
  patch: Partial<Pick<InquiryRecord, 'status' | 'internalNotes' | 'emailStatus' | 'emailLastError'>>
): Promise<void> {
  const updatedAt = new Date().toISOString();
  if (isFirebaseConfigured) {
    const { db, doc, updateDoc } = await loadFirebase();
    await updateDoc(doc(db, 'inquiries', id), { ...patch, updatedAt });
    return;
  }
  const all = readLocal<InquiryRecord[]>(STORAGE_KEYS.inquiries, []);
  const idx = all.findIndex((i) => i.id === id);
  if (idx >= 0) {
    all[idx] = { ...all[idx], ...patch, updatedAt };
    writeLocal(STORAGE_KEYS.inquiries, all);
  }
}

export async function retryInquiryEmail(
  inquiry: InquiryRecord,
  notificationEmail: string
): Promise<{ status: EmailDeliveryStatus; error?: string }> {
  const delivery = await sendInquiryViaFormSubmit(inquiry, notificationEmail);
  await updateInquiry(inquiry.id, {
    emailStatus: delivery.status,
    emailLastError: delivery.error ?? '',
  });
  return delivery;
}

export function formatInquiryStatusLabel(status: InquiryStatus): string {
  switch (status) {
    case 'new':
      return 'New';
    case 'in_review':
      return 'In Review';
    case 'contacted':
      return 'Contacted';
    case 'confirmed':
      return 'Confirmed';
    case 'closed':
      return 'Closed';
  }
}
