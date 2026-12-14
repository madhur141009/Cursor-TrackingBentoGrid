import React, { useEffect, useRef } from 'react';
import { Globe2 } from 'lucide-react';
import { BentoCard } from '../BentoCard';
import { ARCS, CITIES, type City } from '../../data/bentoData';
import { isLand } from '../../data/landMask';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useInView } from '../../hooks/useInView';

const DEG = Math.PI / 180;
const TAU = Math.PI * 2;
const TILT = 0.42;
const AMBER = '251, 191, 36';

/* ------------------------------------------------------------------ */
/* Land dots — sampled once from the 1° bitmask                         */
/* ------------------------------------------------------------------ */

let landX: Float32Array | null = null;
let landY: Float32Array | null = null;
let landZ: Float32Array | null = null;
let landCount = 0;

function ensureLand() {
  if (landX) return;
  const xs: number[] = [];
  const ys: number[] = [];
  const zs: number[] = [];
  for (let lat = -86; lat <= 86; lat += 2) {
    const cosLat = Math.cos(lat * DEG);
    const step = 2 / Math.max(0.3, cosLat);
    for (let lon = -180; lon < 180; lon += step) {
      if (!isLand(lon + step / 2, lat)) continue;
      const lam = lon * DEG;
      xs.push(cosLat * Math.sin(lam));
      ys.push(Math.sin(lat * DEG));
      zs.push(cosLat * Math.cos(lam));
    }
  }
  landX = new Float32Array(xs);
  landY = new Float32Array(ys);
  landZ = new Float32Array(zs);
  landCount = xs.length;
}

const cityVec: Record<string, [number, number, number]> = {};
CITIES.forEach((c) => {
  const phi = c.lat * DEG;
  const lam = c.lon * DEG;
  cityVec[c.code] = [
    Math.cos(phi) * Math.sin(lam),
    Math.sin(phi),
    Math.cos(phi) * Math.cos(lam),
  ];
});

const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Spinning 3D dot-matrix globe rendered on a 2D canvas with an orthographic
 * projection: land dots, graticule, great-circle routes with travelling
 * packets, and location pins that reveal their region on hover. Drag to spin.
 */
