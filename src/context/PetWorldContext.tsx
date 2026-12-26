import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';
import type { BeginningsChapterId } from '../data/beginningsBook';
import { useReadingFocus } from './ReadingFocusContext';
import { useSoundtrack } from './SoundtrackContext';
import { PET_PROFILES, scheduleIdlePetPreload } from '../components/pets/petAssets';
import { petAudioManager } from '../components/pets/PetAudioManager';
import { CatContextManager } from '../components/pets/CatContextManager';
import {
  createInitialRelationshipMemory,
  PetChoreographer,
} from '../components/pets/PetChoreographer';
import {
  CatDialogueManager,
  type ActiveTurnPayload,
  type EventLockedChoreographyTrigger,
} from '../components/pets/PetDialogueManager';
import { PetMoodEngine, type MoodEventKind } from '../components/pets/PetMoodEngine';
import { PetPhysicsStore } from '../components/pets/PetPhysicsStore';
import {
  clampDroppedPosition,
  getLandmarkSpot,
  pickSafeSpotForCat,
} from '../components/pets/PetSpatialNavigator';
import {
  mapClickTargetToTrigger,
  mapHoverTargetToTrigger,
  mapSectionIdToTrigger,
  resolveSectionFromPathname,
} from '../components/pets/PetWebsiteEventBridge';
import {
  PetDialogueRotationEngine,
  type RotationEngineDiagnosticsSnapshot,
} from '../components/pets/PetDialogueRotationEngine';
import type { ExtendedDialogueTrigger } from '../components/pets/dialogues';
import type {
  PawPrintMark,
  PetAnimationClip,
  PetContextSnapshot,
  PetDialogueBubble,
  PetDialogueFrequency,
  PetEntity,
  PetId,
  PetMoodSnapshot,
  PetPreferences,
  PetPresenceMode,
  PetSiteSection,
  PetState,
  PetSuggestionAction,
  PetSurfaceKind,
  PetToyProp,
  PetWaypoint,
  RelationshipSequence,
  RelationshipState,
  SemanticInteractionTarget,
} from '../components/pets/petTypes';

const PREFS_STORAGE_KEY = 'universe_pets_prefs_v1';

const DEFAULT_PREFS: PetPreferences = {
  enabled: true,
  soundEnabled: false,
  reducedAnimation: false,
  presenceMode: 'dynamic',
  dragEnabled: true,
  dialogueFrequency: 'balanced',
  contextualReactionsEnabled: true,
};

function readStoredPrefs(): PetPreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<PetPreferences>;
    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : DEFAULT_PREFS.enabled,
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : DEFAULT_PREFS.soundEnabled,
      reducedAnimation:
        typeof parsed.reducedAnimation === 'boolean'
          ? parsed.reducedAnimation
          : DEFAULT_PREFS.reducedAnimation,
      presenceMode:
        parsed.presenceMode === 'dynamic' ||
        parsed.presenceMode === 'both' ||
        parsed.presenceMode === 'zara' ||
        parsed.presenceMode === 'ash'
          ? parsed.presenceMode
          : DEFAULT_PREFS.presenceMode,
      dragEnabled:
        typeof parsed.dragEnabled === 'boolean' ? parsed.dragEnabled : DEFAULT_PREFS.dragEnabled,
      dialogueFrequency:
        parsed.dialogueFrequency === 'quiet' ||
        parsed.dialogueFrequency === 'balanced' ||
        parsed.dialogueFrequency === 'chatty'
          ? parsed.dialogueFrequency
          : DEFAULT_PREFS.dialogueFrequency,
      contextualReactionsEnabled:
        typeof parsed.contextualReactionsEnabled === 'boolean'
          ? parsed.contextualReactionsEnabled
          : DEFAULT_PREFS.contextualReactionsEnabled,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function writeStoredPrefs(prefs: PetPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage restriction
  }
}

// Route & semantic target trigger mappers live in PetWebsiteEventBridge.ts

function createInitialPet(id: PetId, present: boolean, x: number, y: number): PetEntity {
  const profile = PET_PROFILES[id];
  const initialState: PetState = id === 'zara' ? 'SITTING' : 'RESTING';
  const initialClip: PetAnimationClip = id === 'zara' ? 'idle_front' : 'lie_sphinx';
  return {
    id,
    present,
    entering: false,
    leaving: false,
    entryEdge: id === 'zara' ? 'left' : 'right',
    state: initialState,
    clip: initialClip,
    facing: id === 'zara' ? 'right' : 'left',
    x,
    y,
    targetX: x,
    targetY: y,
    speedPxPerSec: profile.walkSpeed,
    speedTier: 'rest',
    surface: 'floor',
    stateChangedAt: Date.now(),
    stateDurationMs: id === 'zara' ? 3800 : 5200,
    stateCooldowns: {},
    blinking: false,
    slowBlinking: false,
    purring: false,
    earPerk: 0,
    headTiltDeg: 0,
    lookTarget: null,
    microCue: 'none',
    sessionInteractions: 0,
    lastInteractedAt: 0,
    isDragging: false,
  };
}

export interface PetWorldContextValue {
  pets: Record<PetId, PetEntity>;
  moods: Record<PetId, PetMoodSnapshot>;
  physicsStore: PetPhysicsStore;
  bubbles: Record<PetId, PetDialogueBubble | null>;
  pawPrints: PawPrintMark[];
  toy: PetToyProp;
  relationship: RelationshipState;
  preferences: PetPreferences;
  effectiveReducedMotion: boolean;
  siteContext: PetContextSnapshot;
  isSuppressedOnRoute: boolean;
  /* User preference & moment actions */
  setEnabled: (enabled: boolean) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setReducedAnimation: (reduced: boolean) => void;
  setPresenceMode: (mode: PetPresenceMode) => void;
  setDragEnabled: (enabled: boolean) => void;
  setDialogueFrequency: (frequency: PetDialogueFrequency) => void;
  setContextualReactionsEnabled: (enabled: boolean) => void;
  inviteBothCats: () => void;
  triggerMoment: (sequence: RelationshipSequence) => void;
  /* Touch, pointer & bubble interaction handlers */
  handleTap: (petId: PetId, pointerX: number, pointerY: number) => void;
  handleDoubleTap: (petId: PetId) => void;
  handleLongPress: (petId: PetId) => void;
  handlePetStroke: (petId: PetId) => void;
  handleDragStart: (petId: PetId) => void;
  handleDragMove: (petId: PetId, clientX: number, clientY: number) => void;
  handleDragEnd: (petId: PetId, clientX: number, clientY: number) => void;
  handleAcceptSuggestion: (suggestion: PetSuggestionAction, petId: PetId) => void;
  handleDismissBubble: (petId: PetId, suggestion?: PetSuggestionAction) => void;
  /* Contextual event reporters for book, lightbox, videos, letters, maps, and chapters */
  reportBookState: (info: {
    bookOpen: boolean;
    chapterId: BeginningsChapterId | null;
    pageNumber: number | null;
  }) => void;
  reportPageTurn: (chapterId: BeginningsChapterId | null) => void;
  reportVideoPlayback: (playing: boolean) => void;
  reportLightboxChange: (open: boolean) => void;
  reportLetterState: (info: {
    open: boolean;
    characterName: string | null;
    narrationPlaying: boolean;
  }) => void;
  reportFirstDateMapState: (info: { active: boolean; stopTitle: string | null }) => void;
  reportSarjapurRoutePhase: (active: boolean, phase: string | null) => void;
  reportMemoryCardInteraction: (kind: 'open' | 'close') => void;
  /* Development-only Dialogue Engine Diagnostics */
  getDialogueDiagnostics: () => RotationEngineDiagnosticsSnapshot;
  exportDialogueDiagnosticsJson: () => string;
  devResetDialogueQueues: () => Promise<void>;
}

const PetWorldContext = createContext<PetWorldContextValue | undefined>(undefined);

