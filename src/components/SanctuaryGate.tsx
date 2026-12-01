import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Eye, EyeOff, KeyRound, LogOut } from 'lucide-react';
import { useUniverse } from '../context/UniverseContext';
import { FIELD_LIMITS } from '../lib/firebase';
import { BotanicalPetalSvg, type FloralTone } from './opening/FloralSvgArtwork';
import { SealedEnvelopeArtwork } from './opening/VerificationArtwork';

interface SanctuaryGateProps {
  onBackToOpening?: () => void;
}

const INCORRECT_MESSAGE = "That's not the code. Try again ♡";

const AMBIENT_PETALS: Array<{
  id: number;
  tone: FloralTone;
  variant: 0 | 1 | 2 | 3;
  left: number;
  top: number;
  size: number;
  rotate: number;
  duration: number;
}> = Array.from({ length: 8 }, (_, i) => ({
  id: i,
  tone: (['blush', 'rose', 'lilac', 'ivory', 'champagne'] as FloralTone[])[i % 5],
  variant: (i % 4) as 0 | 1 | 2 | 3,
  left: 7 + ((i * 13) % 86),
  top: 10 + ((i * 19) % 76),
  size: 16 + (i % 3) * 5,
  rotate: i * 42,
  duration: 7 + (i % 4) * 1.5,
}));

const INPUT_FALLING_PETALS: Array<{
  id: number;
  tone: FloralTone;
  variant: 0 | 1 | 2 | 3;
  leftPercent: number;
  driftX: number;
  fallY: number;
  size: number;
  delay: number;
  rotateStart: number;
  rotateEnd: number;
}> = [
  { id: 0, tone: 'blush', variant: 0, leftPercent: 10, driftX: -10, fallY: 56, size: 15, delay: 0.0, rotateStart: -20, rotateEnd: 34 },
  { id: 1, tone: 'rose', variant: 1, leftPercent: 24, driftX: 12, fallY: 66, size: 13, delay: 0.07, rotateStart: 15, rotateEnd: -30 },
  { id: 2, tone: 'blush', variant: 2, leftPercent: 42, driftX: -8, fallY: 62, size: 16, delay: 0.04, rotateStart: 10, rotateEnd: 52 },
  { id: 3, tone: 'blush', variant: 3, leftPercent: 58, driftX: 14, fallY: 70, size: 14, delay: 0.1, rotateStart: -15, rotateEnd: -58 },
  { id: 4, tone: 'rose', variant: 0, leftPercent: 76, driftX: -12, fallY: 58, size: 15, delay: 0.05, rotateStart: 25, rotateEnd: 70 },
  { id: 5, tone: 'blush', variant: 1, leftPercent: 89, driftX: 8, fallY: 64, size: 13, delay: 0.12, rotateStart: -25, rotateEnd: 18 },
];

