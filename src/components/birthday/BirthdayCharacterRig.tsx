import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type {
  BirthdayCharacterId,
  BirthdayCharacterSpec,
  CharacterAnimState,
} from './birthdayTypes';

interface BirthdayCharacterRigProps {
  character: BirthdayCharacterSpec;
  /**
   * Effective state for THIS character.
   * Always 'idle' when another character holds the single-active-character lock.
   */
  animState: CharacterAnimState;
  /** True only when this character currently holds the salon active lock. */
  isActive: boolean;
  /** True when another character is currently active — disables selection on this character. */
  isLockedByOther: boolean;
  /** True when the active character is in foreground focus-shift acting mode. */
  isFocusModeActive: boolean;
  /** Responsive mobile breakpoint flag so desktop & mobile placements never overlap. */
  isMobile: boolean;
  /** Whether this character's letter has already been opened once. */
  hasBeenRead: boolean;
  reducedMotion: boolean;
  onSelect: (id: BirthdayCharacterId) => void;
}

/**
 * Reusable identity-locked anime character rig for the Birthday Salon.
 * - Uses only approved transparent PNG poses extracted from each character's sheet.
 * - While idle, runs calm breathing, calibrated blinking, and subtle occasional posture glance
 *   (never continuously waving).
 * - Enforces single-active-character isolation: inactive characters stay grounded in their
 *   original spot with subtle idle animation while the active character walks, retrieves their
 *   own envelope, and performs foreground acting states.
 */
