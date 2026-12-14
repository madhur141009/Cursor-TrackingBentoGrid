import React from 'react';
import { Layers, ArrowUp } from 'lucide-react';

export const Footer: React.FC = () => (
  <footer className="relative z-10 border-t border-white/[0.06] py-8">
    <div className="mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-3 px-4 font-tech text-[10px] uppercase tracking-[0.16em] text-white/50 sm:flex-row sm:items-center sm:px-6">
      <div className="flex items-center gap-2">
        <Layers className="h-3.5 w-3.5" style={{ color: 'rgb(var(--accent-rgb))' }} />
        <span>Interactive capability archive // Effect 02 — Cursor-tracking bento</span>
      </div>

      <div className="flex items-center gap-4">
        <span className="hidden sm:inline">CSS variables · SVG · Canvas 2D · Motion</span>
        <a
          href="#top"
          className="flex items-center gap-1 text-white/70 transition-colors hover:text-white"
        >
          <span>Top</span>
          <ArrowUp className="h-3 w-3" />
        </a>
      </div>
    </div>
  </footer>
);
