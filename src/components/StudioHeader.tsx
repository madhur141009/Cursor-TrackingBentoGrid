import React, { useEffect, useRef } from 'react';
import { Play, Pause } from 'lucide-react';
import { ACCENTS, NAV_ITEMS } from '../data/bentoData';

interface StudioHeaderProps {
  accentId: string;
  onAccent: (id: string) => void;
  autoTour: boolean;
  onAutoTour: (on: boolean) => void;
}

/**
 * Minimal frosted studio bar. Content scrolling beneath it is blurred, so
 * nothing can ever collide with the navigation.
 */
export const StudioHeader: React.FC<StudioHeaderProps> = ({
  accentId,
  onAccent,
  autoTour,
  onAutoTour,
}) => {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, window.scrollY / max));
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${Math.max(0.004, p)})`;
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="h-[2px] w-full bg-white/[0.05]">
        <div
          ref={barRef}
          className="h-full origin-left bg-gradient-to-r from-[rgb(var(--accent-rgb))] via-[#FBBF24] to-[rgb(var(--accent-rgb))]"
          style={{ transform: 'scaleX(0.004)' }}
        />
      </div>

      <div className="w-full border-b border-white/[0.07] bg-[#070608]/72 shadow-[0_16px_40px_-24px_rgba(0,0,0,0.9)] backdrop-blur-2xl backdrop-saturate-150">
        <div className="mx-auto flex h-14 max-w-[1360px] items-center justify-between gap-3 px-4 sm:px-6">
          {/* Brand-neutral capability study identity */}
          <a
            href="#top"
            className="flex shrink-0 items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 transition-colors hover:border-white/25"
          >
            <span className="relative flex h-2 w-2">
              <span className="ping-dot absolute inline-flex h-full w-full rounded-full bg-[rgb(var(--accent-rgb))]" />
              <span
                className="relative inline-flex h-2 w-2 rounded-full"
                style={{ background: 'rgb(var(--accent-rgb))' }}
              />
            </span>
            <span className="whitespace-nowrap font-tech text-[10px] uppercase tracking-[0.18em] text-[#F5F2EF] sm:text-[11px]">
              STUDY 02
              <span className="hidden text-white/40 sm:inline"> // </span>
              <span className="hidden text-white/60 sm:inline">BENTO GLOW</span>
            </span>
          </a>

          <nav
            aria-label="Section navigation"
            className="hidden items-center gap-6 font-tech text-[11px] uppercase tracking-[0.16em] text-white/60 md:flex"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={`#${item.href}`}
                className="transition-colors hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            {/* Auto-tour toggle */}
            <button
              type="button"
              onClick={() => onAutoTour(!autoTour)}
              aria-pressed={autoTour}
              title="Toggle the idle auto-tour cursor"
              className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 font-tech text-[10px] uppercase tracking-[0.14em] transition-colors sm:px-3 ${
                autoTour
                  ? 'border-white/20 bg-white/[0.07] text-white'
                  : 'border-white/10 bg-white/[0.02] text-white/55'
              }`}
            >
              {autoTour ? (
                <Pause className="h-3 w-3" style={{ color: 'rgb(var(--accent-rgb))' }} />
              ) : (
                <Play className="h-3 w-3" />
              )}
              <span className="hidden sm:inline">Tour</span>
            </button>

            {/* Quick accent swatches */}
            <div
              role="group"
              aria-label="Spotlight accent"
              className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2 py-1.5"
            >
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
                    className="h-3.5 w-3.5 rounded-full transition-transform hover:scale-125"
                    style={{
                      background: a.hex,
                      boxShadow: active ? `0 0 0 2px #070608, 0 0 0 3px ${a.hex}` : 'none',
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