export function BirthdayCharacterRig({
  character,
  animState,
  isActive,
  isLockedByOther,
  isFocusModeActive,
  isMobile,
  hasBeenRead,
  reducedMotion,
  onSelect,
}: BirthdayCharacterRigProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const [idleTurnFront, setIdleTurnFront] = useState(false);

  // Subtle natural eye-blink cadence while idle (suppressed in reduced motion)
  useEffect(() => {
    if (reducedMotion || animState !== 'idle') {
      setIsBlinking(false);
      return;
    }
    let alive = true;
    let blinkTimer: number | undefined;
    let openTimer: number | undefined;
    // Offset cadence slightly by orderNumber so characters never blink in robotic unison
    const baseDelay = 2800 + character.orderNumber * 650;

    const scheduleBlink = () => {
      blinkTimer = window.setTimeout(() => {
        if (!alive) return;
        setIsBlinking(true);
        openTimer = window.setTimeout(() => {
          if (!alive) return;
          setIsBlinking(false);
          scheduleBlink();
        }, 135);
      }, baseDelay + Math.random() * 2600);
    };

    scheduleBlink();
    return () => {
      alive = false;
      if (blinkTimer) window.clearTimeout(blinkTimer);
      if (openTimer) window.clearTimeout(openTimer);
    };
  }, [animState, character.orderNumber, reducedMotion]);

  // Occasional gentle idle posture glance toward front view while resting in place
  useEffect(() => {
    if (reducedMotion || animState !== 'idle') {
      setIdleTurnFront(false);
      return;
    }
    let alive = true;
    let t1: number | undefined;
    let t2: number | undefined;
    const basePause = 8500 + character.orderNumber * 2100;

    const scheduleGlance = () => {
      t1 = window.setTimeout(() => {
        if (!alive) return;
        setIdleTurnFront(true);
        t2 = window.setTimeout(() => {
          if (!alive) return;
          setIdleTurnFront(false);
          scheduleGlance();
        }, 2200);
      }, basePause + Math.random() * 3500);
    };

    scheduleGlance();
    return () => {
      alive = false;
      if (t1) window.clearTimeout(t1);
      if (t2) window.clearTimeout(t2);
    };
  }, [animState, character.orderNumber, reducedMotion]);

  // Reset hover tooltip when lock engages
  useEffect(() => {
    if (isLockedByOther || animState !== 'idle') {
      setIsHovered(false);
    }
  }, [animState, isLockedByOther]);

  const isCloseUpActing =
    isActive &&
    !reducedMotion &&
    (animState === 'greet' ||
      animState === 'retrieve_envelope' ||
      animState === 'open_envelope' ||
      animState === 'unfold_letter' ||
      animState === 'finish' ||
      animState === 'farewell');

  const isAtDeskPosition =
    isActive &&
    (animState === 'approach_letter_station' ||
      animState === 'retrieve_envelope' ||
      animState === 'open_envelope' ||
      animState === 'unfold_letter' ||
      animState === 'present_letter' ||
      animState === 'dialogue_hold' ||
      animState === 'await_user_choice' ||
      animState === 'letter_reading' ||
      animState === 'finish' ||
      animState === 'farewell');

  const isWalkingToDesk = isActive && animState === 'approach_letter_station';
  const isWalkingBack = isActive && animState === 'return';
  const isWalking = isWalkingToDesk || isWalkingBack;

  const idleLeftPercent = isMobile
    ? character.placement.idleLeftMobile
    : character.placement.idleLeftDesktop;
  const stageLeftPercent = isAtDeskPosition
    ? character.placement.deskStopLeft
    : idleLeftPercent;

  // Choose approved full-body pose sprite
  const spriteFacesLeft = Boolean(character.placement.walkSpriteFacesLeft);
  let fullBodySrc = character.assets.poses.standingPrimary;
  let flipHorizontal = false;

  if (isWalkingToDesk) {
    fullBodySrc = character.assets.poses.walk;
    flipHorizontal = spriteFacesLeft; // Walk right toward the desk
  } else if (isWalkingBack) {
    fullBodySrc = character.assets.poses.walk;
    flipHorizontal = !spriteFacesLeft; // Walk left back to idle spot
  } else if (isActive && animState === 'notice') {
    fullBodySrc = character.assets.poses.front;
  } else if (animState === 'idle' && idleTurnFront && !isHovered && !isLockedByOther) {
    fullBodySrc = character.assets.poses.front;
  }

  // Choose seamless transparent foreground acting sprite when active character is in close-up
  const actingSrc =
    animState === 'greet'
      ? character.assets.acting.wave
      : animState === 'retrieve_envelope'
      ? character.assets.acting.pickup
      : animState === 'open_envelope'
      ? character.assets.acting.seal
      : animState === 'unfold_letter'
      ? character.assets.acting.unfold
      : animState === 'finish'
      ? character.assets.acting.holdChest ?? character.assets.acting.smile
      : character.assets.acting.farewell;

  const speechText =
    animState === 'greet'
      ? character.greetingLine
      : animState === 'unfold_letter'
      ? character.unfoldLine
      : animState === 'farewell'
      ? character.closingMessage
      : null;

  const actingCaption =
    animState === 'greet'
      ? 'Greeting you warmly'
      : animState === 'retrieve_envelope'
      ? 'Picking up the wax-sealed letter'
      : animState === 'open_envelope'
      ? 'Opening the sealed envelope'
      : animState === 'unfold_letter'
      ? 'Unfolding the letter for you'
      : animState === 'finish'
      ? character.assets.acting.holdChest
        ? 'Holding the letter close & folding it'
        : 'Folding the letter carefully'
      : 'A warm farewell';

  const isClickable = animState === 'idle' && !isLockedByOther;
  const isDimmedByFocus = isFocusModeActive && !isActive;
  const walkDistance = Math.abs(character.placement.deskStopLeft - idleLeftPercent);
  const walkDurationSec = Math.max(1.05, Math.min(1.9, walkDistance * 0.046));
  const isCheerfulPersonality = character.id === 'eva';

  return (
    <>
      {/* Full-Body Standing & Walking Character Grounded Naturally on the Hardwood Floor */}
      <motion.div
        initial={false}
        animate={{
          left: `${stageLeftPercent}%`,
          opacity: isCloseUpActing ? 0 : isDimmedByFocus ? 0.3 : 1,
          scale: isCloseUpActing ? 0.97 : 1,
          filter: isDimmedByFocus ? 'blur(3px)' : 'blur(0px)',
        }}
        transition={{
          left: {
            duration: reducedMotion ? 0.15 : isWalking ? walkDurationSec : 0.55,
            ease: isWalking ? [0.38, 0.04, 0.62, 0.96] : [0.22, 1, 0.36, 1],
          },
          opacity: { duration: 0.38, ease: 'easeOut' },
          scale: { duration: 0.38, ease: 'easeOut' },
          filter: { duration: 0.45, ease: 'easeOut' },
        }}
        style={{ zIndex: isActive ? 26 : 20 }}
        className={`absolute bottom-[4.5%] sm:bottom-[5%] -translate-x-1/2 flex flex-col items-center ${
          isCloseUpActing || isLockedByOther ? 'pointer-events-none' : ''
        }`}
      >
        {/* Hover / Keyboard Focus Invitation Tooltip (Only when Idle & Unlocked) */}
        <AnimatePresence>
          {isClickable && isHovered && (
            <motion.div
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 whitespace-nowrap px-4 py-1.5 rounded-xl bg-[#220B16]/95 border border-[#E6C79C]/55 text-[#FAF2E5] text-xs tracking-[0.04em] shadow-[0_14px_32px_rgba(6,1,5,0.78)] z-30"
            >
              <span>{character.hoverPrompt}</span>
              <span
                aria-hidden="true"
                className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-2.5 h-2.5 rotate-45 bg-[#220B16] border-r border-b border-[#E6C79C]/55"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Interactive Prominent Full-Body Character */}
        <motion.button
          type="button"
          onClick={isClickable ? () => onSelect(character.id) : undefined}
          onMouseEnter={() => {
            if (isClickable) setIsHovered(true);
          }}
          onMouseLeave={() => setIsHovered(false)}
          onFocus={() => {
            if (isClickable) setIsHovered(true);
          }}
          onBlur={() => setIsHovered(false)}
          disabled={!isClickable}
          aria-label={
            isClickable
              ? `${character.name}: ${character.hoverPrompt} Click to begin.`
              : isLockedByOther
              ? `${character.name} is waiting calmly while another letter is being presented`
              : `${character.name} is approaching the writing desk`
          }
          animate={
            reducedMotion
              ? { y: 0, scaleY: 1, rotate: 0 }
              : isWalking
              ? {
                  y: [0, -6.5, 0, -4.5, 0],
                  rotate: isWalkingToDesk
                    ? [0.5, 2.0, 0.4, 1.8, 0.5]
                    : [-0.5, -2.0, -0.4, -1.8, -0.5],
                  scaleY: [1, 1.012, 0.992, 1.01, 1],
                }
              : isActive && animState === 'notice'
              ? { y: [0, isCheerfulPersonality ? -6 : -4, 0], scale: 1.025, rotate: 0 }
              : {
                  y: [0, isCheerfulPersonality ? -2.2 : -1.5, 0],
                  scaleY: [1, isCheerfulPersonality ? 1.01 : 1.007, 1],
                  rotate: isHovered
                    ? 0
                    : isCheerfulPersonality
                    ? [-0.45, 0.5, -0.45]
                    : [-0.28, 0.32, -0.28],
                }
          }
          transition={
            isWalking
              ? { duration: isCheerfulPersonality ? 0.54 : 0.6, repeat: Infinity, ease: 'easeInOut' }
              : animState === 'idle'
              ? {
                  duration: isCheerfulPersonality ? 3.9 : 4.5 + character.orderNumber * 0.45,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }
              : { duration: 0.42, ease: 'easeOut' }
          }
          style={{ transformOrigin: '50% 97%' }}
          className={`relative flex flex-col items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C79C] focus-visible:ring-offset-4 focus-visible:ring-offset-[#220B16] rounded-2xl ${
            isClickable ? 'cursor-pointer' : 'cursor-default'
          }`}
        >
          {/* Warm Salon Back-Rim Candlelight Halo integrating the character into room lighting */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -inset-x-6 inset-y-4 rounded-full blur-3xl transition-opacity duration-300 mix-blend-screen ${
              isClickable && isHovered ? 'opacity-68' : 'opacity-26'
            }`}
            style={{
              background:
                'radial-gradient(ellipse at 50% 38%, rgba(255, 214, 150, 0.42) 0%, rgba(242, 184, 198, 0.16) 54%, transparent 78%)',
            }}
          />

          {/* Prominent Hero-Scale Approved Character Sprite */}
          <div
            className={`relative ${character.placement.heightClass} w-auto flex items-end justify-center`}
            style={{
              transform: flipHorizontal ? 'scaleX(-1)' : 'scaleX(1)',
              transition: 'transform 220ms ease',
            }}
          >
            <img
              src={fullBodySrc}
              alt={`${character.name} standing in the candlelit birthday salon`}
              draggable={false}
              referrerPolicy="no-referrer"
              className="h-full w-auto object-contain select-none drop-shadow-[0_20px_28px_rgba(7,2,6,0.74)]"
              style={{
                filter: 'brightness(0.95) contrast(1.03) saturate(1.03)',
              }}
            />

            {/* Subtle Calibrated Eyelid Blink when idle in primary stance */}
            {!reducedMotion &&
              fullBodySrc === character.assets.poses.standingPrimary &&
              isBlinking && (
                <div
                  aria-hidden="true"
                  style={{
                    left: character.placement.blinkBox.left,
                    top: character.placement.blinkBox.top,
                    width: character.placement.blinkBox.width,
                    height: character.placement.blinkBox.height,
                  }}
                  className="pointer-events-none absolute flex items-center justify-between"
                >
                  <span
                    style={{ backgroundColor: character.placement.blinkBox.lidColor }}
                    className="w-[41%] h-full rounded-full border-b border-[#3A2218]"
                  />
                  <span
                    style={{ backgroundColor: character.placement.blinkBox.lidColor }}
                    className="w-[41%] h-full rounded-full border-b border-[#3A2218]"
                  />
                </div>
              )}
          </div>

          {/* Grounded Multi-Layer Floor Contact Shadow directly beneath Shoes */}
          <span
            aria-hidden="true"
            className="pointer-events-none -mt-2.5 w-[96px] sm:w-[132px] h-[15px] rounded-[100%] bg-[#070205]/82 blur-[6px]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none -mt-3 w-[66px] sm:w-[92px] h-[8px] rounded-[100%] bg-[#030103]/90 blur-[2.5px]"
          />

          {/* Quiet Unboxed Character Nameplate on Floor Line (Clean Editorial Typography, No Pills) */}
          {animState === 'idle' && !isDimmedByFocus && (
            <span
              className={`mt-1.5 text-[11px] tracking-[0.16em] uppercase transition-colors duration-200 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] ${
                isClickable && isHovered
                  ? 'text-[#FAF2E5]'
                  : hasBeenRead
                  ? 'text-[#D7C3CE]/80'
                  : 'text-[#E6C79C]/95'
              }`}
            >
              {character.name}
            </span>
          )}
        </motion.button>
      </motion.div>

      {/* Seamless Transparent Foreground Cinema Focus-Shift Layer (Active Character ONLY) */}
      <AnimatePresence mode="wait">
        {isCloseUpActing && (
          <motion.div
            key={`${character.id}-${animState}`}
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-end overflow-hidden"
          >
            {/* Warm Amber Candlelight Rim Aura Behind Foreground Active Character */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-10 left-1/2 -translate-x-1/2 w-[340px] sm:w-[450px] h-[350px] rounded-full blur-3xl opacity-55 mix-blend-screen"
              style={{
                background:
                  'radial-gradient(circle, rgba(255, 212, 148, 0.48) 0%, rgba(242, 184, 198, 0.16) 55%, transparent 78%)',
              }}
            />

            {/* Anime Film Speech Bubble positioned cleanly above the active character */}
            <AnimatePresence mode="wait">
              {speechText && (
                <motion.div
                  key={speechText}
                  initial={{ opacity: 0, y: 10, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.97 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  role="status"
                  aria-live="polite"
                  className="relative z-40 mb-3 sm:mb-4 max-w-[300px] sm:max-w-[370px] px-5 py-3 rounded-2xl bg-[#FAF2E5]/96 text-[#27111C] border border-[#C99B7A]/75 shadow-[0_22px_50px_rgba(7,2,6,0.78)] text-center"
                >
                  <p className="font-display italic text-lg sm:text-[21px] leading-snug">
                    “{speechText}”
                  </p>
                  <span
                    aria-hidden="true"
                    className="absolute left-1/2 -bottom-2 -translate-x-1/2 w-3.5 h-3.5 rotate-45 bg-[#FAF2E5] border-r border-b border-[#C99B7A]/75"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Pure-Transparent Native-Alpha Foreground Acting Cutout */}
            <div
              className={`relative ${
                (character.placement.heightCm ?? 0) >= 190
                  ? 'h-[372px] sm:h-[446px] lg:h-[492px]'
                  : 'h-[355px] sm:h-[425px] lg:h-[468px]'
              } w-auto flex items-end justify-center`}
            >
              <motion.img
                src={actingSrc}
                alt={`${character.name} — ${actingCaption}`}
                draggable={false}
                referrerPolicy="no-referrer"
                animate={
                  animState === 'greet'
                    ? { y: [0, -4, 0], rotate: [-0.8, 1.1, -0.8] }
                    : animState === 'retrieve_envelope' && (character.placement.heightCm ?? 0) >= 190
                    ? { y: [8, 2, 0], rotate: [1.4, 0.5, 0], scale: [0.99, 1.01, 1.02] }
                    : animState === 'open_envelope' || animState === 'unfold_letter'
                    ? { y: [4, 0, -2], scale: [0.99, 1.02, 1.03] }
                    : { y: [0, -2.5, 0], scale: [1, 1.01, 1] }
                }
                transition={{
                  duration: animState === 'greet' ? 1.15 : 2.1,
                  repeat: animState === 'greet' ? Infinity : 0,
                  ease: 'easeInOut',
                }}
                style={{
                  transformOrigin: '50% 95%',
                  filter: 'brightness(0.97) contrast(1.03) saturate(1.04)',
                }}
                className="h-full w-auto object-contain select-none drop-shadow-[0_28px_48px_rgba(6,1,5,0.85)]"
              />

              {/* Subtle Golden Candlelight Shimmer when Opening the Wax Seal */}
              {animState === 'open_envelope' && (
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: [0, 0.95, 0], scale: [0.6, 1.35, 1.65] }}
                  transition={{ duration: 1.15, ease: 'easeOut' }}
                  className="pointer-events-none absolute left-1/2 bottom-[24%] -translate-x-1/2 w-28 h-28 rounded-full blur-md mix-blend-screen"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(255, 224, 165, 0.92) 0%, rgba(242, 184, 198, 0.32) 55%, transparent 78%)',
                  }}
                />
              )}
            </div>

            {/* Subtle Film Subtitle Strip at Bottom-Left */}
            <div className="absolute bottom-4 left-5 sm:bottom-5 sm:left-6 z-40">
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#E6C79C]/90 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                {character.name} · {actingCaption}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
