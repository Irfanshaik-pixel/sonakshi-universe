import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { syncChamberCompanionState } from '../../../lib/chamberApi';
import type { PetId } from '../../pets/petTypes';
import { preloadChamberCompanionSprites } from './ChamberCompanionAnimations';
import {
  applyBehaviorToActor,
  createEmptySocialExchange,
  createInitialActorStates,
  SCENE_ANCHORS_BY_ZONE,
  startAtriumArrivalWalk,
  startTwoCatSocialExchange,
  stepSingleCatAutonomousBehavior,
} from './ChamberCompanionDirector';
import {
  createSpeechBubble,
  interactWithCompanion,
} from './ChamberCompanionInteractions';
import type {
  ChamberCompanionSceneContext,
  ChamberDialogueBubble,
  ChamberDialogueEvent,
  CompanionActorState,
  CompanionSocialExchange,
} from './ChamberCompanionTypes';
import type { AntiRepeatHistory } from './chamberPetDialogue';

export interface EmitChamberEventOptions {
  preferredSpeaker?: PetId | 'both';
  overrideText?: string;
  forceSpeak?: boolean;
  /** Optional hint tracking key (e.g. "wing1-lvl2") */
  hintKey?: string;
}

export interface ChamberCompanionContextValue {
  actors: Record<PetId, CompanionActorState>;
  bubbles: Record<PetId, ChamberDialogueBubble | null>;
  socialExchange: CompanionSocialExchange;
  sceneContext: ChamberCompanionSceneContext;
  setSceneContext: (patch: Partial<ChamberCompanionSceneContext>) => void;
  setConcentrating: (active: boolean) => void;
  toggleQuietMode: () => void;
  toggleVisibility: () => void;
  emitChamberEvent: (event: ChamberDialogueEvent, options?: EmitChamberEventOptions) => void;
  tapCompanion: (petId: PetId) => void;
  doubleTapCompanion: (petId: PetId) => void;
  strokeCompanion: (petId: PetId) => void;
  dismissBubble: (petId: PetId) => void;
  arriveInAtrium: () => void;
  callCompanionsOver: () => void;
  triggerTwoCatExchange: (
    kind: Exclude<CompanionSocialExchange['kind'], null>
  ) => void;
}

const ChamberCompanionContext = createContext<ChamberCompanionContextValue | undefined>(undefined);

const DEFAULT_SCENE_CONTEXT: ChamberCompanionSceneContext = {
  zone: 'atrium',
  wingFiveUnlocked: false,
  isConcentrating: false,
  quietMode: false,
  companionsVisible: true,
};

export function mergeSceneContextIfChanged(
  prev: ChamberCompanionSceneContext,
  patch: Partial<ChamberCompanionSceneContext>
): ChamberCompanionSceneContext {
  const keys = Object.keys(patch) as Array<keyof ChamberCompanionSceneContext>;
  let changed = false;
  for (const key of keys) {
    if (!Object.is(prev[key], patch[key])) {
      changed = true;
      break;
    }
  }
  return changed ? { ...prev, ...patch } : prev;
}