export function SanctuaryGate({ onBackToOpening }: SanctuaryGateProps) {
  const {
    user,
    authReady,
    accessTier,
    visitorProfile,
    authError,
    verifyAccessCode,
    finalizeServerUnlock,
    signInWithGoogle,
    signOutUser,
    submitVisitorAccess,
  } = useUniverse();

  const inputRef = useRef<HTMLInputElement | null>(null);
  const clearTimerRef = useRef<number | null>(null);
  const glowTimerRef = useRef<number | null>(null);
  const unlockFadeTimerRef = useRef<number | null>(null);
  const unlockDoneTimerRef = useRef<number | null>(null);

  const [code, setCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [dustyRoseGlow, setDustyRoseGlow] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [curatorPanelOpen, setCuratorPanelOpen] = useState(false);

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [relationship, setRelationship] = useState('Close Friend');
  const [inviteCode, setInviteCode] = useState('');
  const [curatorMsg, setCuratorMsg] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    return () => {
      if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current);
      if (glowTimerRef.current) window.clearTimeout(glowTimerRef.current);
      if (unlockFadeTimerRef.current) window.clearTimeout(unlockFadeTimerRef.current);
      if (unlockDoneTimerRef.current) window.clearTimeout(unlockDoneTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (user?.displayName && !displayName) {
      setDisplayName(user.displayName);
    }
  }, [user?.displayName, displayName]);

  const stars = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        id: i,
        x: ((i * 41 + 9) % 96) + 2,
        y: ((i * 57 + 5) % 94) + 3,
        size: i % 5 === 0 ? 2.6 : 1.6,
        delay: (i * 0.27) % 3,
        dur: 3.6 + (i % 4) * 0.9,
      })),
    []
  );

  const triggerIncorrectFeedback = (message: string) => {
    if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current);
    if (glowTimerRef.current) window.clearTimeout(glowTimerRef.current);

    setErrorMsg(message);
    setDustyRoseGlow(true);
    setShakeTrigger((prev) => prev + 1);

    glowTimerRef.current = window.setTimeout(() => {
      setDustyRoseGlow(false);
    }, 1150);

    clearTimerRef.current = window.setTimeout(
      () => {
        setCode('');
        window.requestAnimationFrame(() => {
          inputRef.current?.focus();
        });
      },
      reducedMotion ? 90 : 540
    );
  };

  const handleCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || isUnlocking) return;

    const trimmed = code.trim();
    if (!trimmed) {
      triggerIncorrectFeedback(INCORRECT_MESSAGE);
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);
    try {
      const result = await verifyAccessCode(trimmed);

      if (!result.ok) {
        setSubmitting(false);
        triggerIncorrectFeedback(
          result.status === 429 && result.error ? result.error : INCORRECT_MESSAGE
        );
        return;
      }

      setSubmitting(false);
      setIsUnlocking(true);

      if (reducedMotion) {
        setIsFadingOut(true);
        unlockDoneTimerRef.current = window.setTimeout(() => {
          void finalizeServerUnlock();
        }, 120);
      } else {
        unlockFadeTimerRef.current = window.setTimeout(() => {
          setIsFadingOut(true);
        }, 1180);

        unlockDoneTimerRef.current = window.setTimeout(() => {
          void finalizeServerUnlock();
        }, 1720);
      }
    } catch {
      setSubmitting(false);
      triggerIncorrectFeedback(INCORRECT_MESSAGE);
    }
  };

  const handleCuratorVisitorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCuratorMsg(null);
    const trimmedInvite = inviteCode.trim();
    if (trimmedInvite && !FIELD_LIMITS.idRegex.test(trimmedInvite)) {
      setCuratorMsg('Invitation codes may only use letters, numbers, hyphens, and underscores.');
      return;
    }
    try {
      const res = await submitVisitorAccess({
        displayName: displayName || user?.displayName || 'Friend',
        relationship,
        inviteCode: trimmedInvite,
      });
      setCuratorMsg(
        res === 'approved'
          ? 'Invitation verified. Opening your contributor workspace...'
          : 'Contributor request submitted for curator approval.'
      );
    } catch {
      setCuratorMsg('That invitation code could not be verified.');
    }
  };

  return (
    <motion.main
      animate={{ opacity: isFadingOut ? 0 : 1 }}
      transition={{ duration: reducedMotion ? 0.1 : 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="relative min-h-screen w-full overflow-hidden flex flex-col items-center justify-center px-5 py-10 sm:py-14"
      style={{
        background:
          'radial-gradient(ellipse 85% 70% at 50% 38%, #251132 0%, #15081D 52%, #0B0411 100%)',
      }}
      aria-label="Private Verification — A Universe Called Sonakshi"
    >
      {/* Atmospheric soft blush & lavender glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 25% 25%, rgba(242, 184, 198, 0.10), transparent 46%), radial-gradient(circle at 78% 72%, rgba(203, 182, 232, 0.10), transparent 48%)',
        }}
      />

      {/* Twinkling 2D vector stars */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        {stars.map((s) => (
          <span
            key={s.id}
            className="absolute rounded-full bg-[#F7F1EB] animate-star-twinkle"
            style={
              {
                left: `${s.x}%`,
                top: `${s.y}%`,
                width: `${s.size}px`,
                height: `${s.size}px`,
                boxShadow: '0 0 8px rgba(230, 199, 156, 0.7)',
                '--twinkle-dur': `${s.dur}s`,
                '--twinkle-delay': `${s.delay}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Subtle floating 2D botanical petals */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {AMBIENT_PETALS.map((petal, idx) => (
          <motion.div
            key={petal.id}
            className="absolute opacity-40"
            style={{ left: `${petal.left}%`, top: `${petal.top}%` }}
            animate={
              reducedMotion
                ? undefined
                : {
                    y: [0, idx % 2 === 0 ? -16 : 16, 0],
                    x: [0, idx % 2 === 0 ? 10 : -10, 0],
                    rotate: [petal.rotate, petal.rotate + 22, petal.rotate],
                  }
            }
            transition={{
              duration: petal.duration,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <BotanicalPetalSvg
              variant={petal.variant}
              tone={petal.tone}
              size={petal.size}
            />
          </motion.div>
        ))}
      </div>

      {/* Champagne & blush full-screen bloom during successful verification */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.75 }}
        animate={
          isUnlocking
            ? { opacity: [0, 0.75, 0.95], scale: reducedMotion ? 1 : [0.75, 1.35, 1.75] }
            : { opacity: 0, scale: 0.75 }
        }
        transition={{ duration: 1.45, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="fixed inset-0 pointer-events-none z-30"
        style={{
          background:
            'radial-gradient(circle at 50% 40%, rgba(255, 245, 228, 0.85) 0%, rgba(242, 184, 198, 0.52) 38%, rgba(230, 199, 156, 0.28) 68%, rgba(17, 10, 24, 0.95) 100%)',
        }}
      />

      {/* Main Centered Editorial Verification Stage */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: isFadingOut ? 0 : 1, y: 0 }}
        transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 max-w-md w-full text-center flex flex-col items-center"
      >
        <div className="mb-5">
          <SealedEnvelopeArtwork
            isUnlocking={isUnlocking}
            shakeTrigger={shakeTrigger}
            reducedMotion={reducedMotion}
          />
        </div>

        <div className="space-y-3 mb-7">
          <h1 className="font-display text-4xl sm:text-5xl text-[#F7F1EB] tracking-tight text-balance">
            Before you enter…
          </h1>
          <p className="text-sm sm:text-base text-[#C4B7CE] leading-relaxed max-w-sm mx-auto">
            Every universe has a little secret. This one was made just for you.
          </p>
        </div>

        <form onSubmit={handleCodeSubmit} className="w-full space-y-4">
          <div className="relative">
            {/* Falling blush-pink petals around the input when an incorrect code is entered */}
            {shakeTrigger > 0 && !reducedMotion && (
              <div
                key={`petal-drop-${shakeTrigger}`}
                aria-hidden="true"
                className="absolute -inset-x-3 -top-4 bottom-0 pointer-events-none z-20 overflow-visible"
              >
                {INPUT_FALLING_PETALS.map((petal) => (
                  <motion.div
                    key={petal.id}
                    style={{ left: `${petal.leftPercent}%` }}
                    className="absolute top-0"
                    initial={{ y: -8, x: 0, opacity: 0, rotate: petal.rotateStart }}
                    animate={{
                      y: petal.fallY,
                      x: petal.driftX,
                      opacity: [0, 0.92, 0.75, 0],
                      rotate: petal.rotateEnd,
                    }}
                    transition={{
                      duration: 1.05,
                      delay: petal.delay,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <BotanicalPetalSvg
                      variant={petal.variant}
                      tone={petal.tone}
                      size={petal.size}
                    />
                  </motion.div>
                ))}
              </div>
            )}

            <input
              ref={inputRef}
              id="universe-secret-code"
              type={showCode ? 'text' : 'password'}
              autoComplete="off"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="Enter your special code"
              aria-label="Enter your special code"
              disabled={isUnlocking}
              className={`relative z-10 w-full rounded-full bg-[#190C22]/90 border pl-6 pr-12 py-3.5 text-sm sm:text-base text-[#F7F1EB] placeholder:text-[#C4B7CE]/55 text-center tracking-wider focus:outline-none transition-all duration-300 ${
                dustyRoseGlow
                  ? 'border-[#D9849A] shadow-[0_0_26px_rgba(217,132,154,0.48)]'
                  : 'border-[#E6C79C]/35 focus:border-[#E6C79C] focus:shadow-[0_0_24px_rgba(230,199,156,0.18)]'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowCode((prev) => !prev)}
              aria-label={showCode ? 'Hide special code' : 'Show special code'}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full text-[#C4B7CE] hover:text-[#E6C79C] flex items-center justify-center transition-colors cursor-pointer"
            >
              {showCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <AnimatePresence mode="wait">
            {errorMsg && (
              <motion.p
                key={errorMsg}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -2 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                role="alert"
                className="text-xs sm:text-sm text-[#F2B8C6] pt-0.5 leading-relaxed"
              >
                {errorMsg}
              </motion.p>
            )}
          </AnimatePresence>

          <button
            type="submit"
            disabled={submitting || isUnlocking}
            className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#E6C79C] via-[#F2D5B3] to-[#F2B8C6] hover:shadow-[0_0_32px_rgba(230,199,156,0.3)] disabled:opacity-65 text-[#110A18] text-sm sm:text-base font-medium tracking-wide transition-all duration-300 cursor-pointer"
          >
            {isUnlocking
              ? 'Opening Your Universe…'
              : submitting
              ? 'Checking Secret…'
              : 'Unlock My Universe ♡'}
          </button>

          <p className="text-xs text-[#C4B7CE]/75 italic pt-1">
            Only you know the way in.
          </p>
        </form>

        {/* Quiet navigation & Curator Google sign-in */}
        <div className="w-full mt-7 pt-5 border-t border-[#F7F1EB]/10 flex flex-wrap items-center justify-between gap-4 text-xs text-[#C4B7CE]/80">
          {onBackToOpening ? (
            <button
              type="button"
              onClick={onBackToOpening}
              className="inline-flex items-center gap-1.5 hover:text-[#E6C79C] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Opening</span>
            </button>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={() => setCuratorPanelOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 hover:text-[#E6C79C] transition-colors cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Curator &amp; Friends Sign-In</span>
          </button>
        </div>

        {/* Optional Google Auth drawer for Curator or Invited Friends */}
        {curatorPanelOpen && (
          <div className="w-full mt-4 text-left bg-[#1A1024]/92 border border-[#F7F1EB]/12 rounded-2xl p-5 space-y-4">
            {!authReady ? (
              <p className="text-xs text-[#C4B7CE]">Checking Google account…</p>
            ) : !user ? (
              <div className="space-y-3">
                <p className="text-xs text-[#C4B7CE] leading-relaxed">
                  Curators and invited friends contributing wishes can verify with Google.
                </p>
                {authError && <p className="text-xs text-[#F2B8C6]">{authError}</p>}
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="w-full py-2.5 px-4 rounded-lg border border-[#E6C79C]/45 text-xs font-medium text-[#E6C79C] hover:bg-[#E6C79C]/10 transition-colors cursor-pointer"
                >
                  Continue with Google
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#F7F1EB] truncate">{user.email}</span>
                  <button
                    type="button"
                    onClick={() => void signOutUser()}
                    className="inline-flex items-center gap-1 text-[#C4B7CE] hover:text-[#F7F1EB] cursor-pointer shrink-0"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>

                {accessTier === 'pending' && (
                  <form onSubmit={handleCuratorVisitorSubmit} className="space-y-2.5">
                    {!visitorProfile && (
                      <>
                        <input
                          type="text"
                          required
                          maxLength={FIELD_LIMITS.displayNameMax}
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          placeholder="Your name"
                          className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-xs text-[#F7F1EB]"
                        />
                        <input
                          type="text"
                          required
                          maxLength={FIELD_LIMITS.relationshipMax}
                          value={relationship}
                          onChange={(e) => setRelationship(e.target.value)}
                          placeholder="How you know Sonakshi"
                          className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-xs text-[#F7F1EB]"
                        />
                      </>
                    )}
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.inviteCodeMax}
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value)}
                      placeholder="Invitation code (optional)"
                      className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-xs text-[#F7F1EB]"
                    />
                    {curatorMsg && <p className="text-xs text-[#B8D8EE]">{curatorMsg}</p>}
                    <button
                      type="submit"
                      className="w-full py-2 rounded-lg bg-[#E6C79C] text-[#110A18] text-xs font-medium cursor-pointer"
                    >
                      {inviteCode.trim() ? 'Verify Invitation' : 'Request Approval'}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        )}
      </motion.div>
    </motion.main>
  );
}
