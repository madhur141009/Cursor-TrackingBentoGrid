import React from 'react';

/** Calm atmospheric base — the spotlight is the only thing that should move. */
export const PageBackdrop: React.FC = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
  >
    <div
      className="absolute left-1/2 top-[-240px] h-[640px] w-[1200px] -translate-x-1/2 rounded-full blur-3xl"
      style={{
        background:
          'radial-gradient(circle, rgba(var(--accent-rgb), 0.17) 0%, rgba(var(--accent-rgb), 0.05) 45%, transparent 70%)',
      }}
    />

    <div
      className="absolute inset-0"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)',
        backgroundSize: '56px 56px',
        maskImage:
          'radial-gradient(ellipse 75% 55% at 50% 0%, #000 0%, transparent 100%)',
        WebkitMaskImage:
          'radial-gradient(ellipse 75% 55% at 50% 0%, #000 0%, transparent 100%)',
      }}
    />

    <div
      className="absolute inset-0 opacity-[0.045] mix-blend-overlay"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
      }}
    />
  </div>
);
