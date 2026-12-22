import type { EventItem } from '../types/models';

const indiaDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function eventDay(now = new Date()): string {
  const parts = indiaDate.formatToParts(now);
  const get = (name: string) => parts.find((p) => p.type === name)?.value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

export function isEventDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(+date) && date.toISOString().slice(0, 10) === value;
}

export function normalizeEventTime(value?: string): string | null {
  const time = /^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i.exec(value?.trim() ?? '');
  if (!time) return null;
  let hour = Number(time[1]);
  const minute = Number(time[2]);
  const period = time[3]?.toUpperCase();
  if (minute > 59 || (period ? hour < 1 || hour > 12 : hour > 23)) return null;
  if (period) hour = hour % 12 + (period === 'PM' ? 12 : 0);
  return String(hour).padStart(2, '0') + ':' + time[2];
}

export function eventStartsAt(date: string, time?: string): number | null {
  const normalized = normalizeEventTime(time);
  return normalized && isEventDate(date) ? Date.parse(date + 'T' + normalized + ':00+05:30') : null;
}

export function nextEventDayAt(now = new Date()): number {
  return Date.parse(eventDay(now) + 'T00:00:00+05:30') + 86_400_000;
}

export function remainingEventTime(target: number, now: number) {
  const seconds = Math.max(0, Math.ceil((target - now) / 1000));
  return {
    days: Math.floor(seconds / 86400),
    hours: Math.floor(seconds / 3600) % 24,
    minutes: Math.floor(seconds / 60) % 60,
    seconds: seconds % 60,
  };
}

export function upcomingEvents(events: EventItem[], today: string): EventItem[] {
  return events.filter((e) =>
    e.visibility === 'published' && isEventDate(e.eventDate) && e.eventDate >= today
  ).sort((a, b) => a.eventDate.localeCompare(b.eventDate) || a.id.localeCompare(b.id));
}

export function eventDateLabel(value: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(`${value}T00:00:00Z`));
}

export function demoEvents(now = new Date()): EventItem[] {
  const today = new Date(`${eventDay(now)}T00:00:00Z`);
  const templates = [
    { title: 'Corporate Leadership Summit', category: 'Conference', coverFallbackKey: 'hero-summit',
      summary: 'A conference concept with keynote sessions, focused workshops and networking for business leaders.' },
    { title: 'Brand Experience Showcase', category: 'Brand Activation', coverFallbackKey: 'service-promotions',
      summary: 'A product launch concept combining live demonstrations, interactive displays and brand storytelling.' },
    { title: 'Client Appreciation Gala', category: 'Corporate Gala', coverFallbackKey: 'hero-gala',
      summary: 'A hosted evening concept with recognition, live entertainment and curated corporate gifting.' },
  ];
  return templates.map((template, i) => {
    const date = new Date(today);
    date.setUTCDate(date.getUTCDate() + 21 + i * 14);
    return {
      ...template,
      id: `demo-event-${i + 1}`, isDemo: true,
      eventDate: date.toISOString().slice(0, 10), eventTime: ['09:30', '16:00', '18:30'][i],
      location: 'Sample venue · Sangli', visibility: 'published',
      createdAt: now.toISOString(), updatedAt: now.toISOString(),
    };
  });
}
