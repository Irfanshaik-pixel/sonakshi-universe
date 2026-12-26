import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { RotateCcw, Scale } from 'lucide-react';
import type { ChamberPuzzleSpec, ChamberSubmissionPayload } from '../../../../../shared/chamber/puzzleTypes';

interface Props {
  spec: ChamberPuzzleSpec;
  submitting: boolean;
  onDraftChange?: (draft: Record<string, unknown>) => void;
  onSubmit: (payload: ChamberSubmissionPayload) => void;
}

export function LogicScaleMechanic({ spec, submitting, onDraftChange, onSubmit }: Props) {
  const reducedMotion = Boolean(useReducedMotion());
  const artifacts = spec.scaleConfig?.artifacts ?? [];

  const [weights, setWeights] = useState<Record<string, number>>({
    prism: 1,
    vial: 2,
    key: 4,
    owl: 3,
  });

  // Experimental pan allocation: 'left' | 'right' | 'shelf'
  const [pans, setPans] = useState<Record<string, 'left' | 'right' | 'shelf'>>({
    owl: 'left',
    prism: 'left',
    vial: 'right',
    key: 'right',
  });

  const leftSum = artifacts
    .filter((a) => pans[a.id] === 'left')
    .reduce((acc, a) => acc + (weights[a.id] ?? 0), 0);
  const rightSum = artifacts
    .filter((a) => pans[a.id] === 'right')
    .reduce((acc, a) => acc + (weights[a.id] ?? 0), 0);

  const delta = rightSum - leftSum;
  const tiltDeg = Math.max(-14, Math.min(14, delta * 3.5));
  const balanced = leftSum > 0 && leftSum === rightSum;

  const setRelicWeight = (id: string, val: number) => {
    const next = { ...weights, [id]: val };
    setWeights(next);
    onDraftChange?.({ weights: next });
  };

  const cyclePan = (id: string) => {
    const order: Array<'left' | 'right' | 'shelf'> = ['left', 'right', 'shelf'];
    const cur = pans[id] ?? 'shelf';
    const next = order[(order.indexOf(cur) + 1) % order.length];
    setPans((p) => ({ ...p, [id]: next }));
  };

  return (
    <div className="space-y-6">
      {/* Live Visual Balance Beam Workbench */}
      <div className="rounded-2xl border border-[#D4AF6A]/28 bg-[#0C0508] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#D4AF6A]">
            <Scale className="w-4 h-4" aria-hidden="true" />
            <span>Test Weighing Beam (Click relics below to swap pans)</span>
          </div>
          <span
            className={`text-xs font-mono tabular-nums ${
              balanced ? 'text-[#5EEAD4]' : 'text-[#E5C47E]'
            }`}
          >
            Left: {leftSum} st · Right: {rightSum} st ({balanced ? 'LEVEL' : delta > 0 ? 'Right Heavy' : 'Left Heavy'})
          </span>
        </div>

        <div className="py-4 flex flex-col items-center">
          <motion.div
            animate={reducedMotion ? undefined : { rotate: tiltDeg }}
            transition={{ type: 'spring', stiffness: 120, damping: 14 }}
            style={{ transform: reducedMotion ? `rotate(${tiltDeg}deg)` : undefined }}
            className="w-full max-w-md flex items-center justify-between border-b-4 border-[#D4AF6A] pb-3 px-2"
          >
            <div className="w-[42%] rounded-xl border border-[#D4AF6A]/35 bg-[#190A0F] p-2.5 text-center min-h-[60px]">
              <p className="text-[10px] tracking-[0.16em] uppercase text-[#9E8B80]">Left Pan</p>
              <p className="text-xs text-[#F5E7CC] mt-1">
                {artifacts
                  .filter((a) => pans[a.id] === 'left')
                  .map((a) => a.name.split(' ')[1])
                  .join(' + ') || 'Empty'}
              </p>
            </div>

            <div className="w-4 h-4 rounded-full bg-[#5EEAD4] border-2 border-[#080406] shrink-0" />

            <div className="w-[42%] rounded-xl border border-[#D4AF6A]/35 bg-[#190A0F] p-2.5 text-center min-h-[60px]">
              <p className="text-[10px] tracking-[0.16em] uppercase text-[#9E8B80]">Right Pan</p>
              <p className="text-xs text-[#F5E7CC] mt-1">
                {artifacts
                  .filter((a) => pans[a.id] === 'right')
                  .map((a) => a.name.split(' ')[1])
                  .join(' + ') || 'Empty'}
              </p>
            </div>
          </motion.div>
          <div className="w-3 h-7 bg-[#8C6D3F] rounded-b-sm" />
        </div>
      </div>

      {/* Relic Weight & Pan Assignment Ledger */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {artifacts.map((art) => {
          const curWeight = weights[art.id] ?? 1;
          const curPan = pans[art.id] ?? 'shelf';
          return (
            <div
              key={art.id}
              className="rounded-xl border border-[#D4AF6A]/30 bg-[#14070C]/90 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-lg text-[#F5E7CC]">
                  <span className="text-[#D4AF6A] mr-2">{art.symbol}</span>
                  {art.name}
                </span>
                <button
                  type="button"
                  onClick={() => cyclePan(art.id)}
                  className="min-h-[34px] px-2.5 py-1 rounded-md border border-[#5EEAD4]/35 bg-[#09181A] text-[10px] tracking-[0.14em] uppercase text-[#B9F3EA] hover:border-[#5EEAD4] cursor-pointer"
                >
                  Pan: {curPan}
                </button>
              </div>

              <div className="flex items-center gap-2" role="group" aria-label={`Assign stone weight for ${art.name}`}>
                {[1, 2, 3, 4].map((val) => {
                  const active = curWeight === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setRelicWeight(art.id, val)}
                      aria-pressed={active}
                      className={`flex-1 min-h-[42px] rounded-lg border text-xs font-mono tabular-nums transition-colors cursor-pointer ${
                        active
                          ? 'border-[#FFF1CF] bg-[#3B1320] text-[#FFF1CF]'
                          : 'border-[#D4AF6A]/25 bg-[#0B0407] text-[#B5A399] hover:border-[#D4AF6A]'
                      }`}
                    >
                      {val} st
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={() => setWeights({ prism: 1, vial: 2, key: 4, owl: 3 })}
          className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#D4AF6A]/25 bg-[#100609] text-xs tracking-[0.14em] uppercase text-[#B5A399] hover:text-[#FFF1CF] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset Ledger</span>
        </button>

        <button
          type="button"
          disabled={submitting}
          onClick={() => onSubmit({ mechanic: 'logic-scale', weights })}
          className="min-h-[46px] px-6 py-3 rounded-xl border border-[#E5C47E] bg-gradient-to-b from-[#4B1625] to-[#260912] text-xs tracking-[0.18em] uppercase text-[#FFF3DA] hover:shadow-[0_0_24px_rgba(212,175,106,0.3)] disabled:opacity-50 cursor-pointer"
        >
          {submitting ? 'Verifying Equilibrium…' : 'Lock Calibration Weights'}
        </button>
      </div>
    </div>
  );
}
