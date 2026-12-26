import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Award, CheckCircle2, Sparkles } from 'lucide-react';

interface TrialCompletionOverlayProps {
  open: boolean;
  levelCode: string;
  levelTitle: string;
  reflection: string;
  insight?: string;
  sealAwarded?: string;
  isSimulationMode: boolean;
  hasNextLevel: boolean;
  onProceedNext: () => void;
  onReturnToWing: () => void;
  onClose: () => void;
}

export function TrialCompletionOverlay({
  open,
  levelCode,
  levelTitle,
  reflection,
  insight,
  sealAwarded,
  isSimulationMode,
  hasNextLevel,
  onProceedNext,
  onReturnToWing,
  onClose,
}: TrialCompletionOverlayProps) {
  const reducedMotion = Boolean(useReducedMotion());

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${levelTitle} Completed`}
      className="fixed inset-0 z-50 bg-black/82 backdrop-blur-md flex items-center justify-center p-4"
    >
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.35 }}
        className="max-w-lg w-full rounded-3xl border border-[#E5C47E]/55 bg-gradient-to-b from-[#230B14] to-[#0B0407] p-6 sm:p-8 shadow-[0_36px_90px_rgba(0,0,0,0.95)] space-y-5 text-center"
      >
        <div className="w-16 h-16 rounded-full border border-[#5EEAD4]/55 bg-[#0A1E1F] flex items-center justify-center mx-auto">
          {sealAwarded ? (
            <Award className="w-8 h-8 text-[#F5D896]" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="w-8 h-8 text-[#5EEAD4]" aria-hidden="true" />
          )}
        </div>

        <div className="space-y-1.5">
          <p className="text-[11px] tracking-[0.22em] uppercase text-[#5EEAD4]">
            {sealAwarded
              ? `Wing Seal ${isSimulationMode ? 'Simulated' : 'Awakened'} · ${sealAwarded}`
              : `Trial ${levelCode} Unsealed`}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl text-[#FFF1CF]">{levelTitle}</h2>
        </div>

        <p className="text-sm text-[#DFCFC5] leading-relaxed">{reflection}</p>

        {insight && (
          <div className="rounded-xl border border-[#D4AF6A]/25 bg-[#12060A] p-3.5 text-xs text-[#CBBBAE] leading-relaxed text-left">
            <div className="flex items-center gap-1.5 text-[#D4AF6A] uppercase tracking-[0.14em] text-[10px] mb-1">
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              <span>Your Path Insight</span>
            </div>
            {insight}
          </div>
        )}

        {isSimulationMode && (
          <p className="text-[11px] text-[#8DE2D8] bg-[#091819] border border-[#5EEAD4]/30 rounded-lg px-3 py-2">
            Development Simulation Mode: verified in-memory only. Permanent Seals require live PostgreSQL once approved.
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          {hasNextLevel ? (
            <button
              type="button"
              onClick={onProceedNext}
              className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-[#E5C47E] bg-gradient-to-b from-[#4B1625] to-[#260912] text-xs tracking-[0.16em] uppercase text-[#FFF3DA] cursor-pointer"
            >
              <span>Next Trial</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onReturnToWing}
              className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-[#E5C47E] bg-gradient-to-b from-[#4B1625] to-[#260912] text-xs tracking-[0.16em] uppercase text-[#FFF3DA] cursor-pointer"
            >
              <span>Return to Wing</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] px-4 py-3 rounded-xl border border-[#D4AF6A]/30 bg-[#12060A] text-xs tracking-[0.14em] uppercase text-[#CBBBAE] hover:text-[#FFF1CF] cursor-pointer"
          >
            Stay in Room
          </button>
        </div>
      </motion.div>
    </div>
  );
}
