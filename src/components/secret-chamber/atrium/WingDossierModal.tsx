import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Check, Lock, X } from 'lucide-react';
import type { ChamberWingState } from '../../../data/chamberStructure';
import {
  canEnterWingPortal,
  contentReadinessLabel,
  unlockStatusLabel,
  WING_ATRIUM_VISUALS,
} from '../../../data/chamberAtriumMeta';
import { SealRelicSvg } from './SanctuarySvgArt';

export type DossierTarget =
  | { kind: 'wing'; wing: ChamberWingState }
  | { kind: 'convergence'; sealsEarnedCount: number; unlocked: boolean }
  | { kind: 'final'; unlocked: boolean };

interface WingDossierModalProps {
  target: DossierTarget | null;
  sealsEarnedCount: number;
  onClose: () => void;
  onEnterWing: (wing: ChamberWingState) => void;
  onEnterSanctum?: (kind: 'convergence' | 'final') => void;
}

/**
 * Spacious progressive-disclosure Sanctuary Dossier revealed only when a visitor
 * selects a Wing portal, Seal pedestal, Convergence Hall, or the Final Chamber.
 */
export function WingDossierModal({
  target,
  sealsEarnedCount,
  onClose,
  onEnterWing,
  onEnterSanctum,
}: WingDossierModalProps) {
  const reducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    if (!target) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, target]);

  return (
    <AnimatePresence>
      {target && (
        <motion.div
          key="dossier-backdrop"
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/72 backdrop-blur-sm sm:p-6"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={
            target.kind === 'wing'
              ? target.wing.title
              : target.kind === 'convergence'
                ? 'Convergence Hall'
                : 'The Final Chamber'
          }
        >
          <motion.div
            key="dossier-panel"
            initial={reducedMotion ? false : { opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: 12, scale: 0.99 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl border border-[#D4AF6A]/35 bg-gradient-to-b from-[#1A0910] via-[#11050A] to-[#080305] px-6 sm:px-9 py-7 sm:py-8 shadow-[0_32px_90px_rgba(0,0,0,0.92)] text-[#EDE0CC] max-h-[88vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close details"
              className="absolute top-5 right-5 min-h-[40px] min-w-[40px] rounded-full flex items-center justify-center text-[#BCA99A] hover:text-[#FFF3DA] transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-[#E5C47E]"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            {target.kind === 'wing' && (() => {
              const { wing } = target;
              const vis = WING_ATRIUM_VISUALS[wing.wingId];
              const unlocked = canEnterWingPortal(wing);
              const cleanTitle = wing.title.replace(/^Wing [IVX]+ — /, '');
              const firstFourEarned = Math.min(4, sealsEarnedCount);

              return (
                <div className="space-y-6">
                  <div className="flex items-start gap-4 pr-10">
                    <div className="shrink-0 w-16 h-16">
                      <SealRelicSvg
                        wingId={wing.wingId}
                        earned={wing.sealEarned}
                        accentHex={vis.accentHex}
                        reducedMotion={reducedMotion}
                        className="w-full h-full"
                      />
                    </div>
                    <div className="space-y-1 min-w-0">
                      <p className="text-xs tracking-[0.16em] text-[#BCA99A] flex flex-wrap items-center gap-x-2">
                        <span style={{ color: unlocked ? vis.accentHex : '#A8948A' }}>
                          Wing {wing.roman}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{wing.levelCount} Trials</span>
                      </p>
                      <h2 className="font-display text-3xl text-[#F5E7CC] leading-tight text-balance">
                        {cleanTitle}
                      </h2>
                    </div>
                  </div>

                  <p className="text-sm sm:text-[15px] text-[#CEBEB2] leading-relaxed">
                    {wing.subtitle}
                  </p>

                  <dl className="divide-y divide-[#D4AF6A]/14 border-y border-[#D4AF6A]/14 text-sm">
                    <div className="py-3 flex items-center justify-between gap-4">
                      <dt className="text-[#A9958A]">Progress</dt>
                      <dd className="tabular-nums text-[#F5E7CC]">
                        {wing.completedLevelsCount} / {wing.levelCount} completed
                      </dd>
                    </div>
                    <div className="py-3 flex items-center justify-between gap-4">
                      <dt className="text-[#A9958A]">Access</dt>
                      <dd className={unlocked ? 'text-[#F5D896]' : 'text-[#BCA99A]'}>
                        {unlockStatusLabel(wing.unlockStatus)}
                      </dd>
                    </div>
                    <div className="py-3 flex items-center justify-between gap-4">
                      <dt className="text-[#A9958A]">Relic Seal</dt>
                      <dd className="inline-flex items-center gap-1.5 text-[#F5E7CC] text-right">
                        {wing.sealEarned ? (
                          <Check className="w-3.5 h-3.5 text-[#A7F3D0] shrink-0" aria-hidden="true" />
                        ) : (
                          <Lock className="w-3.5 h-3.5 text-[#9A857B] shrink-0" aria-hidden="true" />
                        )}
                        <span>{wing.sealName}</span>
                      </dd>
                    </div>
                    {wing.contentReadiness !== 'published' && (
                      <div className="py-3 flex items-center justify-between gap-4">
                        <dt className="text-[#A9958A]">Availability</dt>
                        <dd className="text-[#DFB67E] text-right">
                          {contentReadinessLabel(wing.contentReadiness)}
                        </dd>
                      </div>
                    )}
                  </dl>

                  {!unlocked && (
                    <p className="text-sm text-[#CEBEB2] leading-relaxed">
                      {wing.wingId === 5
                        ? `The Chronicle of Us remains sealed until all four Seals from Wings I–IV are earned (${firstFourEarned} / 4 earned).`
                        : 'This entrance opens once The Codex of Entry is completed at the Threshold.'}
                    </p>
                  )}

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                    {unlocked ? (
                      <button
                        type="button"
                        onClick={() => onEnterWing(wing)}
                        className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg border border-[#E5C47E] bg-gradient-to-b from-[#4B1625] to-[#260912] text-sm font-medium tracking-[0.06em] text-[#FFF3DA] hover:border-[#FFF1CF] transition-colors cursor-pointer"
                      >
                        <span>Enter Wing</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg border border-[#D4AF6A]/22 bg-[#12070B] text-sm tracking-[0.05em] text-[#9A857B] cursor-not-allowed"
                      >
                        <Lock className="w-4 h-4" aria-hidden="true" />
                        <span>{wing.wingId === 5 ? `Locked (${firstFourEarned} / 4 Seals)` : 'Locked'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={onClose}
                      className="min-h-[48px] px-5 py-3 text-sm text-[#CBBBAE] hover:text-[#FFF3DA] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Close
                    </button>
                  </div>
                </div>
              );
            })()}

            {target.kind === 'convergence' && (
              <div className="space-y-5 pr-6">
                <p className="text-xs tracking-[0.16em] text-[#BCA99A]">
                  Upper Sanctum · <span className="tabular-nums">{target.sealsEarnedCount} / 5 Seals Aligned</span>
                </p>
                <h2 className="font-display text-3xl text-[#F5E7CC] leading-tight">
                  Convergence Hall
                </h2>
                <p className="text-sm sm:text-[15px] text-[#CEBEB2] leading-relaxed">
                  {target.unlocked
                    ? 'All five Wing Seals now answer the central vault. Convergence Hall stands illuminated and awaits its final unveiling.'
                    : `Five concentric rings crown the Atrium above the colonnade. Convergence Hall unseals only once all five Wing Seals are earned (${target.sealsEarnedCount} / 5 earned).`}
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  {target.unlocked && onEnterSanctum && (
                    <button
                      type="button"
                      onClick={() => onEnterSanctum('convergence')}
                      className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#E5C47E] bg-gradient-to-b from-[#4B1625] to-[#260912] text-sm text-[#FFF3DA] hover:border-[#FFF1CF] transition-colors cursor-pointer"
                    >
                      <span>Enter Convergence Hall</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[44px] px-5 py-2.5 rounded-lg border border-[#D4AF6A]/35 text-sm text-[#F5E7CC] hover:border-[#F5D896] transition-colors cursor-pointer"
                  >
                    Return to Atrium
                  </button>
                </div>
              </div>
            )}

            {target.kind === 'final' && (
              <div className="space-y-5 pr-6">
                <p className="text-xs tracking-[0.16em] text-[#BCA99A]">
                  Innermost Sanctum
                </p>
                <h2 className="font-display text-3xl text-[#F5E7CC] leading-tight">
                  The Final Chamber
                </h2>
                <p className="text-sm sm:text-[15px] text-[#CEBEB2] leading-relaxed">
                  {target.unlocked
                    ? 'The seals of Convergence have yielded. The threshold of The Final Chamber stands ready.'
                    : 'Veiled beyond the arches of Convergence Hall, The Final Chamber remains sealed until all prior trials and Convergence verification are completed.'}
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  {target.unlocked && onEnterSanctum && (
                    <button
                      type="button"
                      onClick={() => onEnterSanctum('final')}
                      className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#E5C47E] bg-gradient-to-b from-[#4B1625] to-[#260912] text-sm text-[#FFF3DA] hover:border-[#FFF1CF] transition-colors cursor-pointer"
                    >
                      <span>Enter Final Chamber</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[44px] px-5 py-2.5 rounded-lg border border-[#D4AF6A]/35 text-sm text-[#F5E7CC] hover:border-[#F5D896] transition-colors cursor-pointer"
                  >
                    Return to Atrium
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