export const GlobeCard: React.FC<{ className?: string; accentRgb: string }> = ({
  className = '',
  accentRgb,
}) => {
  const reduced = useReducedMotion();
  const [wrapRef, inView] = useInView<HTMLDivElement>();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const accentRef = useRef(accentRgb);
  accentRef.current = accentRgb;
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ensureLand();
    const LX = landX as Float32Array;
    const LY = landY as Float32Array;
    const LZ = landZ as Float32Array;

    let w = 1;
    let h = 1;
    let dpr = 1;

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      w = Math.max(1, r.width);
      h = Math.max(1, r.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const state = {
      rotY: -0.7,
      vel: 0,
      dragging: false,
      lastX: 0,
      hover: -1,
    };
    const tips: { x: number; y: number; z: number; i: number }[] = [];
    let time = 0;

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const R = Math.min(w, h) * 0.4;
      const cosY = Math.cos(state.rotY);
      const sinY = Math.sin(state.rotY);
      const cosX = Math.cos(TILT);
      const sinX = Math.sin(TILT);
      const rgb = accentRef.current;

      const proj = (x0: number, y0: number, z0: number, alt = 1) => {
        const x1 = x0 * cosY + z0 * sinY;
        const z1 = -x0 * sinY + z0 * cosY;
        const y2 = y0 * cosX - z1 * sinX;
        const z2 = y0 * sinX + z1 * cosX;
        return [cx + R * x1 * alt, cy - R * y2 * alt, z2, x1, y2] as const;
      };
      const projLatLon = (lat: number, lon: number) => {
        const phi = lat * DEG;
        const lam = lon * DEG;
        const cl = Math.cos(phi);
        return proj(cl * Math.sin(lam), Math.sin(phi), cl * Math.cos(lam));
      };

      // Atmosphere halo
      const atm = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.24);
      atm.addColorStop(0, `rgba(${rgb}, 0)`);
      atm.addColorStop(0.5, `rgba(${rgb}, 0.2)`);
      atm.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = atm;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.24, 0, TAU);
      ctx.fill();

      // Sphere body
      const body = ctx.createRadialGradient(
        cx - R * 0.35,
        cy - R * 0.42,
        R * 0.05,
        cx,
        cy,
        R
      );
      body.addColorStop(0, '#231c27');
      body.addColorStop(0.55, '#120e15');
      body.addColorStop(1, '#08070a');
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, TAU);
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(${rgb}, 0.42)`;
      ctx.stroke();

      // Graticule
      ctx.strokeStyle = 'rgba(255,255,255,0.055)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let lat = -60; lat <= 60; lat += 30) {
        let pen = false;
        for (let lon = -180; lon <= 180; lon += 6) {
          const p = projLatLon(lat, lon);
          if (p[2] > 0) {
            if (pen) ctx.lineTo(p[0], p[1]);
            else ctx.moveTo(p[0], p[1]);
            pen = true;
          } else pen = false;
        }
      }
      for (let lon = -180; lon < 180; lon += 30) {
        let pen = false;
        for (let lat = -84; lat <= 84; lat += 6) {
          const p = projLatLon(lat, lon);
          if (p[2] > 0) {
            if (pen) ctx.lineTo(p[0], p[1]);
            else ctx.moveTo(p[0], p[1]);
            pen = true;
          } else pen = false;
        }
      }
      ctx.stroke();

      // Land dots
      const dot = Math.max(1.15, R * 0.0155);
      ctx.fillStyle = 'rgba(232, 228, 236, 0.68)';
      for (let i = 0; i < landCount; i++) {
        const x0 = LX[i];
        const y0 = LY[i];
        const z0 = LZ[i];
        const x1 = x0 * cosY + z0 * sinY;
        const z1 = -x0 * sinY + z0 * cosY;
        const y2 = y0 * cosX - z1 * sinX;
        const z2 = y0 * sinX + z1 * cosX;
        if (z2 <= 0.03) continue;
        const s = dot * (0.45 + 0.85 * z2);
        ctx.fillRect(cx + R * x1 - s * 0.5, cy - R * y2 - s * 0.5, s, s);
      }

      // Great-circle routes with travelling packets
      ARCS.forEach(([a, b], i) => {
        const A = cityVec[a];
        const B = cityVec[b];
        const omega = Math.acos(
          Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]))
        );
        const so = Math.sin(omega) || 1e-6;
        const lift = 0.08 + 0.2 * (omega / Math.PI);
        const SEG = 40;
        const pts = new Float32Array((SEG + 1) * 3);
        for (let k = 0; k <= SEG; k++) {
          const t = k / SEG;
          const w0 = Math.sin((1 - t) * omega) / so;
          const w1 = Math.sin(t * omega) / so;
          const p = proj(
            A[0] * w0 + B[0] * w1,
            A[1] * w0 + B[1] * w1,
            A[2] * w0 + B[2] * w1,
            1 + lift * Math.sin(Math.PI * t)
          );
          pts[k * 3] = p[0];
          pts[k * 3 + 1] = p[1];
          pts[k * 3 + 2] = p[2];
        }

        ctx.strokeStyle = `rgba(${rgb}, 0.32)`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        let pen = false;
        for (let k = 0; k <= SEG; k++) {
          if (pts[k * 3 + 2] > 0) {
            if (pen) ctx.lineTo(pts[k * 3], pts[k * 3 + 1]);
            else ctx.moveTo(pts[k * 3], pts[k * 3 + 1]);
            pen = true;
          } else pen = false;
        }
        ctx.stroke();

        const at = (t: number) => {
          const f = Math.max(0, Math.min(SEG, t * SEG));
          const k0 = Math.floor(f);
          const k1 = Math.min(SEG, k0 + 1);
          const fr = f - k0;
          return [
            pts[k0 * 3] + (pts[k1 * 3] - pts[k0 * 3]) * fr,
            pts[k0 * 3 + 1] + (pts[k1 * 3 + 1] - pts[k0 * 3 + 1]) * fr,
            pts[k0 * 3 + 2] + (pts[k1 * 3 + 2] - pts[k0 * 3 + 2]) * fr,
          ] as const;
        };

        const head = (time * 0.00027 + i * 0.37) % 1;
        const tail = 0.26;
        const steps = 12;
        ctx.lineWidth = 1.7;
        for (let s = 0; s < steps; s++) {
          const t0 = head - tail * (1 - s / steps);
          const t1 = head - tail * (1 - (s + 1) / steps);
          if (t1 <= 0 || t0 >= 1) continue;
          const p0 = at(Math.max(0, t0));
          const p1 = at(Math.min(1, t1));
          if (p0[2] <= 0 || p1[2] <= 0) continue;
          const a = ((s + 1) / steps) ** 1.6;
          ctx.strokeStyle = `rgba(255, 244, 214, ${(a * 0.95).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(p0[0], p0[1]);
          ctx.lineTo(p1[0], p1[1]);
          ctx.stroke();
        }
      });

      // Location pins
      tips.length = 0;
      CITIES.forEach((c, i) => {
        const v = cityVec[c.code];
        const p = proj(v[0], v[1], v[2]);
        const z = p[2];
        if (z <= 0.05) return;
        const fade = smooth(0.05, 0.3, z);
        const sx = p[0];
        const sy = p[1];
        const stem = R * 0.11;
        const tx = sx + p[3] * stem;
        const ty = sy - p[4] * stem;

        const ph = (time * 0.0007 + i * 0.21) % 1;
        ctx.lineWidth = 1;
        ctx.strokeStyle = `rgba(${AMBER}, ${((1 - ph) * 0.65 * fade).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, R * 0.012 + R * 0.055 * ph, 0, TAU);
        ctx.stroke();

        ctx.strokeStyle = `rgba(${AMBER}, ${(0.7 * fade).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        ctx.fillStyle = `rgba(${AMBER}, ${(0.24 * fade).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(tx, ty, R * 0.044, 0, TAU);
        ctx.fill();
        ctx.fillStyle = `rgba(251, 191, 36, ${fade.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(tx, ty, Math.max(1.6, R * 0.017), 0, TAU);
        ctx.fill();

        tips.push({ x: tx, y: ty, z, i });
      });

      // Labels — hovered pin, otherwise the two regions facing the viewer
      const drawLabel = (c: City, x: number, y: number, alpha: number) => {
        const text = `${c.name} · ${c.ms} ms`;
        ctx.font = '500 10px "IBM Plex Mono", ui-monospace, monospace';
        const tw = ctx.measureText(text).width;
        const padX = 7;
        const bw = tw + padX * 2;
        const bh = 19;
        const bx = Math.max(6, Math.min(w - bw - 6, x - bw / 2));
        let by = y - bh - 10;
        if (by < 6) by = y + 12;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = 'rgba(13, 11, 16, 0.93)';
        roundRectPath(ctx, bx, by, bw, bh, 6);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#F5F2EF';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, bx + padX, by + bh / 2 + 0.5);
        ctx.globalAlpha = 1;
      };

      if (state.hover >= 0) {
        const t = tips.find((tp) => tp.i === state.hover);
        if (t) drawLabel(CITIES[t.i], t.x, t.y, 1);
      } else {
        const facing = tips.slice().sort((p, q) => q.z - p.z).slice(0, 2);
        let placed: { x: number; y: number } | null = null;
        facing.forEach((t) => {
          const a = smooth(0.55, 0.85, t.z);
          if (a <= 0.02) return;
          if (placed && Math.abs(placed.x - t.x) < 150 && Math.abs(placed.y - t.y) < 30) return;
          drawLabel(CITIES[t.i], t.x, t.y, a);
          placed = { x: t.x, y: t.y };
        });
      }
    };

    // Pointer interaction — drag to spin, hover to identify a region
    const onDown = (e: PointerEvent) => {
      state.dragging = true;
      state.lastX = e.clientX;
      state.vel = 0;
      canvas.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (state.dragging) {
        const dx = e.clientX - state.lastX;
        state.lastX = e.clientX;
        state.rotY += dx * 0.008;
        state.vel = dx * 0.008;
        return;
      }
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      let best = -1;
      let bestD = 18;
      for (const t of tips) {
        const d = Math.hypot(t.x - x, t.y - y);
        if (d < bestD) {
          bestD = d;
          best = t.i;
        }
      }
      state.hover = best;
    };
    const onUp = (e: PointerEvent) => {
      state.dragging = false;
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    };
    const onLeave = () => {
      state.hover = -1;
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('pointerleave', onLeave);

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      time += dt;
      if (!state.dragging) {
        state.rotY += state.vel;
        state.vel *= 0.94;
        if (!reducedRef.current) state.rotY += 0.0034 * (dt / 16.7);
      }
      draw();
      raf = requestAnimationFrame(loop);
    };

    if (inView) {
      raf = requestAnimationFrame(loop);
    } else {
      draw();
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('pointerleave', onLeave);
    };
  }, [inView, wrapRef]);

  return (
    <BentoCard
      title="Global edge network"
      description="A draggable dot-matrix globe with live routes between nine regions."
      icon={Globe2}
      badge="9 REGIONS"
      className={className}
      visualClassName="min-h-[300px] sm:min-h-0"
    >
      <div ref={wrapRef} className="absolute inset-0">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing"
          style={{ touchAction: 'pan-y' }}
          role="img"
          aria-label="Spinning globe with location pins and animated routes between regions"
        />

        <div className="pointer-events-none absolute left-4 top-3.5 flex items-center gap-2 font-tech text-[9px] uppercase tracking-[0.18em] text-white/55">
          <span className="relative flex h-1.5 w-1.5">
            <span className="ping-dot absolute inline-flex h-full w-full rounded-full bg-[#34D399]" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#34D399]" />
          </span>
          <span>All regions operational</span>
        </div>

        <div className="pointer-events-none absolute bottom-2.5 right-4 font-tech text-[9px] uppercase tracking-[0.18em] text-white/40">
          Drag to rotate
        </div>
      </div>
    </BentoCard>
  );
};
