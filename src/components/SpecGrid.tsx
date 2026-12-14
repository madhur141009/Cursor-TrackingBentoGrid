import React from 'react';
import { Smartphone, Play, EyeOff, MousePointer2 } from 'lucide-react';
import { GlowGrid } from './GlowGrid';
import { BentoCard } from './BentoCard';
import { SPEC_ITEMS, type SpecItem } from '../data/bentoData';

const SpecVisual: React.FC<{ kind: SpecItem['visual'] }> = ({ kind }) => {
  if (kind === 'mini-grid') {
    // The real engine, miniaturised — a second GlowGrid with its own tour.
    return (
      <div className="absolute inset-0 flex items-center justify-center px-4">
        <GlowGrid
          className="w-full max-w-[196px] grid-cols-3 gap-1.5"
          glowSize={150}
          autoTour
          trackPointer={false}
          showGhost={false}
          tourDelay={0}
          tourSpeed={2.6}
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bento-card h-9 rounded-lg" />
          ))}
        </GlowGrid>
      </div>
    );
  }

  if (kind === 'proximity') {
    return (
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="proximity-card flex h-12 w-28 items-center justify-center rounded-lg border">
          <span className="font-tech text-[9px] uppercase tracking-[0.18em] text-white/60">
            card
          </span>
        </div>
        <div className="proximity-cursor absolute ml-28 mt-7">
          <MousePointer2 className="h-4 w-4 text-white" />
        </div>
      </div>
    );
  }

  if (kind === 'vars') {
    return (
      <div className="absolute inset-0 flex items-center px-4 sm:px-5">
        <pre className="overflow-hidden font-tech text-[10.5px] leading-[1.75] text-white/75">
          <span className="text-white/40">grid.style.</span>setProperty(
          <span className="text-[#FBBF24]">&apos;--mx&apos;</span>, x){'\n'}
          <span className="text-white/40">grid.style.</span>setProperty(
          <span className="text-[#FBBF24]">&apos;--my&apos;</span>, y){'\n'}
          <span className="text-white/40">card.style.</span>setProperty(
          <span className="text-[#FBBF24]">&apos;--glow&apos;</span>, g)
          <span className="caret" />
        </pre>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center px-4">
      <div className="flex flex-col gap-2">
        {[
          { icon: Smartphone, label: 'Tap to light the grid' },
          { icon: Play, label: 'Idle auto-tour' },
          { icon: EyeOff, label: 'Reduced-motion aware' },
        ].map(({ icon: Icon, label }) => (
          <div
            key={label}
            className="flex items-center gap-2 font-tech text-[10px] uppercase tracking-[0.14em] text-white/65"
          >
            <Icon className="h-3.5 w-3.5" style={{ color: 'rgb(var(--accent-rgb))' }} />
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const ICONS = {
  'mini-grid': MousePointer2,
  proximity: MousePointer2,
  vars: Play,
  motion: Smartphone,
} as const;

/** Compact "under the hood" row — same spotlight engine, second instance. */
export const SpecGrid: React.FC = () => (
  <section
    id="specs"
    aria-label="How the spotlight works"
    className="mx-auto max-w-[1360px] px-4 pb-20 pt-20 sm:px-6 sm:pt-24"
  >
    <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div className="font-tech text-[10px] uppercase tracking-[0.22em] text-white/50">
          02 / Under the hood
        </div>
        <h2 className="mt-2 font-editorial text-[clamp(1.6rem,3.2vw,2.5rem)] leading-[1.06] text-[#F7F4F1]">
          How the spotlight works
        </h2>
      </div>
      <p className="max-w-sm text-[13.5px] leading-relaxed text-white/60">
        The same engine powers every grid on the page — drop it around any set
        of cards and they inherit the shared glow.
      </p>
    </div>

    <GlowGrid
      className="grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
      glowSize={400}
      autoTour
      showGhost={false}
      tourDelay={1800}
    >
      {SPEC_ITEMS.map((item, i) => {
        const Icon = ICONS[item.visual];
        return (
          <BentoCard
            key={item.code}
            title={item.title}
            description={item.body}
            icon={Icon}
            badge={item.code}
            delay={i * 0.06}
            visualClassName="min-h-[116px]"
          >
            <SpecVisual kind={item.visual} />
          </BentoCard>
        );
      })}
    </GlowGrid>
  </section>
);
