import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface GlowPointer {
  /** Pointer position in px, relative to the grid's top-left corner. */
  x: number;
  y: number;
  /** True while the spotlight is lit (real pointer near, or auto-tour). */
  active: boolean;
  source: 'pointer' | 'tour' | 'idle';
}

export interface GlowCardRect {
  x: number;
  y: number;
  w: number;
  h: number;
  glow: number;
}

interface GlowContextValue {
  subscribe: (cb: (p: GlowPointer) => void) => () => void;
  registerCard: (el: HTMLElement) => () => void;
  getRect: (el: HTMLElement) => GlowCardRect | undefined;
}

const GlowContext = createContext<GlowContextValue | null>(null);

/**
 * Registers a card element with its parent GlowGrid so the grid can keep its
 * layout offset (--cx / --cy) in sync. Returns a stable ref callback.
 */
export function useGlowCard<T extends HTMLElement = HTMLElement>() {
  const ctx = useContext(GlowContext);
  const [el, setEl] = useState<T | null>(null);

  useEffect(() => {
    if (!ctx || !el) return;
    return ctx.registerCard(el);
  }, [ctx, el]);

  return useCallback((node: T | null) => setEl(node), []);
}

/**
 * Subscribes to per-frame spotlight state without triggering React re-renders.
 * The callback is called inside the grid's rAF loop while the spotlight moves.
 */
export function useGlowPointer(cb: (p: GlowPointer) => void) {
  const ctx = useContext(GlowContext);
  const cbRef = useRef(cb);
  cbRef.current = cb;

  useEffect(() => {
    if (!ctx) return;
    return ctx.subscribe((p) => cbRef.current(p));
  }, [ctx]);

  return ctx;
}

interface GlowGridProps {
  children: React.ReactNode;
  className?: string;
  /** Radius of the shared radial gradient in px. */
  glowSize?: number;
  /** Sweep a ghost cursor across the grid while the user is idle. */
  autoTour?: boolean;
  /** Soft light on card surfaces in addition to the border ring. */
  surface?: boolean;
  /** Render the visible auto-tour cursor. */
  showGhost?: boolean;
  /** React to the real pointer (disable for miniature demo grids). */
  trackPointer?: boolean;
  /** Idle time in ms before the tour resumes. */
  tourDelay?: number;
  /** Auto-tour speed multiplier. */
  tourSpeed?: number;
}

