import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import type { ChamberServerState, ChamberWingState } from '../../data/chamberStructure';
import {
  buildDevPreviewChamberState,
  DEV_PREVIEW_SCENARIOS,
  isDevPreviewScenario,
  shouldTriggerWingFiveCinematic,
} from '../../data/chamberAtriumMeta';
import {
  fetchChamberServerState,
  notifyWingFiveCinematicSeen,
} from '../../lib/chamberApi';
import { ChamberAtmosphere } from './ChamberAtmosphere';
import { ChamberTopBar } from './ChamberTopBar';
import { AtriumArchitectureScene } from './atrium/AtriumArchitectureScene';
import { ChamberFloorMap } from './atrium/ChamberFloorMap';
import { SealPedestalTracker } from './atrium/SealPedestalTracker';
import { WingFiveUnlockCinematic } from './atrium/WingFiveUnlockCinematic';
import { WingDossierModal, type DossierTarget } from './atrium/WingDossierModal';
import { chamberAudio } from './AudioController';
import { useOptionalChamberCompanions } from './companions/ChamberCompanionContext';

type AtriumViewpoint = 'panoramic' | 'seals' | 'floor-map';

export function ChamberHub() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const reducedMotion = Boolean(useReducedMotion());
  const companions = useOptionalChamberCompanions();
  const arrivalWalkTriggeredRef = useRef(false);

  const [serverState, setServerState] = useState<ChamberServerState | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewpoint, setViewpoint] = useState<AtriumViewpoint>('panoramic');
  const [dossierTarget, setDossierTarget] = useState<DossierTarget | null>(null);
  const [cinematicOpen, setCinematicOpen] = useState(false);

  // Strictly DEV-only visual/inspection fixtures via ?preview= (never active in production builds)
  const rawPreviewParam = import.meta.env.DEV ? searchParams.get('preview') : null;
  const previewScenario = isDevPreviewScenario(rawPreviewParam) ? rawPreviewParam : null;
  const isDevFixtureActive = import.meta.env.DEV && Boolean(previewScenario);

  const loadAtriumState = useCallback(async () => {
    setLoading(true);
    if (isDevFixtureActive && previewScenario) {
      const fixture = buildDevPreviewChamberState(previewScenario);
      if (fixture) {
        setServerState(fixture);
        setLoading(false);
        if (previewScenario === 'four-seals-wing5') {
          setCinematicOpen(true);
        }
        return;
      }
    }

    const res = await fetchChamberServerState();
    if (res.state) {
      if (res.state.backendConnected && !res.state.agreement.accepted) {
        navigate('/secret-chamber', { replace: true });
        return;
      }
      setServerState(res.state);
      if (shouldTriggerWingFiveCinematic(res.state)) {
        setCinematicOpen(true);
      }
    }
    setLoading(false);
  }, [isDevFixtureActive, navigate, previewScenario]);

  useEffect(() => {
    void loadAtriumState();
  }, [loadAtriumState]);

  const setCompanionSceneContext = companions?.setSceneContext;
  const emitCompanionEvent = companions?.emitChamberEvent;
  const arriveInAtrium = companions?.arriveInAtrium;

  useEffect(() => {
    const navState = location.state as { justEnteredChamber?: boolean } | null;
    if (navState?.justEnteredChamber && arriveInAtrium && !arrivalWalkTriggeredRef.current) {
      arrivalWalkTriggeredRef.current = true;
      arriveInAtrium();
    }
  }, [arriveInAtrium, location.state]);

  useEffect(() => {
    const w5Unlocked = Boolean(
      serverState?.wings.some((w) => w.wingId === 5 && w.unlockStatus !== 'locked')
    );
    setCompanionSceneContext?.({
      zone: 'atrium',
      wingFiveUnlocked: w5Unlocked,
      isConcentrating: cinematicOpen || Boolean(dossierTarget),
    });
  }, [cinematicOpen, dossierTarget, serverState, setCompanionSceneContext]);

  useEffect(() => {
    if (loading || !serverState || !emitCompanionEvent) return;
    const w5Unlocked = serverState.wings.some(
      (w) => w.wingId === 5 && w.unlockStatus !== 'locked'
    );
    const t = window.setTimeout(() => {
      if (cinematicOpen && w5Unlocked) {
        emitCompanionEvent('wing5_unlock', { forceSpeak: true });
      } else {
        emitCompanionEvent('atrium_enter');
      }
    }, 450);
    return () => window.clearTimeout(t);
  }, [cinematicOpen, emitCompanionEvent, loading, serverState]);

  const handleSelectWing = (wing: ChamberWingState) => {
    if (wing.unlockStatus === 'locked') return;
    setDossierTarget(null);
    chamberAudio.playFootstep();
    const suffix =
      import.meta.env.DEV && previewScenario
        ? `?preview=${encodeURIComponent(previewScenario)}`
        : '';
    navigate(`/secret-chamber/wing/${wing.wingId}${suffix}`);
  };

  const handleEnterSanctum = (kind: 'convergence' | 'final') => {
    if (!import.meta.env.DEV || !isDevFixtureActive || !previewScenario) return;
    setDossierTarget(null);
    chamberAudio.playFootstep();
    const route = kind === 'convergence' ? '/secret-chamber/convergence' : '/secret-chamber/final';
    navigate(`${route}?preview=${encodeURIComponent(previewScenario)}`);
  };

  const handleCompleteCinematic = async () => {
    setCinematicOpen(false);
    if (!isDevFixtureActive && serverState?.backendConnected) {
      const updated = await notifyWingFiveCinematicSeen();
      if (updated.ok && updated.state) {
        setServerState(updated.state);
      }
    }
  };

  const sealsCount = serverState?.sealsEarnedCount ?? 0;

  return (
    <main className="min-h-[100vh] w-full relative overflow-hidden bg-[#070305] text-[#EDE0CC] flex flex-col pb-24">
      <ChamberAtmosphere intensity={0.9} />

      <ChamberTopBar
        backTo="/secret-chamber"
        backLabel="Threshold Gate"
        contextLabel="The Grand Atrium"
        progressSummary={`${sealsCount} / 5 Seals`}
      />

      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 relative z-10 flex-1 space-y-10 sm:space-y-12">
        {/* Quiet sanctuary heading & minimal editorial viewpoint navigation */}
        <motion.header
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center text-center space-y-4"
        >
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-[0.06em] uppercase text-[#F5E7CC] text-balance">
            The Grand Atrium
          </h1>

          <p className="text-sm sm:text-[15px] text-[#C8B7A6] leading-relaxed max-w-xl">
            Five passages lie before you beneath the vaulted dome. Beyond their seals waits Convergence Hall.
          </p>

          <nav
            aria-label="Atrium viewpoints"
            className="flex flex-wrap items-center justify-center gap-6 sm:gap-8 pt-3 border-b border-[#D4AF6A]/18 w-full max-w-md"
          >
            {(
              [
                { id: 'panoramic', label: 'Sanctuary' },
                { id: 'seals', label: 'Seal Pedestal' },
                { id: 'floor-map', label: 'Floor Plan' },
              ] as const
            ).map(({ id, label }) => {
              const active = viewpoint === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    chamberAudio.playClockTick();
                    setViewpoint(id);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`relative min-h-[44px] pb-3 px-1 text-xs tracking-[0.18em] uppercase transition-colors cursor-pointer whitespace-nowrap ${
                    active ? 'text-[#F5E7CC]' : 'text-[#A28F84] hover:text-[#E5D4C1]'
                  }`}
                >
                  {label}
                  {active && (
                    <motion.span
                      layoutId="atrium-nav-indicator"
                      className="absolute bottom-[-1px] inset-x-0 h-[1.5px] bg-[#E5C47E]"
                      transition={{ duration: reducedMotion ? 0 : 0.25 }}
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </motion.header>

        {/* Calm non-technical sanctuary message only if live backend is unreachable */}
        {!loading && serverState && !serverState.backendConnected && !isDevFixtureActive && (
          <div
            role="status"
            className="max-w-xl mx-auto text-center space-y-3 py-4 border-y border-[#D4AF6A]/18"
          >
            <p className="text-sm text-[#D6C6B8] leading-relaxed">
              The Sanctuary archive is temporarily sealed. Please return shortly to continue your passage.
            </p>
            <Link
              to="/secret-chamber"
              className="inline-flex items-center justify-center min-h-[40px] px-4 text-xs tracking-[0.18em] uppercase text-[#E5C47E] hover:text-[#FFF3DA] transition-colors"
            >
              Return to Threshold
            </Link>
          </div>
        )}

        {/* DEV-only inspection state bar (ONLY shown when ?preview= is active in import.meta.env.DEV; stripped in prod) */}
        {import.meta.env.DEV && isDevFixtureActive && serverState && (
          <nav
            aria-label="Development inspection states"
            className="max-w-5xl mx-auto border-y border-[#5EEAD4]/25 py-2.5 px-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] tracking-[0.14em] uppercase"
          >
            <span className="text-[#5EEAD4] font-medium">DEV Inspect</span>
            {DEV_PREVIEW_SCENARIOS.map((sc) => {
              const active = previewScenario === sc.id;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => navigate(`/secret-chamber/hub?preview=${encodeURIComponent(sc.id)}`)}
                  aria-current={active ? 'true' : undefined}
                  className={`min-h-[32px] border-b transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'border-[#5EEAD4] text-[#D9FBF6]'
                      : 'border-transparent text-[#8DAFA9] hover:text-[#D9FBF6]'
                  }`}
                >
                  {sc.label}
                </button>
              );
            })}
            {serverState.convergenceHall.unlockStatus !== 'locked' && (
              <Link
                to={`/secret-chamber/convergence?preview=${encodeURIComponent(previewScenario!)}`}
                className="min-h-[32px] inline-flex items-center text-[#F5D896] hover:text-[#FFF3DA] whitespace-nowrap"
              >
                Open Convergence Hall
              </Link>
            )}
            {serverState.finalChamber.unlockStatus !== 'locked' && (
              <Link
                to={`/secret-chamber/final?preview=${encodeURIComponent(previewScenario!)}`}
                className="min-h-[32px] inline-flex items-center text-[#F5D896] hover:text-[#FFF3DA] whitespace-nowrap"
              >
                Open Final Chamber
              </Link>
            )}
          </nav>
        )}

        {/* Active Viewpoint Stage */}
        {loading || !serverState ? (
          <div className="py-24 text-center text-xs tracking-[0.22em] uppercase text-[#BCA99A]">
            Opening The Grand Atrium…
          </div>
        ) : (
          <div className="space-y-12 sm:space-y-14">
            <AnimatePresence mode="wait" initial={false}>
              {viewpoint === 'panoramic' && (
                <motion.div
                  key="view-panoramic"
                  initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-12 sm:space-y-14"
                >
                  <AtriumArchitectureScene
                    state={serverState}
                    activeWingId={dossierTarget?.kind === 'wing' ? dossierTarget.wing.wingId : null}
                    onSelectWing={handleSelectWing}
                    onInspectWing={(wing) => setDossierTarget({ kind: 'wing', wing })}
                    onInspectSanctum={(kind) =>
                      setDossierTarget(
                        kind === 'convergence'
                          ? {
                              kind: 'convergence',
                              sealsEarnedCount: serverState.sealsEarnedCount,
                              unlocked: serverState.convergenceHall.unlockStatus !== 'locked',
                            }
                          : {
                              kind: 'final',
                              unlocked: serverState.finalChamber.unlockStatus !== 'locked',
                            }
                      )
                    }
                    onSelectLockedDestination={() => undefined}
                  />

                  <SealPedestalTracker
                    wings={serverState.wings}
                    onSelectWing={(wing) => setDossierTarget({ kind: 'wing', wing })}
                  />
                </motion.div>
              )}

              {viewpoint === 'seals' && (
                <motion.div
                  key="view-seals"
                  initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
                >
                  <SealPedestalTracker
                    wings={serverState.wings}
                    spacious
                    onSelectWing={(wing) => setDossierTarget({ kind: 'wing', wing })}
                  />
                </motion.div>
              )}

              {viewpoint === 'floor-map' && (
                <motion.div
                  key="view-floor-map"
                  initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
                >
                  <ChamberFloorMap state={serverState} onSelectWing={handleSelectWing} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Chronicle awakening replay strictly when Wing V is genuinely unlocked */}
            {serverState.wings.find((w) => w.wingId === 5)?.unlockStatus !== 'locked' && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setCinematicOpen(true)}
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-xs tracking-[0.18em] uppercase text-[#E5C47E] hover:text-[#FFF3DA] border-b border-[#D4AF6A]/35 hover:border-[#F5D896] transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Replay Chronicle Awakening</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Progressive-Disclosure Wing / Sanctum Dossier */}
      {serverState && (
        <WingDossierModal
          target={dossierTarget}
          sealsEarnedCount={serverState.sealsEarnedCount}
          onClose={() => setDossierTarget(null)}
          onEnterWing={handleSelectWing}
          onEnterSanctum={isDevFixtureActive ? handleEnterSanctum : undefined}
        />
      )}

      {serverState && (
        <WingFiveUnlockCinematic
          open={cinematicOpen}
          wings={serverState.wings}
          isDevPreview={isDevFixtureActive}
          onComplete={() => void handleCompleteCinematic()}
          onClose={() => setCinematicOpen(false)}
        />
      )}
    </main>
  );
}
