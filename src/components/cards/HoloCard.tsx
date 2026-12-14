import React, { useRef } from 'react';
import { CreditCard, Wifi } from 'lucide-react';
import { BentoCard } from '../BentoCard';
import { useGlowPointer } from '../GlowGrid';

const setPass = (
  el: HTMLElement,
  nx: number,
  ny: number,
  tilt: number,
  foil: number
) => {
  el.style.setProperty('--rx', `${((0.5 - ny) * 20 * tilt).toFixed(2)}deg`);
  el.style.setProperty('--ry', `${((nx - 0.5) * 24 * tilt).toFixed(2)}deg`);
  el.style.setProperty('--px', `${(nx * 100).toFixed(1)}%`);
  el.style.setProperty('--py', `${(ny * 100).toFixed(1)}%`);
  el.style.setProperty('--bx', `${((1 - nx) * 100).toFixed(1)}%`);
  el.style.setProperty('--by', `${((1 - ny) * 100).toFixed(1)}%`);
  el.style.setProperty('--holo', foil.toFixed(2));
};

const resetPass = (el: HTMLElement) => {
  el.style.setProperty('--rx', '0deg');
  el.style.setProperty('--ry', '0deg');
  el.style.setProperty('--px', '50%');
  el.style.setProperty('--py', '30%');
  el.style.setProperty('--bx', '50%');
  el.style.setProperty('--by', '50%');
  el.style.setProperty('--holo', '0.4');
};

/**
 * Holographic foil passes — CSS-only diffraction layers (screen / overlay
 * blends) that shift with the shared spotlight and tilt in 3D toward it.
 */
export const HoloCard: React.FC<{ className?: string }> = ({ className = '' }) => {
  const frontRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef(false);

  const ctx = useGlowPointer((p) => {
    const front = frontRef.current;
    const back = backRef.current;
    if (!front || !back) return;
    const card = front.closest('.bento-card') as HTMLElement | null;
    const r = card ? ctx?.getRect(card) : undefined;
    if (!r) return;

    const inside =
      p.active && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

    if (inside) {
      const nx = (p.x - r.x) / r.w;
      const ny = (p.y - r.y) / r.h;
      setPass(front, nx, ny, 1, 1);
      setPass(back, 1 - nx, ny, 0.7, 0.85);
      if (!liveRef.current) {
        liveRef.current = true;
        front.classList.add('is-live');
        back.classList.add('is-live');
      }
    } else if (liveRef.current) {
      liveRef.current = false;
      front.classList.remove('is-live');
      back.classList.remove('is-live');
      resetPass(front);
      resetPass(back);
    }
  });

  return (
    <BentoCard
      title="Holographic passes"
      description="CSS-only holographic foil that tilts toward your cursor."
      icon={CreditCard}
      badge="CSS"
      className={className}
      visualClassName="min-h-[190px] sm:min-h-0"
    >
      <div className="absolute inset-0 flex items-center justify-center">
        {/* Back pass */}
        <div
          ref={backRef}
          className="holo-pass absolute h-[124px] w-[197px] -translate-x-7 -translate-y-4 scale-95 overflow-hidden opacity-75"
          style={{ rotate: '-9deg' }}
          aria-hidden="true"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[#2a2130] via-[#19141d] to-[#0f0c12]" />
          <div
            className="absolute inset-0 opacity-50"
            style={{
              backgroundImage:
                'repeating-radial-gradient(circle at 20% 120%, rgba(255,255,255,0.1) 0 1px, transparent 1px 9px)',
            }}
          />
          <div className="relative flex h-full flex-col justify-between p-3.5">
            <div className="font-tech text-[8px] tracking-[0.22em] text-white/70">
              PASS // 0422
            </div>
            <div className="font-tech text-[9px] tracking-[0.2em] text-white/55">
              GUEST · DAY
            </div>
          </div>
          <div className="holo-pass__foil" />
          <div className="holo-pass__spark" />
          <div className="holo-pass__sheen" />
        </div>

        {/* Front pass */}
        <div
          ref={frontRef}
          className="holo-pass relative h-[131px] w-[208px] overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[#30263a] via-[#1c1621] to-[#0f0c12]" />
          <div
            className="absolute inset-0 opacity-50"
            style={{
              backgroundImage:
                'repeating-radial-gradient(circle at 85% 115%, rgba(255,255,255,0.1) 0 1px, transparent 1px 9px)',
            }}
          />

          <div className="relative flex h-full flex-col justify-between p-3.5">
            <div className="flex items-center justify-between">
              <span className="font-tech text-[8.5px] tracking-[0.22em] text-white/80">
                PASS // 0421
              </span>
              <Wifi className="h-3.5 w-3.5 rotate-90 text-white/75" />
            </div>

            <div className="h-[26px] w-[38px] rounded-[6px] border border-[#FBBF24]/50 bg-gradient-to-br from-[#fde68a] via-[#d97706] to-[#92400e] opacity-90" />

            <div className="flex items-end justify-between">
              <div>
                <div className="font-tech text-[7.5px] tracking-[0.2em] text-white/55">
                  MEMBER
                </div>
                <div className="font-tech text-[10px] tracking-[0.14em] text-white/90">
                  0000 0421 8817
                </div>
              </div>
              <div className="h-5 w-5 rounded-full border border-white/35 bg-white/[0.06]" />
            </div>
          </div>

          <div className="holo-pass__foil" />
          <div className="holo-pass__spark" />
          <div className="holo-pass__sheen" />
        </div>
      </div>
    </BentoCard>
  );
};
