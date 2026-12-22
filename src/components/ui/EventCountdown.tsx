import { useEffect, useState } from 'react';
import Counter from './Counter.jsx';
import { eventStartsAt, remainingEventTime } from '../../lib/events';
import './EventCountdown.css';

export function EventCountdown({ date, time }: { date: string; time: string }) {
  const target = eventStartsAt(date, time);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (target === null) return;
    let timer = 0;
    const tick = () => {
      window.clearTimeout(timer);
      const timeNow = Date.now();
      setNow(timeNow);
      const remaining = target - timeNow;
      if (remaining > 0) {
        timer = window.setTimeout(tick, remaining % 1000 || 1000);
      }
    };
    tick();
    window.addEventListener('focus', tick);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('focus', tick);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [target]);

  if (target === null) return <p className="event-countdown__message">Start time to be announced</p>;
  if (now >= target) return <p className="event-countdown__message">Event has started</p>;

  const left = remainingEventTime(target, now);
  const units = [
    ['Days', left.days], ['Hours', left.hours], ['Minutes', left.minutes], ['Seconds', left.seconds],
  ] as const;
  return (
    <div className="event-countdown">

      <div role="timer" aria-live="off" aria-label={units.map(([label, value]) => value + ' ' + label.toLowerCase()).join(', ')}>
        <div className="event-countdown__units" aria-hidden="true">
          {units.map(([label, value]) => (
            <div className="event-countdown__unit" key={label}>
              <Counter value={value} fontSize="inherit" fontWeight={700} direction="shortest" duration={0.42}
                bounce={0.06} stagger={0.02} fade={0.16} decimals={0} minDigits={2} motionBlur={false} intro={false} tabular />
              <span className="event-countdown__label">{label[0].toLowerCase()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
