import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Command,
  Search,
  Plus,
  Rocket,
  FileText,
  UserPlus,
  SunMoon,
  GitBranch,
  Timer,
  Check,
  type LucideIcon,
} from 'lucide-react';
import { BentoCard } from '../BentoCard';
import {
  PALETTE_COMMANDS,
  PALETTE_DEMO_QUERIES,
  type PaletteCommand,
} from '../../data/bentoData';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const ICONS: Record<PaletteCommand['icon'], LucideIcon> = {
  plus: Plus,
  rocket: Rocket,
  file: FileText,
  user: UserPlus,
  sun: SunMoon,
  branch: GitBranch,
  timer: Timer,
};

const match = (label: string, q: string) =>
  label.toLowerCase().includes(q.trim().toLowerCase());

/**
 * Command palette: demos itself by typing queries and running the top hit.
 * Click (or press ⌘K) to take over — type, arrow, enter.
 */
export const PaletteCard: React.FC<{ className?: string }> = ({ className = '' }) => {
  const reduced = useReducedMotion();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const [userMode, setUserMode] = useState(false);
  const [ran, setRan] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const qRef = useRef(0);

  const results = useMemo(
    () => PALETTE_COMMANDS.filter((c) => match(c.label, query)).slice(0, 4),
    [query]
  );

  // Self-running demo until the visitor takes the controls.
  useEffect(() => {
    if (userMode) return;
    let cancelled = false;
    const timers: number[] = [];
    const sleep = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(resolve, ms);
        timers.push(id);
      });

    const run = async () => {
      await sleep(1300);
      while (!cancelled) {
        const q = PALETTE_DEMO_QUERIES[qRef.current % PALETTE_DEMO_QUERIES.length];
        setRan(null);
        setQuery('');
        setSelected(0);
        for (let i = 1; i <= q.length; i++) {
          await sleep(reduced ? 0 : 120);
          if (cancelled) return;
          setQuery(q.slice(0, i));
        }
        await sleep(reduced ? 400 : 700);
        if (cancelled) return;
        const hit = PALETTE_COMMANDS.find((c) => match(c.label, q));
        if (hit) setRan(hit.label);
        await sleep(1700);
        if (cancelled) return;
        setRan(null);
        await sleep(450);
        if (cancelled) return;
        qRef.current += 1;
      }
    };
    run();
    return () => {
      cancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [userMode, reduced]);

  // ⌘K / Ctrl+K anywhere focuses the palette.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        inputRef.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const runCommand = (label: string) => setRan(label);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelected((s) => Math.min(results.length - 1, s + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelected((s) => Math.max(0, s - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const c = results[selected];
      if (c) runCommand(c.label);
    } else if (e.key === 'Escape') {
      setQuery('');
      inputRef.current?.blur();
    }
  };

  return (
    <BentoCard
      title="Command palette"
      description="A ⌘K menu that demos itself. Click in, type, arrow, enter."
      icon={Command}
      badge="⌘K"
      className={className}
      visualClassName="min-h-[190px] sm:min-h-0"
    >
      <div className="absolute inset-0 flex flex-col px-4 pb-3 pt-3.5 sm:px-5">
        <div className="flex h-9 shrink-0 items-center gap-2 rounded-lg border border-white/10 bg-[#09070b]/90 px-2.5">
          <Search className="h-3.5 w-3.5 shrink-0 text-white/45" />
          <input
            ref={inputRef}
            id="palette-input"
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelected(0);
              setRan(null);
            }}
            onFocus={() => {
              setUserMode(true);
              setRan(null);
            }}
            onBlur={() => setUserMode(false)}
            onKeyDown={onKeyDown}
            placeholder="Type a command…"
            aria-label="Command palette search"
            className="min-w-0 flex-1 bg-transparent text-[12.5px] text-[#F5F2EF] outline-none placeholder:text-white/35"
          />
          <kbd className="shrink-0 rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-tech text-[9px] text-white/50">
            ⌘K
          </kbd>
        </div>

        <div className="mt-1.5 min-h-0 flex-1 space-y-0.5 overflow-hidden">
          {results.length === 0 ? (
            <div className="px-2 py-3 text-[12px] text-white/40">No matching commands</div>
          ) : (
            results.map((c, i) => {
              const Icon = ICONS[c.icon];
              const active = selected === i;
              return (
                <button
                  key={c.id}
                  type="button"
                  onMouseEnter={() => setSelected(i)}
                  onClick={() => runCommand(c.label)}
                  className={`flex h-7 w-full items-center gap-2 rounded-lg px-2 text-left text-[12.5px] transition-colors ${
                    active ? 'bg-white/[0.08] text-white' : 'text-white/65'
                  }`}
                >
                  <Icon
                    className="h-3.5 w-3.5 shrink-0"
                    style={active ? { color: 'rgb(var(--accent-rgb))' } : undefined}
                  />
                  <span className="truncate">{c.label}</span>
                  <kbd className="ml-auto shrink-0 font-tech text-[9.5px] text-white/40">
                    {c.hint}
                  </kbd>
                </button>
              );
            })
          )}
        </div>

        {/* Run confirmation */}
        <div
          aria-live="polite"
          className={`pointer-events-none absolute bottom-3 left-4 right-4 flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#120f15]/95 px-2.5 py-1.5 font-tech text-[10px] text-white/85 shadow-lg transition-all duration-200 sm:left-5 sm:right-5 ${
            ran ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
          }`}
        >
          <Check className="h-3 w-3" style={{ color: 'rgb(var(--accent-rgb))' }} />
          <span className="truncate">Ran · {ran}</span>
        </div>
      </div>
    </BentoCard>
  );
};
