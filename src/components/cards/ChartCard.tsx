import React, { useEffect, useRef, useState } from 'react';
import { Activity } from 'lucide-react';
import { BentoCard } from '../BentoCard';
import { useGlowPointer } from '../GlowGrid';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const N = 26;
const TOP = 34;
const BOTTOM = 10;

const seed = (): number[] => {
  const out: number[] = [];
  let v = 54;
  for (let i = 0; i < N; i++) {
    v += (Math.random() - 0.47) * 11;
    v = Math.max(16, Math.min(94, v));
    out.push(v);
  }
  return out;
};

type Pt = [number, number];

function smoothPath(pts: Pt[]): string {
  if (pts.length < 2) return '';
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

const fmt = (v: number) =>
  Math.round(v * 142).toLocaleString('en-US');

/**
 * Realtime chart: the series ticks forward on its own while a crosshair,
 * dot and value tooltip track the shared spotlight across the card.
 */
export const ChartCard: React.FC<{ className?: string }> = ({ className = '' }) => {
  const reduced = useReducedMotion();
  const [data, setData] = useState<number[]>(seed);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [size, setSize] = useState({ w: 260, h: 120 });
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      const r = el.getBoundingClientRect();
      setSize({ w: Math.max(120, r.width), h: Math.max(80, r.height) });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => {
      setData((d) => {
        const last = d[d.length - 1];
        const next = Math.max(16, Math.min(94, last + (Math.random() - 0.47) * 12));
        return [...d.slice(1), next];
      });
    }, 1600);
    return () => window.clearInterval(id);
  }, [reduced]);

  const ctx = useGlowPointer((p) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const card = wrap.closest('.bento-card') as HTMLElement | null;
    const r = card ? ctx?.getRect(card) : undefined;
    if (!r) return;
    const inside =
      p.active &&
      p.x >= r.x &&
      p.x <= r.x + r.w &&
      p.y >= r.y &&
      p.y <= r.y + r.h - 64;
    const idx = inside
      ? Math.round(Math.max(0, Math.min(1, (p.x - r.x) / r.w)) * (N - 1))
      : null;
    setHoverIdx((prev) => (prev === idx ? prev : idx));
  });

  const innerH = size.h - TOP - BOTTOM;
  const pts: Pt[] = data.map((v, i) => [
    (i / (N - 1)) * size.w,
    TOP + innerH * (1 - v / 100),
  ]);
  const line = smoothPath(pts);
  const area = `${line} L ${size.w} ${size.h} L 0 ${size.h} Z`;

  const activeIdx = hoverIdx ?? N - 1;
  const active = pts[activeIdx];
  const activeValue = data[activeIdx];
  const delta = ((data[N - 1] - data[0]) / data[0]) * 100;
  const last = pts[N - 1];

  return (
    <BentoCard
      title="Realtime insights"
      description="A live series with a crosshair that tracks your pointer."
      icon={Activity}
      badge="LIVE"
      className={className}
      visualClassName="min-h-[190px] sm:min-h-0"
    >
      <div ref={wrapRef} className="absolute inset-0 overflow-hidden">
        {/* Readout */}
        <div className="pointer-events-none absolute left-4 top-3 sm:left-5">
          <div className="flex items-baseline gap-2">
            <span className="font-editorial text-[22px] leading-none text-[#F7F4F1] tabular-nums">
              {fmt(activeValue)}
            </span>
            <span
              className={`font-tech text-[9.5px] tabular-nums ${
                delta >= 0 ? 'text-[#34D399]' : 'text-[#FF6B8B]'
              }`}
            >
              {delta >= 0 ? '+' : ''}
              {delta.toFixed(1)}%
            </span>
          </div>
          <div className="mt-1 font-tech text-[9px] uppercase tracking-[0.18em] text-white/45">
            requests / min
          </div>
        </div>

        <div className="pointer-events-none absolute right-4 top-3.5 flex items-center gap-1.5 font-tech text-[9px] uppercase tracking-[0.18em] text-white/50 sm:right-5">
          <span className="relative flex h-1.5 w-1.5">
            <span className="ping-dot absolute inline-flex h-full w-full rounded-full bg-[rgb(var(--accent-rgb))]" />
            <span
              className="relative inline-flex h-1.5 w-1.5 rounded-full"
              style={{ background: 'rgb(var(--accent-rgb))' }}
            />
          </span>
          <span>live</span>
        </div>

        <svg
          width={size.w}
          height={size.h}
          className="absolute inset-0"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0"
                style={{ stopColor: 'rgb(var(--accent-rgb))', stopOpacity: 0.32 }}
              />
              <stop
                offset="1"
                style={{ stopColor: 'rgb(var(--accent-rgb))', stopOpacity: 0 }}
              />
            </linearGradient>
          </defs>

          {[0.25, 0.5, 0.75].map((f) => (
            <line
              key={f}
              x1={0}
              x2={size.w}
              y1={TOP + innerH * f}
              y2={TOP + innerH * f}
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="1"
              strokeDasharray="2 5"
            />
          ))}

          <path d={area} fill="url(#chartFill)" />
          <path
            d={line}
            fill="none"
            strokeWidth="1.8"
            strokeLinecap="round"
            style={{ stroke: 'rgb(var(--accent-rgb))' }}
          />

          {/* Latest point */}
          <circle cx={last[0] - 3} cy={last[1]} r="3" fill="#fff" />

          {/* Crosshair */}
          {hoverIdx !== null && (
            <g>
              <line
                x1={active[0]}
                x2={active[0]}
                y1={TOP - 6}
                y2={size.h}
                stroke="rgba(255,255,255,0.28)"
                strokeWidth="1"
                strokeDasharray="2 3"
              />
              <circle
                cx={active[0]}
                cy={active[1]}
                r="4.5"
                fill="#0d0b10"
                strokeWidth="2"
                style={{ stroke: 'rgb(var(--accent-rgb))' }}
              />
            </g>
          )}
        </svg>

        {hoverIdx !== null && (
          <div
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-full rounded-md border border-white/15 bg-[#0d0b10]/95 px-1.5 py-0.5 font-tech text-[9.5px] text-white tabular-nums"
            style={{ left: active[0], top: active[1] - 9 }}
          >
            {fmt(activeValue)}
          </div>
        )}
      </div>
    </BentoCard>
  );
};
