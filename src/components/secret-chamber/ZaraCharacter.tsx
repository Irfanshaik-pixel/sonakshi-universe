import { memo, useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { useSecretChamber } from './SecretChamberContext';
import { ZaraDialogue } from './ZaraDialogue';
import { chamberAudio } from './AudioController';

interface ZaraCharacterProps {
  mode?: 'floating-stage' | 'desk-perch';
  hidden?: boolean;
  className?: string;
}

const CAT_VISUAL_WIDTH_PX = 136;

/**
 * Zara — Persistent Framer Motion Animated Fluffy Orange Persian Cat.
 * Handles idle animations (smooth eyelid blinking, feathered tail wagging,
 * curious head tilts, ear twitches, grooming, speaking), zero-rerender mouse-tracking
 * amber pupils, sitting/sleeping rhythms, and bounded roaming preserved across
 * Secret Chamber route transitions.
 */
export const ZaraCharacter = memo(function ZaraCharacter({
  mode = 'floating-stage',
  hidden = false,
  className = '',
}: ZaraCharacterProps) {
  const {
    zaraAnimation,
    setZaraAnimation,
    zaraPosition,
    isRoaming,
    roam,
    dialogue,
    dismissZaraMessage,
    sayZara,
  } = useSecretChamber();
  const reducedMotion = Boolean(useReducedMotion());

  const trackRef = useRef<HTMLDivElement>(null);
  const catHitboxRef = useRef<HTMLDivElement>(null);
  const animStateRef = useRef(zaraAnimation);
  animStateRef.current = zaraAnimation;
  const facingRightRef = useRef(zaraPosition.facingRight);
  facingRightRef.current = zaraPosition.facingRight;

  const [trackSpanPx, setTrackSpanPx] = useState(280);
  const [blinking, setBlinking] = useState(false);
  const [earTwitch, setEarTwitch] = useState(false);
  const [headTiltCycle, setHeadTiltCycle] = useState(0);

  const pupilX = useMotionValue(0);
  const pupilY = useMotionValue(0);
  const glintX = useTransform(pupilX, (v) => v * 0.5);
  const glintY = useTransform(pupilY, (v) => v * 0.5);

  const isWalking = isRoaming || zaraAnimation === 'walking';
  const isSleeping = zaraAnimation === 'sleeping';
  const isJumping = zaraAnimation === 'jumping' || zaraAnimation === 'celebrating';
  const isSarcastic = zaraAnimation === 'sarcastic';
  const isLooking = zaraAnimation === 'looking';
  const isGrooming = zaraAnimation === 'grooming';
  const isSpeaking = zaraAnimation === 'speaking' || (Boolean(dialogue) && !isSleeping && !isWalking);

  useEffect(() => {
    if (mode !== 'floating-stage') return;
    const measure = () => {
      const trackWidth = trackRef.current?.clientWidth || window.innerWidth - 48;
      setTrackSpanPx(Math.max(40, trackWidth - CAT_VISUAL_WIDTH_PX));
    };
    measure();

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && trackRef.current) {
      observer = new ResizeObserver(measure);
      observer.observe(trackRef.current);
    }
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [mode, hidden]);

  useEffect(() => {
    if (reducedMotion || isSleeping || hidden) {
      setBlinking(false);
      return;
    }
    let scheduleTimer: number | null = null;
    let reopenTimer: number | null = null;

    const scheduleNextBlink = () => {
      const delay = 3100 + Math.floor(Math.random() * 1700);
      scheduleTimer = window.setTimeout(() => {
        setBlinking(true);
        reopenTimer = window.setTimeout(() => {
          setBlinking(false);
          scheduleNextBlink();
        }, 150);
      }, delay);
    };

    scheduleNextBlink();
    return () => {
      if (scheduleTimer !== null) window.clearTimeout(scheduleTimer);
      if (reopenTimer !== null) window.clearTimeout(reopenTimer);
    };
  }, [reducedMotion, isSleeping, hidden]);

  useEffect(() => {
    if (reducedMotion || isSleeping || isWalking || isGrooming || hidden) return;
    const tiltAngles = [0, -6, 0, 5, -3, 0];
    let step = 0;
    const interval = window.setInterval(() => {
      step = (step + 1) % tiltAngles.length;
      setHeadTiltCycle(tiltAngles[step]);
    }, 4200);
    return () => window.clearInterval(interval);
  }, [reducedMotion, isSleeping, isWalking, isGrooming, hidden]);

  useEffect(() => {
    if (reducedMotion || hidden) return;
    let twitchReset: number | null = null;
    const interval = window.setInterval(() => {
      setEarTwitch(true);
      twitchReset = window.setTimeout(() => setEarTwitch(false), 320);
    }, 6400);

    return () => {
      window.clearInterval(interval);
      if (twitchReset !== null) window.clearTimeout(twitchReset);
    };
  }, [reducedMotion, hidden]);

  useEffect(() => {
    if (reducedMotion || isSleeping || hidden) {
      pupilX.set(0);
      pupilY.set(0);
      return;
    }
    const onPointerMove = (e: PointerEvent) => {
      const el = catHitboxRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.42;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const angle = Math.atan2(dy, dx);
      const dist = Math.min(1, Math.hypot(dx, dy) / 260);
      const maxShift = 2.6;
      const rawX = Math.cos(angle) * dist * maxShift;
      const rawY = Math.sin(angle) * dist * (maxShift * 0.72);
      pupilX.set(facingRightRef.current ? rawX : -rawX);
      pupilY.set(rawY);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [reducedMotion, isSleeping, hidden, pupilX, pupilY]);

  useEffect(() => {
    if (mode !== 'floating-stage' || reducedMotion || hidden) return;
    let resetTimer: number | null = null;

    const cycle = window.setInterval(() => {
      const current = animStateRef.current;
      if (
        current === 'jumping' ||
        current === 'celebrating' ||
        current === 'sarcastic' ||
        current === 'walking'
      ) {
        return;
      }

      const roll = Math.random();
      if (roll < 0.42) {
        roam({ minXRatio: 0.04, maxXRatio: 0.88, minYOffset: 0, maxYOffset: 12 });
      } else if (roll < 0.58) {
        setZaraAnimation('grooming');
        if (resetTimer !== null) window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          setZaraAnimation((curr) => (curr === 'grooming' ? 'sitting' : curr));
          resetTimer = null;
        }, 3200);
      } else if (roll < 0.75) {
        setZaraAnimation('looking');
        if (resetTimer !== null) window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          setZaraAnimation((curr) => (curr === 'looking' ? 'sitting' : curr));
          resetTimer = null;
        }, 2200);
      } else if (roll < 0.88) {
        setZaraAnimation('sleeping');
      } else {
        setZaraAnimation('sitting');
      }
    }, 9500);

    return () => {
      window.clearInterval(cycle);
      if (resetTimer !== null) window.clearTimeout(resetTimer);
    };
  }, [mode, reducedMotion, hidden, roam, setZaraAnimation]);

  useEffect(() => {
    if (mode !== 'desk-perch' || reducedMotion || hidden) return;
    const cycle = window.setInterval(() => {
      const current = animStateRef.current;
      if (current === 'jumping' || current === 'celebrating') return;
      const roll = Math.random();
      if (roll < 0.35) setZaraAnimation('sleeping');
      else if (roll < 0.65) setZaraAnimation('sitting');
      else if (roll < 0.85) setZaraAnimation('grooming');
      else setZaraAnimation('looking');
    }, 8500);
    return () => window.clearInterval(cycle);
  }, [mode, reducedMotion, hidden, setZaraAnimation]);

  const handlePetZara = () => {
    chamberAudio.playCatSound(isSleeping ? 'purr' : 'chirp');
    if (isSleeping) {
      setZaraAnimation('sitting');
      sayZara('sleeping');
      return;
    }
    if (mode === 'floating-stage' && Math.random() < 0.35) {
      roam({ minXRatio: 0.04, maxXRatio: 0.88, minYOffset: 0, maxYOffset: 10 });
      sayZara('roaming');
      return;
    }
    setZaraAnimation('grooming');
    sayZara('pet');
  };

  const targetX = Math.round(zaraPosition.xRatio * trackSpanPx);
  const targetY = -zaraPosition.yOffset;

  const headMotionAnimate = isLooking
    ? { rotate: [-5, 7, -4, 5], y: 0, x: 0 }
    : isGrooming
      ? { rotate: [-6, 12, -4, 10, -6], y: [0, 3, 0, 3, 0], x: 0 }
      : isSarcastic
        ? { rotate: -7, y: 0, x: 0 }
        : isSleeping
          ? { rotate: 6, y: 15, x: 4 }
          : { rotate: headTiltCycle, y: 0, x: 0 };

  const catSvg = (
    <div
      style={{
        transform: `scaleX(${zaraPosition.facingRight ? 1 : -1})`,
        transition: 'transform 220ms ease',
      }}
    >
      <motion.div
        animate={
          isJumping
            ? { y: [0, -24, 0, -14, 0], scale: [1, 1.04, 1, 1.02, 1] }
            : isWalking
              ? { y: [0, -2.5, 0, -2.5, 0] }
              : isSleeping
                ? { scaleY: [1, 1.025, 1] }
                : { y: [0, -1.5, 0] }
        }
        transition={
          isJumping
            ? { duration: 0.9, ease: [0.16, 1, 0.3, 1] }
            : isWalking
              ? { duration: 0.52, repeat: Infinity, ease: 'easeInOut' }
              : { duration: isSleeping ? 3.2 : 4.2, repeat: Infinity, ease: 'easeInOut' }
        }
        className="relative select-none origin-bottom"
      >
        <svg
          width="136"
          height="112"
          viewBox="0 0 136 112"
          fill="none"
          aria-hidden="true"
          className="drop-shadow-[0_10px_18px_rgba(0,0,0,0.75)] overflow-visible"
        >
          <defs>
            <radialGradient id="zaraFurMain" cx="45%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#F5A65B" />
              <stop offset="55%" stopColor="#D97A34" />
              <stop offset="100%" stopColor="#9B4718" />
            </radialGradient>
            <radialGradient id="zaraFurCream" cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#FDECD6" />
              <stop offset="70%" stopColor="#F1C28B" />
              <stop offset="100%" stopColor="#D68C4E" />
            </radialGradient>
            <radialGradient id="zaraAmberEye" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="55%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#92400E" />
            </radialGradient>
          </defs>

          <ellipse cx="68" cy="103" rx="38" ry="6" fill="rgba(5, 2, 4, 0.6)" />

          {/* Fluffy Persian Tail with continuous Framer Motion wagging */}
          <motion.g
            style={{ transformOrigin: '38px 75px', transformBox: 'view-box' }}
            animate={
              isSleeping
                ? { rotate: [-2, 4, -2] }
                : isJumping || isLooking
                  ? { rotate: [-14, 18, -10, 16, -14] }
                  : isSarcastic
                    ? { rotate: [-15, 16, -15] }
                    : { rotate: [-9, 13, -5, 11, -9] }
            }
            transition={{
              duration: isSarcastic ? 1.4 : isJumping ? 1.1 : 3.2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <path
              d="M36 79 C14 78 6 58 14 42 C19 32 30 33 31 44 C31 53 24 58 29 66 C33 71 39 71 42 74 Z"
              fill="url(#zaraFurMain)"
            />
            <path
              d="M17 44 C13 48 13 55 18 60"
              stroke="#F9CFA0"
              strokeWidth="3.2"
              strokeLinecap="round"
              opacity="0.7"
            />
          </motion.g>

          {/* Back legs */}
          <motion.g
            style={{ transformOrigin: '44px 82px', transformBox: 'view-box' }}
            animate={isWalking ? { rotate: [-16, 16, -16] } : { rotate: 0 }}
            transition={{ duration: 0.52, repeat: isWalking ? Infinity : 0, ease: 'easeInOut' }}
          >
            <ellipse cx="44" cy="91" rx="8" ry="11" fill="#A9501F" />
            <ellipse cx="45" cy="99" rx="7" ry="4" fill="url(#zaraFurCream)" />
          </motion.g>

          <motion.g
            style={{ transformOrigin: '78px 82px', transformBox: 'view-box' }}
            animate={isWalking ? { rotate: [16, -16, 16] } : { rotate: 0 }}
            transition={{ duration: 0.52, repeat: isWalking ? Infinity : 0, ease: 'easeInOut' }}
          >
            <ellipse cx="78" cy="91" rx="8" ry="11" fill="#A9501F" />
            <ellipse cx="79" cy="99" rx="7" ry="4" fill="url(#zaraFurCream)" />
          </motion.g>

          {/* Fluffy Persian Torso */}
          {isSleeping ? (
            <path
              d="M32 82 C32 63 52 57 74 59 C94 61 104 74 100 88 C96 98 38 98 32 82 Z"
              fill="url(#zaraFurMain)"
            />
          ) : (
            <path
              d="M34 74 C34 55 49 48 66 49 C84 50 94 62 92 80 C90 92 38 94 34 74 Z"
              fill="url(#zaraFurMain)"
            />
          )}

          {/* Plumed chest ruff */}
          <path
            d="M66 56 C76 54 88 60 88 73 C88 83 78 88 68 85 C60 82 58 63 66 56 Z"
            fill="url(#zaraFurCream)"
          />

          {/* Front Paws */}
          {!isSleeping ? (
            <>
              <motion.g
                style={{ transformOrigin: '58px 78px', transformBox: 'view-box' }}
                animate={isWalking ? { rotate: [18, -18, 18] } : { rotate: 0 }}
                transition={{ duration: 0.52, repeat: isWalking ? Infinity : 0, ease: 'easeInOut' }}
              >
                <ellipse cx="58" cy="89" rx="7.5" ry="12" fill="url(#zaraFurMain)" />
                <ellipse cx="59" cy="99" rx="7.2" ry="4.4" fill="url(#zaraFurCream)" />
              </motion.g>
              <motion.g
                style={{ transformOrigin: '84px 78px', transformBox: 'view-box' }}
                animate={
                  isWalking
                    ? { rotate: [-18, 18, -18], y: 0, x: 0 }
                    : isGrooming
                      ? { rotate: [-38, -58, -32, -55, -38], y: [-14, -22, -16, -22, -14], x: [2, 5, 2, 5, 2] }
                      : { rotate: 0, y: 0, x: 0 }
                }
                transition={{
                  duration: isGrooming ? 1.4 : 0.52,
                  repeat: isWalking || isGrooming ? Infinity : 0,
                  ease: 'easeInOut',
                }}
              >
                <ellipse cx="84" cy="89" rx="7.5" ry="12" fill="url(#zaraFurMain)" />
                <ellipse cx="85" cy="99" rx="7.2" ry="4.4" fill="url(#zaraFurCream)" />
              </motion.g>
            </>
          ) : (
            <>
              <ellipse cx="78" cy="94" rx="9" ry="4.5" fill="url(#zaraFurCream)" />
              <ellipse cx="92" cy="95" rx="8" ry="4" fill="url(#zaraFurCream)" />
            </>
          )}

          {/* Head Assembly */}
          <motion.g
            style={{ transformOrigin: '82px 54px', transformBox: 'view-box' }}
            animate={headMotionAnimate}
            transition={{
              duration: isLooking || isGrooming ? 2.4 : 0.75,
              repeat: isLooking || isGrooming ? Infinity : 0,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {/* Small Rounded Persian Ears */}
            <motion.g
              style={{ transformOrigin: '64px 32px', transformBox: 'view-box' }}
              animate={earTwitch ? { rotate: -14 } : { rotate: 0 }}
              transition={{ duration: 0.16 }}
            >
              <path d="M56 36 C54 20 65 15 73 27 Z" fill="#C46525" />
              <path d="M59 34 C59 23 65 21 69 27 Z" fill="#F2C2A8" />
            </motion.g>

            <motion.g
              style={{ transformOrigin: '101px 32px', transformBox: 'view-box' }}
              animate={earTwitch ? { rotate: 10 } : { rotate: 0 }}
              transition={{ duration: 0.18 }}
            >
              <path d="M92 26 C100 15 111 20 108 36 Z" fill="#C46525" />
              <path d="M95 27 C100 20 106 23 105 33 Z" fill="#F2C2A8" />
            </motion.g>

            {/* Fluffy Cheek Ruff Crown */}
            <path
              d="M52 46 C50 32 63 23 82 23 C101 23 114 32 112 46 C115 55 106 66 82 66 C58 66 49 55 52 46 Z"
              fill="url(#zaraFurMain)"
            />
            <ellipse cx="82" cy="54" rx="22" ry="12" fill="url(#zaraFurCream)" opacity="0.65" />

            <path
              d="M75 28 Q78 33 82 29 Q86 33 89 28"
              stroke="#8B3D12"
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.65"
            />

            {/* Large Expressive Amber Eyes */}
            {isSleeping || isGrooming ? (
              <>
                <path
                  d="M66 44 Q72 48 77 44"
                  stroke="#3A1B0C"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                />
                <path
                  d="M89 44 Q95 48 100 44"
                  stroke="#3A1B0C"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                />
              </>
            ) : (
              <motion.g
                style={{ transformOrigin: '83px 43.5px', transformBox: 'view-box' }}
                animate={{ scaleY: blinking ? 0.08 : 1 }}
                transition={{ duration: 0.11, ease: 'easeInOut' }}
              >
                <g>
                  <ellipse cx="71.5" cy="43.5" rx="6.4" ry="6.8" fill="#1A0C06" />
                  <ellipse cx="71.5" cy="43.5" rx="5.5" ry="5.9" fill="url(#zaraAmberEye)" />
                  <motion.ellipse
                    cx={71.5}
                    cy={43.5}
                    rx="2.3"
                    ry="4.1"
                    fill="#120703"
                    style={{ x: pupilX, y: pupilY }}
                  />
                  <motion.circle
                    cx={73.2}
                    cy={41.3}
                    r="1.5"
                    fill="#FFFBEB"
                    style={{ x: glintX, y: glintY }}
                  />
                  {isSarcastic && <path d="M64 38 L78 41 L78 35 L64 35 Z" fill="#D97A34" />}
                </g>

                <g>
                  <ellipse cx="94.5" cy="43.5" rx="6.4" ry="6.8" fill="#1A0C06" />
                  <ellipse cx="94.5" cy="43.5" rx="5.5" ry="5.9" fill="url(#zaraAmberEye)" />
                  <motion.ellipse
                    cx={94.5}
                    cy={43.5}
                    rx="2.3"
                    ry="4.1"
                    fill="#120703"
                    style={{ x: pupilX, y: pupilY }}
                  />
                  <motion.circle
                    cx={96.2}
                    cy={41.3}
                    r="1.5"
                    fill="#FFFBEB"
                    style={{ x: glintX, y: glintY }}
                  />
                  {isSarcastic && <path d="M88 41 L102 38 L102 35 L88 35 Z" fill="#D97A34" />}
                </g>
              </motion.g>
            )}

            {/* Small Persian Pink Nose & Animated Mouth */}
            <path d="M80 51 L86 51 L83 54.5 Z" fill="#E18D8D" />
            {isSpeaking ? (
              <motion.ellipse
                cx="83"
                cy="57.2"
                rx="2.6"
                ry="1.8"
                fill="#512312"
                animate={{ ry: [0.8, 2.2, 1.0, 2.0, 0.8] }}
                transition={{ duration: 0.75, repeat: Infinity }}
              />
            ) : (
              <path
                d={
                  isSarcastic
                    ? 'M78 57 Q83 55 88 57'
                    : 'M77 56 Q80 59 83 56 Q86 59 89 56'
                }
                stroke="#512312"
                strokeWidth="1.6"
                strokeLinecap="round"
                fill="none"
              />
            )}

            <path
              d="M54 50 L66 52 M53 55 L66 55 M100 52 L113 50 M100 55 L114 55"
              stroke="#FCECD9"
              strokeWidth="1.1"
              strokeLinecap="round"
              opacity="0.72"
            />
          </motion.g>

          {isSleeping && (
            <motion.text
              x="108"
              y="34"
              fill="#D4AF6A"
              fontSize="11"
              fontStyle="italic"
              animate={{ opacity: [0.25, 0.9, 0.25], y: [34, 28, 34] }}
              transition={{ duration: 2.6, repeat: Infinity }}
            >
              z
            </motion.text>
          )}
        </svg>
      </motion.div>
    </div>
  );

  if (mode === 'desk-perch') {
    return (
      <div
        ref={catHitboxRef}
        className={`relative inline-flex flex-col items-center pointer-events-auto ${className}`}
      >
        <ZaraDialogue
          message={dialogue}
          onDismiss={dismissZaraMessage}
          align="right"
        />
        <button
          type="button"
          onClick={handlePetZara}
          aria-label="Interact with Zara the Persian cat"
          className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A] rounded-2xl"
          title="Zara"
        >
          {catSvg}
        </button>
      </div>
    );
  }

  return (
    <div
      aria-hidden={hidden || undefined}
      className={`pointer-events-none fixed inset-x-0 bottom-3 z-40 px-4 sm:px-8 transition-opacity duration-300 ${
        hidden ? 'opacity-0 invisible' : 'opacity-100 visible'
      } ${className}`}
    >
      <div ref={trackRef} className="max-w-6xl mx-auto relative h-0">
        <motion.div
          ref={catHitboxRef}
          initial={false}
          animate={{ x: targetX, y: targetY }}
          transition={{ duration: 2.3, ease: [0.22, 1, 0.36, 1] }}
          className={`${
            hidden ? 'pointer-events-none' : 'pointer-events-auto'
          } absolute bottom-0 left-0 inline-flex flex-col items-start w-[136px]`}
        >
          {!hidden && (
            <ZaraDialogue
              message={dialogue}
              onDismiss={dismissZaraMessage}
              align={zaraPosition.xRatio > 0.55 ? 'right' : 'left'}
            />
          )}
          <button
            type="button"
            onClick={handlePetZara}
            tabIndex={hidden ? -1 : 0}
            aria-label="Interact with Zara the Persian cat"
            className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A] rounded-2xl -mb-1"
            title="Zara"
          >
            {catSvg}
          </button>
        </motion.div>
      </div>
    </div>
  );
});
