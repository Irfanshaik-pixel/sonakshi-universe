import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  Database,
  Lock,
} from 'lucide-react';
import type {
  ChamberPuzzleSpec,
  ChamberSubmissionPayload,
  ChamberWingId,
  PuzzleHotspotSpec,
  VelvetRabbitStageProgress,
} from '../../../../shared/chamber/puzzleTypes';
import { getTrialByWingAndLevel } from '../../../../shared/chamber/trialCatalog';
import {
  buildDevPreviewChamberState,
  contentReadinessLabel,
  isDevInspectionAllScenario,
  isDevPreviewScenario,
  unlockStatusLabel,
  WING_ATRIUM_VISUALS,
} from '../../../data/chamberAtriumMeta';
import type { WingId } from '../../../data/chamberStructure';
import {
  fetchChamberLevelState,
  requestChamberHint,
  saveChamberLevelCheckpoint,
  saveWitnessArchiveProgress,
  submitChamberAttempt,
} from '../../../lib/chamberApi';
import {
  getDevSimChronicleDiscoveredIds,
  getDevSimLevelRuntime,
  getDevSimV02Progress,
  getDevSimWingOneRelics,
  isDevSimLevelAccessible,
  recordDevSimHint,
  runDevSimSubmission,
  runDevSimV02Submission,
  runDevSimWitnessArchive,
  updateDevSimCheckpoint,
} from '../../../lib/chamberDevSim';
import { ChamberAtmosphere } from '../ChamberAtmosphere';
import { ChamberTopBar } from '../ChamberTopBar';
import { chamberAudio } from '../AudioController';
import { ChamberSceneIllustration } from './ChamberSceneIllustration';
import { ChronicleStructuralRoom } from './ChronicleStructuralRoom';
import { EvidenceClueInspector } from './EvidenceClueInspector';
import { HintProgressBar } from './HintProgressBar';
import { TrialCompletionOverlay } from './TrialCompletionOverlay';
import { WingFourStructuralRoom } from './WingFourStructuralRoom';
import { LogicScaleMechanic } from './mechanics/LogicScaleMechanic';
import { MagicMatrixMechanic } from './mechanics/MagicMatrixMechanic';
import { AstrolabeRingsMechanic } from './mechanics/AstrolabeRingsMechanic';
import { ObsidianEchoMechanic } from './mechanics/ObsidianEchoMechanic';
import { ClockmakerCircuitMechanic } from './mechanics/ClockmakerCircuitMechanic';
import { PolyalphabeticCipherMechanic } from './mechanics/PolyalphabeticCipherMechanic';
import { ArchitectGambitMechanic } from './mechanics/ArchitectGambitMechanic';
import { ScenarioBranchMechanic } from './mechanics/ScenarioBranchMechanic';
import { VelvetRabbitGalleryMechanic } from './mechanics/VelvetRabbitGalleryMechanic';
import { WitnessArchiveMechanic } from './mechanics/WitnessArchiveMechanic';
import { IrfanExamMechanic } from './mechanics/IrfanExamMechanic';
import { useOptionalChamberCompanions } from '../companions/ChamberCompanionContext';
import { ChamberCompanionStage } from '../companions/ChamberCompanionStage';

