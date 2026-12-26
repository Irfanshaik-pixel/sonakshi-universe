import { Link, useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, Lock, Sparkles } from 'lucide-react';
import {
  buildDevPreviewChamberState,
  isDevPreviewScenario,
  WING_ATRIUM_VISUALS,
} from '../../../data/chamberAtriumMeta';
import { ChamberAtmosphere } from '../ChamberAtmosphere';
import { ChamberTopBar } from '../ChamberTopBar';
import { chamberAudio } from '../AudioController';
import { ConvergenceHallArchSvg, SealRelicSvg } from './SanctuarySvgArt';

interface SanctumChamberPreviewProps {
  kind: 'convergence' | 'final';
}

/**
 * Fail-closed sanctuary view for Convergence Hall and The Final Chamber.
 * Outside `import.meta.env.DEV` with an explicit `?preview=` inspection URL,
 * this always stays sealed with zero server-rule bypass or fake unlocks.
 */
export function SanctumChamberPreview({ kind }: SanctumChamberPreviewProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const [searchParams] = useSearchParams();
  const rawPreview = import.meta.env.DEV ? searchParams.get('preview') : null;
  const previewScenario = isDevPreviewScenario(rawPreview) ? rawPreview : null;
  const state = previewScenario ? buildDevPreviewChamberState(previewScenario) : null;

  const isAllowedDevPreview =
    import.meta.env.DEV &&
    Boolean(state) &&
    (kind === 'convergence'
      ? state!.convergenceHall.unlockStatus !== 'locked'
      : state!.finalChamber.unlockStatus !== 'locked');

  const suffix = previewScenario ? `?preview=${encodeURIComponent(previewScenario)}` : '';
  const backHref = `/secret-chamber/hub${suffix}`;
  const isConvergence = kind === 'convergence';

  return (
    <main className="min-h-[100vh] w-full relative overflow-hidden bg-[#070305] text-[#EDE0CC] flex flex-col pb-24">
      <ChamberAtmosphere intensity={0.95} />

      <ChamberTopBar
        backTo={backHref}
        backLabel="Grand Atrium"
        contextLabel={isConvergence ? 'Convergence Hall' : 'The Final Chamber'}
        progressSummary={`${state?.sealsEarnedCount ?? 0} / 5 Seals`}
      />

      <div className="relative z-10 max-w-5xl w-full mx-auto px-4 sm:px-8 pt-10 sm:pt-14 flex-1 space-y-10">
        {!isAllowedDevPreview || !state ? (
          <section className="rounded-3xl border border-[#D4AF6A]/35 bg-gradient-to-b from-[#17090F] to-[#0B0407] p-8 sm:p-12 text-center space-y-5 shadow-2xl">
            <div className="w-12 h-12 rounded-full border border-[#D4AF6A]/45 bg-[#240D15] flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5 text-[#D4AF6A]" aria-hidden="true" />
            </div>
            <h1 className="font-display text-3xl sm:text-4xl text-[#F5E7CC]">
              {isConvergence ? 'Convergence Hall' : 'The Final Chamber'}
            </h1>
            <p className="text-sm text-[#CBBBAE] max-w-lg mx-auto leading-relaxed">
              {isConvergence
                ? 'Convergence Hall remains sealed until all five Wing Seals are earned and verified.'
                : 'The Final Chamber remains veiled beyond Convergence Hall until all prior trials are verified.'}
            </p>
            <Link
              to="/secret-chamber/hub"
              onClick={() => chamberAudio.playFootstep()}
              className="min-h-[46px] inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[#D4AF6A]/55 bg-[#240B13] text-xs tracking-[0.18em] uppercase text-[#FFF1CF] hover:border-[#F5D896]"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Return to Grand Atrium</span>
            </Link>
          </section>
        ) : (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="space-y-10"
          >
            {import.meta.env.DEV && (
              <div className="rounded-xl border border-[#5EEAD4]/40 bg-[#0A1819]/92 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#B9F3EA]">
                <span>
                  <strong>Development Inspection Override:</strong> Previewing{' '}
                  {isConvergence ? 'Convergence Hall' : 'The Final Chamber'} ({previewScenario}). No real seals or progress are modified.
                </span>
                <span className="text-[10px] tracking-[0.16em] uppercase text-[#5EEAD4]">
                  Non-Authoritative
                </span>
              </div>
            )}

            {isConvergence ? (
              <section className="rounded-3xl border border-[#D4AF6A]/35 bg-gradient-to-b from-[#1B0A11] via-[#10050A] to-[#080305] px-6 sm:px-10 py-10 sm:py-14 text-center space-y-10 shadow-[0_36px_100px_rgba(0,0,0,0.92)]">
                <div className="max-w-md mx-auto">
                  <ConvergenceHallArchSvg
                    sealsEarnedCount={state.sealsEarnedCount}
                    unlocked={state.convergenceHall.unlockStatus !== 'locked'}
                    finalUnlocked={state.finalChamber.unlockStatus !== 'locked'}
                    reducedMotion={reducedMotion}
                    className="w-full h-auto"
                  />
                </div>

                <div className="space-y-3 max-w-2xl mx-auto">
                  <p className="text-xs tracking-[0.22em] uppercase text-[#D4AF6A] tabular-nums">
                    Upper Sanctum · {state.sealsEarnedCount} / 5 Seals Aligned
                  </p>
                  <h1 className="font-display text-4xl sm:text-5xl text-[#F5E7CC]">
                    Convergence Hall
                  </h1>
                  <p className="text-sm sm:text-base text-[#CEBEB2] leading-relaxed">
                    Architectural vault awaiting owner-authored Convergence synthesis sequence and server verification rules.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-5 max-w-4xl mx-auto pt-2">
                  {state.wings.map((wing) => {
                    const vis = WING_ATRIUM_VISUALS[wing.wingId];
                    return (
                      <div
                        key={wing.wingId}
                        className={`flex flex-col items-center text-center space-y-2 ${
                          wing.wingId === 5 ? 'col-span-2 sm:col-span-1' : ''
                        }`}
                      >
                        <div className={`w-20 h-20 ${wing.sealEarned && !reducedMotion ? 'animate-relic-float' : ''}`}>
                          <SealRelicSvg
                            wingId={wing.wingId}
                            earned={wing.sealEarned}
                            accentHex={vis.accentHex}
                            reducedMotion={reducedMotion}
                            className="w-full h-full"
                          />
                        </div>
                        <p className="font-display text-sm text-[#F5E7CC]">{wing.sealName}</p>
                        <p className="text-[11px] flex items-center gap-1 text-[#A9958A]">
                          {wing.sealEarned ? (
                            <>
                              <Check className="w-3 h-3 text-[#A7F3D0]" aria-hidden="true" />
                              <span className="text-[#A7F3D0]">Earned (Preview)</span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-3 h-3" aria-hidden="true" />
                              <span>Unearned</span>
                            </>
                          )}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
                  <Link
                    to={backHref}
                    onClick={() => chamberAudio.playFootstep()}
                    className="min-h-[46px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#D4AF6A]/35 text-xs tracking-[0.16em] uppercase text-[#EDE0CC] hover:border-[#F5D896]"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Return to Grand Atrium</span>
                  </Link>
                  {state.finalChamber.unlockStatus !== 'locked' && (
                    <Link
                      to={`/secret-chamber/final${suffix}`}
                      onClick={() => chamberAudio.playFootstep()}
                      className="min-h-[46px] inline-flex items-center gap-2 px-6 py-2.5 rounded-lg border border-[#E5C47E] bg-gradient-to-b from-[#4B1625] to-[#260912] text-xs tracking-[0.16em] uppercase text-[#FFF3DA] hover:border-[#FFF1CF]"
                    >
                      <span>Enter The Final Chamber</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </section>
            ) : (
              <section className="rounded-3xl border border-[#F5D896]/40 bg-gradient-to-b from-[#230B13] via-[#10050A] to-[#060204] px-6 sm:px-10 py-12 sm:py-16 text-center space-y-8 shadow-[0_36px_100px_rgba(0,0,0,0.95)]">
                <div className="w-24 h-24 rounded-full border border-[#F5D896]/55 bg-[#1C0A11] mx-auto flex items-center justify-center shadow-[0_0_50px_rgba(245,216,150,0.22)]">
                  <Sparkles className="w-9 h-9 text-[#F5D896]" aria-hidden="true" />
                </div>

                <div className="space-y-3 max-w-2xl mx-auto">
                  <p className="text-xs tracking-[0.22em] uppercase text-[#E5C47E]">
                    Innermost Sanctum · Architectural Shell
                  </p>
                  <h1 className="font-display text-4xl sm:text-5xl text-[#FFF3DA]">
                    The Final Chamber
                  </h1>
                  <p className="text-sm sm:text-base text-[#D6C7BC] leading-relaxed">
                    Innermost sanctuary placeholder awaiting final owner-authored content, ending ceremony sequence, and server-verified Convergence unlock rules.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                  <Link
                    to={`/secret-chamber/convergence${suffix}`}
                    onClick={() => chamberAudio.playFootstep()}
                    className="min-h-[46px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#D4AF6A]/35 text-xs tracking-[0.16em] uppercase text-[#EDE0CC] hover:border-[#F5D896]"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Convergence Hall</span>
                  </Link>
                  <Link
                    to={backHref}
                    onClick={() => chamberAudio.playFootstep()}
                    className="min-h-[46px] inline-flex items-center gap-2 px-6 py-2.5 rounded-lg border border-[#E5C47E] bg-gradient-to-b from-[#4B1625] to-[#260912] text-xs tracking-[0.16em] uppercase text-[#FFF3DA] hover:border-[#FFF1CF]"
                  >
                    <span>Return to Grand Atrium</span>
                  </Link>
                </div>
              </section>
            )}
          </motion.div>
        )}
      </div>
    </main>
  );
}
