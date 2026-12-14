import React, { useState } from 'react';
import {
  Workflow,
  Mail,
  Calendar,
  Database,
  Terminal,
  type LucideIcon,
} from 'lucide-react';
import { BentoCard } from '../BentoCard';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface AppNode {
  id: string;
  name: string;
  icon: LucideIcon;
  tint: string;
  y: number;
}

const APPS: AppNode[] = [
  { id: 'mail', name: 'Mail', icon: Mail, tint: '#FF6B8B', y: 56 },
  { id: 'calendar', name: 'Calendar', icon: Calendar, tint: '#FBBF24', y: 134 },
  { id: 'database', name: 'Database', icon: Database, tint: '#4FD1FF', y: 212 },
  { id: 'terminal', name: 'Terminal', icon: Terminal, tint: '#34D399', y: 290 },
];

const HUB = { x: 84, y: 173 };
const TILE_X = 318;
const CYCLE = 3.6;
const STAGGER = 0.45;

/** Negative delay so each beam starts part-way through the shared cycle. */
const delayFor = (i: number) => -(CYCLE - i * STAGGER);

const pathFor = (y: number) =>
  `M ${HUB.x + 32} ${HUB.y} C 196 ${HUB.y}, 196 ${y}, ${TILE_X - 31} ${y}`;

/**
 * Connection beams: each path carries three time-aligned dash layers
 * (white-hot core, tinted body, blurred tail) so a comet of light travels
 * from the hub to every app icon and pulses the tile on arrival.
 */
export const BeamsCard: React.FC<{ className?: string }> = ({ className = '' }) => {
  const reduced = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);

  return (
    <BentoCard
      title="Connect your stack"
      description="Glowing data beams travel from your workspace to every connected app."
      icon={Workflow}
      badge="LIVE"
      className={className}
      visualClassName="min-h-[290px] sm:min-h-0"
    >
      <svg
        viewBox="24 14 336 318"
        preserveAspectRatio="xMidYMid meet"
        className={`absolute inset-0 h-full w-full ${reduced ? 'rm' : ''}`}
        role="img"
        aria-label="Animated connection beams travelling from a central workspace hub to four connected app icons"
      >
        <defs>
          <pattern
            id="beamDots"
            width="18"
            height="18"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1" cy="1" r="0.9" fill="rgba(255,255,255,0.1)" />
          </pattern>
          <radialGradient id="beamFade" cx="50%" cy="50%" r="62%">
            <stop offset="0" stopColor="#fff" stopOpacity="1" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="beamDotsMask">
            <rect x="24" y="14" width="336" height="318" fill="url(#beamFade)" />
          </mask>
        </defs>

        <rect x="24" y="14" width="336" height="318" fill="url(#beamDots)" mask="url(#beamDotsMask)" />

        {/* Base traces + travelling beams */}
        {APPS.map((app, i) => {
          const d = pathFor(app.y);
          const delay = `${delayFor(i)}s`;
          const isHover = hover === i;
          return (
            <g key={`beam-${app.id}`}>
              <path
                d={d}
                className="beam-path"
                stroke={isHover ? app.tint : 'rgba(255,255,255,0.1)'}
                strokeOpacity={isHover ? 0.6 : 1}
                strokeWidth="1.2"
              />
              <path
                d={d}
                className="beam-path beam-flow"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="1.2"
                style={{ animationDelay: `${-i * 0.5}s` }}
              />
              <path
                d={d}
                pathLength={100}
                className="beam-path beam-tail"
                stroke={app.tint}
                style={{ animationDelay: delay }}
              />
              <path
                d={d}
                pathLength={100}
                className="beam-path beam-mid"
                stroke={app.tint}
                style={{ animationDelay: delay }}
              />
              <path
                d={d}
                pathLength={100}
                className="beam-path beam-core"
                style={{ animationDelay: delay }}
              />
            </g>
          );
        })}

        {/* Workspace hub */}
        <g>
          <circle
            cx={HUB.x}
            cy={HUB.y}
            r="49"
            fill="none"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1"
            strokeDasharray="2 7"
            className="spin-slow"
          />
          {APPS.map((app, i) => (
            <rect
              key={`emit-${app.id}`}
              x={HUB.x - 33}
              y={HUB.y - 33}
              width="66"
              height="66"
              rx="18"
              fill="none"
              strokeWidth="1.4"
              className="hub-emit"
              style={{
                stroke: 'rgb(var(--accent-rgb))',
                animationDelay: `${delayFor(i)}s`,
              }}
            />
          ))}
          <rect
            x={HUB.x - 32}
            y={HUB.y - 32}
            width="64"
            height="64"
            rx="17"
            fill="#16131a"
            stroke="rgba(255,255,255,0.2)"
          />
          <Workflow
            x={HUB.x - 13}
            y={HUB.y - 13}
            width={26}
            height={26}
            color="#F5F2EF"
            strokeWidth={1.7}
          />
        </g>

        {/* Connected app tiles */}
        {APPS.map((app, i) => {
          const Icon = app.icon;
          const isHover = hover === i;
          return (
            <g
              key={app.id}
              className="cursor-pointer"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            >
              <rect
                x={TILE_X - 31}
                y={app.y - 31}
                width="62"
                height="62"
                rx="18"
                fill="none"
                stroke={app.tint}
                strokeWidth="1.5"
                className="tile-arrive"
                style={{ animationDelay: `${delayFor(i)}s` }}
              />
              <rect
                x={TILE_X - 26}
                y={app.y - 26}
                width="52"
                height="52"
                rx="14"
                fill={isHover ? '#1d1821' : '#16131a'}
                stroke={isHover ? app.tint : 'rgba(255,255,255,0.15)'}
                strokeWidth="1"
              />
              <Icon
                x={TILE_X - 11}
                y={app.y - 11}
                width={22}
                height={22}
                color={app.tint}
                strokeWidth={1.8}
              />
            </g>
          );
        })}
      </svg>
    </BentoCard>
  );
};