export function PetWorldProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const osReducedMotion = Boolean(useReducedMotion());
  const { focusMode: readingFocusActive } = useReadingFocus();
  const { isPlaying: soundtrackPlaying, suspendedByMedia } = useSoundtrack();

  const [preferences, setPreferences] = useState<PetPreferences>(() => readStoredPrefs());
  const prefsRef = useRef<PetPreferences>(preferences);
  prefsRef.current = preferences;

  const soundtrackPlayingRef = useRef(soundtrackPlaying);
  const prevSoundtrackPlayingRef = useRef(soundtrackPlaying);
  soundtrackPlayingRef.current = soundtrackPlaying;

  const suspendedByMediaRef = useRef(suspendedByMedia);
  suspendedByMediaRef.current = suspendedByMedia;

  const effectiveReducedMotion = osReducedMotion || preferences.reducedAnimation;
  const reducedMotionRef = useRef(effectiveReducedMotion);
  reducedMotionRef.current = effectiveReducedMotion;

  const initialVw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const initialVh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const initialZaraPos = useRef({
    x: Math.max(108, Math.round(initialVw * 0.24)),
    y: initialVh - 14,
  });
  const initialAshPos = useRef({
    x: Math.min(initialVw - 210, Math.round(initialVw * 0.68)),
    y: initialVh - 14,
  });

  // Decoupled 60fps physics store (runs independently of React Context state!)
  const physicsStoreRef = useRef<PetPhysicsStore | null>(null);
  if (!physicsStoreRef.current) {
    physicsStoreRef.current = new PetPhysicsStore({
      zara: initialZaraPos.current,
      ash: initialAshPos.current,
    });
  }
  const physicsStore = physicsStoreRef.current;

  const [pets, setPets] = useState<Record<PetId, PetEntity>>(() => ({
    zara: createInitialPet('zara', true, initialZaraPos.current.x, initialZaraPos.current.y),
    ash: createInitialPet('ash', true, initialAshPos.current.x, initialAshPos.current.y),
  }));
  const petsRef = useRef<Record<PetId, PetEntity>>(pets);
  petsRef.current = pets;

  const [bubbles, setBubbles] = useState<Record<PetId, PetDialogueBubble | null>>({
    zara: null,
    ash: null,
  });

  const [pawPrints, setPawPrints] = useState<PawPrintMark[]>([]);
  const [toy, setToy] = useState<PetToyProp>({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    rotation: 0,
  });

  const [relationship, setRelationshipState] = useState<RelationshipState>(() => ({
    activeSequence: null,
    startedAt: 0,
    durationMs: 0,
    step: 0,
    initiator: null,
    affectionScore: 72,
    lastSequenceAt: 0,
    lastSequenceType: null,
    memory: createInitialRelationshipMemory(),
  }));
  const relationshipRef = useRef(relationship);
  relationshipRef.current = relationship;

  const setRelationship = useCallback((next: RelationshipState) => {
    relationshipRef.current = next;
    setRelationshipState(next);
  }, []);

  const moodEngineRef = useRef<PetMoodEngine | null>(null);
  if (!moodEngineRef.current) {
    moodEngineRef.current = new PetMoodEngine();
  }
  const [moods, setMoods] = useState<Record<PetId, PetMoodSnapshot>>(() => ({
    zara: moodEngineRef.current!.getSnapshot('zara'),
    ash: moodEngineRef.current!.getSnapshot('ash'),
  }));
  const moodsRef = useRef<Record<PetId, PetMoodSnapshot>>(moods);
  moodsRef.current = moods;

  const syncMoodsFromEngine = useCallback(() => {
    const engine = moodEngineRef.current;
    if (!engine) return;
    const next: Record<PetId, PetMoodSnapshot> = {
      zara: engine.getSnapshot('zara'),
      ash: engine.getSnapshot('ash'),
    };
    moodsRef.current = next;
    setMoods(next);
    dialogueManagerRef.current?.updateContext({
      moods: {
        zara: next.zara.currentMood,
        ash: next.ash.currentMood,
      },
    });
  }, []);

  const applyMoodEvent = useCallback(
    (petId: PetId, event: MoodEventKind) => {
      const engine = moodEngineRef.current;
      if (!engine) return;
      engine.applyEvent(petId, event, Date.now());
      syncMoodsFromEngine();
    },
    [syncMoodsFromEngine]
  );

  const [siteContext, setSiteContext] = useState<PetContextSnapshot>(() => ({
    pathname: location.pathname,
    pageId: resolveSectionFromPathname(location.pathname),
    section: resolveSectionFromPathname(location.pathname),
    semanticSectionId: null,
    visibleSectionIds: [],
    bookOpen: false,
    activeChapterId: null,
    activePageNumber: null,
    videoPlaying: false,
    soundtrackPlaying,
    lightboxOpen: false,
    letterOpen: false,
    letterCharacterName: null,
    letterNarrationPlaying: false,
    readingFocusActive,
    modalOpen: false,
    sarjapurRouteActive: false,
    sarjapurPhase: null,
    firstDateMapActive: false,
    firstDateStopTitle: null,
    bunnyVisible: false,
    hoveredTarget: null,
    lastClickedTarget: null,
    lastInteractionKind: null,
    lastUserActivityAt: Date.now(),
    lastScrollAt: 0,
    lastScrollDeltaY: 0,
    lastPageTurnAt: 0,
    revisitedChapter: false,
    visitedSections: [],
    acceptedSuggestionIds: [],
    dismissedSuggestionIds: [],
  }));
  const contextRef = useRef<PetContextSnapshot>(siteContext);
  contextRef.current = siteContext;

  const visitedChaptersRef = useRef<Set<string>>(new Set());
  const announcedVisibleSectionsRef = useRef<Set<string>>(new Set());
  const bubbleIdRef = useRef(1);
  const pawIdRef = useRef(1);
  const presenceChangeAtRef = useRef(Date.now());
  const lastLeftEdgeRef = useRef<Record<PetId, 'left' | 'right'>>({ zara: 'left', ash: 'right' });
  const scheduledTimeoutsRef = useRef<number[]>([]);
  const lastScrollYRef = useRef<number>(typeof window !== 'undefined' ? window.scrollY : 0);
  const contextManagerRef = useRef<CatContextManager | null>(null);

  const isSuppressedOnRoute = siteContext.section === 'secret-chamber';

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      scheduledTimeoutsRef.current = scheduledTimeoutsRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    scheduledTimeoutsRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return scheduleIdlePetPreload();
  }, []);

  useEffect(() => {
    return () => {
      scheduledTimeoutsRef.current.forEach((id) => window.clearTimeout(id));
      scheduledTimeoutsRef.current = [];
    };
  }, []);

  const playSound = useCallback((petId: PetId, kind: 'meow' | 'purr' | 'chirp' | 'trill' | 'paw') => {
    petAudioManager.play(petId, kind, {
      soundEnabled: prefsRef.current.soundEnabled,
      videoPlaying: contextRef.current.videoPlaying || suspendedByMediaRef.current,
      soundtrackPlaying: soundtrackPlayingRef.current,
    });
  }, []);

  const clearAllBubbles = useCallback(() => {
    setBubbles({ zara: null, ash: null });
  }, []);

  const rotationEngineRef = useRef<PetDialogueRotationEngine | null>(null);
  if (!rotationEngineRef.current) {
    rotationEngineRef.current = new PetDialogueRotationEngine();
  }

  const dialogueManagerRef = useRef<CatDialogueManager | null>(null);
  const emitTurnHandlerRef = useRef<(payload: ActiveTurnPayload) => void>(() => {});
  const ambientChoreographyHandlerRef = useRef<
    (trigger: 'two_cat_play' | 'two_cat_spot' | 'explore_pair') => void
  >(() => {});

  if (!dialogueManagerRef.current) {
    dialogueManagerRef.current = new CatDialogueManager({
      rotationEngine: rotationEngineRef.current,
      confirmMode: 'explicit',
      onEmitTurn: (payload) => emitTurnHandlerRef.current(payload),
      onClearBubbles: () => setBubbles({ zara: null, ash: null }),
      onAmbientChoreographyTrigger: (trigger) => ambientChoreographyHandlerRef.current(trigger),
    });
  }

  const triggerChoreographyDialogue = useCallback(
    (trigger: EventLockedChoreographyTrigger): boolean => {
      return dialogueManagerRef.current?.triggerChoreographyDialogue(trigger) ?? false;
    },
    []
  );

  const updatePet = useCallback((petId: PetId, updater: (prev: PetEntity) => PetEntity) => {
    setPets((prev) => {
      const nextPet = updater(prev[petId]);
      const next = { ...prev, [petId]: nextPet };
      petsRef.current = next;
      return next;
    });
  }, []);

  const setPetStateMeta = useCallback(
    (
      petId: PetId,
      state: PetState,
      clip: PetAnimationClip,
      durationMs: number,
      extras?: Partial<PetEntity>
    ) => {
      const now = Date.now();
      const k = physicsStore.get(petId);
      const isStationary =
        state !== 'WALKING' &&
        state !== 'TROTTING' &&
        state !== 'RUNNING' &&
        state !== 'SPRINTING' &&
        state !== 'JUMPING' &&
        state !== 'POUNCING' &&
        state !== 'EXPLORING' &&
        state !== 'FOLLOWING' &&
        state !== 'LEAVING' &&
        state !== 'RETURNING';

      if (isStationary) {
        physicsStore.setStationaryClip(petId, clip, {
          facing: extras?.facing,
          lookTarget: extras?.lookTarget,
          headTiltDeg: extras?.headTiltDeg,
          purring: extras?.purring ?? (state === 'AFFECTIONATE' || state === 'CUDDLING'),
          slowBlinking: extras?.slowBlinking ?? false,
          allowBrakeSkid: false,
        });
      }

      updatePet(petId, (p) => ({
        ...p,
        x: k.x,
        y: k.y,
        state,
        clip,
        facing: extras?.facing ?? k.facing,
        stateChangedAt: now,
        stateDurationMs: durationMs,
        stateCooldowns: {
          ...p.stateCooldowns,
          [state]: now + Math.max(durationMs + 4000, 10000),
        },
        purring: extras?.purring ?? (state === 'AFFECTIONATE' || state === 'CUDDLING'),
        slowBlinking: extras?.slowBlinking ?? false,
        microCue:
          extras?.microCue ??
          (state === 'SLEEPING'
            ? 'zzz'
            : state === 'AFFECTIONATE' || state === 'CUDDLING'
              ? 'heart'
              : state === 'STARTLED'
                ? 'exclaim'
                : state === 'ANNOYED'
                  ? 'annoyed'
                  : state === 'OBSERVING' || state === 'SNIFFING'
                    ? 'question'
                    : 'none'),
        ...extras,
      }));
    },
    [physicsStore, updatePet]
  );

  const moveCatAlongWaypoints = useCallback(
    (
      petId: PetId,
      waypoints: PetWaypoint[],
      state: PetState,
      durationMs: number,
      options?: {
        surface?: PetSurfaceKind;
        lookTarget?: { x: number; y: number } | null;
        microCue?: PetEntity['microCue'];
      }
    ) => {
      if (waypoints.length === 0) return;
      const last = waypoints[waypoints.length - 1];
      physicsStore.setWaypoints(petId, waypoints, {
        surface: options?.surface,
        lookTarget: options?.lookTarget,
      });
      updatePet(petId, (p) => ({
        ...p,
        state,
        targetX: last.x,
        targetY: last.y,
        speedTier: last.speedTier,
        surface: options?.surface ?? p.surface,
        stateChangedAt: Date.now(),
        stateDurationMs: durationMs,
        purring: false,
        slowBlinking: false,
        microCue: options?.microCue ?? 'none',
        lookTarget: options?.lookTarget ?? null,
      }));
    },
    [physicsStore, updatePet]
  );

  const jumpCatTo = useCallback(
    (
      petId: PetId,
      x: number,
      y: number,
      peakPx: number,
      kind: 'leap' | 'pounce',
      surface?: PetSurfaceKind
    ) => {
      physicsStore.launchJump(petId, x, y, peakPx, kind, surface);
      updatePet(petId, (p) => ({
        ...p,
        state: kind === 'pounce' ? 'POUNCING' : 'JUMPING',
        clip: 'crouch_stalk',
        targetX: x,
        targetY: y,
        surface: surface ?? p.surface,
        stateChangedAt: Date.now(),
        stateDurationMs: 1600,
        purring: false,
        microCue: kind === 'pounce' ? 'exclaim' : 'none',
      }));
    },
    [physicsStore, updatePet]
  );

  // Keep dialogue turn emission & animation dispatch synchronized with latest callbacks
  emitTurnHandlerRef.current = (payload: ActiveTurnPayload) => {
    const { thread, entry, durationMs } = payload;
    const speaker = entry.speaker;
    const now = Date.now();
    const ctx = contextRef.current;

    if (
      !prefsRef.current.enabled ||
      !petsRef.current[speaker]?.present ||
      ctx.section === 'secret-chamber' ||
      ctx.videoPlaying ||
      ctx.lightboxOpen ||
      ctx.readingFocusActive ||
      ctx.letterOpen ||
      ctx.letterNarrationPlaying
    ) {
      if (payload.reservationToken) {
        dialogueManagerRef.current?.releaseReservation(payload.reservationToken, 'renderer_suppressed');
      }
      return;
    }

    // Show single non-overlapping speech or thought bubble on the speaking cat
    const id = bubbleIdRef.current++;
    const bubble: PetDialogueBubble = {
      id,
      petId: speaker,
      text: entry.text,
      tone: entry.tone,
      bubbleStyle: entry.bubbleStyle,
      dialogueId: entry.id,
      threadId: thread.threadId,
      mood: payload.mood ?? moodsRef.current[speaker]?.currentMood,
      suggestion: payload.suggestion,
      dismissalPolicy: payload.dismissalPolicy ?? 'manual_or_auto',
      expiresAt: now + durationMs,
    };
    setBubbles({
      zara: speaker === 'zara' ? bubble : null,
      ash: speaker === 'ash' ? bubble : null,
    });
    if (payload.reservationToken) {
      dialogueManagerRef.current?.confirmTurnDisplayed(payload.reservationToken, entry.id);
    }
    scheduleTimeout(() => {
      setBubbles((prev) => (prev[speaker]?.id === id ? { ...prev, [speaker]: null } : prev));
    }, durationMs);

    // Gated synthesized cat sound cue (muted by default; zero English TTS)
    if (entry.soundCue !== 'none') {
      playSound(speaker, entry.soundCue);
    }

    // Dispatch speaker's verified animation clip when not mid-drag or mid-jump
    const pet = petsRef.current[speaker];
    const k = physicsStore.get(speaker);
    if (pet.present && !pet.isDragging && !pet.leaving && k.jumpPhase === 'none') {
      const partnerId: PetId = speaker === 'zara' ? 'ash' : 'zara';
      const pk = physicsStore.get(partnerId);
      const facePartner =
        (entry.recipient === 'zara' || entry.recipient === 'ash') && petsRef.current[partnerId].present
          ? pk.x >= k.x
            ? ('right' as const)
            : ('left' as const)
          : undefined;

      const clip = payload.animationClip ?? entry.animationClip;
      const isLocomotionClip =
        clip === 'walk_slow' ||
        clip === 'walk_side' ||
        clip === 'walk_front' ||
        clip === 'walk_back' ||
        clip === 'trot_side' ||
        clip === 'run_side';

      if (!isLocomotionClip && k.waypoints.length === 0) {
        const mappedState: PetState =
          clip === 'cuddle_curl'
            ? 'CUDDLING'
            : clip === 'lie_sphinx'
              ? 'RESTING'
              : clip === 'annoyed'
                ? 'ANNOYED'
                : clip === 'startled'
                  ? 'STARTLED'
                  : clip === 'sniff_low'
                    ? 'SNIFFING'
                    : clip === 'wake_shake'
                      ? 'WAKING'
                      : clip === 'affectionate' || clip === 'head_rub' || clip === 'nose_greet'
                        ? 'AFFECTIONATE'
                        : clip === 'playful_paw' ||
                            clip === 'swat_lunge' ||
                            clip === 'roll_side' ||
                            clip === 'excited_perk' ||
                            clip === 'crouch_stalk'
                          ? 'PLAYING'
                          : 'OBSERVING';

        setPetStateMeta(speaker, mappedState, clip, Math.max(durationMs, 2400), {
          facing: facePartner ?? k.facing,
          slowBlinking: clip === 'affectionate' || clip === 'head_rub',
        });

        if (entry.followUpClip && entry.followUpClip !== 'run_side') {
          scheduleTimeout(() => {
            if (!petsRef.current[speaker].isDragging && physicsStore.get(speaker).waypoints.length === 0) {
              physicsStore.setStationaryClip(speaker, entry.followUpClip!);
            }
          }, 680);
        }
      }
    }

    // If a two-cat dialogue specifies a gentle linked relationship sequence, invite choreographer when idle
    if (
      payload.linkedSequence &&
      payload.turnIndex === 0 &&
      petsRef.current.zara.present &&
      petsRef.current.ash.present &&
      !petsRef.current.zara.isDragging &&
      !petsRef.current.ash.isDragging
    ) {
      const rel = relationshipRef.current;
      if (!rel.activeSequence || now >= rel.startedAt + rel.durationMs) {
        scheduleTimeout(() => {
          const cur = contextRef.current;
          if (!cur.videoPlaying && !cur.letterOpen && !cur.readingFocusActive && !cur.lightboxOpen) {
            choreographerRef.current?.startTwoCatSequence(payload.linkedSequence);
          }
        }, 420);
      }
    }
  };

  ambientChoreographyHandlerRef.current = (trigger) => {
    const z = petsRef.current.zara;
    const a = petsRef.current.ash;
    if (!z.present || !a.present || z.isDragging || a.isDragging) return;
    const rel = relationshipRef.current;
    if (rel.activeSequence && Date.now() < rel.startedAt + rel.durationMs) return;

    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    const floorY = vh - (vw < 640 ? 12 : 14);
    const zk = physicsStore.get('zara');
    const ak = physicsStore.get('ash');

    if (trigger === 'two_cat_play') {
      const targetX = Math.max(92, Math.min(vw - 110, ak.x + (ak.x > vw * 0.5 ? -76 : 76)));
      moveCatAlongWaypoints('zara', [{ x: targetX, y: floorY, speedTier: 'trot' }], 'PLAYING', 2600, {
        surface: 'floor',
      });
    } else if (trigger === 'two_cat_spot') {
      const meetX = Math.max(120, Math.min(vw - 140, (zk.x + ak.x) * 0.5));
      moveCatAlongWaypoints('zara', [{ x: meetX - 30, y: floorY, speedTier: 'normal' }], 'RESTING', 3400, {
        surface: 'floor',
      });
      moveCatAlongWaypoints('ash', [{ x: meetX + 34, y: floorY, speedTier: 'slow' }], 'RESTING', 3400, {
        surface: 'floor',
      });
    } else if (trigger === 'explore_pair') {
      const spot = pickSafeSpotForCat('zara', contextRef.current);
      moveCatAlongWaypoints('zara', [{ x: spot.x, y: spot.y, speedTier: 'trot' }], 'EXPLORING', 3200, {
        surface: spot.surface,
      });
      const followX = Math.max(92, Math.min(vw - 110, spot.x + (spot.x > vw * 0.5 ? -74 : 74)));
      moveCatAlongWaypoints('ash', [{ x: followX, y: spot.y, speedTier: 'normal' }], 'FOLLOWING', 3400, {
        surface: spot.surface,
      });
    }
  };

  // Start UnifiedAmbientScheduler + CatDialogueManager lifecycle & hydrate persistent rotation engine
  useEffect(() => {
    const mgr = dialogueManagerRef.current;
    const engine = rotationEngineRef.current;
    if (!mgr) return;
    let cancelled = false;

    mgr.updateContext({
      section: contextRef.current.section,
      semanticSectionId: contextRef.current.semanticSectionId,
      activeChapterId: contextRef.current.activeChapterId,
      presentPets: { zara: petsRef.current.zara.present, ash: petsRef.current.ash.present },
      moods: {
        zara: moodsRef.current.zara.currentMood,
        ash: moodsRef.current.ash.currentMood,
      },
      dialogueFrequency: prefsRef.current.dialogueFrequency,
      contextualReactionsEnabled: prefsRef.current.contextualReactionsEnabled,
      readingFocusActive: contextRef.current.readingFocusActive,
      letterOpen: contextRef.current.letterOpen,
      letterNarrationPlaying: contextRef.current.letterNarrationPlaying,
      soundtrackPlaying: soundtrackPlayingRef.current,
    });
    mgr.setEnabled(prefsRef.current.enabled && !isSuppressedOnRoute);
    mgr.start();

    void (engine?.ready() ?? Promise.resolve()).then(() => {
      if (cancelled || !prefsRef.current.enabled || isSuppressedOnRoute) return;
      const snap = engine?.getDiagnosticsSnapshot();
      if (contextRef.current.section === 'home') {
        if (snap?.isReturningVisitor && Math.random() < 0.45) {
          mgr.triggerReturnVisitGreeting();
        } else {
          mgr.triggerHomepageGreeting();
        }
      } else if (snap?.isReturningVisitor) {
        mgr.triggerReturnVisitGreeting();
      }
    });

    return () => {
      cancelled = true;
      mgr.setEnabled(false);
    };
  }, [isSuppressedOnRoute]);

  useEffect(() => {
    dialogueManagerRef.current?.setEnabled(preferences.enabled && !isSuppressedOnRoute);
  }, [isSuppressedOnRoute, preferences.enabled]);

  useEffect(() => {
    dialogueManagerRef.current?.updateContext({
      dialogueFrequency: preferences.dialogueFrequency,
      contextualReactionsEnabled: preferences.contextualReactionsEnabled,
    });
    contextManagerRef.current?.setEnabled(
      preferences.enabled && preferences.contextualReactionsEnabled && !isSuppressedOnRoute
    );
  }, [
    isSuppressedOnRoute,
    preferences.contextualReactionsEnabled,
    preferences.dialogueFrequency,
    preferences.enabled,
  ]);

  useEffect(() => {
    dialogueManagerRef.current?.updateContext({
      presentPets: { zara: pets.zara.present, ash: pets.ash.present },
    });
  }, [pets.ash.present, pets.zara.present]);

  // Sync Reading Focus Mode into context & dialogue suppression
  useEffect(() => {
    contextRef.current = {
      ...contextRef.current,
      readingFocusActive,
    };
    setSiteContext((prev) =>
      prev.readingFocusActive === readingFocusActive ? prev : { ...prev, readingFocusActive }
    );
    dialogueManagerRef.current?.updateContext({ readingFocusActive });
    if (readingFocusActive) {
      clearAllBubbles();
    }
  }, [clearAllBubbles, readingFocusActive]);

  // Sync Soundtrack playback into context + gentle non-moving reaction on toggle
  useEffect(() => {
    contextRef.current = {
      ...contextRef.current,
      soundtrackPlaying,
    };
    dialogueManagerRef.current?.updateContext({ soundtrackPlaying });

    if (prevSoundtrackPlayingRef.current !== soundtrackPlaying) {
      prevSoundtrackPlayingRef.current = soundtrackPlaying;
      if (prefsRef.current.enabled && !isSuppressedOnRoute && !contextRef.current.videoPlaying) {
        if (soundtrackPlaying) {
          applyMoodEvent('ash', 'media_watching');
          dialogueManagerRef.current?.triggerExtendedContextEvent('soundtrack.play', { tier: 2 });
        } else {
          dialogueManagerRef.current?.triggerExtendedContextEvent('soundtrack.pause', { tier: 2 });
        }
      }
    }
  }, [applyMoodEvent, isSuppressedOnRoute, soundtrackPlaying]);

  // Create choreographer once with MoodEngine & Utility BehaviourDirector hooks
  const choreographerRef = useRef<PetChoreographer | null>(null);
  if (!choreographerRef.current) {
    choreographerRef.current = new PetChoreographer({
      physics: physicsStore,
      getPets: () => petsRef.current,
      getContext: () => contextRef.current,
      getRelationship: () => relationshipRef.current,
      setRelationship,
      setPetStateMeta,
      moveCatAlongWaypoints,
      jumpCatTo,
      triggerChoreographyDialogue,
      playSound,
      setToy,
      isReducedMotion: () => reducedMotionRef.current,
      getMoods: () => moodsRef.current,
      onBehaviourRecorded: (petId, behaviourKey) => {
        moodEngineRef.current?.recordBehaviour(petId, behaviourKey);
      },
      onMoodEvent: (petId, event) => {
        applyMoodEvent(petId, event);
      },
    });
  }

  useEffect(() => {
    const ch = choreographerRef.current;
    return () => {
      ch?.destroy();
    };
  }, []);

  // Gentle 6-second autonomous mood drift loop (strictly session-only; never triggered by scroll)
  useEffect(() => {
    if (!preferences.enabled || isSuppressedOnRoute) return;
    const timer = window.setInterval(() => {
      if (document.hidden || !moodEngineRef.current) return;
      const z = petsRef.current.zara;
      const a = petsRef.current.ash;
      const transitions = moodEngineRef.current.tick(6000, Date.now(), {
        zara: z.state === 'SLEEPING' || z.state === 'RESTING' || z.state === 'CUDDLING',
        ash: a.state === 'SLEEPING' || a.state === 'RESTING' || a.state === 'CUDDLING',
      });
      syncMoodsFromEngine();
      if (transitions.some((t) => t.changed) && Math.random() < 0.25) {
        const changed = transitions.find((t) => t.changed);
        if (changed) {
          dialogueManagerRef.current?.triggerExtendedContextEvent('mood.transition', {
            tier: 3,
            preferredSpeaker: changed.petId,
          });
        }
      }
    }, 6000);
    return () => window.clearInterval(timer);
  }, [isSuppressedOnRoute, preferences.enabled, syncMoodsFromEngine]);

  // Attach local, session-only semantic website context manager (hover dwell, clicks, visible sections, ephemeral gaze)
  useEffect(() => {
    if (!preferences.enabled || isSuppressedOnRoute) return;
    const manager = new CatContextManager({
      onPointerGazeUpdate: (gaze) => {
        contextRef.current.lastUserActivityAt = gaze.updatedAt;
        dialogueManagerRef.current?.recordUserActivity(gaze.updatedAt);
        // Subtle ephemeral eye/head gaze ONLY when cats are calm/resting — NEVER moves cats or speaks
        (['zara', 'ash'] as PetId[]).forEach((id) => {
          const k = physicsStore.get(id);
          if (k.present && k.speed < 10 && k.jumpPhase === 'none') {
            k.lookTarget = { x: gaze.x, y: gaze.y };
          }
        });
      },
      onHoverDwell: (target) => {
        contextRef.current = {
          ...contextRef.current,
          hoveredTarget: target,
          lastInteractionKind: `hover:${target.contextKind}`,
          lastUserActivityAt: target.timestamp,
        };
        if (target.rect) {
          const watcher: PetId = petsRef.current.zara.present ? 'zara' : 'ash';
          const k = physicsStore.get(watcher);
          if (k.present && k.speed < 10 && k.jumpPhase === 'none') {
            k.lookTarget = { x: target.rect.x, y: target.rect.y };
            k.headTiltDeg = watcher === 'zara' ? 4 : -3;
          }
          applyMoodEvent(watcher, 'semantic_interest');
        }
        const trigger = mapHoverTargetToTrigger(target);
        dialogueManagerRef.current?.triggerExtendedContextEvent(trigger, { tier: 2 });
      },
      onHoverLeave: () => {
        contextRef.current.hoveredTarget = null;
      },
      onSemanticClick: (target) => {
        contextRef.current = {
          ...contextRef.current,
          lastClickedTarget: target,
          lastInteractionKind: `click:${target.contextKind}`,
          lastUserActivityAt: target.timestamp,
        };
        const trigger = mapClickTargetToTrigger(target, {
          section: contextRef.current.section,
          activeChapterId: contextRef.current.activeChapterId,
        });
        dialogueManagerRef.current?.triggerExtendedContextEvent(trigger, { tier: 2 });
      },
      onVisibleSectionsChange: (visibleIds, primaryId) => {
        const visited = manager.getVisitedSections();
        contextRef.current = {
          ...contextRef.current,
          visibleSectionIds: visibleIds,
          semanticSectionId: primaryId,
          visitedSections: visited,
        };
        dialogueManagerRef.current?.updateContext({
          visitedSections: visited,
          semanticSectionId: primaryId,
        });

        if (primaryId && !announcedVisibleSectionsRef.current.has(primaryId)) {
          announcedVisibleSectionsRef.current.add(primaryId);
          const trigger = mapSectionIdToTrigger(primaryId);
          if (trigger && prefsRef.current.contextualReactionsEnabled) {
            dialogueManagerRef.current?.triggerExtendedContextEvent(trigger, { tier: 2 });
          }
        }
      },
    });

    manager.setEnabled(prefsRef.current.contextualReactionsEnabled);
    manager.attach();
    contextManagerRef.current = manager;

    return () => {
      manager.detach();
      if (contextManagerRef.current === manager) {
        contextManagerRef.current = null;
      }
    };
  }, [applyMoodEvent, isSuppressedOnRoute, physicsStore, preferences.enabled]);

  const spawnCatFromEdge = useCallback(
    (petId: PetId, preferredEdge?: 'left' | 'right') => {
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
      const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
      const edge = preferredEdge ?? (Math.random() < 0.5 ? 'left' : 'right');
      const startX = edge === 'left' ? -64 : vw + 64;
      const floorY = vh - (vw < 640 ? 12 : 14);
      const spot = pickSafeSpotForCat(petId, contextRef.current, { preferFloor: true });

      physicsStore.patch(petId, {
        present: true,
        isDragging: false,
        x: startX,
        y: floorY,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        speed: 0,
        facing: edge === 'left' ? 'right' : 'left',
        surface: 'floor',
        jumpPhase: 'none',
        brakeTimerMs: 0,
      });

      physicsStore.setWaypoints(petId, [{ x: spot.x, y: spot.y, speedTier: petId === 'zara' ? 'trot' : 'normal' }], {
        surface: spot.surface,
      });

      updatePet(petId, (p) => ({
        ...p,
        present: true,
        entering: true,
        leaving: false,
        entryEdge: edge,
        x: startX,
        y: floorY,
        targetX: spot.x,
        targetY: spot.y,
        facing: edge === 'left' ? 'right' : 'left',
        state: 'RETURNING',
        clip: 'walk_side',
        surface: spot.surface,
        stateChangedAt: Date.now(),
        stateDurationMs: 4800,
        microCue: 'none',
      }));
    },
    [physicsStore, updatePet]
  );

  const sendCatLeaving = useCallback(
    (petId: PetId) => {
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
      const p = petsRef.current[petId];
      if (!p.present || p.leaving || p.isDragging) return;
      choreographerRef.current?.cancelActiveSequence();

      const k = physicsStore.get(petId);
      const exitEdge: 'left' | 'right' = k.x < vw * 0.5 ? 'left' : 'right';
      lastLeftEdgeRef.current[petId] = exitEdge;
      const exitX = exitEdge === 'left' ? -80 : vw + 80;

      physicsStore.setWaypoints(petId, [{ x: exitX, y: k.y, speedTier: 'trot' }], { surface: 'floor' });
      updatePet(petId, (curr) => ({
        ...curr,
        leaving: true,
        entering: false,
        state: 'LEAVING',
        facing: exitEdge === 'left' ? 'left' : 'right',
        targetX: exitX,
        targetY: k.y,
        stateChangedAt: Date.now(),
        stateDurationMs: 6500,
        microCue: 'none',
      }));
    },
    [physicsStore, updatePet]
  );

  // Wire physics arrival, paw-print, and scroll-relocate callbacks
  useEffect(() => {
    physicsStore.onArrive = ({ petId, x, y, clipOnArrive, facingOnArrive }) => {
      const p = petsRef.current[petId];
      if (!p.present) return;

      if (p.leaving) {
        physicsStore.patch(petId, { present: false, vx: 0, vy: 0, speed: 0 });
        updatePet(petId, (curr) => ({
          ...curr,
          present: false,
          leaving: false,
          state: 'IDLE',
          clip: 'idle_front',
        }));
        return;
      }

      // If part of an active choreographed sequence, preserve the choreographer's flow cleanly
      const rel = relationshipRef.current;
      if (rel.activeSequence && Date.now() < rel.startedAt + rel.durationMs) {
        updatePet(petId, (curr) => ({
          ...curr,
          entering: false,
          x,
          y,
          facing: facingOnArrive ?? curr.facing,
          clip: clipOnArrive ?? curr.clip,
        }));
        return;
      }

      const restingClip: PetAnimationClip =
        clipOnArrive ??
        (Math.random() < 0.35 ? 'lie_sphinx' : Math.random() < 0.5 ? 'idle_front' : 'idle_side');
      physicsStore.patch(petId, {
        clip: restingClip,
        facing: facingOnArrive ?? physicsStore.get(petId).facing,
      });

      updatePet(petId, (curr) => ({
        ...curr,
        entering: false,
        x,
        y,
        facing: facingOnArrive ?? curr.facing,
        state: restingClip === 'hide_peek' ? 'HIDING' : 'SITTING',
        clip: restingClip,
        stateChangedAt: Date.now(),
        stateDurationMs: curr.id === 'zara' ? 3800 : 5400,
      }));
    };

    physicsStore.onPawStep = ({ petId, x, y, angle }) => {
      const mark: PawPrintMark = {
        id: pawIdRef.current++,
        petId,
        x,
        y,
        angle,
        createdAt: Date.now(),
      };
      setPawPrints((prev) => [...prev.slice(-12), mark]);
    };

    return () => {
      physicsStore.onArrive = null;
      physicsStore.onPawStep = null;
    };
  }, [physicsStore, updatePet]);

  // Single 60fps physics loop (updates DOM directly via PetPhysicsStore subscribers, ZERO React thrash!)
  useEffect(() => {
    if (!preferences.enabled || isSuppressedOnRoute) return;
    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      rafId = window.requestAnimationFrame(loop);
      if (document.hidden) {
        lastTime = now;
        return;
      }
      const dtSec = (now - lastTime) / 1000;
      lastTime = now;
      physicsStore.step(dtSec, reducedMotionRef.current, Date.now());
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [isSuppressedOnRoute, physicsStore, preferences.enabled]);

  // Prune faded paw prints cleanly
  useEffect(() => {
    if (pawPrints.length === 0) return;
    const timer = window.setInterval(() => {
      const cutoff = Date.now() - 2400;
      setPawPrints((prev) => prev.filter((m) => m.createdAt > cutoff));
    }, 900);
    return () => window.clearInterval(timer);
  }, [pawPrints.length]);

  /**
   * Dynamic Presence Scheduler: organic visits, solo searching, and warm reunions.
   */
  const runPresenceTick = useCallback(() => {
    const mode = prefsRef.current.presenceMode;
    if (!prefsRef.current.enabled || isSuppressedOnRoute) return;

    const z = petsRef.current.zara;
    const a = petsRef.current.ash;
    const now = Date.now();

    if (mode === 'zara') {
      if (!z.present && !z.entering) spawnCatFromEdge('zara');
      if (a.present && !a.leaving) sendCatLeaving('ash');
      return;
    }
    if (mode === 'ash') {
      if (!a.present && !a.entering) spawnCatFromEdge('ash');
      if (z.present && !z.leaving) sendCatLeaving('zara');
      return;
    }
    if (mode === 'both') {
      if (!z.present && !z.entering) spawnCatFromEdge('zara', 'left');
      if (!a.present && !a.entering) spawnCatFromEdge('ash', 'right');
      return;
    }

    // Dynamic presence: allow generous active two-cat interaction time before stepping off-page
    if (now - presenceChangeAtRef.current < 58000) return;
    if (contextRef.current.videoPlaying || z.isDragging || a.isDragging) return;
    if (
      relationshipRef.current.activeSequence &&
      now < relationshipRef.current.startedAt + relationshipRef.current.durationMs
    ) {
      return;
    }

    presenceChangeAtRef.current = now;
    const roll = Math.random();

    if (z.present && a.present) {
      if (roll < 0.18) {
        sendCatLeaving('zara');
        scheduleTimeout(() => {
          if (petsRef.current.ash.present && !petsRef.current.zara.present) {
            setPetStateMeta('ash', 'OBSERVING', 'glance_back', 4200, { microCue: 'question' });
          }
        }, 4200);
      } else if (roll < 0.28) {
        sendCatLeaving('ash');
      }
    } else if (z.present && !a.present) {
      if (roll < 0.78) {
        spawnCatFromEdge('ash', lastLeftEdgeRef.current.zara);
        scheduleTimeout(() => {
          if (petsRef.current.ash.present && petsRef.current.zara.present) {
            dialogueManagerRef.current?.triggerChoreographyDialogue('two_cat_reunion');
          }
        }, 2100);
      }
    } else if (!z.present && a.present) {
      if (roll < 0.82) {
        spawnCatFromEdge('zara', lastLeftEdgeRef.current.ash);
        scheduleTimeout(() => {
          if (petsRef.current.zara.present && petsRef.current.ash.present) {
            setPetStateMeta('ash', 'AFFECTIONATE', 'excited_perk', 1400, { microCue: 'heart' });
            dialogueManagerRef.current?.triggerChoreographyDialogue('two_cat_reunion');
          }
        }, 2100);
      }
    } else {
      spawnCatFromEdge('zara', 'left');
    }
  }, [isSuppressedOnRoute, scheduleTimeout, sendCatLeaving, setPetStateMeta, spawnCatFromEdge]);

  /**
   * Autonomous Decision Loop (runs every 1.6s, pauses when tab hidden).
   * Frequently weaves rich two-cat choreography with lively solo exploration, jumps, and quiet rests.
   */
  useEffect(() => {
    if (!preferences.enabled || isSuppressedOnRoute) return;

    const timer = window.setInterval(() => {
      if (document.hidden) return;
      const now = Date.now();
      runPresenceTick();

      const ctx = contextRef.current;
      if (ctx.videoPlaying) return;

      const rel = relationshipRef.current;
      if (rel.activeSequence && now < rel.startedAt + rel.durationMs) return;

      const z = petsRef.current.zara;
      const a = petsRef.current.ash;

      // Chapter IV Bunny Gift special interactive curiosity
      if (
        ctx.activeChapterId === 'the-bunny-gift' &&
        z.present &&
        !z.isDragging &&
        now - z.stateChangedAt >= z.stateDurationMs &&
        Math.random() < 0.36
      ) {
        const bunny = getLandmarkSpot('bunny-sticker');
        if (bunny) {
          moveCatAlongWaypoints(
            'zara',
            [{ x: bunny.spot.x, y: bunny.spot.y, speedTier: 'trot', clipOnArrive: 'sniff_low' }],
            'EXPLORING',
            4200,
            { surface: 'landmark', lookTarget: bunny.lookAt }
          );
          scheduleTimeout(() => {
            if (contextRef.current.activeChapterId !== 'the-bunny-gift') return;
            setPetStateMeta('zara', 'PLAYING', 'playful_paw', 4200, {
              lookTarget: bunny.lookAt,
              microCue: 'question',
            });
            dialogueManagerRef.current?.triggerBunnyLandmark();
          }, 2100);
          return;
        }
      }

      // Chapter VI Sarjapur Route watching
      if (
        ctx.activeChapterId === 'the-night-we-took-the-long-way' &&
        z.present &&
        now - z.stateChangedAt >= z.stateDurationMs &&
        Math.random() < 0.32
      ) {
        const route = getLandmarkSpot('sarjapur-route');
        if (route) {
          moveCatAlongWaypoints(
            'zara',
            [{ x: Math.max(88, route.spot.x - 42), y: route.spot.y, speedTier: 'normal' }],
            'OBSERVING',
            4800,
            { surface: 'landmark', lookTarget: route.lookAt }
          );
          return;
        }
      }

      // Trigger rich autonomous two-cat interactions frequently when both cats are present!
      const bothReady =
        z.present &&
        a.present &&
        !z.leaving &&
        !a.leaving &&
        !z.isDragging &&
        !a.isDragging &&
        !z.entering &&
        !a.entering;

      if (bothReady && now - rel.lastSequenceAt > 12500 && Math.random() < 0.42) {
        const started = choreographerRef.current?.startTwoCatSequence();
        if (started) return;
      }

      // Otherwise run independent solo behaviour for whichever cat finished its current beat
      (['zara', 'ash'] as PetId[]).forEach((id) => {
        const p = petsRef.current[id];
        if (!p.present || p.isDragging || p.leaving || p.entering) return;
        const k = physicsStore.get(id);
        if (k.waypoints.length > 0 || k.jumpPhase !== 'none') return;
        if (now - p.stateChangedAt >= p.stateDurationMs) {
          choreographerRef.current?.runSoloBehaviourForCat(id);
        }
      });
    }, 1600);

    return () => window.clearInterval(timer);
  }, [
    isSuppressedOnRoute,
    moveCatAlongWaypoints,
    physicsStore,
    preferences.enabled,
    runPresenceTick,
    scheduleTimeout,
    setPetStateMeta,
  ]);

  // Natural blinking heartbeat
  useEffect(() => {
    if (!preferences.enabled || effectiveReducedMotion || isSuppressedOnRoute) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      const pick: PetId = Math.random() < 0.5 ? 'zara' : 'ash';
      const p = petsRef.current[pick];
      if (!p.present || p.state === 'SLEEPING') return;
      physicsStore.patch(pick, { blinking: true });
      scheduleTimeout(() => {
        physicsStore.patch(pick, { blinking: false });
      }, 170);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [effectiveReducedMotion, isSuppressedOnRoute, physicsStore, preferences.enabled, scheduleTimeout]);

  // Scroll activity bookkeeping + Keyboard Activity + Viewport Resize
  // CRITICAL: Scrolling NEVER moves, translates, jumps, or relocates Zara or Ash!
  useEffect(() => {
    const onScroll = () => {
      const now = Date.now();
      const currentY = window.scrollY;
      const deltaY = currentY - lastScrollYRef.current;
      lastScrollYRef.current = currentY;

      contextRef.current = {
        ...contextRef.current,
        lastUserActivityAt: now,
        lastScrollAt: now,
        lastScrollDeltaY: deltaY,
      };

      if (!prefsRef.current.enabled) return;
      dialogueManagerRef.current?.reportScrollActivity(Math.abs(deltaY));
    };

    const onKeyDown = () => {
      const now = Date.now();
      contextRef.current.lastUserActivityAt = now;
      dialogueManagerRef.current?.recordUserActivity(now);
    };

    const onResize = () => {
      physicsStore.clampToViewport(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [physicsStore]);

  // React calmly to route navigation across website sections (NO forced cat relocation on route change!)
  useEffect(() => {
    const nextSection = resolveSectionFromPathname(location.pathname);
    const prevSection = contextRef.current.section;
    const nextChapterId =
      nextSection === 'how-it-started' ? contextRef.current.activeChapterId : null;

    contextManagerRef.current?.markSectionVisited(nextSection);
    scheduleTimeout(() => {
      contextManagerRef.current?.refreshObservedSections();
    }, 180);

    setSiteContext((prev) => {
      const updated: PetContextSnapshot = {
        ...prev,
        pathname: location.pathname,
        pageId: nextSection,
        section: nextSection,
        bookOpen: nextSection === 'how-it-started' ? prev.bookOpen : false,
        activeChapterId: nextChapterId,
        videoPlaying: false,
        letterOpen: nextSection === 'things-we-hold-dear' ? prev.letterOpen : false,
        letterCharacterName: nextSection === 'things-we-hold-dear' ? prev.letterCharacterName : null,
        letterNarrationPlaying:
          nextSection === 'things-we-hold-dear' ? prev.letterNarrationPlaying : false,
        sarjapurRouteActive: false,
        firstDateMapActive: false,
        bunnyVisible: false,
        hoveredTarget: null,
        lastUserActivityAt: Date.now(),
        visitedSections: contextManagerRef.current?.getVisitedSections() ?? prev.visitedSections,
      };
      contextRef.current = updated;
      return updated;
    });

    dialogueManagerRef.current?.updateContext({
      section: nextSection,
      activeChapterId: nextChapterId,
      letterOpen: false,
      letterNarrationPlaying: false,
    });
    dialogueManagerRef.current?.setVideoPlaying(false);

    if (prevSection === nextSection || nextSection === 'secret-chamber' || !prefsRef.current.enabled) {
      return;
    }

    // Routed through 250ms deduplication window (chapter_open supersedes simultaneous route_change).
    // Cats stay calmly wherever they are unless their own autonomous behaviour director chooses to wander.
    dialogueManagerRef.current?.triggerRouteChange(nextSection);
  }, [location.pathname, scheduleTimeout]);

  // --- Contextual Event Reporters ---
  const reportBookState = useCallback(
    (info: {
      bookOpen: boolean;
      chapterId: BeginningsChapterId | null;
      pageNumber: number | null;
    }) => {
      const prevChapter = contextRef.current.activeChapterId;
      const revisited =
        Boolean(info.chapterId) &&
        info.chapterId !== prevChapter &&
        visitedChaptersRef.current.has(info.chapterId!);
      if (info.chapterId) visitedChaptersRef.current.add(info.chapterId);

      setSiteContext((prev) => {
        const nextBunnyVisible = info.chapterId === 'the-bunny-gift';
        if (
          prev.bookOpen === info.bookOpen &&
          prev.activeChapterId === info.chapterId &&
          prev.activePageNumber === info.pageNumber &&
          prev.bunnyVisible === nextBunnyVisible
        ) {
          return prev;
        }
        const updated: PetContextSnapshot = {
          ...prev,
          bookOpen: info.bookOpen,
          activeChapterId: info.chapterId,
          activePageNumber: info.pageNumber,
          bunnyVisible: nextBunnyVisible,
          revisitedChapter: revisited,
          lastUserActivityAt: Date.now(),
        };
        contextRef.current = updated;
        return updated;
      });

      dialogueManagerRef.current?.updateContext({
        activeChapterId: info.bookOpen ? info.chapterId : null,
      });

      if (info.bookOpen && info.chapterId && info.chapterId !== prevChapter && prefsRef.current.enabled) {
        // Tier 1 chapter_open (supersedes simultaneous route_change within 250ms; 45s revisit cooldown)
        dialogueManagerRef.current?.triggerChapterOpen(info.chapterId);

        if (info.chapterId === 'the-bunny-gift' && petsRef.current.zara.present) {
          scheduleTimeout(() => {
            const bunny = getLandmarkSpot('bunny-sticker');
            if (bunny) {
              moveCatAlongWaypoints(
                'zara',
                [{ x: bunny.spot.x, y: bunny.spot.y, speedTier: 'trot', clipOnArrive: 'sniff_low' }],
                'EXPLORING',
                3800,
                { surface: 'landmark', lookTarget: bunny.lookAt }
              );
              scheduleTimeout(() => {
                if (contextRef.current.activeChapterId !== 'the-bunny-gift') return;
                setPetStateMeta('zara', 'PLAYING', 'playful_paw', 4200, {
                  lookTarget: bunny.lookAt,
                  microCue: 'question',
                });
                dialogueManagerRef.current?.triggerBunnyLandmark();
              }, 1900);
            }
          }, 550);
        } else if (info.chapterId === 'our-first-date') {
          scheduleTimeout(() => {
            choreographerRef.current?.startTwoCatSequence('cuddle_together');
          }, 1100);
        } else if (info.chapterId === 'the-game-that-changed-things') {
          scheduleTimeout(() => {
            choreographerRef.current?.startTwoCatSequence('playful_chase');
          }, 850);
        }
      }
    },
    [moveCatAlongWaypoints, scheduleTimeout, setPetStateMeta]
  );

  const reportPageTurn = useCallback(
    (_chapterId: BeginningsChapterId | null) => {
      const now = Date.now();
      contextRef.current.lastPageTurnAt = now;
      contextRef.current.lastUserActivityAt = now;
      if (!prefsRef.current.enabled || contextRef.current.videoPlaying) return;

      const watcher: PetId = petsRef.current.zara.present ? 'zara' : 'ash';
      const p = petsRef.current[watcher];
      if (p.present && !p.isDragging && p.state !== 'SLEEPING') {
        physicsStore.patch(watcher, {
          headTiltDeg: watcher === 'zara' ? 4 : -3,
          lookTarget: { x: window.innerWidth * 0.5, y: window.innerHeight * 0.45 },
        });
      }
      dialogueManagerRef.current?.triggerPageTurn();
    },
    [physicsStore]
  );

  const reportVideoPlayback = useCallback(
    (playing: boolean) => {
      if (contextRef.current.videoPlaying === playing) {
        return;
      }
      setSiteContext((prev) => {
        if (prev.videoPlaying === playing) return prev;
        const updated = { ...prev, videoPlaying: playing, lastUserActivityAt: Date.now() };
        contextRef.current = updated;
        return updated;
      });

      // Tier 0 hard suppression on play; fresh ambient schedule on end (never replays suppressed lines)
      dialogueManagerRef.current?.setVideoPlaying(playing);

      if (playing && prefsRef.current.enabled) {
        choreographerRef.current?.cancelActiveSequence();
        clearAllBubbles();
        applyMoodEvent('zara', 'media_watching');
        applyMoodEvent('ash', 'media_watching');
        // Settle peacefully in place while media plays (no forced relocation)
        (['zara', 'ash'] as PetId[]).forEach((id) => {
          const p = petsRef.current[id];
          if (!p.present || p.isDragging) return;
          const k = physicsStore.get(id);
          setPetStateMeta(id, 'OBSERVING', 'lie_sphinx', 9000, {
            facing: k.x < window.innerWidth * 0.5 ? 'right' : 'left',
            microCue: 'none',
          });
        });
      }
    },
    [applyMoodEvent, clearAllBubbles, physicsStore, setPetStateMeta]
  );

  useEffect(() => {
    if (suspendedByMedia) {
      reportVideoPlayback(true);
    } else if (contextRef.current.videoPlaying) {
      reportVideoPlayback(false);
    }
  }, [reportVideoPlayback, suspendedByMedia]);

  const reportLightboxChange = useCallback(
    (open: boolean) => {
      if (contextRef.current.lightboxOpen === open) {
        return;
      }
      setSiteContext((prev) => {
        if (prev.lightboxOpen === open) return prev;
        const updated = {
          ...prev,
          lightboxOpen: open,
          modalOpen: open || prev.letterOpen,
          lastUserActivityAt: Date.now(),
        };
        contextRef.current = updated;
        return updated;
      });

      // Tier 0 Lightbox Obstruction Fix:
      // While full-screen lightbox is open, suppress all bubbles cleanly;
      // on close, recover via guarded non-obstructive photo reaction or 10s settle buffer.
      dialogueManagerRef.current?.setLightboxOpen(open);

      if (open && prefsRef.current.enabled) {
        clearAllBubbles();
        const watcher: PetId = petsRef.current.zara.present ? 'zara' : 'ash';
        if (petsRef.current[watcher].present && !petsRef.current[watcher].isDragging) {
          setPetStateMeta(watcher, 'OBSERVING', 'curious', 6200, {
            lookTarget: { x: window.innerWidth * 0.5, y: window.innerHeight * 0.42 },
            microCue: 'none',
          });
        }
      } else if (!open && prefsRef.current.enabled) {
        dialogueManagerRef.current?.triggerExtendedContextEvent('lightbox.close', { tier: 2 });
      }
    },
    [clearAllBubbles, setPetStateMeta]
  );

  const reportLetterState = useCallback(
    (info: { open: boolean; characterName: string | null; narrationPlaying: boolean }) => {
      const prev = contextRef.current;
      if (
        prev.letterOpen === info.open &&
        prev.letterCharacterName === info.characterName &&
        prev.letterNarrationPlaying === info.narrationPlaying
      ) {
        return;
      }
      const updated: PetContextSnapshot = {
        ...prev,
        letterOpen: info.open,
        letterCharacterName: info.characterName,
        letterNarrationPlaying: info.narrationPlaying,
        modalOpen: info.open || prev.lightboxOpen,
        lastUserActivityAt: Date.now(),
      };
      contextRef.current = updated;
      setSiteContext(updated);

      dialogueManagerRef.current?.updateContext({
        letterOpen: info.open,
        letterNarrationPlaying: info.narrationPlaying,
      });

      if (info.open || info.narrationPlaying) {
        choreographerRef.current?.cancelActiveSequence();
        clearAllBubbles();
        applyMoodEvent('zara', 'letter_quiet');
        applyMoodEvent('ash', 'letter_quiet');
      } else if (prev.letterOpen && !info.open && prefsRef.current.enabled) {
        // Gentle non-intrusive reaction after closing a birthday letter
        scheduleTimeout(() => {
          if (!contextRef.current.letterOpen && !contextRef.current.videoPlaying) {
            dialogueManagerRef.current?.triggerExtendedContextEvent('letter.envelope.presented', {
              tier: 2,
            });
          }
        }, 1200);
      }
    },
    [applyMoodEvent, clearAllBubbles, scheduleTimeout]
  );

  const reportFirstDateMapState = useCallback(
    (info: { active: boolean; stopTitle: string | null }) => {
      const prev = contextRef.current;
      if (
        prev.firstDateMapActive === info.active &&
        prev.firstDateStopTitle === info.stopTitle
      ) {
        return;
      }
      const updated: PetContextSnapshot = {
        ...prev,
        firstDateMapActive: info.active,
        firstDateStopTitle: info.stopTitle,
        lastUserActivityAt: Date.now(),
      };
      contextRef.current = updated;
      setSiteContext(updated);

      if (info.active && prefsRef.current.enabled && !prev.videoPlaying) {
        const trigger: ExtendedDialogueTrigger = info.stopTitle
          ? 'date-map.stop.select'
          : 'date-map.open';
        dialogueManagerRef.current?.triggerExtendedContextEvent(trigger, { tier: 2 });
      }
    },
    []
  );

  const reportSarjapurRoutePhase = useCallback(
    (active: boolean, phase: string | null) => {
      const prevPhase = contextRef.current.sarjapurPhase;
      contextRef.current.sarjapurRouteActive = active;
      contextRef.current.sarjapurPhase = phase;
      if (!active || !prefsRef.current.enabled || contextRef.current.videoPlaying) return;
      if (phase === prevPhase) return;

      const routeAnchor = getLandmarkSpot('sarjapur-route');
      if (routeAnchor && phase === 'SARJAPUR REACHED') {
        if (petsRef.current.zara.present) {
          setPetStateMeta('zara', 'OBSERVING', 'excited_perk', 4200, {
            lookTarget: routeAnchor.lookAt,
            facing: 'right',
          });
        }
        if (petsRef.current.ash.present) {
          setPetStateMeta('ash', 'SITTING', 'lie_sphinx', 4600, {
            lookTarget: routeAnchor.lookAt,
          });
        }
      }

      if (phase) {
        dialogueManagerRef.current?.triggerSarjapurRoute();
      }
    },
    [setPetStateMeta]
  );

  const reportMemoryCardInteraction = useCallback(
    (kind: 'open' | 'close') => {
      if (!prefsRef.current.enabled || contextRef.current.videoPlaying || contextRef.current.lightboxOpen) {
        return;
      }
      const cat: PetId = petsRef.current.zara.present ? 'zara' : 'ash';
      if (!petsRef.current[cat].present || petsRef.current[cat].isDragging) return;
      if (kind === 'open') {
        setPetStateMeta(cat, 'OBSERVING', 'curious', 4200, { microCue: 'question' });
        dialogueManagerRef.current?.triggerPhotoReaction();
      }
    },
    [setPetStateMeta]
  );

  // --- Touch & Pointer Interactions (0ms immediate visual reaction + mood + dialogue) ---
  const handleTap = useCallback(
    (petId: PetId, pointerX: number, pointerY: number) => {
      const isZara = petId === 'zara';
      const p = petsRef.current[petId];
      const k = physicsStore.get(petId);
      contextRef.current.lastUserActivityAt = Date.now();
      choreographerRef.current?.cancelActiveSequence();
      applyMoodEvent(petId, 'pet_head_tap');

      // Immediate 0ms visual touch reaction
      if (!isZara && p.state === 'SLEEPING') {
        playSound('ash', 'meow');
        setPetStateMeta('ash', 'ANNOYED', 'annoyed', 3200, {
          facing: pointerX < k.x ? 'left' : 'right',
          microCue: 'annoyed',
        });
        dialogueManagerRef.current?.triggerTouch('ash', 'tap');
        return;
      }

      playSound(petId, isZara ? 'chirp' : 'meow');
      setPetStateMeta(petId, isZara ? 'PLAYING' : 'OBSERVING', isZara ? 'excited_perk' : 'curious', 4000, {
        facing: pointerX < k.x ? 'left' : 'right',
        lookTarget: { x: pointerX, y: pointerY },
        headTiltDeg: isZara ? 5 : -3,
        slowBlinking: !isZara,
        microCue: isZara ? 'question' : 'blink',
        sessionInteractions: p.sessionInteractions + 1,
        lastInteractedAt: Date.now(),
      });
      if (Math.random() < 0.55) {
        const ext = dialogueManagerRef.current?.triggerExtendedContextEvent('cat.head.tap', {
          tier: 1,
          preferredSpeaker: petId,
          bypassContextualToggle: true,
          bypassRateLimit: true,
        });
        if (!ext) dialogueManagerRef.current?.triggerTouch(petId, 'tap');
      } else {
        dialogueManagerRef.current?.triggerTouch(petId, 'tap');
      }
    },
    [applyMoodEvent, physicsStore, playSound, setPetStateMeta]
  );

  const handleDoubleTap = useCallback(
    (petId: PetId) => {
      const isZara = petId === 'zara';
      const k = physicsStore.get(petId);
      contextRef.current.lastUserActivityAt = Date.now();
      choreographerRef.current?.cancelActiveSequence();
      applyMoodEvent(petId, 'pet_called');
      playSound(petId, 'trill');

      // Immediate 0ms joyful parabolic hop or playful roll
      if (!reducedMotionRef.current && isZara) {
        const vw = window.innerWidth;
        const hopX = Math.max(92, Math.min(vw - 110, k.x + (k.x > vw * 0.5 ? -135 : 135)));
        jumpCatTo('zara', hopX, k.y, 72, 'leap', k.surface);
      } else {
        setPetStateMeta(petId, 'PLAYING', 'roll_side', 3600, {
          microCue: 'heart',
        });
      }
      const ext = dialogueManagerRef.current?.triggerExtendedContextEvent('cat.call', {
        tier: 1,
        preferredSpeaker: petId,
        bypassContextualToggle: true,
        bypassRateLimit: true,
      });
      if (!ext) dialogueManagerRef.current?.triggerTouch(petId, 'tap');
    },
    [applyMoodEvent, jumpCatTo, physicsStore, playSound, setPetStateMeta]
  );

  const handleLongPress = useCallback(
    (petId: PetId) => {
      const isZara = petId === 'zara';
      contextRef.current.lastUserActivityAt = Date.now();
      choreographerRef.current?.cancelActiveSequence();
      applyMoodEvent(petId, 'pet_gentle');
      playSound(petId, 'purr');
      setPetStateMeta(petId, 'AFFECTIONATE', isZara ? 'roll_side' : 'head_rub', 4600, {
        purring: true,
        microCue: 'heart',
      });
      if (Math.random() < 0.55) {
        const ext = dialogueManagerRef.current?.triggerExtendedContextEvent('cat.pet', {
          tier: 1,
          preferredSpeaker: petId,
          bypassContextualToggle: true,
          bypassRateLimit: true,
        });
        if (!ext) dialogueManagerRef.current?.triggerTouch(petId, 'pet');
      } else {
        dialogueManagerRef.current?.triggerTouch(petId, 'pet');
      }
    },
    [applyMoodEvent, playSound, setPetStateMeta]
  );

  const handlePetStroke = useCallback(
    (petId: PetId) => {
      contextRef.current.lastUserActivityAt = Date.now();
      choreographerRef.current?.cancelActiveSequence();
      applyMoodEvent(petId, 'pet_gentle');
      playSound(petId, 'purr');
      setPetStateMeta(petId, 'AFFECTIONATE', 'head_rub', 4600, {
        purring: true,
        slowBlinking: true,
        microCue: 'purr',
        headTiltDeg: petId === 'zara' ? 4 : -3,
      });
      if (Math.random() < 0.55) {
        const ext = dialogueManagerRef.current?.triggerExtendedContextEvent('cat.pet', {
          tier: 1,
          preferredSpeaker: petId,
          bypassContextualToggle: true,
          bypassRateLimit: true,
        });
        if (!ext) dialogueManagerRef.current?.triggerTouch(petId, 'pet');
      } else {
        dialogueManagerRef.current?.triggerTouch(petId, 'pet');
      }
    },
    [applyMoodEvent, playSound, setPetStateMeta]
  );

  const handleDragStart = useCallback(
    (petId: PetId) => {
      choreographerRef.current?.cancelActiveSequence();
      physicsStore.patch(petId, {
        isDragging: true,
        vx: 0,
        vy: 0,
        vz: 0,
        z: 0,
        speed: 0,
        waypoints: [],
        jumpPhase: 'none',
        clip: 'curious',
      });
      updatePet(petId, (p) => ({
        ...p,
        isDragging: true,
        leaving: false,
        entering: false,
        state: 'INTERACTING',
        clip: 'curious',
        microCue: 'none',
      }));
    },
    [physicsStore, updatePet]
  );

  const handleDragMove = useCallback(
    (petId: PetId, clientX: number, clientY: number) => {
      physicsStore.patch(petId, {
        x: clientX,
        y: clientY + 42,
      });
    },
    [physicsStore]
  );

  const handleDragEnd = useCallback(
    (petId: PetId, clientX: number, clientY: number) => {
      const safe = clampDroppedPosition(clientX, clientY + 42);
      const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
      const surface: PetSurfaceKind = safe.y >= vh - 32 ? 'floor' : 'perch';
      applyMoodEvent(petId, 'pet_drag_end');
      physicsStore.patch(petId, {
        isDragging: false,
        x: safe.x,
        y: safe.y,
        z: 0,
        surface,
        clip: 'jump_land',
        squashX: 1.08,
        squashY: 0.9,
      });
      updatePet(petId, (p) => ({
        ...p,
        isDragging: false,
        x: safe.x,
        y: safe.y,
        targetX: safe.x,
        targetY: safe.y,
        surface,
        state: 'OBSERVING',
        clip: 'curious',
        stateChangedAt: Date.now(),
        stateDurationMs: 4000,
      }));
      scheduleTimeout(() => {
        if (!petsRef.current[petId].isDragging) {
          physicsStore.patch(petId, { clip: 'curious' });
        }
      }, 220);
      const ext = dialogueManagerRef.current?.triggerExtendedContextEvent('cat.drag.end', {
        tier: 1,
        preferredSpeaker: petId,
        bypassContextualToggle: true,
        bypassRateLimit: true,
      });
      if (!ext && petId === 'zara' && surface === 'perch') {
        dialogueManagerRef.current?.triggerChoreographyDialogue('perch_arrive');
      }
    },
    [applyMoodEvent, physicsStore, scheduleTimeout, updatePet]
  );

  // Explicit-click-only suggestion acceptance (cats NEVER auto-navigate!)
  const handleAcceptSuggestion = useCallback(
    (suggestion: PetSuggestionAction, _petId: PetId) => {
      contextManagerRef.current?.markSuggestionAccepted(suggestion.actionId);
      const accepted = contextManagerRef.current?.getAcceptedSuggestions() ?? [suggestion.actionId];
      contextRef.current = {
        ...contextRef.current,
        acceptedSuggestionIds: accepted,
      };
      dialogueManagerRef.current?.updateContext({ acceptedSuggestionIds: accepted });
      dialogueManagerRef.current?.dismissActiveBubble();
      clearAllBubbles();

      if (suggestion.targetRoute) {
        const destination = suggestion.targetHash
          ? `${suggestion.targetRoute}${suggestion.targetHash}`
          : suggestion.targetRoute;
        navigate(destination);
      } else if (suggestion.targetHash) {
        const el = document.getElementById(suggestion.targetHash.replace(/^#/, ''));
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [clearAllBubbles, navigate]
  );

  const handleDismissBubble = useCallback(
    (petId: PetId, suggestion?: PetSuggestionAction) => {
      if (suggestion) {
        contextManagerRef.current?.markSuggestionDismissed(suggestion.actionId);
        const dismissed = contextManagerRef.current?.getDismissedSuggestions() ?? [
          suggestion.actionId,
        ];
        contextRef.current = {
          ...contextRef.current,
          dismissedSuggestionIds: dismissed,
        };
        dialogueManagerRef.current?.updateContext({ dismissedSuggestionIds: dismissed });
      }
      dialogueManagerRef.current?.dismissActiveBubble();
      setBubbles((prev) => ({ ...prev, [petId]: null }));
    },
    []
  );

  // --- Preference Updaters & Interactive Moment Triggers ---
  const updatePrefs = useCallback((patch: Partial<PetPreferences>) => {
    setPreferences((prev) => {
      const next = { ...prev, ...patch };
      prefsRef.current = next;
      writeStoredPrefs(next);
      return next;
    });
  }, []);

  const setEnabled = useCallback((enabled: boolean) => updatePrefs({ enabled }), [updatePrefs]);
  const setSoundEnabled = useCallback(
    (soundEnabled: boolean) => updatePrefs({ soundEnabled }),
    [updatePrefs]
  );
  const setReducedAnimation = useCallback(
    (reducedAnimation: boolean) => updatePrefs({ reducedAnimation }),
    [updatePrefs]
  );
  const setPresenceMode = useCallback(
    (presenceMode: PetPresenceMode) => {
      updatePrefs({ presenceMode });
      presenceChangeAtRef.current = 0;
      scheduleTimeout(() => runPresenceTick(), 60);
    },
    [runPresenceTick, scheduleTimeout, updatePrefs]
  );
  const setDragEnabled = useCallback(
    (dragEnabled: boolean) => updatePrefs({ dragEnabled }),
    [updatePrefs]
  );
  const setDialogueFrequency = useCallback(
    (dialogueFrequency: PetDialogueFrequency) => updatePrefs({ dialogueFrequency }),
    [updatePrefs]
  );
  const setContextualReactionsEnabled = useCallback(
    (contextualReactionsEnabled: boolean) => updatePrefs({ contextualReactionsEnabled }),
    [updatePrefs]
  );

  const triggerMoment = useCallback(
    (sequence: RelationshipSequence) => {
      if (!prefsRef.current.enabled) {
        updatePrefs({ enabled: true });
      }
      let needDelay = false;
      if (!petsRef.current.zara.present) {
        spawnCatFromEdge('zara', 'left');
        needDelay = true;
      }
      if (!petsRef.current.ash.present) {
        spawnCatFromEdge('ash', 'right');
        needDelay = true;
      }
      scheduleTimeout(() => {
        choreographerRef.current?.startTwoCatSequence(sequence);
      }, needDelay ? 950 : 60);
    },
    [scheduleTimeout, spawnCatFromEdge, updatePrefs]
  );

  const inviteBothCats = useCallback(() => {
    triggerMoment('nose_greeting');
  }, [triggerMoment]);

  const getDialogueDiagnostics = useCallback((): RotationEngineDiagnosticsSnapshot => {
    return (
      dialogueManagerRef.current?.getRotationEngine().getDiagnosticsSnapshot() ??
      rotationEngineRef.current!.getDiagnosticsSnapshot()
    );
  }, []);

  const exportDialogueDiagnosticsJson = useCallback((): string => {
    return (
      dialogueManagerRef.current?.getRotationEngine().exportDiagnosticsJson() ??
      rotationEngineRef.current!.exportDiagnosticsJson()
    );
  }, []);

  const devResetDialogueQueues = useCallback(async (): Promise<void> => {
    const engine = dialogueManagerRef.current?.getRotationEngine() ?? rotationEngineRef.current;
    if (engine) {
      await engine.devResetVisitorQueues();
    }
  }, []);

  const value = useMemo<PetWorldContextValue>(
    () => ({
      pets,
      moods,
      physicsStore,
      bubbles,
      pawPrints,
      toy,
      relationship,
      preferences,
      effectiveReducedMotion,
      siteContext,
      isSuppressedOnRoute,
      setEnabled,
      setSoundEnabled,
      setReducedAnimation,
      setPresenceMode,
      setDragEnabled,
      setDialogueFrequency,
      setContextualReactionsEnabled,
      inviteBothCats,
      triggerMoment,
      handleTap,
      handleDoubleTap,
      handleLongPress,
      handlePetStroke,
      handleDragStart,
      handleDragMove,
      handleDragEnd,
      handleAcceptSuggestion,
      handleDismissBubble,
      reportBookState,
      reportPageTurn,
      reportVideoPlayback,
      reportLightboxChange,
      reportLetterState,
      reportFirstDateMapState,
      reportSarjapurRoutePhase,
      reportMemoryCardInteraction,
      getDialogueDiagnostics,
      exportDialogueDiagnosticsJson,
      devResetDialogueQueues,
    }),
    [
      bubbles,
      devResetDialogueQueues,
      effectiveReducedMotion,
      exportDialogueDiagnosticsJson,
      getDialogueDiagnostics,
      handleAcceptSuggestion,
      handleDismissBubble,
      handleDoubleTap,
      handleDragEnd,
      handleDragMove,
      handleDragStart,
      handleLongPress,
      handlePetStroke,
      handleTap,
      inviteBothCats,
      isSuppressedOnRoute,
      moods,
      pawPrints,
      pets,
      physicsStore,
      preferences,
      relationship,
      reportBookState,
      reportFirstDateMapState,
      reportLetterState,
      reportLightboxChange,
      reportMemoryCardInteraction,
      reportPageTurn,
      reportSarjapurRoutePhase,
      reportVideoPlayback,
      setContextualReactionsEnabled,
      setDialogueFrequency,
      setDragEnabled,
      setEnabled,
      setPresenceMode,
      setReducedAnimation,
      setSoundEnabled,
      siteContext,
      toy,
      triggerMoment,
    ]
  );

  return <PetWorldContext.Provider value={value}>{children}</PetWorldContext.Provider>;
}

export function usePetWorld(): PetWorldContextValue {
  const ctx = useContext(PetWorldContext);
  if (!ctx) {
    throw new Error('usePetWorld must be used inside PetWorldProvider');
  }
  return ctx;
}

export function useOptionalPetWorld(): PetWorldContextValue | undefined {
  return useContext(PetWorldContext);
}