export function ChamberTrialView() {
  const { wingId: rawWingId, levelNumber: rawLevelNum } = useParams<{
    wingId: string;
    levelNumber: string;
  }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const wingNum = Number(rawWingId) as WingId;
  const levelNum = Number(rawLevelNum);

  const rawPreviewParam = import.meta.env.DEV ? searchParams.get('preview') : null;
  const previewParam = isDevPreviewScenario(rawPreviewParam) ? rawPreviewParam : null;
  const isDevSimulation = import.meta.env.DEV && Boolean(previewParam);
  const isDevInspectAll = isDevInspectionAllScenario(previewParam);

  const spec: ChamberPuzzleSpec | undefined = getTrialByWingAndLevel(
    wingNum as ChamberWingId,
    levelNum
  );
  const wingVisual = WING_ATRIUM_VISUALS[wingNum] ?? WING_ATRIUM_VISUALS[1];
  const companions = useOptionalChamberCompanions();

  const [loading, setLoading] = useState(true);
  const [accessError, setAccessError] = useState<string | null>(null);
  const [discoveredIds, setDiscoveredIds] = useState<string[]>([]);
  const [activeHotspot, setActiveHotspot] = useState<PuzzleHotspotSpec | null>(null);
  const [hintsRevealedCount, setHintsRevealedCount] = useState(0);
  const [collectedWingOneRelics, setCollectedWingOneRelics] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: 'error' | 'info' | 'checkpoint';
    text: string;
  } | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [completionModal, setCompletionModal] = useState<{
    open: boolean;
    reflection: string;
    insight?: string;
    sealAwarded?: string;
  } | null>(null);
  const [lastDraft, setLastDraft] = useState<Record<string, unknown>>({});

  const wingMaxLevels = wingNum === 1 || wingNum === 5 ? 7 : 5;
  const suffix = isDevSimulation && previewParam ? `?preview=${encodeURIComponent(previewParam)}` : '';
  const wingBackHref = `/secret-chamber/wing/${wingNum}${suffix}`;

  const [chronicleDiscoveredIds, setChronicleDiscoveredIds] = useState<string[]>([]);
  const [wingFiveCompletedNums, setWingFiveCompletedNums] = useState<number[]>([]);
  const [wingFiveUnlockedLive, setWingFiveUnlockedLive] = useState(false);
  const [v02StageProgress, setV02StageProgress] = useState<VelvetRabbitStageProgress>({
    stage1Completed: false,
    stage2Completed: false,
    stage3Completed: false,
    verifiedTokenIssued: false,
    stage1CompletedAt: null,
    stage2CompletedAt: null,
    stage3CompletedAt: null,
    epiloguePublished: false,
  });

  const hydrateTrial = useCallback(async () => {
    setLoading(true);
    setAccessError(null);
    setFeedback(null);
    setActiveHotspot(null);

    if (!spec) {
      setAccessError('This trial room is not yet available.');
      setLoading(false);
      return;
    }

    if (isDevSimulation && previewParam) {
      const simAccessible = isDevSimLevelAccessible(wingNum, levelNum, previewParam);
      const previewState = buildDevPreviewChamberState(previewParam);
      const previewWing5 = previewState?.wings.find((w) => w.wingId === 5);
      const previewLvl = previewState?.wings
        .find((w) => w.wingId === wingNum)
        ?.levels.find((l) => l.levelNumber === levelNum);

      if (!simAccessible || previewLvl?.unlockStatus === 'locked') {
        setAccessError(
          wingNum === 5
            ? 'Wing V (The Chronicle of Us) remains strictly locked until all four preceding Wing Seals are earned.'
            : 'Complete the preceding trial in this Wing to unlock this chamber.'
        );
        setLoading(false);
        return;
      }

      const rt = getDevSimLevelRuntime(wingNum, levelNum);
      setDiscoveredIds(rt?.discoveredIds ?? []);
      setHintsRevealedCount(rt?.hintsRevealed ?? 0);
      setLastDraft(rt?.draftState ?? {});
      if (wingNum === 5 && levelNum === 2) {
        setV02StageProgress(getDevSimV02Progress());
      }
      setCollectedWingOneRelics(getDevSimWingOneRelics());
      setWingFiveUnlockedLive(Boolean(previewWing5 && previewWing5.unlockStatus !== 'locked'));
      setWingFiveCompletedNums(
        previewWing5?.levels.filter((l) => l.unlockStatus === 'completed').map((l) => l.levelNumber) ?? []
      );
      setChronicleDiscoveredIds(getDevSimChronicleDiscoveredIds());
      setLoading(false);
      return;
    }

    // Authoritative Production Path — Fail-Closed if PostgreSQL is absent or Wing V is locked
    const res = await fetchChamberLevelState(wingNum, levelNum);
    if (!res.ok || !res.detail) {
      setAccessError(
        res.error ||
          (wingNum === 5
            ? 'Wing V (The Chronicle of Us) remains strictly locked on the server until all four preceding Seals are earned and PostgreSQL is connected.'
            : 'Server-verified trial progression is unavailable until PostgreSQL is connected.')
      );
      setLoading(false);
      return;
    }

    setDiscoveredIds(res.detail.discoveredEvidence);
    setHintsRevealedCount(res.detail.hintsRevealedCount);
    setLastDraft(res.detail.draftState ?? {});
    if (res.detail.v02StageProgress) {
      setV02StageProgress(res.detail.v02StageProgress);
    }
    setCollectedWingOneRelics(res.detail.collectedWingOneRelics);
    setCooldownSeconds(res.detail.cooldownRemainingSeconds);
    const liveW5 = res.state?.wings.find((w) => w.wingId === 5);
    setWingFiveUnlockedLive(Boolean(liveW5 && liveW5.unlockStatus !== 'locked'));
    setWingFiveCompletedNums(
      liveW5?.levels.filter((l) => l.unlockStatus === 'completed').map((l) => l.levelNumber) ?? []
    );
    setChronicleDiscoveredIds(res.detail.discoveredEvidence);
    setLoading(false);
  }, [isDevSimulation, levelNum, previewParam, spec, wingNum]);

  useEffect(() => {
    void hydrateTrial();
  }, [hydrateTrial]);

  const setCompanionSceneContext = companions?.setSceneContext;
  const emitCompanionEvent = companions?.emitChamberEvent;

  useEffect(() => {
    setCompanionSceneContext?.({
      zone: 'wing-trial',
      wingId: wingNum as ChamberWingId,
      levelNumber: levelNum,
      trialTitle: spec?.title,
      wingFiveUnlocked: wingFiveUnlockedLive,
      contentReadiness: spec?.contentReadiness,
      isConcentrating: submitting || Boolean(completionModal?.open) || cooldownSeconds > 0,
      recentHotspot: activeHotspot,
    });
  }, [
    activeHotspot,
    completionModal?.open,
    cooldownSeconds,
    levelNum,
    setCompanionSceneContext,
    spec?.contentReadiness,
    spec?.title,
    submitting,
    wingFiveUnlockedLive,
    wingNum,
  ]);

  useEffect(() => {
    if (loading || accessError || !spec || !emitCompanionEvent) return;
    const t = window.setTimeout(() => {
      if (wingNum === 5 && wingFiveUnlockedLive) {
        emitCompanionEvent('chronicle_enter');
      } else {
        emitCompanionEvent('puzzle_begin', {
          preferredSpeaker:
            spec.companionAnchor.recommendedCompanion === 'ash' ? 'ash' : 'zara',
        });
      }
    }, 520);
    return () => window.clearTimeout(t);
  }, [accessError, emitCompanionEvent, loading, spec, wingFiveUnlockedLive, wingNum]);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const t = window.setInterval(() => {
      setCooldownSeconds((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [cooldownSeconds]);

  const handleInspectHotspot = (hs: PuzzleHotspotSpec) => {
    chamberAudio.playPaperMovement();
    setActiveHotspot(hs);
    const isNewDiscovery = !discoveredIds.includes(hs.id);
    setDiscoveredIds((prev) => {
      if (prev.includes(hs.id)) return prev;
      const next = [...prev, hs.id];
      if (isDevSimulation) {
        updateDevSimCheckpoint(wingNum, levelNum, lastDraft, next);
      } else {
        void saveChamberLevelCheckpoint(wingNum, levelNum, lastDraft, next);
      }
      return next;
    });
    companions?.emitChamberEvent(isNewDiscovery ? 'clue_discovered' : 'object_inspect', {
      preferredSpeaker:
        spec?.companionAnchor.recommendedCompanion === 'ash' ? 'ash' : 'zara',
    });
  };

  const handleDraftChange = (draft: Record<string, unknown>) => {
    setLastDraft(draft);
    if (isDevSimulation) {
      updateDevSimCheckpoint(wingNum, levelNum, draft, discoveredIds);
    }
  };

  const handleSaveCheckpoint = async () => {
    if (isDevSimulation) {
      updateDevSimCheckpoint(wingNum, levelNum, lastDraft, discoveredIds);
      setFeedback({
        kind: 'checkpoint',
        text: 'Interaction draft noted in temporary DEV memory (non-persistent).',
      });
      return;
    }
    const res = await saveChamberLevelCheckpoint(wingNum, levelNum, lastDraft, discoveredIds);
    setFeedback({
      kind: res.ok ? 'checkpoint' : 'error',
      text: res.ok ? 'Trial checkpoint saved cleanly to PostgreSQL.' : res.error || 'Could not save checkpoint.',
    });
  };

  const handleRequestHint = async () => {
    if (!spec || hintsRevealedCount >= 3) return;
    const hintKey = `w${wingNum}-l${levelNum}-h${hintsRevealedCount + 1}`;
    const hintSpeaker = spec.companionAnchor.recommendedCompanion === 'ash' ? 'ash' : 'zara';

    if (isDevSimulation) {
      const next = Math.min(3, hintsRevealedCount + 1);
      recordDevSimHint(wingNum, levelNum, next);
      setHintsRevealedCount(next);
      companions?.emitChamberEvent('hint_request', {
        preferredSpeaker: hintSpeaker,
        forceSpeak: true,
        hintKey,
      });
      return;
    }

    const res = await requestChamberHint(wingNum, levelNum, hintsRevealedCount);
    if (res.ok && typeof res.hintsRevealedCount === 'number') {
      setHintsRevealedCount(res.hintsRevealedCount);
      companions?.emitChamberEvent('hint_request', {
        preferredSpeaker: hintSpeaker,
        forceSpeak: true,
        hintKey,
      });
    } else {
      setFeedback({
        kind: 'error',
        text: res.error || 'Hint unavailable right now.',
      });
    }
  };

  const handleSubmitAttempt = async (payload: ChamberSubmissionPayload) => {
    if (!spec || cooldownSeconds > 0) return;
    setSubmitting(true);
    setFeedback(null);

    if (isDevSimulation) {
      if (wingNum === 5 && levelNum === 2 && payload.mechanic === 'velvet-rabbit-gallery') {
        const outcome = runDevSimV02Submission(payload);
        setSubmitting(false);
        if (!outcome.correct) {
          chamberAudio.playLockMechanism();
          setFeedback({ kind: 'error', text: outcome.feedback });
          companions?.emitChamberEvent('incorrect_attempt', { preferredSpeaker: 'ash' });
          return;
        }
        if (outcome.v02StageProgress) {
          setV02StageProgress(outcome.v02StageProgress);
        }
        chamberAudio.playUnlockChime();
        if (outcome.stageVerified && outcome.stageVerified < 3) {
          setFeedback({ kind: 'checkpoint', text: outcome.feedback });
          companions?.emitChamberEvent('clue_discovered', {
            preferredSpeaker: outcome.stageVerified === 1 ? 'ash' : 'zara',
            forceSpeak: true,
            overrideText:
              outcome.stageVerified === 1
                ? 'Look how gently boundaries were spoken and respected from the very start, Mom.'
                : 'A discreet spot under her classroom desk—calm, thoughtful, and comfortable for morning.',
          });
          return;
        }
        setChronicleDiscoveredIds(getDevSimChronicleDiscoveredIds());
        companions?.emitChamberEvent('puzzle_complete', {
          preferredSpeaker: 'ash',
          forceSpeak: true,
          overrideText:
            'Look at 10:43, Mom — "For the first time I received a gift so cute." Quiet thoughtfulness leaves its own mark.',
        });
        setCompletionModal({
          open: true,
          reflection: outcome.feedback,
          insight: outcome.insight,
          sealAwarded: undefined,
        });
        return;
      }

      const outcome = runDevSimSubmission(wingNum, levelNum, payload);
      setSubmitting(false);
      if (!outcome.correct) {
        chamberAudio.playLockMechanism();
        setFeedback({ kind: 'error', text: outcome.feedback });
        companions?.emitChamberEvent('incorrect_attempt', {
          preferredSpeaker: wingNum === 2 || wingNum === 3 ? 'ash' : 'zara',
        });
        return;
      }
      chamberAudio.playUnlockChime();
      setCollectedWingOneRelics(getDevSimWingOneRelics());
      const sealAwardedSim = levelNum === wingMaxLevels ? `Simulated ${spec.code} Wing Seal` : undefined;
      companions?.emitChamberEvent(sealAwardedSim ? 'seal_earned' : 'puzzle_complete', {
        forceSpeak: true,
      });
      setCompletionModal({
        open: true,
        reflection: outcome.feedback,
        insight: outcome.insight,
        sealAwarded: sealAwardedSim,
      });
      return;
    }

    const res = await submitChamberAttempt(wingNum, levelNum, payload);
    setSubmitting(false);

    if (!res.ok) {
      if (typeof res.cooldownRemainingSeconds === 'number' && res.cooldownRemainingSeconds > 0) {
        setCooldownSeconds(res.cooldownRemainingSeconds);
      }
      setFeedback({
        kind: 'error',
        text: res.error || 'Unable to verify submission.',
      });
      return;
    }

    if (!res.correct) {
      chamberAudio.playLockMechanism();
      if (typeof res.cooldownRemainingSeconds === 'number' && res.cooldownRemainingSeconds > 0) {
        setCooldownSeconds(res.cooldownRemainingSeconds);
      }
      setFeedback({
        kind: 'error',
        text: res.feedback || 'Check the evidence and adjust your mechanism.',
      });
      companions?.emitChamberEvent('incorrect_attempt', {
        preferredSpeaker: wingNum === 2 || wingNum === 3 ? 'ash' : 'zara',
      });
      return;
    }

    if (res.v02StageProgress) {
      setV02StageProgress(res.v02StageProgress);
    }

    chamberAudio.playUnlockChime();

    if (wingNum === 5 && levelNum === 2 && res.stageVerified && res.stageVerified < 3) {
      setFeedback({
        kind: 'checkpoint',
        text: res.feedback || `Stage ${res.stageVerified} verified on server.`,
      });
      companions?.emitChamberEvent('clue_discovered', {
        preferredSpeaker: res.stageVerified === 1 ? 'ash' : 'zara',
        forceSpeak: true,
        overrideText:
          res.stageVerified === 1
            ? 'Look how gently boundaries were spoken and respected from the very start, Mom.'
            : 'A discreet spot under her classroom desk—calm, thoughtful, and comfortable for morning.',
      });
      return;
    }

    companions?.emitChamberEvent(res.sealAwarded ? 'seal_earned' : 'puzzle_complete', {
      preferredSpeaker: wingNum === 5 && levelNum === 2 ? 'ash' : undefined,
      forceSpeak: true,
      overrideText:
        wingNum === 5 && levelNum === 2
          ? 'Look at 10:43, Mom — "For the first time I received a gift so cute." Quiet thoughtfulness leaves its own mark.'
          : undefined,
    });
    setCompletionModal({
      open: true,
      reflection: res.feedback || spec.completionReflection,
      insight: res.insight,
      sealAwarded: res.sealAwarded,
    });
  };

  return (
    <main className="min-h-[100vh] w-full relative overflow-hidden bg-[#070305] text-[#F3E5C8] flex flex-col pb-20">
      <ChamberAtmosphere intensity={0.95} />

      <ChamberTopBar
        backTo={wingBackHref}
        backLabel={`Wing ${wingVisual.roman}`}
        contextLabel={spec ? `${spec.code} · ${spec.title}` : `Wing ${wingVisual.roman}`}
        progressSummary={`Trial ${levelNum || 1} of ${wingMaxLevels}`}
      />

      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-9 relative z-10 flex-1 space-y-6">
        {/* DEV Simulation Banner (Strictly Stripped in Production) */}
        {isDevSimulation && (
          <div className="rounded-xl border border-[#5EEAD4]/40 bg-[#0A1819]/92 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#B9F3EA]">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-[#5EEAD4] shrink-0" aria-hidden="true" />
              <span>
                <strong>Development Simulation Active:</strong> Puzzle mechanics run cleanly in-memory. Nothing is written to browser storage and no authoritative Seals are permanently unlocked.
              </span>
            </div>
            <span className="text-[10px] tracking-[0.16em] uppercase text-[#5EEAD4]">Non-Authoritative</span>
          </div>
        )}

        {loading ? (
          <div className="rounded-3xl border border-[#D4AF6A]/25 bg-[#12070C]/90 p-12 text-center text-xs tracking-[0.2em] uppercase text-[#CBBBAE]">
            Entering Trial Sanctuary…
          </div>
        ) : accessError || !spec ? (
          <section className="rounded-3xl border border-[#D4AF6A]/35 bg-gradient-to-b from-[#18090F] to-[#0B0407] p-8 sm:p-12 text-center space-y-5 shadow-2xl">
            <div className="w-12 h-12 rounded-full border border-[#D4AF6A]/45 bg-[#240D15] flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5 text-[#D4AF6A]" aria-hidden="true" />
            </div>
            <p className="text-[11px] tracking-[0.22em] uppercase text-[#D4AF6A]">
              Fail-Closed Chamber Guard
            </p>
            <h1 className="font-display text-3xl text-[#F5E7CC]">
              {spec ? `${spec.code} · ${spec.title}` : 'Locked Chamber'}
            </h1>
            <p className="text-sm text-[#CBBBAE] max-w-lg mx-auto leading-relaxed">
              {accessError}
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                to={wingBackHref}
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#D4AF6A]/55 bg-[#240B13] text-xs tracking-[0.16em] uppercase text-[#FFF1CF] hover:border-[#F5D896]"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Return to Wing {wingVisual.roman}</span>
              </Link>
            </div>
          </section>
        ) : (
          <>
            {/* Trial Header & Navigation Strip */}
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#D4AF6A]/18 pb-5">
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#D4AF6A] tracking-[0.16em] uppercase">
                  <span>Wing {wingVisual.roman}</span>
                  <span aria-hidden="true">·</span>
                  <span>Trial {spec.code}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#8DE2D8]">
                    Content: {contentReadinessLabel(spec.contentReadiness)}
                  </span>
                </div>
                <h1 className="font-display text-3xl sm:text-4xl text-[#FFF1CF]">
                  {spec.title}
                </h1>
                <p className="text-sm text-[#CBBBAE] leading-relaxed">{spec.instructions}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {levelNum > 1 && (
                  <Link
                    to={`/secret-chamber/wing/${wingNum}/level/${levelNum - 1}${suffix}`}
                    className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#D4AF6A]/28 bg-[#12070B] text-xs tracking-[0.14em] uppercase text-[#DFCFC5] hover:border-[#D4AF6A]"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Prev</span>
                  </Link>
                )}

                {spec.mechanic !== 'irfan-exam' &&
                  (spec.contentReadiness === 'published' || spec.puzzleId === 'wing-5-level-2') && (
                  <button
                    type="button"
                    onClick={() => void handleSaveCheckpoint()}
                    className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#D4AF6A]/28 bg-[#12070B] text-xs tracking-[0.14em] uppercase text-[#DFCFC5] hover:border-[#5EEAD4] cursor-pointer"
                  >
                    <BookmarkCheck className="w-3.5 h-3.5 text-[#5EEAD4]" aria-hidden="true" />
                    <span>Checkpoint</span>
                  </button>
                )}

                {levelNum < wingMaxLevels && (isDevSimulation || wingNum === 4 || (wingNum === 5 && wingFiveUnlockedLive)) && (
                  <Link
                    to={`/secret-chamber/wing/${wingNum}/level/${levelNum + 1}${suffix}`}
                    className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#D4AF6A]/28 bg-[#12070B] text-xs tracking-[0.14em] uppercase text-[#DFCFC5] hover:border-[#D4AF6A]"
                  >
                    <span>Next</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </header>

            {/* Fixed-Viewpoint Layered 2D Scene Stage */}
            <ChamberSceneIllustration
              theme={spec.environmentTheme}
              title={spec.title}
              caption={spec.architecturalCaption}
              hotspots={spec.hotspots}
              activeHotspotId={activeHotspot?.id ?? null}
              discoveredIds={discoveredIds}
              onInspectHotspot={handleInspectHotspot}
            />

            {/* Non-intrusive Floor Ledge Companion Stage (zero overlap over clues or controls) */}
            {companions && (
              <ChamberCompanionStage
                compact
                surfaceLabel={`${spec.code} · Companion Resting Ledge`}
              />
            )}

            {/* Feedback & Cooldown Banner */}
            {(feedback || cooldownSeconds > 0) && (
              <div
                role="status"
                className={`rounded-xl border px-4 py-3 flex items-start gap-3 text-xs sm:text-sm ${
                  feedback?.kind === 'checkpoint'
                    ? 'border-[#5EEAD4]/40 bg-[#0A1A1B] text-[#C9FAF3]'
                    : 'border-[#E5C47E]/45 bg-[#1E0C12] text-[#F5DFC2]'
                }`}
              >
                <AlertTriangle className="w-4 h-4 text-[#E5C47E] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-0.5">
                  {cooldownSeconds > 0 && (
                    <p className="font-mono text-xs text-[#5EEAD4]">
                      Reflection pause active: {cooldownSeconds}s remaining before next verification.
                    </p>
                  )}
                  {feedback && <p className="leading-relaxed">{feedback.text}</p>}
                </div>
              </div>
            )}

            {/* Main Workspace: Dedicated full-width layout for Irfan Examination (zero hints / zero clues) */}
            {spec.mechanic === 'irfan-exam' ? (
              <IrfanExamMechanic
                key={spec.puzzleId}
                chapterNumber={levelNum as 1 | 2 | 3 | 4 | 5}
                isDevSimulation={isDevSimulation}
                previewSuffix={suffix}
                onSealAwarded={(sealName) => {
                  chamberAudio.playUnlockChime();
                  companions?.emitChamberEvent('seal_earned', { forceSpeak: true });
                  setFeedback({
                    kind: 'checkpoint',
                    text: `${sealName} awarded. Every detail remembered.`,
                  });
                }}
              />
            ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-6">
                {spec.mechanic === 'logic-scale' && (
                  <LogicScaleMechanic
                    key={spec.puzzleId}
                    spec={spec}
                    submitting={submitting}
                    onDraftChange={handleDraftChange}
                    onSubmit={handleSubmitAttempt}
                  />
                )}
                {spec.mechanic === 'magic-matrix' && (
                  <MagicMatrixMechanic
                    key={spec.puzzleId}
                    spec={spec}
                    submitting={submitting}
                    onDraftChange={handleDraftChange}
                    onSubmit={handleSubmitAttempt}
                  />
                )}
                {spec.mechanic === 'astrolabe-rings' && (
                  <AstrolabeRingsMechanic
                    key={spec.puzzleId}
                    spec={spec}
                    submitting={submitting}
                    onDraftChange={handleDraftChange}
                    onSubmit={handleSubmitAttempt}
                  />
                )}
                {spec.mechanic === 'obsidian-echoes' && (
                  <ObsidianEchoMechanic
                    key={spec.puzzleId}
                    spec={spec}
                    submitting={submitting}
                    onDraftChange={handleDraftChange}
                    onSubmit={handleSubmitAttempt}
                  />
                )}
                {spec.mechanic === 'clockmaker-circuit' && (
                  <ClockmakerCircuitMechanic
                    key={spec.puzzleId}
                    spec={spec}
                    submitting={submitting}
                    onDraftChange={handleDraftChange}
                    onSubmit={handleSubmitAttempt}
                  />
                )}
                {spec.mechanic === 'polyalphabetic-seal' && (
                  <PolyalphabeticCipherMechanic
                    key={spec.puzzleId}
                    spec={spec}
                    submitting={submitting}
                    onDraftChange={handleDraftChange}
                    onSubmit={handleSubmitAttempt}
                  />
                )}
                {spec.mechanic === 'architect-gambit' && (
                  <ArchitectGambitMechanic
                    key={spec.puzzleId}
                    collectedWingOneRelics={collectedWingOneRelics}
                    submitting={submitting}
                    onDraftChange={handleDraftChange}
                    onSubmit={handleSubmitAttempt}
                  />
                )}
                {spec.mechanic === 'scenario-branch' && (
                  <ScenarioBranchMechanic
                    key={spec.puzzleId}
                    spec={spec}
                    submitting={submitting}
                    onDraftChange={handleDraftChange}
                    onSubmit={handleSubmitAttempt}
                  />
                )}
                {spec.mechanic === 'wing4-awaiting-owner' && (
                  <WingFourStructuralRoom key={spec.puzzleId} spec={spec} />
                )}
                {spec.mechanic === 'witnesses-archive' && (
                  <WitnessArchiveMechanic
                    key={spec.puzzleId}
                    spec={spec}
                    submitting={submitting}
                    onDraftChange={handleDraftChange}
                    onSaveArchiveState={async (payload) => {
                      if (isDevSimulation) {
                        const simRes = runDevSimWitnessArchive(payload);
                        setChronicleDiscoveredIds(getDevSimChronicleDiscoveredIds());
                        return simRes;
                      }
                      return saveWitnessArchiveProgress(payload);
                    }}
                  />
                )}
                {spec.mechanic === 'velvet-rabbit-gallery' && (
                  <VelvetRabbitGalleryMechanic
                    key={spec.puzzleId}
                    spec={spec}
                    stageProgress={v02StageProgress}
                    initialDraft={lastDraft}
                    submitting={submitting}
                    onDraftChange={handleDraftChange}
                    onSubmit={handleSubmitAttempt}
                  />
                )}
                {(spec.mechanic === 'chronicle-structural' ||
                  spec.mechanic === 'chronicle-final-synthesis') && (
                  <ChronicleStructuralRoom
                    key={spec.puzzleId}
                    spec={spec}
                    wingFiveUnlocked={wingFiveUnlockedLive}
                    completedLevelNumbers={wingFiveCompletedNums}
                    discoveredEvidenceIds={chronicleDiscoveredIds}
                  />
                )}
              </div>

              <div className="lg:col-span-5 space-y-5">
                <EvidenceClueInspector
                  wingId={wingNum}
                  levelNumber={levelNum}
                  hotspots={spec.hotspots}
                  activeHotspot={activeHotspot}
                  discoveredIds={discoveredIds}
                  collectedWingOneRelics={collectedWingOneRelics}
                  onCloseInspection={() => setActiveHotspot(null)}
                  onSelectEvidenceHotspot={(hs) => setActiveHotspot(hs)}
                />

                <HintProgressBar
                  spec={spec}
                  hints={spec.hints}
                  revealedCount={hintsRevealedCount}
                  companionAnchor={spec.companionAnchor}
                  disabled={spec.contentReadiness !== 'published' && spec.puzzleId !== 'wing-5-level-2'}
                  onRequestNextHint={() => void handleRequestHint()}
                />
              </div>
            </div>
            )}
          </>
        )}
      </div>

      {spec && completionModal && (
        <TrialCompletionOverlay
          open={completionModal.open}
          levelCode={spec.code}
          levelTitle={spec.title}
          reflection={completionModal.reflection}
          insight={completionModal.insight}
          sealAwarded={completionModal.sealAwarded}
          isSimulationMode={isDevSimulation}
          hasNextLevel={levelNum < wingMaxLevels && (isDevInspectAll || !(wingNum === 5 && levelNum === 2))}
          onProceedNext={() => {
            setCompletionModal(null);
            navigate(`/secret-chamber/wing/${wingNum}/level/${levelNum + 1}${suffix}`);
          }}
          onReturnToWing={() => {
            setCompletionModal(null);
            navigate(wingBackHref);
          }}
          onClose={() => setCompletionModal(null)}
        />
      )}
    </main>
  );
}
