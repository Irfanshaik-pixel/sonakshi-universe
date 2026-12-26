import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, BookOpen, ChevronRight, FastForward, Mail, MailOpen, X } from 'lucide-react';
import type {
  BirthdayCharacterId,
  BirthdayCharacterSpec,
  CharacterAnimState,
  CharacterDialogueLine,
} from './birthdayTypes';
import type { CorridorStationSpec } from './corridorConfig';
import { BIRTHDAY_SALON_ASSETS } from './birthdayRegistry';
import type { CharacterChoreographyTimings } from './CharacterAnimationController';
import { CorridorEnvironmentLayer } from './CorridorEnvironmentLayer';
import { StableCharacterSprite } from './StableCharacterSprite';

interface CorridorCharacterStationProps {
  station: CorridorStationSpec;
  character: BirthdayCharacterSpec | null;
  /** Standardized 16-state phase driven strictly by the shared CharacterAnimationController. */
  characterPhase: CharacterAnimState;
  /** True ONLY when this exact character currently holds the global interaction lock. */
  isThisCharacterActive: boolean;
  /** True when a DIFFERENT character currently holds the global interaction lock. */
  isLockedByOther: boolean;
  /** Display name of whichever character currently holds the lock. */
  lockedByCharacterName: string | null;
  /** Active choreography timings for distance-proportional walk and transition sync. */
  activeTimings: CharacterChoreographyTimings | null;
  /** Active character's ordered dialogue lines (only populated for the active character). */
  dialogueLines: CharacterDialogueLine[];
  dialogueLineIndex: number;
  canContinueDialogue: boolean;
  dialogueLineStartedAt: number;
  dialogueLineMinReadMs: number;
  /** True when near/in viewport (pauses expensive offscreen ambient animations when false). */
  isInViewport: boolean;
  /** True when the global letter modal is open (pauses background corridor motion). */
  isLetterModalOpen: boolean;
  hasBeenRead: boolean;
  reservedStationHref?: string;
  reservedHasSavedText?: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
  registerStationEl: (index: number, el: HTMLElement | null) => void;
  stationIndex: number;
  /** Explicit click/tap handler on the character ONLY — passes measured walk distance in px. */
  onSelectCharacter: (id: BirthdayCharacterId, walkDistancePx: number) => void;
  /** Discreet Skip Intro action during entrance choreography (jumps to dialogue_hold, never opens letter). */
  onSkipIntro: () => void;
  /** Explicit user Continue button during dialogue_hold. */
  onContinueDialogue: () => void;
  /** Explicit click/tap handler on OPEN [NAME]'S LETTER during await_user_choice. */
  onOpenLetter: (id: BirthdayCharacterId) => void;
  /** Graceful return to idle if the user dismisses the presentation without opening the letter. */
  onDismissPresentation: () => void;
}

/**
 * Single sequential Birthday Letter Corridor station.
 *
 * ZERO-FLICKER TWO-LAYER ARCHITECTURE:
 * 1. Full-Body Floor Actor (permanently mounted, fixed natural height — Deekshith ~6'4" tallest):
 *    - Handles idle, selected, notice, approach_letter_station (smooth distance-proportional walk),
 *      and return (smooth walk back to assigned spot).
 *    - Uses StableCharacterSprite dual-buffer over-blend crossfades so full-body poses NEVER flash
 *      or collapse layout width.
 * 2. Cinematic Close-Up Acting Stage (permanently mounted, smooth depth push-in):
 *    - Handles turn, greet, retrieve_envelope, open_envelope, unfold_letter, present_letter,
 *      dialogue_hold, await_user_choice, finish, and farewell.
 *    - Keeps ALL waist-up acting cutouts at uniform head scale & baseline so the character never
 *      pops or changes size mid-scene.
 *
 * STRICT DIALOGUE & INTERACTION GUARANTEES:
 * - Click-only activation (scrolling NEVER starts character movement).
 * - Complete dialogue shown one line at a time with >= 6.0s length-scaled minimum reading time.
 * - Dialogue NEVER auto-dismisses; requires explicit Continue / Continue to the Letter click.
 * - Letter NEVER auto-opens; requires explicit OPEN [NAME]'S LETTER click.
 */
