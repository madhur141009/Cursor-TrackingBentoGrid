import React, { useRef } from 'react';
import { Users } from 'lucide-react';
import { BentoCard } from '../BentoCard';
import { useGlowPointer } from '../GlowGrid';

const PEERS = [
  { id: 'a', name: 'Maya', initials: 'M', color: '#FF6B8B', runner: 'cursor-runner--a', trail: 'cursor-trail--a' },
  { id: 'b', name: 'Theo', initials: 'T', color: '#FBBF24', runner: 'cursor-runner--b', trail: 'cursor-trail--b' },
  { id: 'c', name: 'Sam', initials: 'S', color: '#4FD1FF', runner: 'cursor-runner--c', trail: 'cursor-trail--c' },
];

const ARROW_D =
  'M2 1.5 L2 17.2 L6.3 13.5 L9.1 19.9 L11.6 18.8 L8.9 12.6 L14.8 12.6 Z';

const Arrow: React.FC<{ color: string; size?: number }> = ({ color, size = 16 }) => (
  <svg
    width={size}
    height={size * 1.1}
    viewBox="0 0 20 22"
    className="drop-shadow-[0_2px_5px_rgba(0,0,0,0.85)]"
    aria-hidden="true"
  >
    <path
      d={ARROW_D}
      fill={color}
      stroke="#0b0a0d"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Multiplayer presence: three teammates' cursors glide along their own
 * paths with motion trails, and the visitor's own cursor appears tagged
 * "You" the moment it enters the tile.
 */
export const PresenceCard: React.FC<{ className?: string }> = ({ className = '' }) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const youRef = useRef<HTMLDivElement>(null);
  const shownRef = useRef(false);

  const ctx = useGlowPointer((p) => {
    const stage = stageRef.current;
    const you = youRef.current;
    if (!stage || !you) return;
    const card = stage.closest('.bento-card') as HTMLElement | null;
    const r = card ? ctx?.getRect(card) : undefined;
    if (!r) return;

    const inside =
      p.active &&
      p.source === 'pointer' &&
      p.x >= r.x &&
      p.x <= r.x + r.w &&
      p.y >= r.y &&
      p.y <= r.y + r.h;

    if (inside) {
      you.style.transform = `translate3d(${(p.x - r.x).toFixed(1)}px, ${(p.y - r.y).toFixed(1)}px, 0)`;
      if (!shownRef.current) {
        shownRef.current = true;
        you.style.opacity = '1';
        stage.style.cursor = 'none';
      }
    } else if (shownRef.current) {
      shownRef.current = false;
      you.style.opacity = '0';
      stage.style.cursor = '';
    }
  });

  return (
    <BentoCard
      title="Multiplayer presence"
      description="Live teammates' cursors — and your own, tagged in place."
      icon={Users}
      badge="LIVE"
      className={className}
      visualClassName="min-h-[190px] sm:min-h-0"
    >
      <div ref={stageRef} className="absolute inset-0 overflow-hidden">
        {/* Shared canvas backdrop */}
        <div
          className="absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255,255,255,0.11) 1px, transparent 1px)',
            backgroundSize: '14px 14px',
          }}
        />

        {/* Abstract document being edited */}
        <div className="absolute left-1/2 top-1/2 h-[88px] w-[150px] -translate-x-1/2 -translate-y-[56%] rounded-xl border border-white/10 bg-white/[0.03] p-3">
          <div className="h-2 w-16 rounded-full bg-white/15" />
          <div className="mt-2.5 h-1.5 w-full rounded-full bg-white/[0.08]" />
          <div className="mt-1.5 h-1.5 w-4/5 rounded-full bg-white/[0.08]" />
          <div className="mt-3 flex gap-1.5">
            <span className="h-3 w-9 rounded-md bg-white/10" />
            <span className="h-3 w-9 rounded-md bg-white/[0.06]" />
          </div>
        </div>

        {/* Teammates */}
        {PEERS.map((p) => (
          <React.Fragment key={p.id}>
            <div className={`cursor-runner ${p.runner} ${p.trail} opacity-25`}>
              <Arrow color={p.color} />
            </div>
            <div className={`cursor-runner ${p.runner}`}>
              <Arrow color={p.color} />
              <span
                className="absolute left-3.5 top-4 whitespace-nowrap rounded-full px-1.5 py-0.5 font-tech text-[9px] font-semibold text-[#0d0b10]"
                style={{ background: p.color }}
              >
                {p.name}
              </span>
            </div>
          </React.Fragment>
        ))}

        {/* The visitor */}
        <div
          ref={youRef}
          className="pointer-events-none absolute left-0 top-0 opacity-0 transition-opacity duration-200 will-change-transform"
          style={{ transform: 'translate3d(-40px, -40px, 0)' }}
        >
          <Arrow color="#F5F2EF" size={18} />
          <span className="absolute left-4 top-4 whitespace-nowrap rounded-full bg-[#F5F2EF] px-1.5 py-0.5 font-tech text-[9px] font-semibold text-[#0d0b10]">
            You
          </span>
        </div>

        {/* Avatar stack */}
        <div className="pointer-events-none absolute bottom-2.5 left-4 flex items-center">
          {PEERS.map((p) => (
            <span
              key={p.id}
              className="-ml-1.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#0d0b10] font-tech text-[9px] font-semibold text-[#0d0b10] first:ml-0"
              style={{ background: p.color }}
            >
              {p.initials}
            </span>
          ))}
          <span className="ml-2 font-tech text-[9px] uppercase tracking-[0.18em] text-white/50">
            3 live
          </span>
        </div>
      </div>
    </BentoCard>
  );
};
