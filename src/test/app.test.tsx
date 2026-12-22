import { describe, expect, it, beforeEach, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { DataProvider } from '../context/DataContext';
import { AppRoutes } from '../App';
import { eventDay, isEventDate } from '../lib/events';
import * as firebaseConfig from '../lib/firebase';
import { fetchEvents, fetchMediaMap, saveEvent } from '../lib/repository';
import type { EventItem, MediaDocument } from '../types/models';
import { generateReferenceId, slugify, validateInquiryForm } from '../lib/validation';

const preview = vi.hoisted(() => ({
  events: undefined as EventItem[] | undefined,
  covers: new Map<string, MediaDocument>(),
}));

vi.mock('../lib/localEventStore', () => ({
  readPreviewEvents: async () => preview.events && structuredClone(preview.events),
  readPreviewCovers: async () => Array.from(preview.covers.values()),
  mutatePreviewEvents: async (
    legacy: EventItem[],
    mutate: (events: EventItem[]) => EventItem[],
    cover?: MediaDocument,
  ) => {
    const before = preview.events ?? legacy;
    preview.events = mutate(before);
    if (cover) {
      preview.covers.set(cover.id, cover);
      const obsolete = before.find((event) => event.id === cover.entityId)?.coverMediaId;
      if (obsolete && !preview.events.some((event) => event.coverMediaId === obsolete)) {
        preview.covers.delete(obsolete);
      }
    }
  },
}));

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <DataProvider>
          <AppRoutes />
        </DataProvider>
      </AuthProvider>
    </MemoryRouter>
  );
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  preview.events = undefined;
  preview.covers.clear();
});

