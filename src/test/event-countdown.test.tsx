import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EventCountdown } from '../components/ui/EventCountdown';
import { demoEvents, eventDay, eventStartsAt, nextEventDayAt, normalizeEventTime, remainingEventTime, upcomingEvents } from '../lib/events';

vi.mock('../components/ui/Counter.jsx', () => ({
  default: ({ value }: { value: number }) => <span>{value}</span>,
}));

describe('Upcoming Event countdown in IST', () => {
  it('normalizes legacy AM/PM values without accepting invalid times', () => {
    expect(normalizeEventTime('06:30 PM')).toBe('18:30');
    expect(normalizeEventTime('12:00 AM')).toBe('00:00');
    expect(normalizeEventTime('12:00 PM')).toBe('12:00');
    expect(normalizeEventTime('24:00')).toBeNull();
    expect(normalizeEventTime('18:60')).toBeNull();
    expect(eventStartsAt('2027-01-10', '18:30')).toBe(Date.parse('2027-01-10T13:00:00Z'));
    expect(eventStartsAt('2027-02-30', '18:30')).toBeNull();
  });

  it('keeps the published event through its day, then removes it exactly at IST midnight', () => {
    const demo = demoEvents(new Date('2026-12-20T03:00:00Z'))[0];
    const start = new Date('2027-01-10T04:00:00Z');
    const boundary = Date.parse('2027-01-10T18:30:00Z');
    expect(eventStartsAt(demo.eventDate, demo.eventTime)).toBe(start.getTime());
    expect(nextEventDayAt(start)).toBe(boundary);
    expect(upcomingEvents([demo], eventDay(new Date(boundary - 1)))).toHaveLength(1);
    expect(upcomingEvents([demo], eventDay(new Date(boundary)))).toHaveLength(0);
  });

  it('counts down in real units and stops at the start time without negative values', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2027-01-10T03:59:58Z'));
    const { unmount } = render(<EventCountdown date="2027-01-10" time="09:30" />);
    try {
      expect(screen.getByRole('timer')).toHaveAccessibleName('0 days, 0 hours, 0 minutes, 2 seconds');
      act(() => { vi.advanceTimersByTime(1000); });
      expect(screen.getByRole('timer')).toHaveAccessibleName('0 days, 0 hours, 0 minutes, 1 seconds');
      act(() => { vi.advanceTimersByTime(1000); });
      expect(screen.queryByRole('timer')).not.toBeInTheDocument();
      expect(screen.getByText('Event has started')).toBeInTheDocument();
      expect(remainingEventTime(0, 1).seconds).toBe(0);
    } finally {
      unmount();
      vi.useRealTimers();
    }
  });
});
