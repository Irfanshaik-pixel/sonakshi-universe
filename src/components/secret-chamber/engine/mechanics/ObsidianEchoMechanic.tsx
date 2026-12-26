import { useEffect, useRef, useState } from 'react';
import { Sparkles, Trash2 } from 'lucide-react';
import type { ChamberPuzzleSpec, ChamberSubmissionPayload } from '../../../../../shared/chamber/puzzleTypes';

interface Props {
  spec: ChamberPuzzleSpec;
  submitting: boolean;
  onDraftChange?: (draft: Record<string, unknown>) => void;
  onSubmit: (payload: ChamberSubmissionPayload) => void;
}

export function ObsidianEchoMechanic({ spec, submitting, onDraftChange, onSubmit }: Props) {
  const pillars = spec.echoesConfig?.pillars ?? [];
  const targetSeq = spec.echoesConfig?.sequenceToObserve ?? [];
  const discrepancyOpts = spec.echoesConfig?.discrepancyOptions ?? [];

  const [litPillarId, setLitPillarId] = useState<string | null>(null);
  const [playingBack, setPlayingBack] = useState(false);
  const [observedCount, setObservedCount] = useState(0);
  const [recordedSeq, setRecordedSeq] = useState<string[]>([]);
  const [discrepancies, setDiscrepancies] = useState<string[]>([]);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const playLanternPulse = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setPlayingBack(true);
    setLitPillarId(null);

    targetSeq.forEach((id, idx) => {
      const tOn = window.setTimeout(() => {
        setLitPillarId(id);
        setObservedCount(idx + 1);
      }, idx * 780);
      const tOff = window.setTimeout(() => {
        setLitPillarId(null);
      }, idx * 780 + 520);
      timersRef.current.push(tOn, tOff);
    });

    const tDone = window.setTimeout(() => {
      setPlayingBack(false);
      setLitPillarId(null);
    }, targetSeq.length * 780 + 120);
    timersRef.current.push(tDone);
  };

  const tapPillar = (id: string) => {
    if (playingBack) return;
    setRecordedSeq((prev) => {
      if (prev.length >= targetSeq.length) return prev;
      const next = [...prev, id];
      onDraftChange?.({ sequence: next, discrepancies });
      return next;
    });
  };

  const toggleDiscrepancy = (id: string) => {
    setDiscrepancies((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length >= 2
          ? [prev[1], id]
          : [...prev, id];
      onDraftChange?.({ sequence: recordedSeq, discrepancies: next });
      return next;
    });
  };

  return (
    <div className="space-y-6">
      {/* Part A: Mirror Pillar Sequence Observation */}
      <div className="rounded-2xl border border-[#D4AF6A]/30 bg-[#0B060D] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] tracking-[0.18em] uppercase text-[#5EEAD4]">
              Part I · Mirror Lantern Sequence ({recordedSeq.length}/{targetSeq.length})
            </p>
            <p className="text-xs text-[#BDA99E] mt-0.5">
              Illuminate the obsidian pillars to watch the 5-step sequence, then echo it back below.
            </p>
          </div>

          <button
            type="button"
            disabled={playingBack}
            onClick={playLanternPulse}
            className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#5EEAD4]/45 bg-[#0A1E20] text-xs tracking-[0.14em] uppercase text-[#D2FBF4] hover:border-[#5EEAD4] disabled:opacity-60 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {playingBack
                ? `Observing Step ${observedCount}/${targetSeq.length}…`
                : 'Illuminate Mirror Sequence'}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {pillars.map((p) => {
            const isLit = litPillarId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                disabled={playingBack}
                onClick={() => tapPillar(p.id)}
                className={`min-h-[82px] rounded-xl border p-3 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  isLit
                    ? 'border-[#5EEAD4] bg-[#133A3E] text-[#E6FFFA] shadow-[0_0_24px_rgba(94,234,212,0.38)]'
                    : 'border-[#D4AF6A]/28 bg-[#140A16] text-[#E8DACB] hover:border-[#D4AF6A]/65'
                }`}
              >
                <span className="text-xl" aria-hidden="true">{p.motif}</span>
                <span className="text-xs text-center">{p.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D4AF6A]/18 bg-[#070408] px-3.5 py-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-1.5 text-[#DFCFC5]">
            <span className="text-[#8E7C73] mr-1">Recorded Echo:</span>
            {recordedSeq.length === 0 ? (
              <span className="italic text-[#7D6C63]">Tap 5 pillars in order…</span>
            ) : (
              recordedSeq.map((id, i) => (
                <span key={`${id}-${i}`} className="px-2 py-0.5 rounded bg-[#1A0D1B] border border-[#D4AF6A]/25 text-[#F5D896]">
                  {i + 1}. {pillars.find((p) => p.id === id)?.label.split(' · ')[0] ?? id}
                </span>
              ))
            )}
          </div>
          {recordedSeq.length > 0 && (
            <button
              type="button"
              onClick={() => setRecordedSeq([])}
              className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.12em] text-[#B5A399] hover:text-[#FFF1CF] cursor-pointer"
            >
              <Trash2 className="w-3 h-3" aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Part B: Mirror Relief Discrepancy Identification */}
      <div className="rounded-2xl border border-[#D4AF6A]/30 bg-[#0B060D] p-5 space-y-3">
        <div>
          <p className="text-[11px] tracking-[0.18em] uppercase text-[#D4AF6A]">
            Part II · Dual-Mirror Discrepancies ({discrepancies.length}/2 Selected)
          </p>
          <p className="text-xs text-[#BDA99E] mt-0.5">
            Compare the West Blueprint and East Reflection inspected above. Mark the two actual alterations.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {discrepancyOpts.map((opt) => {
            const active = discrepancies.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleDiscrepancy(opt.id)}
                className={`min-h-[68px] text-left rounded-xl border p-3.5 transition-colors cursor-pointer space-y-1 ${
                  active
                    ? 'border-[#5EEAD4] bg-[#0D2325] text-[#E6FFFA]'
                    : 'border-[#D4AF6A]/25 bg-[#120912] text-[#DFCFC5] hover:border-[#D4AF6A]/60'
                }`}
              >
                <p className="text-xs font-medium text-[#FFF1CF]">{opt.label}</p>
                <p className="text-[11px] text-[#B5A399] leading-relaxed">{opt.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={submitting}
          onClick={() =>
            onSubmit({
              mechanic: 'obsidian-echoes',
              sequence: recordedSeq,
              discrepancies,
            })
          }
          className="min-h-[46px] px-6 py-3 rounded-xl border border-[#E5C47E] bg-gradient-to-b from-[#4B1625] to-[#260912] text-xs tracking-[0.18em] uppercase text-[#FFF3DA] hover:shadow-[0_0_24px_rgba(212,175,106,0.3)] disabled:opacity-50 cursor-pointer"
        >
          {submitting ? 'Verifying Mirrors…' : 'Confirm Echoes & Relief'}
        </button>
      </div>
    </div>
  );
}
