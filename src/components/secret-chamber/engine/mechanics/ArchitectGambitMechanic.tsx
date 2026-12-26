import { useState } from 'react';
import { Award, Sparkles } from 'lucide-react';
import type { ChamberSubmissionPayload } from '../../../../../shared/chamber/puzzleTypes';

interface Props {
  collectedWingOneRelics: Record<string, string>;
  submitting: boolean;
  onDraftChange?: (draft: Record<string, unknown>) => void;
  onSubmit: (payload: ChamberSubmissionPayload) => void;
}

export function ArchitectGambitMechanic({
  collectedWingOneRelics,
  submitting,
  onDraftChange,
  onSubmit,
}: Props) {
  const [owlWeight, setOwlWeight] = useState(collectedWingOneRelics['1'] ?? '');
  const [matrixCenter, setMatrixCenter] = useState(collectedWingOneRelics['2'] ?? '');
  const [astrolabeDeg, setAstrolabeDeg] = useState(
    collectedWingOneRelics['3'] ? collectedWingOneRelics['3'].replace(/°/g, '') : ''
  );
  const [starCount, setStarCount] = useState(collectedWingOneRelics['4'] ?? '');
  const [circuitBits, setCircuitBits] = useState(collectedWingOneRelics['5'] ?? '');
  const [cipherWord, setCipherWord] = useState(collectedWingOneRelics['6'] ?? '');

  const hasAllSix = [1, 2, 3, 4, 5, 6].every((n) => Boolean(collectedWingOneRelics[String(n)]));

  const syncRelics = () => {
    const next = {
      owlWeight: collectedWingOneRelics['1'] ?? owlWeight,
      matrixCenter: collectedWingOneRelics['2'] ?? matrixCenter,
      astrolabeDeg: collectedWingOneRelics['3']?.replace(/°/g, '') ?? astrolabeDeg,
      starCount: collectedWingOneRelics['4'] ?? starCount,
      circuitBits: collectedWingOneRelics['5'] ?? circuitBits,
      cipherWord: collectedWingOneRelics['6'] ?? cipherWord,
    };
    setOwlWeight(next.owlWeight);
    setMatrixCenter(next.matrixCenter);
    setAstrolabeDeg(next.astrolabeDeg);
    setStarCount(next.starCount);
    setCircuitBits(next.circuitBits);
    setCipherWord(next.cipherWord);
    onDraftChange?.(next);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#D4AF6A]/35 bg-[#0D050A] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4AF6A]/18 pb-3">
          <div>
            <p className="text-[11px] tracking-[0.18em] uppercase text-[#5EEAD4]">
              Grand Synthesis Pedestal · Trials I-01 through I-06
            </p>
            <p className="text-xs text-[#BDA99E] mt-0.5">
              Socket each discovery gathered from the six preceding chambers. Inspect the two Archive Plinths above if you need a refresher.
            </p>
          </div>
          {hasAllSix && (
            <button
              type="button"
              onClick={syncRelics}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#5EEAD4]/45 bg-[#0B2022] text-xs tracking-[0.12em] uppercase text-[#B9F3EA] hover:border-[#5EEAD4] cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Insert Archive Relics</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <label className="block space-y-1.5">
            <span className="text-[11px] tracking-[0.14em] uppercase text-[#D4AF6A]">
              I-01 · Owl Weight (stones)
            </span>
            <input
              type="number"
              min={1}
              max={9}
              value={owlWeight}
              onChange={(e) => setOwlWeight(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#D4AF6A]/30 bg-[#080306] px-3.5 py-2 font-mono text-sm text-[#FFF1CF] tabular-nums focus:outline-none focus:border-[#5EEAD4]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-[11px] tracking-[0.14em] uppercase text-[#D4AF6A]">
              I-02 · Matrix Center
            </span>
            <input
              type="number"
              min={1}
              max={9}
              value={matrixCenter}
              onChange={(e) => setMatrixCenter(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#D4AF6A]/30 bg-[#080306] px-3.5 py-2 font-mono text-sm text-[#FFF1CF] tabular-nums focus:outline-none focus:border-[#5EEAD4]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-[11px] tracking-[0.14em] uppercase text-[#D4AF6A]">
              I-03 · Crescent Azimuth (°)
            </span>
            <input
              type="number"
              min={0}
              max={315}
              step={45}
              value={astrolabeDeg}
              onChange={(e) => setAstrolabeDeg(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#D4AF6A]/30 bg-[#080306] px-3.5 py-2 font-mono text-sm text-[#FFF1CF] tabular-nums focus:outline-none focus:border-[#5EEAD4]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-[11px] tracking-[0.14em] uppercase text-[#D4AF6A]">
              I-04 · Master Star Count
            </span>
            <input
              type="number"
              min={1}
              max={12}
              value={starCount}
              onChange={(e) => setStarCount(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#D4AF6A]/30 bg-[#080306] px-3.5 py-2 font-mono text-sm text-[#FFF1CF] tabular-nums focus:outline-none focus:border-[#5EEAD4]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-[11px] tracking-[0.14em] uppercase text-[#D4AF6A]">
              I-05 · Circuit Mask (4 bits)
            </span>
            <input
              type="text"
              maxLength={4}
              value={circuitBits}
              onChange={(e) => setCircuitBits(e.target.value.trim())}
              placeholder="e.g. 0000"
              className="w-full min-h-[44px] rounded-xl border border-[#D4AF6A]/30 bg-[#080306] px-3.5 py-2 font-mono text-sm text-[#FFF1CF] tabular-nums focus:outline-none focus:border-[#5EEAD4]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-[11px] tracking-[0.14em] uppercase text-[#D4AF6A]">
              I-06 · Decoded Seal Word
            </span>
            <input
              type="text"
              maxLength={10}
              value={cipherWord}
              onChange={(e) => setCipherWord(e.target.value.toUpperCase())}
              placeholder="5 letters"
              className="w-full min-h-[44px] rounded-xl border border-[#D4AF6A]/30 bg-[#080306] px-3.5 py-2 font-mono text-sm text-[#FFF1CF] tracking-[0.16em] focus:outline-none focus:border-[#5EEAD4]"
            />
          </label>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={submitting}
          onClick={() =>
            onSubmit({
              mechanic: 'architect-gambit',
              owlWeight: Number(owlWeight),
              matrixCenter: Number(matrixCenter),
              astrolabeDeg: Number(astrolabeDeg),
              starCount: Number(starCount),
              circuitBits,
              cipherWord,
            })
          }
          className="min-h-[48px] inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[#E5C47E] bg-gradient-to-b from-[#4B1625] to-[#260912] text-xs tracking-[0.18em] uppercase text-[#FFF3DA] hover:shadow-[0_0_24px_rgba(212,175,106,0.35)] disabled:opacity-50 cursor-pointer"
        >
          <Award className="w-4 h-4 text-[#F5D896]" aria-hidden="true" />
          <span>{submitting ? 'Synthesizing Codex…' : 'Awaken Seal of Lucid Logic'}</span>
        </button>
      </div>
    </div>
  );
}
