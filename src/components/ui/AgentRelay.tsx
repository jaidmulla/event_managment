// Adapted from the React Bits Agent Relay source supplied with the request.
// The original relay pulse now connects a top hub to real navigation links.
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import './AgentRelay.css';

export type RelayLink = { id: string; label: string; to: string; icon: ReactNode; section?: string };

const segments = [0.36, 0.22, 0.11, 0.04];
const center = (index: number, count: number) => ((index + .5) / count) * 600;
const wire = (index: number, count: number) => {
  const end = center(index, count);
  const direction = Math.sign(end - 300);
  if (!direction) return 'M300 2 V15';
  return 'M300 2 V4 Q300 7 ' + (300 + direction * 8) + ' 7 H'
    + (end - direction * 8) + ' Q' + end + ' 7 ' + end + ' 10 V15';
};

export default function AgentRelay({ links, activeId, home }: {
  links: readonly RelayLink[];
  activeId: string;
  home: boolean;
}) {
  const selected = links.findIndex((link) => link.id === activeId);
  return (
    <nav className="agent-relay" aria-label="Primary navigation" data-active={activeId}>
      <svg className="agent-relay__wires" viewBox="0 0 600 16" preserveAspectRatio="none" aria-hidden="true">
        {selected !== -1 && (
          <g key={activeId} className="agent-relay__active-wire">
            <path d={wire(selected, links.length)} vectorEffect="non-scaling-stroke" />
            {segments.map((segment, index) => (
              <path
                key={segment} className="agent-relay__pulse" d={wire(selected, links.length)}
                pathLength="1" strokeDasharray={segment + ' 2'} strokeWidth={3.3 - index * .55}
                vectorEffect="non-scaling-stroke" opacity={0.35 + index * 0.18}
              />
            ))}
          </g>
        )}
        <circle cx="300" cy="2" r="2" className="agent-relay__hub" />
      </svg>
      <div className="agent-relay__list">
        {links.map((link) => {
          const active = link.id === activeId;
          return (
            <Link key={link.id} to={link.to} className="agent-relay__link"
              aria-current={active ? (home && link.id !== 'home' ? 'location' : 'page') : undefined}>
              <span className="agent-relay__icon" aria-hidden="true">{link.icon}</span>
              <span>{link.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
