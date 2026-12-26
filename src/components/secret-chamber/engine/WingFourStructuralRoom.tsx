import { Clock, Lock, ShieldAlert, Sparkles } from 'lucide-react';
import type { ChamberPuzzleSpec } from '../../../../shared/chamber/puzzleTypes';

interface Props {
  spec: ChamberPuzzleSpec;
}

/**
 * Architectural & Interaction Readiness Frame for Wing IV — The Irfan Trials.
 * Accessible from the Grand Atrium immediately after Threshold acceptance,
 * while strictly withholding completion and Seal awards until Irfan supplies
 * and approves exact personal content.
 */
export function WingFourStructuralRoom({ spec }: Props) {
  const frame = spec.wingFourFrame;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#E5C47E]/45 bg-gradient-to-b from-[#1D0D11] to-[#0B0407] p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4AF6A]/20 pb-4">
          <div className="space-y-1">
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#5EEAD4] flex items-center gap-2">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Content Readiness · awaiting_owner_content</span>
            </p>
            <h3 className="font-display text-2xl text-[#FFF1CF]">
              {frame?.mechanismPreviewTitle ?? 'Structural Interaction Receptacle'}
            </h3>
          </div>

          <span className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] uppercase text-[#F5D896] border border-[#D4AF6A]/35 bg-[#13070B] px-3 py-1.5 rounded-lg">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Seal Guarded</span>
          </span>
        </div>

        <p className="text-sm text-[#DFCFC5] leading-relaxed">
          {frame?.mechanismPreviewDescription}
        </p>

        {/* Structural Interaction Preview Sockets (Zero Invented Personal Facts) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[1, 2, 3].map((slotIdx) => (
            <div
              key={slotIdx}
              className="rounded-xl border border-dashed border-[#D4AF6A]/35 bg-[#0D0508] p-4 space-y-1.5"
            >
              <div className="flex items-center justify-between text-[10px] tracking-[0.16em] uppercase text-[#9E8B80]">
                <span>Slot {spec.code}·{slotIdx}</span>
                <Sparkles className="w-3 h-3 text-[#D4AF6A]" aria-hidden="true" />
              </div>
              <p className="text-xs font-medium text-[#E8DACB]">
                Unpublished Personal Prompt Slot
              </p>
              <p className="text-[11px] text-[#8E7C73] leading-relaxed">
                Reserved for verified {spec.title.toLowerCase()} authored by Irfan.
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-[#D4AF6A]/25 bg-[#12070B] p-4 flex items-start gap-3 text-xs text-[#CBBBAE]">
          <ShieldAlert className="w-4 h-4 text-[#E5C47E] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p className="text-[#F5D896] font-medium">
              Zero Invented Personal Facts · Owner Approval Required
            </p>
            <p className="leading-relaxed">
              Architecture: {frame?.structuralPattern}. Target subject:{' '}
              {frame?.ownerPromptSlotSummary}. Incomplete personal chambers never grant progress
              or Seals.
            </p>
          </div>
        </div>

        {import.meta.env.DEV && (
          <div className="rounded-xl border border-[#5EEAD4]/35 bg-[#081718] p-4 text-xs text-[#B9F3EA] space-y-1">
            <p className="text-[10px] tracking-[0.16em] uppercase text-[#5EEAD4]">
              DEV Readiness Note (Stripped in Production)
            </p>
            <p className="leading-relaxed">
              Ready to bind server-side `chamber_secret_keys` rows for {spec.puzzleId} once Irfan supplies exact prompts and canonical answers during Phase 6.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
