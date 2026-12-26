import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { RotateCcw, RotateCw } from 'lucide-react';
import type { ChamberPuzzleSpec, ChamberSubmissionPayload } from '../../../../../shared/chamber/puzzleTypes';
import { computeAstrolabeStepAfterRotate } from '../../../../../shared/chamber/puzzleEvaluators';

interface Props {
  spec: ChamberPuzzleSpec;
  submitting: boolean;
  onDraftChange?: (draft: Record<string, unknown>) => void;
  onSubmit: (payload: ChamberSubmissionPayload) => void;
}

const COMPASS_LABELS = ['0° N', '45° NE', '90° E', '135° SE', '180° S', '225° SW', '270° W', '315° NW'];

export function AstrolabeRingsMechanic({ spec, submitting, onDraftChange, onSubmit }: Props) {
  const reducedMotion = Boolean(useReducedMotion());
  const rings = spec.astrolabeConfig?.rings ?? [];

  const initialSteps = {
    outer: rings.find((r) => r.ringId === 'outer')?.initialStep ?? 3,
    middle: rings.find((r) => r.ringId === 'middle')?.initialStep ?? 6,
    inner: rings.find((r) => r.ringId === 'inner')?.initialStep ?? 1,
  };

  const [steps, setSteps] = useState(initialSteps);

  const rotate = (ringId: 'outer' | 'middle' | 'inner', dir: 1 | -1) => {
    setSteps((prev) => {
      const next = computeAstrolabeStepAfterRotate(prev, ringId, dir);
      onDraftChange?.({ steps: next });
      return next;
    });
  };

  const reset = () => {
    setSteps(initialSteps);
    onDraftChange?.({ steps: initialSteps });
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        {/* Concentric Rotating SVG Astrolabe Dial */}
        <div className="md:col-span-6 rounded-2xl border border-[#D4AF6A]/30 bg-[#090407] p-4 flex flex-col items-center">
          <svg
            viewBox="0 0 280 280"
            className="w-full max-w-[260px] h-auto select-none"
            role="img"
            aria-label={`Astrolabe rings at ${COMPASS_LABELS[steps.outer]}, ${COMPASS_LABELS[steps.middle]}, ${COMPASS_LABELS[steps.inner]}`}
          >
            {/* Cardinal Ring Frame */}
            <circle cx="140" cy="140" r="126" fill="#0E060A" stroke="#D4AF6A" strokeOpacity="0.3" />
            <text x="140" y="22" textAnchor="middle" fill="#E5C47E" fontSize="10" letterSpacing="1.5">N 0°</text>
            <text x="260" y="144" textAnchor="middle" fill="#5EEAD4" fontSize="10">E 90°</text>
            <text x="140" y="270" textAnchor="middle" fill="#8E7C73" fontSize="10">S 180°</text>
            <text x="22" y="144" textAnchor="middle" fill="#8E7C73" fontSize="10">W 270°</text>

            {/* Outer Solar Ring (r=102) */}
            <motion.g
              animate={reducedMotion ? undefined : { rotate: steps.outer * 45 }}
              transition={{ duration: 0.28 }}
              style={{
                transformOrigin: '140px 140px',
                transform: reducedMotion ? `rotate(${steps.outer * 45}deg)` : undefined,
              }}
            >
              <circle cx="140" cy="140" r="100" fill="none" stroke="#E5C47E" strokeWidth="2.5" strokeDasharray="10 6" />
              <circle cx="140" cy="40" r="8" fill="#E5C47E" stroke="#080406" strokeWidth="2" />
            </motion.g>

            {/* Middle Lunar Ring (r=72) */}
            <motion.g
              animate={reducedMotion ? undefined : { rotate: steps.middle * 45 }}
              transition={{ duration: 0.28 }}
              style={{
                transformOrigin: '140px 140px',
                transform: reducedMotion ? `rotate(${steps.middle * 45}deg)` : undefined,
              }}
            >
              <circle cx="140" cy="140" r="70" fill="none" stroke="#5EEAD4" strokeWidth="2.5" strokeDasharray="7 5" />
              <polygon points="140,62 146,75 134,75" fill="#5EEAD4" />
            </motion.g>

            {/* Inner Zenith Ring (r=42) */}
            <motion.g
              animate={reducedMotion ? undefined : { rotate: steps.inner * 45 }}
              transition={{ duration: 0.28 }}
              style={{
                transformOrigin: '140px 140px',
                transform: reducedMotion ? `rotate(${steps.inner * 45}deg)` : undefined,
              }}
            >
              <circle cx="140" cy="140" r="42" fill="#180910" stroke="#F2B8C6" strokeWidth="2.2" />
              <line x1="140" y1="140" x2="140" y2="98" stroke="#FFF1CF" strokeWidth="2.4" />
              <circle cx="140" cy="98" r="5.5" fill="#F2B8C6" />
            </motion.g>
          </svg>
        </div>

        {/* Mechanical Step Controls */}
        <div className="md:col-span-6 space-y-3">
          {rings.map((ring) => {
            const curStep = steps[ring.ringId];
            return (
              <div
                key={ring.ringId}
                className="rounded-xl border border-[#D4AF6A]/28 bg-[#13070C]/92 p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-[10px] tracking-[0.16em] uppercase text-[#D4AF6A]">
                    {ring.label}
                  </p>
                  <p className="font-mono text-base text-[#F5E7CC] tabular-nums mt-0.5">
                    {COMPASS_LABELS[curStep]}
                  </p>
                  {ring.ringId === 'middle' && (
                    <p className="text-[11px] text-[#8DE2D8] mt-0.5">
                      Pinion-coupled with Inner Ring
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-label={`Rotate ${ring.label} counter-clockwise 45 degrees`}
                    onClick={() => rotate(ring.ringId, -1)}
                    className="min-h-[44px] min-w-[44px] rounded-lg border border-[#D4AF6A]/35 bg-[#0C0508] text-[#F5D896] hover:border-[#FFF1CF] flex items-center justify-center cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Rotate ${ring.label} clockwise 45 degrees`}
                    onClick={() => rotate(ring.ringId, 1)}
                    className="min-h-[44px] min-w-[44px] rounded-lg border border-[#D4AF6A]/35 bg-[#0C0508] text-[#F5D896] hover:border-[#FFF1CF] flex items-center justify-center cursor-pointer"
                  >
                    <RotateCw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={reset}
          className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#D4AF6A]/25 bg-[#100609] text-xs tracking-[0.14em] uppercase text-[#B5A399] hover:text-[#FFF1CF] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset Rings</span>
        </button>

        <button
          type="button"
          disabled={submitting}
          onClick={() => onSubmit({ mechanic: 'astrolabe-rings', steps })}
          className="min-h-[46px] px-6 py-3 rounded-xl border border-[#E5C47E] bg-gradient-to-b from-[#4B1625] to-[#260912] text-xs tracking-[0.18em] uppercase text-[#FFF3DA] hover:shadow-[0_0_24px_rgba(212,175,106,0.3)] disabled:opacity-50 cursor-pointer"
        >
          {submitting ? 'Checking Alignment…' : 'Engage Celestial Lock'}
        </button>
      </div>
    </div>
  );
}
