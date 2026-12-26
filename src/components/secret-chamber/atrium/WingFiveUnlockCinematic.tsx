import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, KeyRound, Sparkles, X } from 'lucide-react';
import type { ChamberWingState, WingId } from '../../../data/chamberStructure';
import { WING_ATRIUM_VISUALS } from '../../../data/chamberAtriumMeta';
import { chamberAudio } from '../AudioController';

interface WingFiveUnlockCinematicProps {
  open: boolean;
  wings: ChamberWingState[];
  isDevPreview: boolean;
  onComplete: () => void;
  onClose: () => void;
}

/**
 * Four-Seal Sequence Awakening Wing V (The Chronicle of Us).
 * Runs only after backend confirmation (or explicit DEV preview inspection).
 * Never reveals Wing V private puzzle content or answers during the sequence.
 */
export function WingFiveUnlockCinematic({
  open,
  wings,
  isDevPreview,
  onComplete,
  onClose,
}: WingFiveUnlockCinematicProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const [litStage, setLitStage] = useState(0); // 1..4 sequential seals, 5 = door parting
  const [finishing, setFinishing] = useState(false);

  useEffect(() => {
    if (!open) {
      setLitStage(0);
      setFinishing(false);
      return;
    }

    if (reducedMotion) {
      setLitStage(5);
      return;
    }

    const timers: number[] = [];
    [1, 2, 3, 4].forEach((step, idx) => {
      timers.push(
        window.setTimeout(() => {
          setLitStage(step);
          chamberAudio.playUnlockChime();
        }, 550 + idx * 650)
      );
    });

    timers.push(
      window.setTimeout(() => {
        setLitStage(5);
        chamberAudio.playVaultOpen();
      }, 3300)
    );

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [open, reducedMotion]);

  const firstFour = wings.filter((w) => w.wingId >= 1 && w.wingId <= 4);

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Chronicle Door Awakening Cinematic"
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#040102]/92 backdrop-blur-md"
          />

          <motion.section
            initial={reducedMotion ? false : { opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.4 }}
            className="relative z-10 w-full max-w-3xl rounded-3xl border border-[#E5C47E]/65 bg-gradient-to-b from-[#1D0B12] via-[#11060A] to-[#080305] p-6 sm:p-10 shadow-[0_40px_110px_rgba(0,0,0,0.98)] space-y-8 text-center"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close awakening sequence"
              className="absolute top-4 right-4 min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-[#D4AF6A]/30 bg-[#14070B] text-[#DFCBBB] hover:border-[#F5D896] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-2">
              <p className="text-[11px] tracking-[0.26em] uppercase text-[#D4AF6A]">
                {isDevPreview
                  ? 'Four Seals Aligned · Wing V Awakening'
                  : 'Four Seals Verified · Wing V Awakening'}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl text-[#FFF3DA]">
                The Chronicle of Us Unseals
              </h2>
              <p className="text-sm text-[#CBBBAE] max-w-xl mx-auto leading-relaxed">
                With all four trial seals resonant across the Atrium floor, the twin obsidian
                deadbolts guarding Wing V begin to part.
              </p>
            </div>

            {/* Sequential 4-Seal Conduit Activation */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {firstFour.map((w) => {
                const vis = WING_ATRIUM_VISUALS[w.wingId as WingId];
                const lit = litStage >= w.wingId;
                return (
                  <motion.div
                    key={w.wingId}
                    animate={lit && !reducedMotion ? { scale: [0.96, 1.04, 1] } : undefined}
                    transition={{ duration: 0.4 }}
                    className={`rounded-xl border p-3.5 space-y-2 transition-colors ${
                      lit
                        ? 'border-[#F5D896] bg-[#281219] shadow-[0_0_24px_rgba(245,216,150,0.28)]'
                        : 'border-[#D4AF6A]/20 bg-[#100609] opacity-55'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] tracking-[0.16em] uppercase">
                      <span style={{ color: lit ? vis.accentHex : '#8A756B' }}>
                        Seal {w.roman}
                      </span>
                      {lit && <Check className="w-3.5 h-3.5 text-[#A7F3D0]" />}
                    </div>
                    <p className="font-display text-sm text-[#F5E7CC] truncate">
                      {w.sealName}
                    </p>
                  </motion.div>
                );
              })}
            </div>

            {/* Parting Chronicle Monolith Doors */}
            <div className="relative w-48 h-52 mx-auto rounded-t-[96px] rounded-b-lg border border-[#E5C47E]/60 bg-[#0A0406] overflow-hidden shadow-[0_0_40px_rgba(212,175,106,0.22)]">
              <div
                className="absolute inset-0 flex flex-col items-center justify-center p-4"
                style={{
                  background:
                    'radial-gradient(circle at 50% 45%, rgba(245, 216, 150, 0.72) 0%, rgba(123, 30, 46, 0.5) 55%, #090406 95%)',
                }}
              >
                <Sparkles className="w-6 h-6 text-[#FFF8E6] mb-1" />
                <span className="text-[10px] tracking-[0.2em] uppercase text-[#FFF8E6]">
                  {litStage >= 5 ? 'Chronicle Open' : 'Resonating'}
                </span>
              </div>

              <motion.div
                animate={litStage >= 5 ? { x: '-92%', opacity: 0.25 } : { x: '0%', opacity: 1 }}
                transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-y-0 left-0 w-1/2 border-r border-[#D4AF6A]/45 bg-gradient-to-br from-[#2B1018] to-[#0B0406]"
              />
              <motion.div
                animate={litStage >= 5 ? { x: '92%', opacity: 0.25 } : { x: '0%', opacity: 1 }}
                transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-y-0 right-0 w-1/2 border-l border-[#D4AF6A]/45 bg-gradient-to-bl from-[#2B1018] to-[#0B0406]"
              />
            </div>

            <div className="pt-1 flex justify-center">
              <button
                type="button"
                disabled={litStage < 5 || finishing}
                onClick={() => {
                  setFinishing(true);
                  onComplete();
                }}
                className={`min-h-[48px] inline-flex items-center gap-2.5 px-7 py-3 rounded-xl border text-xs tracking-[0.2em] uppercase transition-all ${
                  litStage >= 5
                    ? 'border-[#F5D896] bg-gradient-to-b from-[#491524] to-[#240911] text-[#FFF3DA] cursor-pointer hover:shadow-[0_0_28px_rgba(212,175,106,0.38)]'
                    : 'border-[#D4AF6A]/22 bg-[#14080C] text-[#7D6B63] cursor-not-allowed'
                }`}
              >
                <KeyRound className="w-4 h-4" />
                <span>
                  {litStage >= 5 ? 'Acknowledge Chronicle Opening' : 'Aligning Seals…'}
                </span>
              </button>
            </div>
          </motion.section>
        </div>
      )}
    </AnimatePresence>
  );
}
