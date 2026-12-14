import React from 'react';
import { motion } from 'motion/react';
import type { LucideIcon } from 'lucide-react';
import { useGlowCard } from './GlowGrid';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface BentoCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  badge?: string;
  className?: string;
  /** Extra classes for the visual area (e.g. a min-height on single-column). */
  visualClassName?: string;
  delay?: number;
  children: React.ReactNode;
}

/**
 * Shared shell for every bento tile: registers itself with the parent
 * GlowGrid (so the shared spotlight knows its offset) and renders the
 * visual on top with an editorial caption underneath.
 */
export const BentoCard: React.FC<BentoCardProps> = ({
  title,
  description,
  icon: Icon,
  badge,
  className = '',
  visualClassName = '',
  delay = 0,
  children,
}) => {
  const ref = useGlowCard<HTMLElement>();
  const reduced = useReducedMotion();

  return (
    <motion.article
      ref={ref}
      initial={reduced ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`bento-card ${className}`}
    >
      <span className="bento-card__halo" aria-hidden="true" />

      <div className="bento-card__inner">
        <div className={`relative min-h-0 flex-1 ${visualClassName}`}>
          {children}
        </div>

        <div className="relative px-4 pb-4 pt-2.5 sm:px-5 sm:pb-5">
          <div className="flex items-center gap-2.5">
            <span className="icon-chip">
              <Icon className="h-3.5 w-3.5" strokeWidth={2} />
            </span>
            <h3 className="font-editorial text-[15px] leading-tight text-[#F7F4F1] sm:text-base">
              {title}
            </h3>
            {badge && (
              <span className="ml-auto shrink-0 rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 font-tech text-[9px] uppercase tracking-[0.18em] text-white/55">
                {badge}
              </span>
            )}
          </div>
          <p className="mt-1.5 text-[12.5px] leading-[1.5] text-white/62">
            {description}
          </p>
        </div>
      </div>
    </motion.article>
  );
};