export const GlowGrid: React.FC<GlowGridProps> = ({
  children,
  className = '',
  glowSize = 520,
  autoTour = true,
  surface = true,
  showGhost = true,
  trackPointer = true,
  tourDelay = 2600,
  tourSpeed = 1,
}) => {
  const reduced = useReducedMotion();
  const gridRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<Map<HTMLElement, GlowCardRect>>(new Map());
  const subsRef = useRef<Set<(p: GlowPointer) => void>>(new Set());
  const roRef = useRef<ResizeObserver | null>(null);
  const ensureRef = useRef<() => void>(() => {});
  const gridBoxRef = useRef({ left: 0, top: 0, width: 1, height: 1 });

  const stateRef = useRef({
    tx: 0,
    ty: 0,
    x: 0,
    y: 0,
    alpha: 0,
    ghostAlpha: 0,
    active: false,
    source: 'idle' as GlowPointer['source'],
    lastInput: 0,
    lastFrame: 0,
    tour: 0,
    running: false,
    raf: 0,
    clientX: -9999,
    clientY: -9999,
    hasClient: false,
    everToured: false,
    written: { mx: '', my: '', alpha: '' },
  });

  const propsRef = useRef({
    autoTour,
    reduced,
    showGhost,
    trackPointer,
    tourDelay,
    tourSpeed,
  });
  propsRef.current = {
    autoTour,
    reduced,
    showGhost,
    trackPointer,
    tourDelay,
    tourSpeed,
  };

  /** Cache layout offsets (transform-independent) for the grid and every card. */
  const measure = useCallback(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const box = grid.getBoundingClientRect();
    gridBoxRef.current = {
      left: box.left,
      top: box.top,
      width: grid.clientWidth,
      height: grid.clientHeight,
    };
    grid.style.setProperty('--gw', `${grid.clientWidth}px`);
    grid.style.setProperty('--gh', `${grid.clientHeight}px`);

    cardsRef.current.forEach((r, el) => {
      let x = 0;
      let y = 0;
      let node: HTMLElement | null = el;
      while (node && node !== grid) {
        x += node.offsetLeft;
        y += node.offsetTop;
        node = node.offsetParent as HTMLElement | null;
      }
      r.x = x;
      r.y = y;
      r.w = el.offsetWidth;
      r.h = el.offsetHeight;
      el.style.setProperty('--cx', `${x}px`);
      el.style.setProperty('--cy', `${y}px`);
    });
  }, []);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const s = stateRef.current;
    s.lastInput = performance.now();

    const frame = (now: number) => {
      const {
        autoTour: tourOn,
        reduced: rm,
        showGhost: ghostOn,
        tourDelay: delay,
        tourSpeed: speed,
      } = propsRef.current;

      const dt = Math.min(64, now - s.lastFrame);
      s.lastFrame = now;
      const box = gridBoxRef.current;
      const idleFor = now - s.lastInput;
      const wantTour =
        tourOn && !rm && !s.active && idleFor > (s.everToured ? delay : 900);

      if (wantTour) {
        s.tour += dt * speed;
        s.tx = box.width * (0.5 + 0.37 * Math.sin(s.tour * 0.00052));
        s.ty = box.height * (0.5 + 0.35 * Math.sin(s.tour * 0.00081 + 1.2));
        s.source = 'tour';
        s.everToured = true;
      } else if (s.active) {
        s.source = 'pointer';
      } else {
        s.source = 'idle';
      }

      // Frame-rate independent smoothing (exponential decay in real time).
      const ease = (tau: number) => (rm ? 1 : 1 - Math.exp(-dt / tau));

      const targetAlpha = s.active || wantTour ? 1 : 0;
      s.alpha += (targetAlpha - s.alpha) * ease(110);
      if (targetAlpha === 0 && s.alpha < 0.004) s.alpha = 0;
      if (targetAlpha === 1 && s.alpha > 0.996) s.alpha = 1;

      const follow = ease(wantTour ? 150 : 52);
      s.x += (s.tx - s.x) * follow;
      s.y += (s.ty - s.y) * follow;

      // Write the shared gradient origin once, on the grid — every card inherits it.
      const mx = `${s.x.toFixed(1)}px`;
      const my = `${s.y.toFixed(1)}px`;
      const al = s.alpha.toFixed(3);
      if (s.written.mx !== mx) {
        s.written.mx = mx;
        grid.style.setProperty('--mx', mx);
      }
      if (s.written.my !== my) {
        s.written.my = my;
        grid.style.setProperty('--my', my);
      }
      if (s.written.alpha !== al) {
        s.written.alpha = al;
        grid.style.setProperty('--glow-alpha', al);
      }

      // Per-card proximity intensity (distance to the nearest edge).
      cardsRef.current.forEach((r, el) => {
        const dx = Math.max(r.x - s.x, 0, s.x - (r.x + r.w));
        const dy = Math.max(r.y - s.y, 0, s.y - (r.y + r.h));
        const g = s.alpha * Math.max(0, 1 - Math.hypot(dx, dy) / 220);
        if (Math.abs(g - r.glow) > 0.004 || (g === 0 && r.glow !== 0)) {
          r.glow = g;
          el.style.setProperty('--glow', g.toFixed(3));
        }
      });

      // Ghost cursor for the idle auto-tour.
      const ghostTarget = wantTour && ghostOn ? 1 : 0;
      s.ghostAlpha += (ghostTarget - s.ghostAlpha) * ease(130);
      if (ghostRef.current) {
        ghostRef.current.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0)`;
        ghostRef.current.style.opacity =
          s.ghostAlpha < 0.01 ? '0' : s.ghostAlpha.toFixed(3);
      }

      const moved =
        s.written.mx !== mx ||
        s.written.my !== my ||
        s.written.alpha !== al ||
        s.ghostAlpha > 0.01;
      if (subsRef.current.size && moved) {
        const p: GlowPointer = {
          x: s.x,
          y: s.y,
          active: s.alpha > 0.05 && (s.active || wantTour),
          source: s.source,
        };
        subsRef.current.forEach((cb) => cb(p));
      }

      // Keep the loop alive while a tour is merely waiting out its idle delay,
      // otherwise sleep until the next pointer / scroll / resize event.
      const tourPending = tourOn && !rm && !s.active;
      const converged =
        Math.abs(s.tx - s.x) < 0.05 &&
        Math.abs(s.ty - s.y) < 0.05 &&
        (s.alpha === 0 || s.alpha === 1);
      if (!tourPending && converged && s.ghostAlpha < 0.01) {
        s.running = false;
        return;
      }
      s.raf = requestAnimationFrame(frame);
    };

    const ensureRunning = () => {
      if (s.running) return;
      s.running = true;
      s.lastFrame = performance.now();
      s.raf = requestAnimationFrame(frame);
    };
    ensureRef.current = ensureRunning;

    const updateFromClient = (clientX: number, clientY: number) => {
      s.clientX = clientX;
      s.clientY = clientY;
      s.hasClient = true;
      const box = gridBoxRef.current;
      const x = clientX - box.left;
      const y = clientY - box.top;
      const near =
        x > -240 && x < box.width + 240 && y > -240 && y < box.height + 240;
      if (near) {
        s.tx = x;
        s.ty = y;
        s.active = true;
        s.lastInput = performance.now();
        ensureRunning();
      } else if (s.active) {
        s.active = false;
        s.lastInput = performance.now();
        ensureRunning();
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!propsRef.current.trackPointer) return;
      updateFromClient(e.clientX, e.clientY);
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return;
      s.active = false;
      s.lastInput = performance.now();
      ensureRunning();
    };
    const onScroll = () => {
      const b = grid.getBoundingClientRect();
      gridBoxRef.current.left = b.left;
      gridBoxRef.current.top = b.top;
      if (s.hasClient && s.source === 'pointer') {
        updateFromClient(s.clientX, s.clientY);
      }
    };
    const onResize = () => {
      measure();
      ensureRunning();
    };
    const onLeaveWindow = () => {
      if (!s.active) return;
      s.active = false;
      s.lastInput = performance.now();
      ensureRunning();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onMove, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    document.documentElement.addEventListener('pointerleave', onLeaveWindow);
    window.addEventListener('blur', onLeaveWindow);

    const ro = new ResizeObserver(() => measure());
    roRef.current = ro;
    ro.observe(grid);
    cardsRef.current.forEach((_, el) => ro.observe(el));
    measure();

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => measure()).catch(() => {});
    }

    ensureRunning();

    return () => {
      cancelAnimationFrame(s.raf);
      s.running = false;
      ensureRef.current = () => {};
      ro.disconnect();
      roRef.current = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.documentElement.removeEventListener('pointerleave', onLeaveWindow);
      window.removeEventListener('blur', onLeaveWindow);
    };
  }, [measure]);

  // Wake the loop when tour / motion preferences change.
  useEffect(() => {
    ensureRef.current();
  }, [autoTour, reduced, trackPointer]);

  const ctx = useMemo<GlowContextValue>(
    () => ({
      subscribe: (cb) => {
        subsRef.current.add(cb);
        return () => {
          subsRef.current.delete(cb);
        };
      },
      registerCard: (el) => {
        cardsRef.current.set(el, { x: 0, y: 0, w: 0, h: 0, glow: 0 });
        roRef.current?.observe(el);
        measure();
        return () => {
          cardsRef.current.delete(el);
          roRef.current?.unobserve(el);
        };
      },
      getRect: (el) => cardsRef.current.get(el),
    }),
    [measure]
  );

  const style = {
    '--glow-size': `${glowSize}px`,
    '--surface': surface ? 1 : 0,
  } as React.CSSProperties;

  return (
    <GlowContext.Provider value={ctx}>
      <div ref={gridRef} className={`bento-grid ${className}`} style={style}>
        {children}

        {showGhost && (
          <div ref={ghostRef} className="glow-ghost" aria-hidden="true">
            <svg
              width="20"
              height="22"
              viewBox="0 0 20 22"
              className="drop-shadow-[0_3px_8px_rgba(0,0,0,0.9)]"
            >
              <path
                d="M2 1.5 L2 17.2 L6.3 13.5 L9.1 19.9 L11.6 18.8 L8.9 12.6 L14.8 12.6 Z"
                fill="#fff"
                stroke="#0b0a0d"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </svg>
            <span className="absolute left-4 top-5 whitespace-nowrap rounded-full border border-white/15 bg-[#0d0b10]/90 px-2 py-0.5 font-tech text-[9px] uppercase tracking-[0.16em] text-white/70">
              auto tour
            </span>
          </div>
        )}
      </div>
    </GlowContext.Provider>
  );
};