export function ChamberCompanionProvider({ children }: { children: React.ReactNode }) {
  const [actors, setActors] = useState<Record<PetId, CompanionActorState>>(() =>
    createInitialActorStates()
  );
  const [bubbles, setBubbles] = useState<Record<PetId, ChamberDialogueBubble | null>>({
    zara: null,
    ash: null,
  });
  const [socialExchange, setSocialExchange] = useState<CompanionSocialExchange>(() =>
    createEmptySocialExchange()
  );
  const [sceneContext, setSceneContextState] =
    useState<ChamberCompanionSceneContext>(DEFAULT_SCENE_CONTEXT);

  const actorsRef = useRef(actors);
  actorsRef.current = actors;
  const socialRef = useRef(socialExchange);
  socialRef.current = socialExchange;
  const sceneRef = useRef(sceneContext);
  sceneRef.current = sceneContext;

  const historyRef = useRef<AntiRepeatHistory>({ zara: [], ash: [] });
  const bubbleTimersRef = useRef<Record<PetId, number | null>>({ zara: null, ash: null });
  const lastEventAtRef = useRef<Partial<Record<ChamberDialogueEvent, number>>>({});
  const lastSyncAtRef = useRef(0);

  useEffect(() => {
    preloadChamberCompanionSprites();
    return () => {
      if (bubbleTimersRef.current.zara !== null) window.clearTimeout(bubbleTimersRef.current.zara);
      if (bubbleTimersRef.current.ash !== null) window.clearTimeout(bubbleTimersRef.current.ash);
    };
  }, []);

  const persistCompanionCue = useCallback(
    (cue: string, nextActors: Record<PetId, CompanionActorState>, hintKey?: string) => {
      const now = Date.now();
      if (!hintKey && now - lastSyncAtRef.current < 8000) return;
      lastSyncAtRef.current = now;
      void syncChamberCompanionState({
        zaraTrustLevel: nextActors.zara.trustLevel,
        ashTrustLevel: nextActors.ash.trustLevel,
        lastDialogueCue: cue.slice(0, 160),
        hintKey,
      });
    },
    []
  );

  const showBubble = useCallback((bubble: ChamberDialogueBubble | null) => {
    if (!bubble) return;
    const petId = bubble.petId;
    if (bubbleTimersRef.current[petId] !== null) {
      window.clearTimeout(bubbleTimersRef.current[petId]!);
    }
    setBubbles((prev) => ({ ...prev, [petId]: bubble }));
    if (bubble.durationMs > 0) {
      bubbleTimersRef.current[petId] = window.setTimeout(() => {
        setBubbles((prev) => (prev[petId]?.id === bubble.id ? { ...prev, [petId]: null } : prev));
        bubbleTimersRef.current[petId] = null;
      }, bubble.durationMs);
    }
  }, []);

  const dismissBubble = useCallback((petId: PetId) => {
    if (bubbleTimersRef.current[petId] !== null) {
      window.clearTimeout(bubbleTimersRef.current[petId]!);
      bubbleTimersRef.current[petId] = null;
    }
    setBubbles((prev) => ({ ...prev, [petId]: null }));
  }, []);

  const setSceneContext = useCallback((patch: Partial<ChamberCompanionSceneContext>) => {
    setSceneContextState((prev) => {
      const merged = mergeSceneContextIfChanged(prev, patch);
      if (merged === prev) {
        return prev;
      }
      const zoneChanged = merged.zone !== prev.zone;
      if (zoneChanged) {
        const anchors = SCENE_ANCHORS_BY_ZONE[merged.zone];
        if (anchors.length > 0) {
          const leftAnchor = anchors[0];
          const rightAnchor = anchors[anchors.length - 1];
          const now = Date.now();
          setActors((cur) => ({
            zara: applyBehaviorToActor(
              { ...cur.zara, xPct: leftAnchor.xPct },
              leftAnchor.preferredBehavior,
              now,
              4500,
              {
                targetXPct: leftAnchor.xPct,
                yOffsetPx: leftAnchor.yOffsetPx,
                facing: 'right',
                anchorId: leftAnchor.id,
              }
            ),
            ash: applyBehaviorToActor(
              { ...cur.ash, xPct: rightAnchor.xPct },
              rightAnchor.preferredBehavior,
              now,
              5600,
              {
                targetXPct: rightAnchor.xPct,
                yOffsetPx: rightAnchor.yOffsetPx,
                facing: 'left',
                anchorId: rightAnchor.id,
              }
            ),
          }));
        }
      }
      return merged;
    });
  }, []);

  const setConcentrating = useCallback((active: boolean) => {
    setSceneContextState((prev) =>
      prev.isConcentrating === active ? prev : { ...prev, isConcentrating: active }
    );
    if (active) {
      dismissBubble('zara');
      dismissBubble('ash');
    }
  }, [dismissBubble]);

  const toggleQuietMode = useCallback(() => {
    setSceneContextState((prev) => {
      const next = !prev.quietMode;
      if (next) {
        dismissBubble('zara');
        dismissBubble('ash');
      }
      return { ...prev, quietMode: next };
    });
  }, [dismissBubble]);

  const toggleVisibility = useCallback(() => {
    setSceneContextState((prev) => ({
      ...prev,
      companionsVisible: !prev.companionsVisible,
    }));
  }, []);

  // Independent Dual-Cat Autonomous Director Loop
  useEffect(() => {
    const timer = window.setInterval(() => {
      const scene = sceneRef.current;
      if (!scene.companionsVisible) return;
      if (scene.zone === 'threshold' || SCENE_ANCHORS_BY_ZONE[scene.zone].length === 0) return;
      if (typeof document !== 'undefined' && document.hidden) return;

      const now = Date.now();
      const currentExchange = socialRef.current;

      if (currentExchange.active && now >= currentExchange.endsAt) {
        setSocialExchange(createEmptySocialExchange());
      }

      if (currentExchange.active) return;

      const cur = actorsRef.current;
      const nextZara = stepSingleCatAutonomousBehavior(cur.zara, cur.ash, scene, now);
      const nextAsh = stepSingleCatAutonomousBehavior(cur.ash, cur.zara, scene, now);

      if (nextZara !== cur.zara || nextAsh !== cur.ash) {
        setActors({ zara: nextZara, ash: nextAsh });
      }

      // Occasional organic two-cat exchange in Threshold or Atrium when neither is sleeping/hushed
      const allowBanter =
        !scene.isConcentrating &&
        !scene.quietMode &&
        (scene.zone === 'atrium' || scene.zone === 'wing-entrance') &&
        Math.abs(cur.zara.xPct - cur.ash.xPct) <= 68 &&
        cur.zara.behavior !== 'walking' &&
        cur.ash.behavior !== 'walking' &&
        Math.random() < 0.055;

      if (allowBanter) {
        const kinds: Array<Exclude<CompanionSocialExchange['kind'], null>> = [
          'nose_greet',
          'head_rub',
          'groom_partner',
          'slow_blink_exchange',
          'cuddle_together',
        ];
        const kind = kinds[Math.floor(Math.random() * kinds.length)];
        const result = startTwoCatSocialExchange(cur.zara, cur.ash, kind, now);
        setActors({ zara: result.zara, ash: result.ash });
        setSocialExchange(result.exchange);

        const speaker: PetId = Math.random() < 0.55 ? 'zara' : 'ash';
        const line = createSpeechBubble(
          speaker,
          'companion_banter',
          historyRef.current,
          speaker === 'zara' ? result.zara : result.ash,
          undefined,
          4800
        );
        showBubble(line);
      }
    }, 1350);

    return () => window.clearInterval(timer);
  }, [showBubble]);

  const emitChamberEvent = useCallback(
    (event: ChamberDialogueEvent, options?: EmitChamberEventOptions) => {
      const scene = sceneRef.current;
      if (scene.zone === 'threshold' || event === 'threshold_enter') {
        return;
      }
      // Strict Wing V Chronicle Gating: refuse Wing V reactions unless server-unlocked
      if ((event === 'chronicle_enter' || event === 'wing5_unlock') && !scene.wingFiveUnlocked) {
        return;
      }

      const now = Date.now();
      const lastForEvent = lastEventAtRef.current[event] ?? 0;
      const minDebounceMs = event === 'object_inspect' || event === 'incorrect_attempt' ? 2400 : 1200;
      if (!options?.forceSpeak && now - lastForEvent < minDebounceMs) {
        return;
      }
      lastEventAtRef.current[event] = now;

      const cur = actorsRef.current;
      const preferred = options?.preferredSpeaker;
      const primarySpeaker: PetId =
        preferred === 'zara' || preferred === 'ash'
          ? preferred
          : event === 'incorrect_attempt' || event === 'resting_waiting' || event === 'chronicle_enter'
            ? 'ash'
            : 'zara';

      // Determine fitting feline behaviors for both companions without cloning identical animations
      let zaraBeh = cur.zara.behavior;
      let ashBeh = cur.ash.behavior;

      switch (event) {
        case 'atrium_enter':
        case 'wing_enter':
          zaraBeh = 'looking';
          ashBeh = 'sitting';
          break;
        case 'object_inspect':
        case 'clue_discovered':
          zaraBeh = 'investigating';
          ashBeh = 'looking';
          break;
        case 'puzzle_begin':
          zaraBeh = 'looking';
          ashBeh = 'resting';
          break;
        case 'incorrect_attempt':
          zaraBeh = 'surprised';
          ashBeh = 'slow_blinking';
          break;
        case 'hint_request':
          zaraBeh = primarySpeaker === 'zara' ? 'looking' : 'sitting';
          ashBeh = primarySpeaker === 'ash' ? 'slow_blinking' : 'resting';
          break;
        case 'puzzle_complete':
        case 'seal_earned':
        case 'wing5_unlock':
          zaraBeh = 'celebrating';
          ashBeh = 'head_rub';
          break;
        case 'chronicle_enter':
          zaraBeh = 'looking';
          ashBeh = 'resting';
          break;
        default:
          break;
      }

      const nextZara = applyBehaviorToActor(cur.zara, zaraBeh, now, 4200, {
        isQuietRest: zaraBeh === 'resting',
      });
      const nextAsh = applyBehaviorToActor(cur.ash, ashBeh, now, 4600, {
        isQuietRest: ashBeh === 'resting',
      });
      const updatedActors = { zara: nextZara, ash: nextAsh };
      setActors(updatedActors);

      const suppressedByFocus =
        scene.isConcentrating &&
        event !== 'hint_request' &&
        event !== 'puzzle_complete' &&
        event !== 'seal_earned' &&
        event !== 'wing5_unlock' &&
        !options?.forceSpeak;

      if (scene.quietMode || suppressedByFocus) {
        return;
      }

      const bubble = createSpeechBubble(
        primarySpeaker,
        event,
        historyRef.current,
        updatedActors[primarySpeaker],
        options?.overrideText,
        event === 'seal_earned' || event === 'wing5_unlock' ? 6200 : 5200
      );
      showBubble(bubble);
      persistCompanionCue(bubble.text, updatedActors, options?.hintKey);
    },
    [persistCompanionCue, showBubble]
  );

  const tapCompanion = useCallback(
    (petId: PetId) => {
      const now = Date.now();
      const cur = actorsRef.current;
      const outcome = interactWithCompanion('tap', cur[petId], sceneRef.current, historyRef.current, now);
      const updated = { ...cur, [petId]: outcome.nextActor };
      setActors(updated);
      if (outcome.bubble) showBubble(outcome.bubble);
      persistCompanionCue(outcome.lastDialogueCue, updated);
    },
    [persistCompanionCue, showBubble]
  );

  const doubleTapCompanion = useCallback(
    (petId: PetId) => {
      const now = Date.now();
      const cur = actorsRef.current;
      const outcome = interactWithCompanion(
        'double_tap',
        cur[petId],
        sceneRef.current,
        historyRef.current,
        now
      );
      const updated = { ...cur, [petId]: outcome.nextActor };
      setActors(updated);
      if (outcome.bubble) showBubble(outcome.bubble);
      persistCompanionCue(outcome.lastDialogueCue, updated);
    },
    [persistCompanionCue, showBubble]
  );

  const strokeCompanion = useCallback(
    (petId: PetId) => {
      const now = Date.now();
      const cur = actorsRef.current;
      const outcome = interactWithCompanion(
        'stroke',
        cur[petId],
        sceneRef.current,
        historyRef.current,
        now
      );
      const updated = { ...cur, [petId]: outcome.nextActor };
      setActors(updated);
      if (outcome.bubble) showBubble(outcome.bubble);
      persistCompanionCue(outcome.lastDialogueCue, updated);
    },
    [persistCompanionCue, showBubble]
  );

  const arriveInAtrium = useCallback(() => {
    const now = Date.now();
    setSceneContextState((prev) => mergeSceneContextIfChanged(prev, { zone: 'atrium' }));
    setActors((cur) => startAtriumArrivalWalk(cur, now));
  }, []);

  const callCompanionsOver = useCallback(() => {
    const now = Date.now();
    const cur = actorsRef.current;
    const zOutcome = interactWithCompanion('call_over', cur.zara, sceneRef.current, historyRef.current, now, 42);
    const aOutcome = interactWithCompanion('call_over', cur.ash, sceneRef.current, historyRef.current, now, 58);
    const updated = { zara: zOutcome.nextActor, ash: aOutcome.nextActor };
    setActors(updated);
    if (zOutcome.bubble) showBubble(zOutcome.bubble);
    persistCompanionCue(zOutcome.lastDialogueCue, updated);
  }, [persistCompanionCue, showBubble]);

  const triggerTwoCatExchange = useCallback(
    (kind: Exclude<CompanionSocialExchange['kind'], null>) => {
      const now = Date.now();
      const cur = actorsRef.current;
      const result = startTwoCatSocialExchange(cur.zara, cur.ash, kind, now);
      const updated = { zara: result.zara, ash: result.ash };
      setActors(updated);
      setSocialExchange(result.exchange);

      if (!sceneRef.current.quietMode) {
        const speaker: PetId = kind === 'play_wrestle' || kind === 'groom_partner' ? 'zara' : 'ash';
        const ev: ChamberDialogueEvent =
          kind === 'play_wrestle'
            ? 'play_invite'
            : kind === 'cuddle_together'
              ? 'resting_waiting'
              : 'companion_banter';
        const bubble = createSpeechBubble(speaker, ev, historyRef.current, updated[speaker], undefined, 5000);
        showBubble(bubble);
        persistCompanionCue(bubble.text, updated);
      }
    },
    [persistCompanionCue, showBubble]
  );

  const value = useMemo<ChamberCompanionContextValue>(
    () => ({
      actors,
      bubbles,
      socialExchange,
      sceneContext,
      setSceneContext,
      setConcentrating,
      toggleQuietMode,
      toggleVisibility,
      emitChamberEvent,
      tapCompanion,
      doubleTapCompanion,
      strokeCompanion,
      dismissBubble,
      arriveInAtrium,
      callCompanionsOver,
      triggerTwoCatExchange,
    }),
    [
      actors,
      bubbles,
      socialExchange,
      sceneContext,
      setSceneContext,
      setConcentrating,
      toggleQuietMode,
      toggleVisibility,
      emitChamberEvent,
      tapCompanion,
      doubleTapCompanion,
      strokeCompanion,
      dismissBubble,
      arriveInAtrium,
      callCompanionsOver,
      triggerTwoCatExchange,
    ]
  );

  return (
    <ChamberCompanionContext.Provider value={value}>
      {children}
    </ChamberCompanionContext.Provider>
  );
}

export function useChamberCompanions(): ChamberCompanionContextValue {
  const ctx = useContext(ChamberCompanionContext);
  if (!ctx) {
    throw new Error('useChamberCompanions must be used within ChamberCompanionProvider');
  }
  return ctx;
}

export function useOptionalChamberCompanions(): ChamberCompanionContextValue | undefined {
  return useContext(ChamberCompanionContext);
}
