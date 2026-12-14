import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, CornerDownLeft } from 'lucide-react';
import { BentoCard } from '../BentoCard';
import {
  PROMPT_SCENARIOS,
  type PromptScenario,
  type ResponseBlock,
} from '../../data/bentoData';
import { useReducedMotion } from '../../hooks/useReducedMotion';

type Phase = 'typing' | 'thinking' | 'streaming' | 'hold';

const blockLength = (b: ResponseBlock): number =>
  b.type === 'chips'
    ? b.items.reduce((n, s) => n + s.length, 0)
    : b.text.length;

const TONE: Record<'ok' | 'warn' | 'info', string> = {
  ok: '#34D399',
  warn: '#FBBF24',
  info: 'rgb(var(--accent-rgb))',
};

/**
 * Self-typing prompt box: the prompt types itself, a shimmer marks the
 * "thinking" beat, then a structured answer streams in token by token.
 */
export const PromptCard: React.FC<{ className?: string }> = ({ className = '' }) => {
  const reduced = useReducedMotion();
  const [idx, setIdx] = useState(0);
  const [promptText, setPromptText] = useState('');
  const [phase, setPhase] = useState<Phase>('typing');
  const [revealed, setRevealed] = useState(0);
  const [fading, setFading] = useState(false);
  const idxRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];
    const sleep = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(resolve, ms);
        timers.push(id);
      });
    const total = (sc: PromptScenario) =>
      sc.blocks.reduce((n, b) => n + blockLength(b), 0);

    const run = async () => {
      await sleep(reduced ? 0 : 500);
      while (!cancelled) {
        const sc = PROMPT_SCENARIOS[idxRef.current % PROMPT_SCENARIOS.length];
        const len = total(sc);
        setFading(false);
        setRevealed(0);
        setPromptText('');
        setPhase('typing');

        if (reduced) {
          setPromptText(sc.prompt);
          setRevealed(len);
          setPhase('hold');
          await sleep(6500);
          if (cancelled) return;
          setFading(true);
          await sleep(350);
        } else {
          for (let i = 1; i <= sc.prompt.length; i++) {
            await sleep(30);
            if (cancelled) return;
            setPromptText(sc.prompt.slice(0, i));
          }
          await sleep(340);
          if (cancelled) return;
          setPhase('thinking');
          await sleep(850);
          if (cancelled) return;
          setPhase('streaming');
          for (let i = 2; i <= len; i += 2) {
            await sleep(24);
            if (cancelled) return;
            setRevealed(i);
          }
          setRevealed(len);
          setPhase('hold');
          await sleep(3000);
          if (cancelled) return;
          setFading(true);
          await sleep(320);
        }
        if (cancelled) return;
        idxRef.current += 1;
        setIdx(idxRef.current);
      }
    };

    run();
    return () => {
      cancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [reduced]);

  const scenario = PROMPT_SCENARIOS[idx % PROMPT_SCENARIOS.length];

  // Slice the reveal budget across blocks.
  let acc = 0;
  const blocks = scenario.blocks.map((b, i) => {
    const start = acc;
    const len = blockLength(b);
    acc += len;
    return { b, start, len, shown: Math.max(0, Math.min(len, revealed - start)), i };
  });

  return (
    <BentoCard
      title="Ask anything"
      description="A self-typing prompt with streamed, structured answers."
      icon={Sparkles}
      badge="AI"
      className={className}
      visualClassName="min-h-[176px] sm:min-h-0"
    >
      <div className="absolute inset-0 flex flex-col px-4 pb-1 pt-4 sm:px-5">
        {/* Prompt input */}
        <div className="flex h-10 shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-[#09070b]/90 px-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
          <Sparkles
            className="h-3.5 w-3.5 shrink-0"
            style={{ color: 'rgb(var(--accent-rgb))' }}
          />
          <div className="min-w-0 flex-1 truncate text-[12.5px] text-[#F5F2EF]">
            {promptText || <span className="text-white/35">Ask anything…</span>}
            <span className="caret" />
          </div>
          <kbd className="flex shrink-0 items-center gap-1 rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-tech text-[9px] text-white/50">
            <CornerDownLeft className="h-2.5 w-2.5" />
          </kbd>
        </div>

        {/* Streamed answer */}
        <div
          className={`mt-2.5 min-h-0 flex-1 overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 transition-opacity duration-300 ${
            fading ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {phase === 'typing' && (
            <div className="space-y-2" aria-hidden="true">
              <div className="h-2 w-2/5 rounded-full bg-white/[0.07]" />
              <div className="h-1.5 w-4/5 rounded-full bg-white/[0.05]" />
              <div className="h-1.5 w-3/5 rounded-full bg-white/[0.05]" />
            </div>
          )}

          {phase === 'thinking' && (
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-gradient-to-tr from-[rgb(var(--accent-rgb))] to-[#FBBF24]" />
              <span className="shimmer-text text-[12px]">Thinking…</span>
            </div>
          )}

          {(phase === 'streaming' || phase === 'hold') && (
            <div>
              <div className="mb-1.5 flex items-center gap-1.5 font-tech text-[9px] uppercase tracking-[0.18em] text-white/45">
                <span className="h-2 w-2 rounded-full bg-gradient-to-tr from-[rgb(var(--accent-rgb))] to-[#FBBF24]" />
                <span>Assistant</span>
                {phase === 'streaming' && (
                  <span className="ml-auto text-[rgb(var(--accent-rgb))]">streaming</span>
                )}
              </div>

              <div className="space-y-0.5">
                {blocks.map(({ b, start, shown, i }) => {
                  if (shown <= 0) return null;
                  const key = `${idx}-${i}`;

                  if (b.type === 'title') {
                    return (
                      <div key={key} className="text-[13px] font-medium text-[#F7F4F1]">
                        {b.text.slice(0, shown)}
                      </div>
                    );
                  }

                  if (b.type === 'bullet') {
                    return (
                      <div
                        key={key}
                        className="flex items-start gap-2 text-[12px] leading-[1.4] text-white/75"
                      >
                        <span
                          className="mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ background: TONE[b.tone] }}
                        />
                        <span>{b.text.slice(0, shown)}</span>
                      </div>
                    );
                  }

                  if (b.type === 'chips') {
                    let chipAcc = start;
                    return (
                      <div key={key} className="flex flex-wrap gap-1.5 pt-0.5">
                        {b.items.map((item) => {
                          const visible = revealed > chipAcc;
                          chipAcc += item.length;
                          return (
                            <span
                              key={item}
                              className={`rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-white/80 transition-opacity duration-200 ${
                                visible ? 'opacity-100' : 'opacity-0'
                              }`}
                            >
                              {item}
                            </span>
                          );
                        })}
                      </div>
                    );
                  }

                  if (b.type === 'code') {
                    return (
                      <pre
                        key={key}
                        className="whitespace-pre-wrap font-tech text-[10.5px] leading-[1.55] text-white/80"
                      >
                        {b.text.slice(0, shown)}
                      </pre>
                    );
                  }

                  return (
                    <div
                      key={key}
                      className="pt-0.5 font-tech text-[10px] text-white/45"
                    >
                      {b.text.slice(0, shown)}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </BentoCard>
  );
};
