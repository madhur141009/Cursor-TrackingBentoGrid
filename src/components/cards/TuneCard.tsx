import React from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { BentoCard } from '../BentoCard';
import { ACCENTS } from '../../data/bentoData';

interface TuneCardProps {
  className?: string;
  accentId: string;
  onAccent: (id: string) => void;
  glowSize: number;
  onGlowSize: (px: number) => void;
  autoTour: boolean;
  onAutoTour: (on: boolean) => void;
  surface: boolean;
  onSurface: (on: boolean) => void;
}

const Toggle: React.FC<{
  label: string;
  on: boolean;
  onChange: (v: boolean) => void;
}> = ({ label, on, onChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={on}
    onClick={() => onChange(!on)}
    className={`flex items-center gap-2 rounded-full border px-2.5 py-1 text-[11px] transition-colors ${
      on
        ? 'border-white/20 bg-white/[0.07] text-white'
        : 'border-white/10 bg-white/[0.02] text-white/55'
    }`}
  >
    <span
      className={`relative h-3 w-5 rounded-full transition-colors ${
        on ? 'bg-[rgb(var(--accent-rgb))]' : 'bg-white/15'
      }`}
    >
      <span
        className={`absolute top-0.5 h-2 w-2 rounded-full bg-[#0d0b10] transition-transform ${
          on ? 'translate-x-2.5' : 'translate-x-0.5'
        }`}
      />
    </span>
    <span>{label}</span>
  </button>
);

/** Live controls for the shared spotlight itself. */
export const TuneCard: React.FC<TuneCardProps> = ({
  className = '',
  accentId,
  onAccent,
  glowSize,
  onGlowSize,
  autoTour,
  onAutoTour,
  surface,
  onSurface,
}) => (
  <BentoCard
    title="Tune the spotlight"
    description="Retune the shared glow: hue, radius, surface light, auto tour."
    icon={SlidersHorizontal}
    badge="LIVE"
    className={className}
    visualClassName="min-h-[176px] sm:min-h-0"
  >
    <div className="absolute inset-0 flex flex-col justify-center gap-3.5 px-4 sm:px-5">
      <div>
        <div className="font-tech text-[9px] uppercase tracking-[0.18em] text-white/45">
          Accent
        </div>
        <div className="mt-2 flex items-center gap-2.5">
          {ACCENTS.map((a) => {
            const active = a.id === accentId;
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => onAccent(a.id)}
                aria-label={a.name}
                aria-pressed={active}
                title={a.name}
                className="h-6 w-6 rounded-full transition-transform hover:scale-110"
                style={{
                  background: a.hex,
                  boxShadow: active
                    ? `0 0 0 2px #0d0b10, 0 0 0 3.5px ${a.hex}`
                    : 'none',
                }}
              />
            );
          })}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between font-tech text-[9px] uppercase tracking-[0.18em] text-white/45">
          <span>Radius</span>
          <span className="text-white/75 tabular-nums">{glowSize}px</span>
        </div>
        <input
          type="range"
          min={240}
          max={760}
          step={10}
          value={glowSize}
          onChange={(e) => onGlowSize(Number(e.target.value))}
          className="glow-range mt-2 w-full"
          aria-label="Spotlight radius"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Toggle label="Auto tour" on={autoTour} onChange={onAutoTour} />
        <Toggle label="Surface light" on={surface} onChange={onSurface} />
      </div>
    </div>
  </BentoCard>
);