describe('Trance Fresh Glass — Core functional & business rules', () => {
  it('shows a branded Page Not Found rather than redirecting home', async () => {
    renderAt('/missing-page');
    expect(await screen.findByRole('heading', { name: 'Page Not Found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Home' })).toHaveAttribute('href', '/');
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow');
  });

  it('preserves the optional classic dynamic banner', async () => {
    await import('../components/hero/ClassicHomeHero');
    await act(async () => { renderAt('/?hero=classic'); });
    const hero = await screen.findByRole('region', { name: 'Featured highlights' }, { timeout: 12000 });
    expect(within(hero).queryByText('Business Consultancy & Event Management')).not.toBeInTheDocument();
    expect(within(hero).getByText(/Plan corporate events with Trance/i)).toBeInTheDocument();
    expect(within(hero).getByRole('heading', { level: 1 })).toHaveAccessibleName('Strategic Solutions. Exceptional Experiences.');
    fireEvent.click(within(hero).getByRole('button', { name: 'Next slide' }));
    expect(within(hero).queryByText('Curated Gatherings & Launches')).not.toBeInTheDocument();
    expect(within(hero).getByText(/We coordinate artists/i)).toBeInTheDocument();
    fireEvent.click(within(hero).getByRole('button', { name: 'Next slide' }));
    expect(within(hero).queryByText('Advisory & Experiential Design')).not.toBeInTheDocument();
    expect(within(hero).getByRole('link', { name: 'Discover Gifts' })).toHaveAttribute('href', '/services/gifts');
  });

  it('renders three clearly marked sample cards on local Home and updates on save', async () => {
    renderAt('/');
    expect(await screen.findByRole('heading', { name: 'Where Vision Meets Possibility.', level: 1 })).toBeInTheDocument();
    const calendar = screen.getByRole('region', { name: 'Upcoming Events' });
    expect(within(calendar).getAllByRole('article')).toHaveLength(3);
    expect(within(calendar).queryByText('Demo event')).not.toBeInTheDocument();
    expect(within(calendar).queryByRole('timer')).not.toBeInTheDocument();
    expect(within(calendar).queryByText('Event has started')).not.toBeInTheDocument();
    expect(within(calendar).getAllByText(/Sample date:/)).toHaveLength(3);
    expect(within(calendar).getAllByRole('link', { name: 'Plan a similar event' })).toHaveLength(3);
    const [first] = await fetchEvents(true);
    await act(() => saveEvent({ ...first, title: 'Updated sample summit' }));
    expect(within(calendar).getByRole('heading', { name: 'Updated sample summit' })).toBeInTheDocument();
    await act(() => saveEvent({ ...first, visibility: 'archived' }));
    expect(within(calendar).getAllByRole('article')).toHaveLength(2);
  });

  it('shows transparent concept cards on the public site when no upcoming events exist', async () => {
    preview.events = [];
    const publicMode = vi.spyOn(firebaseConfig, 'isLocalPreviewAllowed').mockReturnValue(false);
    try {
      renderAt('/');
      const calendar = await screen.findByRole('region', { name: 'Upcoming Events' });
      expect(await within(calendar).findAllByRole('article')).toHaveLength(3);
      expect(within(calendar).getByText(/No confirmed public dates have been announced yet/)).toBeInTheDocument();
      expect(within(calendar).getAllByText('Date not scheduled')).toHaveLength(3);
      expect(within(calendar).getAllByText('Venue not scheduled')).toHaveLength(3);
      expect(within(calendar).queryByText(/Sample date:/)).not.toBeInTheDocument();
      expect(calendar.querySelector('.event-date-badge')).toBeNull();
      for (const link of within(calendar).getAllByRole('link', { name: 'Plan a similar event' })) {
        expect(link).toHaveAttribute('href', '/contact?type=general');
      }
      expect(await fetchEvents(true)).toHaveLength(0);
    } finally {
      publicMode.mockRestore();
    }
  });

  it('replaces and persists the published cover without reloading Home', async () => {
    const [first] = await fetchEvents(true);
    const cover = {
      name: 'cover.webp', mimeType: 'image/webp', width: 12, height: 8, sizeBytes: 28,
      dataUrl: 'data:image/webp;base64,VEVTVA==',
    };
    // An event in legacy storage, with a fully exhausted localStorage quota.
    localStorage.setItem('trance_events_v1', JSON.stringify([first]));
    const quota = vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new DOMException('Full quota', 'QuotaExceededError');
    });
    try {
      const initial = await saveEvent(first, cover);
      renderAt('/');
      const calendar = screen.getByRole('region', { name: 'Upcoming Events' });
      const card = (await within(calendar).findAllByRole('article'))[0];
      await waitFor(() => expect(card.querySelector('img')).toHaveAttribute('src', cover.dataUrl));

      const replacement = { ...cover, name: 'replacement.webp', dataUrl: 'data:image/webp;base64,QUJDRA==' };
      await act(() => saveEvent(initial, replacement));
      const [saved] = await fetchEvents(true);
      expect(saved.coverMediaId).not.toBe(initial.coverMediaId);
      expect((await fetchMediaMap())[saved.coverMediaId!].dataUrl).toBe(replacement.dataUrl);
      await waitFor(() => expect(card.querySelector('img')).toHaveAttribute('src', replacement.dataUrl));
      expect(localStorage.getItem('trance_events_v1')).toBe(JSON.stringify([first]));
    } finally {
      quota.mockRestore();
    }
  });

  it('publishes only upcoming real events and preselects a valid booking target', async () => {
    const [sample] = await fetchEvents(true);
    const real = { ...sample, id: 'approved-summit', isDemo: false, title: 'Approved summit' };
    const old = { ...real, id: 'past-summit', title: 'Past summit', eventDate: '2020-01-01' };
    await expect(saveEvent(old)).rejects.toThrow('future date');
    // Simulate an existing published event aging out after it was saved.
    localStorage.setItem('trance_events_v1', JSON.stringify([...(await fetchEvents(true)), old]));
    await saveEvent(real);
    await saveEvent({ ...real, id: 'draft-summit', title: 'Draft summit', visibility: 'draft' });
    renderAt('/contact?type=booking&event=approved-summit');
    const option = await screen.findByRole('option', { name: /^Approved summit/ });
    await waitFor(() => expect(option).toHaveProperty('selected', true));
    expect(screen.queryByRole('option', { name: /Corporate Leadership Summit|Draft summit|Past summit/ })).toBeNull();
    expect(eventDay(new Date('2027-01-01T19:00:00Z'))).toBe('2027-01-02');
    expect(isEventDate('2027-02-30')).toBe(false);
  });

  it('publishes Gifts, Artist, and Promotions while keeping Table Booking hidden', async () => {
    renderAt('/services');
    expect(await screen.findByRole('heading', { name: 'Gifts' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Artist' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Promotions' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Table Booking' })).not.toBeInTheDocument();
  });

  it('blocks direct public access to hidden Table Booking detail route', async () => {
    renderAt('/services/table-booking');
    expect(await screen.findByText(/Service not available/i)).toBeInTheDocument();
  });

  it('excludes hidden Table Booking from the Contact service selector', async () => {
    const user = userEvent.setup();
    renderAt('/contact');
    await user.click(await screen.findByRole('tab', { name: /Service/i }));
    const select = await screen.findByLabelText(/Published service/i);
    expect(select).toHaveTextContent('Gifts');
    expect(select).toHaveTextContent('Artist');
    expect(select).toHaveTextContent('Promotions');
    expect(select).not.toHaveTextContent('Table Booking');
  });

  it('submits a valid general inquiry and shows a REQ reference ID', async () => {
    renderAt('/contact');
    fireEvent.change(await screen.findByLabelText(/Full name/i), { target: { value: 'Aarav Mehta' } });
    fireEvent.change(screen.getByLabelText(/Phone/i), { target: { value: '9876543210' } });
    const email = screen.getByLabelText(/Email address/i);
    fireEvent.change(email, { target: { value: 'aarav@example.com' } });
    expect(email).toHaveValue('aarav@example.com');
    fireEvent.change(screen.getByLabelText(/Message/i), { target: { value: 'Looking to discuss corporate gifting for Q2.' } });
    fireEvent.click(screen.getByRole('button', { name: /Submit Inquiry/i }));

    await waitFor(() => {
      expect(screen.getByText(/Inquiry submitted/i)).toBeInTheDocument();
      expect(screen.getByText(/REQ-\d{8}-[A-Z0-9]{4}/)).toBeInTheDocument();
    });
  });

  it('validates inquiry form rules correctly', () => {
    const errors = validateInquiryForm({
      type: 'booking',
      fullName: 'A',
      phone: '123',
      email: 'invalid-email',
      message: 'Hi',
    });
    expect(errors.fullName).toBeDefined();
    expect(errors.phone).toBeDefined();
    expect(errors.email).toBeDefined();
    expect(errors.eventOrService).toBeDefined();
    expect(errors.preferredDate).toBeDefined();
    expect(errors.preferredTime).toBeDefined();
    expect(errors.message).toBeDefined();
  });

  it('generates readable REQ reference IDs and clean slugs', () => {
    expect(generateReferenceId(new Date('2026-12-19T12:00:00Z'))).toMatch(/^REQ-20261219-[A-Z0-9]{4}$/);
    expect(slugify('Table Booking & VIP!')).toBe('table-booking-vip');
  });
});
