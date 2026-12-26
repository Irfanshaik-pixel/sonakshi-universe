import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Clock, Lock, ShieldAlert, Sparkles } from 'lucide-react';
import type { ChamberServerState, ChamberWingState, WingId } from '../../../data/chamberStructure';
import {
  buildDevPreviewChamberState,
  contentReadinessLabel,
  isDevPreviewScenario,
  unlockStatusLabel,
  WING_ATRIUM_VISUALS,
} from '../../../data/chamberAtriumMeta';
import { fetchChamberServerState } from '../../../lib/chamberApi';
import { ChamberAtmosphere } from '../ChamberAtmosphere';
import { ChamberAudioBar } from '../ChamberAudioBar';
import { chamberAudio } from '../AudioController';
import { useOptionalChamberCompanions } from '../companions/ChamberCompanionContext';
import { ChamberCompanionStage } from '../companions/ChamberCompanionStage';

export function WingEntranceView() {
  const { wingId } = useParams<{ wingId: string }>();
  const [searchParams] = useSearchParams();
  const numericId = Number(wingId) as WingId;
  const companions = useOptionalChamberCompanions();

  const [serverState, setServerState] = useState<ChamberServerState | null>(null);
  const [loading, setLoading] = useState(true);

  const rawPreviewParam = import.meta.env.DEV ? searchParams.get('preview') : null;
  const previewParam = isDevPreviewScenario(rawPreviewParam) ? rawPreviewParam : null;

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      if (import.meta.env.DEV && previewParam) {
        const mock = buildDevPreviewChamberState(previewParam);
        if (active && mock) {
          if (previewParam !== 'all-locked') {
            const { getDevSimLevelRuntime } = await import('../../../lib/chamberDevSim');
            for (const w of mock.wings) {
              if (w.wingId >= 1 && w.wingId <= 3) {
                for (const lvl of w.levels) {
                  const rt = getDevSimLevelRuntime(w.wingId, lvl.levelNumber);
                  if (rt?.solved) {
                    lvl.unlockStatus = 'completed';
                  } else if (lvl.levelNumber > 1) {
                    const prevRt = getDevSimLevelRuntime(w.wingId, lvl.levelNumber - 1);
                    if (prevRt?.solved && lvl.unlockStatus === 'locked') {
                      lvl.unlockStatus = 'available';
                    }
                  }
                }
                w.completedLevelsCount = w.levels.filter((l) => l.unlockStatus === 'completed').length;
              }
            }
          }
          setServerState(mock);
          setLoading(false);
          return;
        }
      }

      const res = await fetchChamberServerState();
      if (active) {
        setServerState(res.state ?? null);
        setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [previewParam]);

  const wing: ChamberWingState | undefined = serverState?.wings.find(
    (w) => w.wingId === numericId
  );
  const visual = WING_ATRIUM_VISUALS[numericId] ?? WING_ATRIUM_VISUALS[1];
  const wingFiveUnlocked = Boolean(
    serverState?.wings.some((w) => w.wingId === 5 && w.unlockStatus !== 'locked')
  );

  const setCompanionSceneContext = companions?.setSceneContext;
  const emitCompanionEvent = companions?.emitChamberEvent;

  useEffect(() => {
    setCompanionSceneContext?.({
      zone: 'wing-entrance',
      wingId: numericId as 1 | 2 | 3 | 4 | 5,
      wingFiveUnlocked,
      isConcentrating: false,
    });
  }, [numericId, setCompanionSceneContext, wingFiveUnlocked]);

  useEffect(() => {
    if (loading || !wing || wing.unlockStatus === 'locked' || !emitCompanionEvent) return;
    const t = window.setTimeout(() => {
      if (wing.wingId === 5 && wingFiveUnlocked) {
        emitCompanionEvent('chronicle_enter');
      } else {
        emitCompanionEvent('wing_enter');
      }
    }, 450);
    return () => window.clearTimeout(t);
  }, [emitCompanionEvent, loading, wing, wingFiveUnlocked]);

  const backHref = previewParam
    ? `/secret-chamber/hub?preview=${encodeURIComponent(previewParam)}`
    : '/secret-chamber/hub';

  return (
    <main className="min-h-[100vh] w-full relative overflow-hidden bg-[#070305] text-[#F3E5C8] flex flex-col pb-20">
      <ChamberAtmosphere intensity={0.95} />

      <header className="sticky top-0 z-30 w-full bg-[#090406]/90 backdrop-blur-md border-b border-[#D4AF6A]/18">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
          <Link
            to={backHref}
            onClick={() => chamberAudio.playFootstep()}
            className="min-h-[42px] inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#CBBBAE] hover:text-[#FFF1CF] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#D4AF6A]" aria-hidden="true" />
            <span>Grand Atrium</span>
          </Link>

          <ChamberAudioBar />
        </div>
      </header>

      <div className="relative z-10 max-w-5xl w-full mx-auto px-4 sm:px-8 pt-8 sm:pt-12 flex-1 space-y-8">
        {loading ? (
          <div className="rounded-2xl border border-[#D4AF6A]/25 bg-[#12070C]/90 p-10 text-center text-xs tracking-[0.2em] uppercase text-[#CBBBAE]">
            Loading Wing Sanctuary…
          </div>
        ) : !wing || wing.unlockStatus === 'locked' ? (
          <section className="rounded-3xl border border-[#D4AF6A]/35 bg-gradient-to-b from-[#17090F] to-[#0B0407] p-8 sm:p-12 text-center space-y-5 shadow-2xl">
            <div className="w-12 h-12 rounded-full border border-[#D4AF6A]/45 bg-[#240D15] flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5 text-[#D4AF6A]" aria-hidden="true" />
            </div>
            <p className="text-[11px] tracking-[0.24em] uppercase text-[#D4AF6A]">
              Server-Enforced Lock
            </p>
            <h1 className="font-display text-3xl sm:text-4xl text-[#F5E7CC]">
              {wing ? wing.title : 'Sanctum Wing Sealed'}
            </h1>
            <p className="text-sm text-[#CBBBAE] max-w-lg mx-auto leading-relaxed">
              {wing?.wingId === 5
                ? 'The Chronicle of Us remains sealed until all four Wing Seals from Wings I–IV are earned.'
                : 'Access remains sealed until The Codex of Entry is completed at the Threshold.'}
            </p>
            <Link
              to={backHref}
              className="min-h-[46px] inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[#D4AF6A]/55 bg-[#240B13] text-xs tracking-[0.18em] uppercase text-[#FFF1CF] hover:border-[#F5D896]"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Return to Grand Atrium</span>
            </Link>
          </section>
        ) : (
          <>
            <section
              className={`rounded-3xl border border-[#D4AF6A]/40 bg-gradient-to-b ${visual.backdropGradient} p-6 sm:p-9 shadow-[0_32px_80px_rgba(0,0,0,0.9)] space-y-6`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#D4AF6A]/20 pb-5">
                <div className="space-y-2 max-w-2xl">
                  <p className="text-xs tracking-[0.24em] uppercase" style={{ color: visual.accentHex }}>
                    {visual.architecturalDomain} · {wing.levelCount} Main Levels
                  </p>
                  <h1 className="font-display text-3xl sm:text-5xl text-[#F5E7CC]">
                    {wing.title}
                  </h1>
                  <p className="text-sm sm:text-base text-[#D6C7BC] leading-relaxed">
                    {wing.subtitle}
                  </p>
                </div>

                {/* Strict Dual-Badge Separation: Access Unlock vs Content Readiness */}
                <div className="flex flex-col gap-2 text-[11px] tracking-[0.15em] uppercase shrink-0">
                  <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#D4AF6A]/40 bg-[#0D0508]/90 text-[#F5D896]">
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Access: {unlockStatusLabel(wing.unlockStatus)}</span>
                  </span>
                  <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#5EEAD4]/35 bg-[#0A1415]/90 text-[#B9F3EA]">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Content: {contentReadinessLabel(wing.contentReadiness)}</span>
                  </span>
                </div>
              </div>

              {/* Independent Owner-Content Notice for Wing IV */}
              {wing.contentReadiness === 'awaiting_owner_content' && (
                <div className="rounded-xl border border-[#E5C47E]/40 bg-[#1B0D10]/90 p-4 flex items-start gap-3 text-xs sm:text-sm text-[#DFCBBB]">
                  <ShieldAlert className="w-4 h-4 text-[#E5C47E] shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="leading-relaxed">
                    This Wing is accessible directly from the Grand Atrium. Its interactive trial
                    structure is in place while personal questions and canonical answers await
                    Irfan&apos;s verified wording before publication.
                  </p>
                </div>
              )}

              {/* Sequential Level Medallions (7 or 5 Levels) */}
              <div className="space-y-3">
                <h2 className="text-xs tracking-[0.2em] uppercase text-[#D4AF6A]">
                  Sequential Trials ({wing.completedLevelsCount} / {wing.levelCount} Completed)
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {wing.levels.map((lvl) => {
                    const isEnterable =
                      lvl.unlockStatus !== 'locked' ||
                      ((wing.wingId === 4 || wing.wingId === 5) && wing.unlockStatus !== 'locked');
                    const previewSuffix = previewParam
                      ? `?preview=${encodeURIComponent(previewParam)}`
                      : '';
                    const cardInner = (
                      <>
                        <div className="flex items-center justify-between text-[10px] tracking-[0.16em] uppercase">
                          <span className="text-[#D4AF6A]">{lvl.code}</span>
                          <span className="text-[#B5A399]">
                            {unlockStatusLabel(lvl.unlockStatus)}
                          </span>
                        </div>
                        <h3 className="font-display text-xl text-[#F5E7CC]">{lvl.title}</h3>
                        <p className="text-[11px] text-[#9A857B] uppercase tracking-[0.12em]">
                          {contentReadinessLabel(lvl.contentReadiness)}
                        </p>
                      </>
                    );

                    return isEnterable ? (
                      <Link
                        key={lvl.levelNumber}
                        to={`/secret-chamber/wing/${wing.wingId}/level/${lvl.levelNumber}${previewSuffix}`}
                        onClick={() => chamberAudio.playFootstep()}
                        className="rounded-xl border border-[#D4AF6A]/45 bg-[#190B10]/95 hover:border-[#FFF1CF] transition-colors p-4 space-y-2 block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5EEAD4]"
                      >
                        {cardInner}
                      </Link>
                    ) : (
                      <div
                        key={lvl.levelNumber}
                        className="rounded-xl border border-[#D4AF6A]/18 bg-[#0B0507]/85 opacity-75 p-4 space-y-2"
                      >
                        {cardInner}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {companions && (
              <ChamberCompanionStage
                compact
                surfaceLabel={`${visual.architecturalDomain} · Sanctuary Ledge`}
              />
            )}
          </>
        )}
      </div>
    </main>
  );
}
