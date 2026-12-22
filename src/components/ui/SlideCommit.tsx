import { useRef, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { IconArrowRight } from '../icons/BrandIcons';
import { InquiryIcon } from '../icons/InquiryIcon';
import { isInquiryCta } from '../../lib/inquiryCta';
import './SlideCommit.css';

type Props = {
  label: string;
  accessibleLabel?: string;
  inquiryIcon?: boolean;
} & (
  | { to: string; type?: never; onClick?: never; disabled?: never }
  | { to?: never; type: 'submit' | 'button'; onClick?: () => void; disabled?: boolean }
);
type Control = HTMLAnchorElement | HTMLButtonElement;

type Drag = { id: number; x: number; y: number; travel: number; moved: boolean };
const MIN_DRAG = 7;
const COMMIT_AT = .82;

// Service navigation adaptation of React Bits Slide Commit (reactbits.dev/micro/slide-commit).
// Sliding activates the same native link or button as a regular click.
export default function SlideCommit({ to, label, accessibleLabel, type, onClick, disabled, inquiryIcon }: Props) {
  const drag = useRef<Drag | null>(null);
  const blockPointerClick = useRef(false);
  const thumb = useRef<HTMLSpanElement>(null);

  const reset = (element: Control) => {
    const gesture = drag.current;
    drag.current = null;
    element.removeAttribute('data-held');
    element.style.removeProperty('--sc-x');
    if (gesture && element.hasPointerCapture(gesture.id)) element.releasePointerCapture(gesture.id);
  };

  const start = (event: PointerEvent<Control>) => {
    if (disabled || !event.isPrimary || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    blockPointerClick.current = false;
    if (!thumb.current?.contains(event.target as Node)) return;
    const track = event.currentTarget;
    const travel = Math.max(0, track.clientWidth - thumb.current.offsetWidth - 10);
    if (!travel || !track.setPointerCapture) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, travel, moved: false };
    track.setPointerCapture(event.pointerId);
  };

  const move = (event: PointerEvent<Control>) => {
    const gesture = drag.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (!gesture.moved && Math.abs(dy) > MIN_DRAG && Math.abs(dy) > Math.abs(dx)) {
      blockPointerClick.current = true;
      reset(event.currentTarget);
      return;
    }
    if (Math.abs(dx) > MIN_DRAG) gesture.moved = true;
    if (!gesture.moved) return;
    blockPointerClick.current = true;
    event.currentTarget.setAttribute('data-held', '');
    event.currentTarget.style.setProperty('--sc-x', Math.max(0, Math.min(dx, gesture.travel)) + 'px');
  };

  const finish = (event: PointerEvent<Control>, completed: boolean) => {
    const gesture = drag.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    const didDrag = gesture.moved || Math.abs(dx) > MIN_DRAG || Math.abs(dy) > MIN_DRAG;
    blockPointerClick.current = !completed || didDrag;
    const commit = completed && didDrag && dx >= gesture.travel * COMMIT_AT && dx > Math.abs(dy);
    reset(event.currentTarget);
    if (commit) {
      event.preventDefault();
      event.currentTarget.click();
    }
  };

  const stopClick = (event: MouseEvent<Control>) => {
    if (!blockPointerClick.current || event.detail === 0) return;
    blockPointerClick.current = false;
    event.preventDefault();
  };

  const keyDown = (event: KeyboardEvent<Control>) => {
    if (event.key !== 'Escape' || !drag.current) return;
    blockPointerClick.current = true;
    reset(event.currentTarget);
  };

  const handlers = {
    onPointerDown: start,
    onPointerMove: move,
    onPointerUp: (event: PointerEvent<Control>) => finish(event, true),
    onPointerCancel: (event: PointerEvent<Control>) => finish(event, false),
    onLostPointerCapture: (event: PointerEvent<Control>) => finish(event, false),
    onKeyDown: keyDown,
    onClick: (event: MouseEvent<Control>) => {
      stopClick(event);
      if (!event.defaultPrevented) onClick?.();
    },
  };
  const content = (
    <>
      <span className="slide-commit__label">{label}</span>
      <span className="slide-commit__thumb" data-slide-thumb ref={thumb} aria-hidden="true">
        {(inquiryIcon ?? (isInquiryCta(to) || (!to && /inquiry/i.test(label)))) ? <InquiryIcon tone="dark" /> : <IconArrowRight size={18} /> }
      </span>
    </>
  );
  return to !== undefined ? (
    <Link {...handlers} to={to} className="slide-commit" draggable={false} aria-label={accessibleLabel}>
      {content}
    </Link>
  ) : (
    <button {...handlers} className="slide-commit" type={type} disabled={disabled} aria-label={accessibleLabel}>
      {content}
    </button>
  );
}
