import React from 'react';
import { motion } from 'motion/react';
import { useReducedMotion } from '../hooks/useReducedMotion';

const CHIPS = ['8 live cards', 'Zero re-renders', 'Touch ready', '⌘K palette'];

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Compact hero — the grid itself is the main event. */
export const Hero: React.FC = () => {
  const reduced = useReducedMotion();

  return (
    <section
      id="top"
      className="relative mx-auto max-w-[1360px] px-4 pb-8 pt-24 sm:px-6 sm:pb-10 sm:pt-28"
    >
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-end">
        <motion.div
          className="xl:col-span-7"
          initial={reduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-tech text-[10px] uppercase tracking-[0.2em] text-white/70">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: 'rgb(var(--accent-rgb))' }}
            />
            <span>Effect 02 — Cursor-tracking bento grid</span>
          </div>

          <h1 className="mt-5 font-display text-[clamp(2.4rem,6.4vw,5.2rem)] leading-[0.98]">
            <span className="block text-[#F7F4F1]">One spotlight.</span>
            <span className="block bg-gradient-to-r from-[rgb(var(--accent-rgb))] via-[#FBBF24] to-[#F7F4F1] bg-clip-text text-transparent">
              Every card.
            </span>
          </h1>
        </motion.div>

        <motion.div
          className="xl:col-span-5 xl:pb-2"
          initial={reduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
        >
          <p className="max-w-md text-[15px] leading-relaxed text-white/68">
            A single cursor-tracked glow travels across the whole grid, lighting
            every border it passes. Each card is a live micro-interaction —
            beams, a spinning globe, a self-typing prompt, holographic foil.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {CHIPS.map((chip) => (
              <span
                key={chip}
                className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-tech text-[10px] uppercase tracking-[0.14em] text-white/65"
              >
                {chip}
              </span>
            ))}
          </div>

          <p className="mt-4 font-tech text-[10px] uppercase tracking-[0.18em] text-white/40">
            Move your cursor across the grid — or watch the auto tour
          </p>
        </motion.div>
      </div>
    </section>
  );
};