export const CorridorCharacterStation = memo(function CorridorCharacterStation({
  station,
  character,
  characterPhase,
  isThisCharacterActive,
  isLockedByOther,
  lockedByCharacterName,
  activeTimings,
  dialogueLines,
  dialogueLineIndex,
  canContinueDialogue,
  dialogueLineStartedAt,
  dialogueLineMinReadMs,
  isInViewport,
  isLetterModalOpen,
  hasBeenRead,
  reservedStationHref,
  reservedHasSavedText,
  isMobile,
  reducedMotion,
  registerStationEl,
  stationIndex,
  onSelectCharacter,
  onSkipIntro,
  onContinueDialogue,
  onOpenLetter,
  onDismissPresentation,
}: CorridorCharacterStationProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isBlinking, setIsBlinking] = useState(false);

  const bindRef = useCallback(
    (el: HTMLElement | null) => {
      sectionRef.current = el;
      registerStationEl(stationIndex, el);
    },
    [registerStationEl, stationIndex]
  );

  // Natural stationary eyelid blinking ONLY during IDLE while visible in viewport
  useEffect(() => {
    if (
      !character ||
      characterPhase !== 'idle' ||
      !isInViewport ||
      isLetterModalOpen ||
      reducedMotion
    ) {
      setIsBlinking(false);
      return;
    }

    let alive = true;
    let t1: number | undefined;
    let t2: number | undefined;

    const scheduleBlink = () => {
      t1 = window.setTimeout(() => {
        if (!alive) return;
        setIsBlinking(true);
        t2 = window.setTimeout(() => {
          if (!alive) return;
          setIsBlinking(false);
          scheduleBlink();
        }, 140);
      }, 3200 + station.orderNumber * 360 + Math.random() * 2400);
    };

    scheduleBlink();
    return () => {
      alive = false;
      if (t1) window.clearTimeout(t1);
      if (t2) window.clearTimeout(t2);
    };
  }, [
    character,
    characterPhase,
    isInViewport,
    isLetterModalOpen,
    reducedMotion,
    station.orderNumber,
  ]);

  const numPadded = String(station.orderNumber).padStart(2, '0');
  const isCharacterOnLeft = station.characterSide === 'left';
  const isTallCharacter = (character?.placement.heightCm ?? 0) >= 190;
  const shouldAnimateEnv = isInViewport && !isLetterModalOpen && !reducedMotion;

  // Fallback safeguard for any non-animated station (none currently active, all 11 are animated)
  if (!character) {
    return (
      <section
        ref={bindRef}
        id={`corridor-station-${station.id}`}
        data-station-index={stationIndex}
        aria-label={`Corridor Station ${numPadded}: ${station.name}`}
        className="relative w-full min-h-[430px] sm:min-h-[470px] lg:min-h-[500px] scroll-mt-[122px] sm:scroll-mt-[136px] overflow-hidden flex flex-col justify-between"
      >
        <CorridorEnvironmentLayer
          bayKey={station.bay}
          stationRef={sectionRef}
          isInViewport={isInViewport && !isLetterModalOpen}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          stationNumber={station.orderNumber}
        />
        <div className="relative z-20 px-5 sm:px-9 lg:px-14 pt-6 flex items-center justify-between gap-4">
          <h3 className="font-display text-3xl sm:text-4xl text-[#FAF2E5]">
            {numPadded}. {station.name}
          </h3>
          <Link
            to={reservedStationHref || `/chapters/the-people-who-know-you/${station.id}`}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#E6C79C] text-[#1A0812] text-xs tracking-[0.14em] uppercase font-semibold"
          >
            <span>{reservedHasSavedText ? 'Read Letter' : 'Open Station'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    );
  }

  // --- STANDARDIZED 16-STATE PHASE FLAGS ---
  const phase: CharacterAnimState = isThisCharacterActive ? characterPhase : 'idle';
  const isIdle = phase === 'idle';
  const isSelectedOrNotice = phase === 'selected' || phase === 'notice';
  const isTurning = phase === 'turn';
  const isGreeting = phase === 'greet';
  const isWalkingToDesk = phase === 'approach_letter_station';
  const isRetrieving = phase === 'retrieve_envelope';
  const isOpeningEnvelope = phase === 'open_envelope';
  const isUnfoldingLetter = phase === 'unfold_letter';
  const isPresentingLetter = phase === 'present_letter';
  const isDialogueHold = phase === 'dialogue_hold';
  const isAwaitingChoice = phase === 'await_user_choice';
  const isReading = phase === 'letter_reading';
  const isFinishing = phase === 'finish';
  const isFarewell = phase === 'farewell';
  const isWalkingBack = phase === 'return';

  const isWalkingAny = isWalkingToDesk || isWalkingBack;

  // Expressive waist-up close-up acting mode vs full-body standing/walking mode
  const isCloseUpActing =
    isThisCharacterActive &&
    (isTurning ||
      isGreeting ||
      isRetrieving ||
      isOpeningEnvelope ||
      isUnfoldingLetter ||
      isPresentingLetter ||
      isDialogueHold ||
      isAwaitingChoice ||
      isReading ||
      isFinishing ||
      isFarewell);

  const isAtDeskPosition =
    isWalkingToDesk ||
    isRetrieving ||
    isOpeningEnvelope ||
    isUnfoldingLetter ||
    isPresentingLetter ||
    isDialogueHold ||
    isAwaitingChoice ||
    isReading ||
    isFinishing ||
    isFarewell;

  const isIntroChoreography =
    isSelectedOrNotice ||
    isTurning ||
    isGreeting ||
    isWalkingToDesk ||
    isRetrieving ||
    isOpeningEnvelope ||
    isUnfoldingLetter ||
    isPresentingLetter;

  // --- LAYER A: FULL-BODY FLOOR SPRITE SELECTION (Always Head-to-Shoe, Never Waist-Up!) ---
  const spriteFacesLeft = Boolean(character.placement.walkSpriteFacesLeft);
  let fullBodySrc = character.assets.poses.standingPrimary;
  let fullBodyFlip = !isCharacterOnLeft;

  if (isIdle) {
    fullBodySrc = character.assets.poses.standingPrimary;
    fullBodyFlip = !isCharacterOnLeft;
  } else if (isSelectedOrNotice || isTurning || isGreeting) {
    fullBodySrc = character.assets.poses.front;
    fullBodyFlip = false;
  } else if (isWalkingToDesk) {
    fullBodySrc = character.assets.poses.walk;
    fullBodyFlip = isCharacterOnLeft ? spriteFacesLeft : !spriteFacesLeft;
  } else if (isWalkingBack) {
    fullBodySrc = character.assets.poses.walk;
    fullBodyFlip = isCharacterOnLeft ? !spriteFacesLeft : spriteFacesLeft;
  } else {
    // Softly recessed behind close-up acting while at the desk
    fullBodySrc = character.assets.poses.front;
    fullBodyFlip = false;
  }

  // --- LAYER B: CINEMATIC CLOSE-UP ACTING SPRITE SELECTION (Always Uniform Waist-Up Framing!) ---
  const activeDialogueLine =
    isThisCharacterActive && isDialogueHold ? dialogueLines[dialogueLineIndex] ?? null : null;
  const finalDialogueLine =
    isThisCharacterActive && dialogueLines.length > 0
      ? dialogueLines[dialogueLines.length - 1]
      : null;

  let actingSrc = character.assets.acting.wave;
  let actingTransitionMs = 360;

  if (isTurning || isGreeting) {
    actingSrc = character.assets.acting.wave;
    actingTransitionMs = 380;
  } else if (isRetrieving) {
    actingSrc = character.assets.acting.pickup;
    actingTransitionMs = 380;
  } else if (isOpeningEnvelope) {
    actingSrc = character.assets.acting.seal;
    actingTransitionMs = 400;
  } else if (isUnfoldingLetter) {
    actingSrc = character.assets.acting.unfold;
    actingTransitionMs = 420;
  } else if (isPresentingLetter) {
    actingSrc = character.assets.acting.read;
    actingTransitionMs = 380;
  } else if (isDialogueHold) {
    actingSrc =
      activeDialogueLine?.poseHint === 'smile'
        ? character.assets.acting.smile
        : activeDialogueLine?.poseHint === 'wave'
        ? character.assets.acting.wave
        : character.assets.acting.read;
    actingTransitionMs = 360;
  } else if (isAwaitingChoice || isReading) {
    actingSrc = character.assets.acting.read;
    actingTransitionMs = 360;
  } else if (isFinishing) {
    actingSrc = character.assets.acting.holdChest ?? character.assets.acting.smile;
    actingTransitionMs = 380;
  } else if (isFarewell) {
    actingSrc = character.assets.acting.farewell;
    actingTransitionMs = 400;
  }

  // Assigned permanent REST spot (`x = 0` in IDLE!) + smooth GPU-only translateX to presentation spot
  const restXPercent = isCharacterOnLeft ? (isMobile ? 28 : 21) : isMobile ? 72 : 79;
  const deskOffsetPx = isCharacterOnLeft ? (isMobile ? 38 : 168) : isMobile ? -38 : -168;
  const activeTranslateX = isAtDeskPosition ? deskOffsetPx : 0;

  // Close-up portrait tracks smoothly with character's active side/desk spot
  const closeUpTranslateX = isAtDeskPosition
    ? isCharacterOnLeft
      ? isMobile
        ? 18
        : 92
      : isMobile
      ? -18
      : -92
    : 0;

  // Synchronized locomotion duration from controller (distance-dependent!)
  const walkDurationSec = isWalkingToDesk
    ? (activeTimings?.walkToDeskMs ?? (isMobile ? 1450 : 1950)) / 1000
    : isWalkingBack
    ? (activeTimings?.returnWalkMs ?? (isMobile ? 1350 : 1800)) / 1000
    : 0.55;

  // Envelope prop state on the dedicated writing desk blotter
  const envelopeIsLifting = isRetrieving;
  const envelopeInHands =
    isOpeningEnvelope ||
    isUnfoldingLetter ||
    isPresentingLetter ||
    isDialogueHold ||
    isAwaitingChoice ||
    isReading ||
    isFinishing;

  const actionDisplayName = character.shortName ?? character.name;
  const isCheerfulBounce = station.personality === 'enthusiastic';
  const stationHeightClass = isTallCharacter
    ? 'min-h-[690px] sm:min-h-[740px] lg:min-h-[min(86vh,835px)]'
    : 'min-h-[640px] sm:min-h-[685px] lg:min-h-[min(82vh,775px)]';

  const closeUpHeightClass = isTallCharacter
    ? 'h-[318px] sm:h-[396px] lg:h-[468px]'
    : 'h-[290px] sm:h-[364px] lg:h-[428px]';

  const canClickCharacterToStart = isIdle && !isLockedByOther;

  const handleCharacterClick = () => {
    if (!canClickCharacterToStart) return;
    onSelectCharacter(character.id, Math.abs(deskOffsetPx));
  };

  // Calm stage action cue shown during entrance / return choreography
  const stageStatusLabel = isSelectedOrNotice
    ? `${character.name} notices you`
    : isTurning || isGreeting
    ? `${character.name} greets you warmly`
    : isWalkingToDesk
    ? `${character.name} is walking to the writing desk`
    : isRetrieving
    ? `Picking up ${actionDisplayName}'s wax-sealed envelope`
    : isOpeningEnvelope
    ? `Opening the burgundy wax seal`
    : isUnfoldingLetter
    ? `Unfolding your birthday letter`
    : isPresentingLetter
    ? `${character.name} turns to share a few words`
    : isFinishing
    ? `${character.name} folds the letter carefully`
    : isFarewell
    ? `${character.name} waves warmly`
    : isWalkingBack
    ? `${character.name} is returning to their archway`
    : '';

  const isLastDialogueLine = dialogueLineIndex >= Math.max(0, dialogueLines.length - 1);
  const totalDialogueLines = dialogueLines.length;

  // Reusable high-contrast Dialogue & Choice controls for both Desktop and Mobile layouts
  const renderDialogueContinueButton = (mobileSize: boolean) => {
    const labelText = isLastDialogueLine ? 'Continue to the Letter' : 'Continue';
    const progressKey = `${character.id}-${dialogueLineIndex}-${dialogueLineStartedAt}`;

    return (
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onContinueDialogue}
          disabled={!canContinueDialogue}
          aria-disabled={!canContinueDialogue}
          className={`relative overflow-hidden ${
            mobileSize ? 'min-h-[48px] px-4' : 'min-h-[50px] px-5'
          } flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs tracking-[0.15em] uppercase font-semibold whitespace-nowrap transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF2E5] ${
            canContinueDialogue
              ? 'bg-[#E6C79C] text-[#1A0812] hover:bg-[#F5DFBC] cursor-pointer shadow-[0_12px_28px_-10px_rgba(230,199,156,0.55)]'
              : 'bg-[#2C1120] text-[#D8BFC9] border border-[#E6C79C]/35 cursor-wait'
          }`}
        >
          {/* Pure GPU smooth reading-pace bar along bottom edge (zero per-frame React state!) */}
          {!canContinueDialogue && !reducedMotion && dialogueLineMinReadMs > 0 && (
            <motion.span
              key={progressKey}
              aria-hidden="true"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{
                duration: dialogueLineMinReadMs / 1000,
                ease: 'linear',
              }}
              style={{ transformOrigin: 'left center' }}
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-[#F2B8C6] via-[#E6C79C] to-[#F6DFB8]"
            />
          )}
          <span>{canContinueDialogue ? labelText : `Take a moment to read…`}</span>
          {canContinueDialogue && <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />}
        </button>

        <button
          type="button"
          onClick={onDismissPresentation}
          title={`Return ${character.name} to their station`}
          aria-label={`Put letter back and return ${character.name} to idle`}
          className={`${
            mobileSize ? 'min-h-[48px] min-w-[48px]' : 'min-h-[50px] min-w-[50px]'
          } inline-flex items-center justify-center rounded-xl border border-[#E6C79C]/35 text-[#F4DFC0] hover:bg-[#E6C79C]/12 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C79C]`}
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    );
  };

  return (
    <section
      ref={bindRef}
      id={`corridor-station-${station.id}`}
      data-station-index={stationIndex}
      data-character-state={phase}
      aria-label={`Corridor Station ${numPadded}: ${character.name}`}
      className={`relative w-full ${stationHeightClass} scroll-mt-[122px] sm:scroll-mt-[136px] overflow-hidden flex flex-col justify-between`}
    >
      {/* LAYER 0–3: Synchronized 4-Depth-Plane Animated Corridor Environment (Independent Scroll Controller!) */}
      <CorridorEnvironmentLayer
        bayKey={station.bay}
        stationRef={sectionRef}
        isInViewport={isInViewport && !isLetterModalOpen}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
        stationNumber={station.orderNumber}
        isTallBay={isTallCharacter}
      />

      {/* TOP CORRIDOR BAY HEADER (Clean, Unboxed Editorial Signage) */}
      <div className="relative z-20 px-4 sm:px-9 lg:px-14 pt-5 sm:pt-7 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10.5px] sm:text-[11px] tracking-[0.22em] uppercase text-[#E6C79C]/92 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] tabular-nums">
            {station.bayLabel}
            {isTallCharacter ? " · 6'4\" Tallest Guest" : ''}
          </p>
          <h3 className="font-display text-3xl sm:text-4xl lg:text-[42px] text-[#FAF2E5] leading-tight drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)]">
            {numPadded}. {character.name}
          </h3>
        </div>

        <div className="flex items-center gap-3">
          {hasBeenRead ? (
            <span className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.18em] uppercase text-[#E6C79C]/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Letter Opened</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.18em] uppercase text-[#F2B8C6] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sealed Letter Waiting</span>
            </span>
          )}
        </div>
      </div>

      {/* MAIN SPACIOUS CORRIDOR STAGE */}
      <div
        className={`relative z-20 flex-1 w-full ${
          isTallCharacter
            ? 'min-h-[455px] sm:min-h-[545px] lg:min-h-[635px]'
            : 'min-h-[420px] sm:min-h-[500px] lg:min-h-[580px]'
        }`}
      >
        {/* DEDICATED VINTAGE CHERRYWOOD WRITING DESK & INDIVIDUAL WAX-SEALED ENVELOPE */}
        <div
          className={`absolute bottom-[3.5%] sm:bottom-[5%] z-10 w-[138px] sm:w-[205px] lg:w-[218px] xl:w-[258px] transition-opacity duration-500 ${
            isCharacterOnLeft
              ? 'right-[4%] sm:right-[7%] lg:left-[50%] lg:right-auto lg:-translate-x-1/2'
              : 'left-[4%] sm:left-[7%] lg:left-[50%] lg:-translate-x-1/2'
          } ${isCloseUpActing ? 'opacity-55' : 'opacity-100'}`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-2 left-[6%] right-[4%] h-7 rounded-[100%] bg-[#070205]/82 blur-[9px]"
          />
          <motion.div
            aria-hidden="true"
            animate={
              shouldAnimateEnv
                ? { opacity: [0.3, 0.52, 0.36, 0.48, 0.3], scale: [0.96, 1.04, 0.98, 1.02, 0.96] }
                : { opacity: 0.38, scale: 1 }
            }
            transition={{
              duration: 5.1,
              repeat: shouldAnimateEnv ? Infinity : 0,
              ease: 'easeInOut',
            }}
            className="pointer-events-none absolute right-[2%] top-[2%] w-[48%] h-[48%] rounded-full blur-2xl mix-blend-screen"
            style={{
              background:
                'radial-gradient(circle, rgba(255, 212, 134, 0.58) 0%, transparent 76%)',
            }}
          />

          <img
            src={BIRTHDAY_SALON_ASSETS.writingDesk}
            alt={`${character.name}'s dedicated vintage cherrywood writing desk`}
            loading={station.orderNumber <= 2 ? 'eager' : 'lazy'}
            draggable={false}
            referrerPolicy="no-referrer"
            className="relative z-10 w-full h-auto object-contain select-none pointer-events-none drop-shadow-[0_18px_28px_rgba(8,2,6,0.72)]"
          />

          {/* Engraved Antique-Brass Desk Nameplate */}
          <div
            aria-hidden="true"
            style={{ transform: 'rotate(7.5deg) skewX(6deg)' }}
            className="pointer-events-none absolute left-[31%] top-[44.5%] w-[19.5%] h-[7.6%] z-15 rounded-[3px] border border-[#5B3D1C] bg-gradient-to-b from-[#DFC086] via-[#C69F5F] to-[#A47D41] shadow-[0_2px_4px_rgba(12,4,2,0.7)] flex items-center justify-center px-0.5 overflow-hidden"
          >
            <span className="font-display font-bold uppercase tracking-[0.06em] text-[#281408] text-[6px] sm:text-[8px] leading-none truncate">
              {character.name}
            </span>
          </div>

          {/* THIS CHARACTER'S OWN WAX-SEALED ENVELOPE — lifts smoothly in sync with retrieve_envelope */}
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={
              envelopeInHands
                ? { opacity: 0, y: -38, scale: 0.84 }
                : envelopeIsLifting
                ? { opacity: 1, y: -28, scale: 1.14 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            transition={{ duration: reducedMotion ? 0.15 : 0.72, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute left-[35%] top-[22%] z-20 w-[26%] flex flex-col items-center"
          >
            {!envelopeInHands && shouldAnimateEnv && (
              <motion.span
                animate={{ opacity: [0.22, 0.5, 0.22], scale: [0.96, 1.07, 0.96] }}
                transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute -inset-2.5 rounded-full blur-lg mix-blend-screen"
                style={{
                  background:
                    'radial-gradient(circle, rgba(255, 218, 152, 0.62) 0%, transparent 78%)',
                }}
              />
            )}
            <img
              src={BIRTHDAY_SALON_ASSETS.waxEnvelope}
              alt=""
              draggable={false}
              referrerPolicy="no-referrer"
              className="relative w-full h-auto object-contain drop-shadow-[0_6px_10px_rgba(16,5,8,0.75)]"
              style={{ transform: 'perspective(360px) rotateX(24deg) rotate(-3deg)' }}
            />
            <span className="mt-0.5 text-[9px] sm:text-[10px] tracking-[0.14em] uppercase text-[#F5DFBC] drop-shadow-[0_1px_5px_rgba(0,0,0,0.95)] whitespace-nowrap">
              {character.deskLabel}
            </span>
          </motion.div>
        </div>

        {/* ====================================================================
            LAYER A — PERMANENTLY MOUNTED FULL-BODY FLOOR ACTOR
            (Handles IDLE, NOTICE, SMOOTH DISTANCE-PROPORTIONAL WALK, and RETURN)
            Never swaps into a giant waist-up cutout! Zero flicker!
           ==================================================================== */}
        <div
          style={{ left: `${restXPercent}%` }}
          className="absolute bottom-[3%] sm:bottom-[4.5%] -translate-x-1/2 z-20 flex flex-col items-center"
        >
          <motion.div
            initial={false}
            animate={{
              x: activeTranslateX,
              opacity: isCloseUpActing ? 0.12 : 1,
              scale: isCloseUpActing ? 0.97 : 1,
            }}
            transition={{
              x: {
                duration: reducedMotion ? 0.15 : walkDurationSec,
                ease: isWalkingAny ? [0.37, 0.02, 0.63, 0.98] : [0.22, 1, 0.36, 1],
              },
              opacity: { duration: reducedMotion ? 0.12 : 0.44, ease: [0.22, 1, 0.36, 1] },
              scale: { duration: reducedMotion ? 0.12 : 0.44, ease: [0.22, 1, 0.36, 1] },
            }}
            style={{
              filter: isCloseUpActing && !reducedMotion ? 'blur(2px)' : 'blur(0px)',
              transition: 'filter 420ms ease',
            }}
            className="flex flex-col items-center will-change-transform"
          >
            <motion.button
              type="button"
              onClick={handleCharacterClick}
              aria-disabled={!canClickCharacterToStart}
              tabIndex={isCloseUpActing ? -1 : 0}
              aria-label={
                isThisCharacterActive
                  ? `${character.name} is currently presenting their birthday letter`
                  : isLockedByOther && lockedByCharacterName
                  ? `${character.name} is waiting calmly while ${lockedByCharacterName} presents their letter`
                  : `Click ${character.name} to greet them and receive their birthday letter`
              }
              animate={
                !shouldAnimateEnv
                  ? { y: 0, scaleY: 1, rotate: 0 }
                  : isWalkingAny
                  ? {
                      // Continuous, natural 2-beat walking gait cadence synced to floor shadow
                      y: [0, -5.5, 0, -4.2, 0],
                      rotate:
                        (isCharacterOnLeft && isWalkingToDesk) ||
                        (!isCharacterOnLeft && isWalkingBack)
                          ? [0.6, 1.7, 0.5, 1.4, 0.6]
                          : [-0.6, -1.7, -0.5, -1.4, -0.6],
                      scaleY: [1, 1.01, 0.993, 1.008, 1],
                    }
                  : isSelectedOrNotice
                  ? { y: [0, -2.5, 0], scaleY: [1, 1.008, 1], rotate: 0 }
                  : {
                      // IDLE: gentle stationary breathing & tiny natural posture sway ONLY
                      y: [0, isCheerfulBounce ? -2.0 : -1.4, 0],
                      scaleY: [1, isCheerfulBounce ? 1.008 : 1.005, 1],
                      rotate: isCheerfulBounce ? [-0.28, 0.32, -0.28] : [-0.2, 0.2, -0.2],
                    }
              }
              transition={
                isWalkingAny
                  ? { duration: 0.66, repeat: Infinity, ease: 'easeInOut' }
                  : isSelectedOrNotice
                  ? { duration: 0.58, ease: [0.22, 1, 0.36, 1] }
                  : {
                      duration: isCheerfulBounce ? 4.4 : 5.0 + station.orderNumber * 0.22,
                      repeat: shouldAnimateEnv ? Infinity : 0,
                      ease: 'easeInOut',
                    }
              }
              style={{ transformOrigin: '50% 97%' }}
              className={`relative flex flex-col items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C79C] focus-visible:ring-offset-4 focus-visible:ring-offset-[#1C0813] rounded-2xl group transition-opacity duration-300 ${
                canClickCharacterToStart
                  ? 'cursor-pointer'
                  : isCloseUpActing
                  ? 'pointer-events-none'
                  : isLockedByOther
                  ? 'cursor-not-allowed opacity-85'
                  : 'cursor-default'
              }`}
            >
              {/* Warm Corridor Rim Candlelight Halo */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute -inset-x-8 inset-y-4 rounded-full blur-3xl transition-opacity duration-300 mix-blend-screen ${
                  isThisCharacterActive
                    ? 'opacity-60'
                    : canClickCharacterToStart
                    ? 'opacity-36 group-hover:opacity-68'
                    : 'opacity-28'
                }`}
                style={{
                  background:
                    'radial-gradient(ellipse at 50% 38%, rgba(255, 214, 150, 0.46) 0%, rgba(242, 184, 198, 0.18) 54%, transparent 78%)',
                }}
              />

              {/* Zero-Flicker Dual-Buffer Full-Body Sprite (Stable Height & Width Container!) */}
              <StableCharacterSprite
                src={fullBodySrc}
                alt={`${character.name} standing in ${station.bayLabel}`}
                transitionMs={isWalkingAny ? 320 : 380}
                flipHorizontal={fullBodyFlip}
                reducedMotion={reducedMotion}
                eager={station.orderNumber <= 2}
                className={`${station.corridorHeightClass} min-w-[130px] sm:min-w-[175px] lg:min-w-[215px]`}
                imgClassName="drop-shadow-[0_24px_34px_rgba(6,1,5,0.8)]"
                blinkOverlay={{
                  visible:
                    shouldAnimateEnv &&
                    isIdle &&
                    fullBodySrc === character.assets.poses.standingPrimary &&
                    isBlinking,
                  left: character.placement.blinkBox.left,
                  top: character.placement.blinkBox.top,
                  width: character.placement.blinkBox.width,
                  height: character.placement.blinkBox.height,
                  lidColor: character.placement.blinkBox.lidColor,
                }}
              />

              {/* Grounded Floor Contact Shadow — subtly breathes with footsteps during walk */}
              <motion.span
                aria-hidden="true"
                animate={
                  isWalkingAny && shouldAnimateEnv
                    ? { scaleX: [1, 0.92, 1.04, 0.94, 1], opacity: [0.84, 0.72, 0.88, 0.75, 0.84] }
                    : { scaleX: 1, opacity: 0.84 }
                }
                transition={
                  isWalkingAny
                    ? { duration: 0.66, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 0.35 }
                }
                className="pointer-events-none -mt-2.5 w-[112px] sm:w-[152px] h-[16px] rounded-[100%] bg-[#070205] blur-[6px]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none -mt-3 w-[78px] sm:w-[106px] h-[9px] rounded-[100%] bg-[#030103]/92 blur-[2.5px]"
              />
            </motion.button>
          </motion.div>
        </div>

        {/* ====================================================================
            LAYER B — PERMANENTLY MOUNTED CINEMATIC CLOSE-UP ACTING STAGE
            (Smoothly pushes into focus during greet, retrieve, open, unfold,
             present, dialogue_hold, await_user_choice, finish, farewell!)
            All acting cutouts share consistent waist-up proportions & baseline,
            crossfading via StableCharacterSprite with ZERO flicker!
           ==================================================================== */}
        <div
          style={{ left: `${isMobile ? 50 : restXPercent}%` }}
          className="pointer-events-none absolute bottom-0 -translate-x-1/2 z-25 flex flex-col items-center"
        >
          <motion.div
            initial={false}
            animate={{
              x: isMobile ? 0 : closeUpTranslateX,
              opacity: isCloseUpActing ? 1 : 0,
              y: isCloseUpActing ? 0 : 16,
              scale: isCloseUpActing ? 1 : 0.96,
            }}
            transition={{
              x: { duration: reducedMotion ? 0.15 : 0.65, ease: [0.22, 1, 0.36, 1] },
              opacity: { duration: reducedMotion ? 0.12 : 0.44, ease: [0.22, 1, 0.36, 1] },
              y: { duration: reducedMotion ? 0.12 : 0.46, ease: [0.22, 1, 0.36, 1] },
              scale: { duration: reducedMotion ? 0.12 : 0.46, ease: [0.22, 1, 0.36, 1] },
            }}
            className="relative flex flex-col items-center will-change-transform"
          >
            {/* Warm Candlelight Portrait Aura */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-10 bottom-4 top-8 rounded-full blur-3xl opacity-55 mix-blend-screen"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 42%, rgba(255, 214, 152, 0.48) 0%, rgba(242, 184, 198, 0.18) 54%, transparent 78%)',
              }}
            />

            {/* Expressive Acting Body Micro-Motion (never restarts abruptly on pose crossfade) */}
            <motion.div
              animate={
                !shouldAnimateEnv || !isCloseUpActing
                  ? { y: 0, rotate: 0, scale: 1 }
                  : isGreeting || isFarewell
                  ? { y: [0, -3, 0], rotate: [-0.6, 0.7, -0.6], scale: 1 }
                  : isRetrieving
                  ? {
                      y: [4, 0, 1],
                      rotate: isTallCharacter ? (isCharacterOnLeft ? [1.2, 0.3, 0] : [-1.2, -0.3, 0]) : 0,
                      scale: [0.99, 1.01, 1],
                    }
                  : isOpeningEnvelope || isUnfoldingLetter
                  ? { y: [2, 0, -1.5], rotate: 0, scale: [0.995, 1.012, 1.006] }
                  : {
                      // Dialogue hold & await_user_choice: calm attentive breathing
                      y: [0, -1.8, 0],
                      rotate: [-0.18, 0.18, -0.18],
                      scale: 1,
                    }
              }
              transition={
                isGreeting || isFarewell
                  ? { duration: 1.35, repeat: Infinity, ease: 'easeInOut' }
                  : isRetrieving || isOpeningEnvelope || isUnfoldingLetter
                  ? { duration: 0.9, ease: [0.22, 1, 0.36, 1] }
                  : { duration: 4.6, repeat: Infinity, ease: 'easeInOut' }
              }
              style={{ transformOrigin: '50% 96%' }}
              className="relative flex items-end justify-center"
            >
              <StableCharacterSprite
                src={actingSrc}
                alt={`${character.name} presenting your birthday letter`}
                transitionMs={actingTransitionMs}
                reducedMotion={reducedMotion}
                eager={false}
                className={`${closeUpHeightClass} min-w-[210px] sm:min-w-[270px] lg:min-w-[310px]`}
                imgClassName="drop-shadow-[0_26px_42px_rgba(6,1,5,0.86)]"
              />

              {/* Subtle Golden Candlelight Shimmer when Breaking the Burgundy Wax Seal */}
              <AnimatePresence>
                {isOpeningEnvelope && !reducedMotion && (
                  <motion.div
                    key="wax-seal-shimmer"
                    aria-hidden="true"
                    initial={{ opacity: 0, scale: 0.55 }}
                    animate={{ opacity: [0, 0.9, 0], scale: [0.65, 1.32, 1.55] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.95, ease: 'easeOut' }}
                    className="pointer-events-none absolute left-1/2 bottom-[24%] -translate-x-1/2 w-28 h-28 rounded-full blur-md mix-blend-screen"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(255, 224, 165, 0.92) 0%, rgba(242, 184, 198, 0.34) 55%, transparent 78%)',
                    }}
                  />
                )}
              </AnimatePresence>

              {/* Soft Lower Ground Vignette blending waist-up portrait seamlessly into corridor floor */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#12040B]/75 via-[#12040B]/25 to-transparent"
              />
            </motion.div>
          </motion.div>
        </div>

        {/* ====================================================================
            DESKTOP OPPOSITE-SIDE DIALOGUE & INTERACTION PANEL
            (Wide, clear, high-contrast — NEVER covers face or envelope!)
           ==================================================================== */}
        <div
          className={`hidden lg:flex absolute bottom-[10%] z-30 w-[360px] xl:w-[440px] max-w-[calc(48%-24px)] flex-col gap-4 ${
            isCharacterOnLeft ? 'right-[3.5%] xl:right-[5%]' : 'left-[3.5%] xl:left-[5%]'
          }`}
        >
          {/* STATE: DIALOGUE HOLD — Complete readable line, >= 6s pacing, NEVER auto-dismisses! */}
          {isThisCharacterActive && isDialogueHold && activeDialogueLine ? (
            <div className="space-y-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeDialogueLine.id}
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                  role="status"
                  aria-live="polite"
                  className="relative rounded-2xl bg-[#FAF2E5] text-[#24101A] border border-[#C99B7A]/85 px-7 py-6 shadow-[0_26px_62px_rgba(6,1,5,0.88)]"
                >
                  <div className="flex items-baseline justify-between gap-3 mb-2">
                    <p className="text-[11px] tracking-[0.2em] uppercase text-[#8A3249] font-semibold">
                      {character.name}
                    </p>
                    {totalDialogueLines > 1 && (
                      <span className="text-[11px] tracking-[0.14em] uppercase text-[#7E4C5E] tabular-nums">
                        {dialogueLineIndex + 1} / {totalDialogueLines}
                      </span>
                    )}
                  </div>
                  <p className="font-display italic text-[23px] xl:text-[26px] leading-[1.45] text-[#24101A]">
                    “{activeDialogueLine.text}”
                  </p>
                  <span
                    aria-hidden="true"
                    className={`absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rotate-45 bg-[#FAF2E5] border-[#C99B7A]/85 ${
                      isCharacterOnLeft
                        ? '-left-2 border-l border-b'
                        : '-right-2 border-r border-t'
                    }`}
                  />
                </motion.div>
              </AnimatePresence>

              <div className="rounded-2xl border border-[#E6C79C]/40 bg-[#1B0812]/92 backdrop-blur-md p-4 shadow-[0_22px_54px_rgba(6,1,5,0.88)] space-y-2.5">
                {renderDialogueContinueButton(false)}
                <p className="text-[11px] text-[#D7C0CD]/90 leading-relaxed text-center">
                  {canContinueDialogue
                    ? isLastDialogueLine
                      ? 'Ready whenever you are — click above to continue to the letter.'
                      : 'Click Continue whenever you are ready for the next line.'
                    : 'Take your time reading — the button unlocks in a moment and stays here until you choose.'}
                </p>
              </div>
            </div>
          ) : isThisCharacterActive && isAwaitingChoice ? (
            /* STATE: AWAIT USER CHOICE — Explicit OPEN [NAME]'S LETTER button (NEVER auto-opens!) */
            <motion.div
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-4"
            >
              {finalDialogueLine && (
                <div className="relative rounded-2xl bg-[#FAF2E5]/95 text-[#24101A] border border-[#C99B7A]/80 px-6 py-4 shadow-[0_20px_50px_rgba(6,1,5,0.82)]">
                  <p className="text-[10.5px] tracking-[0.2em] uppercase text-[#8A3249] font-semibold mb-1">
                    {character.name}
                  </p>
                  <p className="font-display italic text-[20px] xl:text-[22px] leading-snug text-[#24101A]">
                    “{finalDialogueLine.text}”
                  </p>
                  <span
                    aria-hidden="true"
                    className={`absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rotate-45 bg-[#FAF2E5] border-[#C99B7A]/80 ${
                      isCharacterOnLeft
                        ? '-left-2 border-l border-b'
                        : '-right-2 border-r border-t'
                    }`}
                  />
                </div>
              )}

              <div className="rounded-2xl border border-[#E6C79C]/50 bg-[#1B0812]/94 backdrop-blur-md p-5 shadow-[0_24px_56px_rgba(6,1,5,0.9)] space-y-4">
                <div className="space-y-1">
                  <p className="text-[11px] tracking-[0.18em] uppercase text-[#E6C79C]/90">
                    Holding your birthday letter
                  </p>
                  <p className="font-display text-2xl text-[#FAF2E5] leading-snug">
                    {character.letterTitle}
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenLetter(character.id)}
                    className="min-h-[50px] flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#E6C79C] text-[#1A0812] hover:bg-[#F5DFBC] transition-colors text-xs tracking-[0.16em] uppercase font-semibold whitespace-nowrap cursor-pointer shadow-[0_12px_28px_-10px_rgba(230,199,156,0.58)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF2E5]"
                  >
                    <MailOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Open {actionDisplayName}&apos;s Letter</span>
                  </button>

                  <button
                    type="button"
                    onClick={onDismissPresentation}
                    title={`Return ${character.name} to their station`}
                    aria-label={`Put letter back and return ${character.name} to idle`}
                    className="min-h-[50px] min-w-[50px] inline-flex items-center justify-center rounded-xl border border-[#E6C79C]/35 text-[#F4DFC0] hover:bg-[#E6C79C]/12 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C79C]"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </motion.div>
          ) : isThisCharacterActive && (isFinishing || isFarewell) ? (
            /* STATE: FINISH & FAREWELL — Warm closing message as character waves goodbye */
            <motion.div
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              role="status"
              aria-live="polite"
              className="relative rounded-2xl bg-[#FAF2E5]/96 text-[#24101A] border border-[#C99B7A]/80 px-6 py-5 shadow-[0_24px_56px_rgba(6,1,5,0.84)]"
            >
              <p className="text-[10.5px] tracking-[0.2em] uppercase text-[#8A3249] font-semibold mb-1.5">
                {character.name} smiles warmly
              </p>
              <p className="font-display italic text-[22px] leading-snug text-[#24101A]">
                “{character.closingMessage}”
              </p>
            </motion.div>
          ) : isThisCharacterActive && !isReading ? (
            /* STATES: ENTRANCE CHOREOGRAPHY / RETURN WALK — Calm progress status + discreet Skip Intro */
            <div className="rounded-2xl border border-[#E6C79C]/34 bg-[#1B0812]/88 backdrop-blur-md px-5 py-4 shadow-[0_20px_48px_rgba(6,1,5,0.82)] flex items-center justify-between gap-3">
              <p className="text-xs tracking-[0.16em] uppercase text-[#F4DFC0] leading-relaxed">
                {stageStatusLabel}
              </p>
              {isIntroChoreography && (
                <button
                  type="button"
                  onClick={onSkipIntro}
                  className="min-h-[40px] shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E6C79C]/30 text-[#E6C79C] hover:bg-[#E6C79C]/12 transition-colors text-[11px] tracking-[0.14em] uppercase whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C79C]"
                >
                  <span>Skip Intro</span>
                  <FastForward className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </button>
              )}
            </div>
          ) : (
            /* STATE: IDLE — Calm unboxed invitation (NO dialogue bubble, NO Open Letter button!) */
            <div className="px-2 py-2 space-y-1.5">
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#E6C79C]/92 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                {isLockedByOther && lockedByCharacterName
                  ? `Waiting while ${lockedByCharacterName} finishes`
                  : `Click ${character.name} to greet them`}
              </p>
              <p className="font-display italic text-xl text-[#FAF2E5]/92 leading-snug drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
                {station.stationAtmosphereNote}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ====================================================================
          MOBILE / TABLET DEDICATED INTERACTION FOOTER
          (Cleanly below character — NEVER overlaps face/envelope, large tap targets!)
         ==================================================================== */}
      <div className="lg:hidden relative z-30 px-4 sm:px-8 pb-5 pt-2">
        {isThisCharacterActive && isDialogueHold && activeDialogueLine ? (
          <div className="space-y-3">
            <div
              role="status"
              aria-live="polite"
              className="rounded-2xl bg-[#FAF2E5] text-[#24101A] border border-[#C99B7A]/85 px-5 py-4 shadow-[0_20px_48px_rgba(6,1,5,0.86)]"
            >
              <div className="flex items-baseline justify-between gap-2 mb-1.5">
                <p className="text-[10.5px] tracking-[0.18em] uppercase text-[#8A3249] font-semibold">
                  {character.name}
                </p>
                {totalDialogueLines > 1 && (
                  <span className="text-[10.5px] tracking-[0.14em] uppercase text-[#7E4C5E] tabular-nums">
                    {dialogueLineIndex + 1} / {totalDialogueLines}
                  </span>
                )}
              </div>
              <p className="font-display italic text-[20px] sm:text-[22px] leading-[1.45] text-[#24101A]">
                “{activeDialogueLine.text}”
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6C79C]/40 bg-[#1A0812]/94 backdrop-blur-md p-3.5 shadow-[0_18px_44px_rgba(6,1,5,0.88)] space-y-2">
              {renderDialogueContinueButton(true)}
            </div>
          </div>
        ) : isThisCharacterActive && isAwaitingChoice ? (
          <div className="rounded-2xl border border-[#E6C79C]/48 bg-[#1A0812]/94 backdrop-blur-md p-4 sm:p-5 shadow-[0_20px_48px_rgba(6,1,5,0.9)] space-y-3.5">
            {finalDialogueLine && (
              <p className="font-display italic text-lg sm:text-xl text-[#FAF2E5] leading-snug">
                “{finalDialogueLine.text}”
              </p>
            )}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onOpenLetter(character.id)}
                className="min-h-[48px] flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#E6C79C] text-[#1A0812] hover:bg-[#F5DFBC] transition-colors text-xs tracking-[0.15em] uppercase font-semibold whitespace-nowrap cursor-pointer"
              >
                <MailOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Open {actionDisplayName}&apos;s Letter</span>
              </button>

              <button
                type="button"
                onClick={onDismissPresentation}
                aria-label={`Return ${character.name} to idle`}
                className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-xl border border-[#E6C79C]/35 text-[#F4DFC0] hover:bg-[#E6C79C]/12 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : isThisCharacterActive && (isFinishing || isFarewell) ? (
          <div
            role="status"
            aria-live="polite"
            className="rounded-2xl bg-[#FAF2E5]/96 text-[#24101A] border border-[#C99B7A]/80 px-5 py-4 shadow-[0_18px_42px_rgba(6,1,5,0.85)]"
          >
            <p className="text-[10.5px] tracking-[0.18em] uppercase text-[#8A3249] font-semibold mb-1">
              {character.name} smiles warmly
            </p>
            <p className="font-display italic text-lg sm:text-xl leading-snug text-[#24101A]">
              “{character.closingMessage}”
            </p>
          </div>
        ) : isThisCharacterActive && !isReading ? (
          <div className="rounded-2xl border border-[#E6C79C]/34 bg-[#1A0812]/92 backdrop-blur-md px-4 py-3.5 shadow-[0_18px_40px_rgba(6,1,5,0.85)] flex items-center justify-between gap-3">
            <p className="text-[11px] tracking-[0.16em] uppercase text-[#F4DFC0]">
              {stageStatusLabel}
            </p>
            {isIntroChoreography && (
              <button
                type="button"
                onClick={onSkipIntro}
                className="min-h-[42px] shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E6C79C]/35 text-[#E6C79C] text-[11px] tracking-[0.14em] uppercase whitespace-nowrap cursor-pointer"
              >
                <span>Skip</span>
                <FastForward className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>
            )}
          </div>
        ) : (
          <div className="px-1 py-1.5 flex items-center justify-between gap-3">
            <p className="text-[11px] tracking-[0.18em] uppercase text-[#E6C79C]/92 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
              {isLockedByOther && lockedByCharacterName
                ? `Waiting while ${lockedByCharacterName} finishes`
                : `Tap ${character.name} to greet them`}
            </p>
          </div>
        )}
      </div>
    </section>
  );
});
