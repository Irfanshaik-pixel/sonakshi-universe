import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, KeyRound } from 'lucide-react';
import { CHAMBER_LANDING_ARTWORK } from '../../data/secretChamberLevels';
import { ChamberAtmosphere } from './ChamberAtmosphere';
import { ChamberAudioBar } from './ChamberAudioBar';
import { chamberAudio } from './AudioController';
import { useSecretChamber } from './ProgressManager';

export function SecretChamberLanding() {
  const navigate = useNavigate();
  const reducedMotion = Boolean(useReducedMotion());
  const { enterChamber, sayZara, setZaraAnimation, syncRoomPresence, progress } =
    useSecretChamber();
  const [openingDoors, setOpeningDoors] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      syncRoomPresence('sitting', 'landing', 'Well, look who finally found the entrance.', 6000);
    }, 850);
    return () => window.clearTimeout(timer);
  }, [syncRoomPresence]);

  const handleEnterChamber = () => {
    if (openingDoors) return;
    setOpeningDoors(true);
    chamberAudio.playDoorOpening();
    enterChamber();
    setZaraAnimation('jumping');
    sayZara('unlocking', 'Listen closely. The first seal just gave way.', 3500);

    window.setTimeout(
      () => {
        navigate('/secret-chamber/hub');
      },
      reducedMotion ? 350 : 1250
    );
  };

  return (
    <main className="min-h-[100vh] w-full relative overflow-hidden bg-[#070305] text-[#F3E5C8] flex flex-col justify-between">
      <ChamberAtmosphere intensity={1.15} />

      {/* Full-screen Gothic Double-Door Backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <motion.img
          src={CHAMBER_LANDING_ARTWORK}
          alt=""
          referrerPolicy="no-referrer"
          initial={{ scale: 1.04, opacity: 0 }}
          animate={{
            scale: openingDoors ? 1.12 : 1.01,
            opacity: openingDoors ? 0.55 : 0.44,
          }}
          transition={{ duration: openingDoors ? 1.25 : 1.4, ease: [0.16, 1, 0.3, 1] }}
          className="w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(28, 10, 16, 0.25) 0%, rgba(10, 4, 7, 0.78) 65%, #060204 100%)',
          }}
        />
      </div>

      {/* Subtle Top Utility Strip */}
      <header className="relative z-20 max-w-6xl w-full mx-auto px-5 sm:px-8 pt-5 flex items-center justify-between gap-4">
        <Link
          to="/chapters"
          onClick={() => chamberAudio.playFootstep()}
          className="min-h-[40px] inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#C8B9AE] hover:text-[#F3E5C8] transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#D4AF6A]" />
          <span>Birthday Archive</span>
        </Link>

        <ChamberAudioBar />
      </header>

      {/* Center Double Doors & Mystery Threshold */}
      <section className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 sm:px-8 py-8 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl w-full flex flex-col items-center text-center space-y-8"
        >
          {/* Interactive Double-Door Archway Portal */}
          <div className="relative w-56 sm:w-68 h-68 sm:h-80 rounded-t-[136px] rounded-b-lg border border-[#D4AF6A]/45 bg-[#0A0407]/90 shadow-[0_30px_80px_rgba(0,0,0,0.92)] overflow-hidden">
            {/* Inner Warm Candlelit Reveal Behind Doors */}
            <div
              className="absolute inset-0 flex items-center justify-center"
              style={{
                background:
                  'radial-gradient(circle at 50% 45%, rgba(229, 196, 126, 0.65) 0%, rgba(123, 30, 46, 0.55) 45%, #090406 90%)',
              }}
            >
              <motion.div
                animate={{ opacity: openingDoors ? 1 : 0.2 }}
                transition={{ duration: 0.8 }}
                className="text-xs tracking-[0.26em] uppercase text-[#FFF3DA]"
              >
                Entering…
              </motion.div>
            </div>

            {/* Left Oak Door Leaf */}
            <motion.div
              animate={
                openingDoors
                  ? { x: '-88%', rotateY: 52, opacity: 0.25 }
                  : { x: '0%', rotateY: 0, opacity: 1 }
              }
              transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 left-0 w-1/2 border-r border-[#D4AF6A]/35 bg-gradient-to-br from-[#231015] via-[#15090D] to-[#0B0406] origin-left"
            >
              <div className="absolute inset-3 border border-[#D4AF6A]/22 rounded-tl-[110px]" />
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 w-2.5 h-8 rounded-full border border-[#D4AF6A]/55 bg-[#2A1B10]" />
            </motion.div>

            {/* Right Oak Door Leaf */}
            <motion.div
              animate={
                openingDoors
                  ? { x: '88%', rotateY: -52, opacity: 0.25 }
                  : { x: '0%', rotateY: 0, opacity: 1 }
              }
              transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 right-0 w-1/2 border-l border-[#D4AF6A]/35 bg-gradient-to-bl from-[#231015] via-[#15090D] to-[#0B0406] origin-right"
            >
              <div className="absolute inset-3 border border-[#D4AF6A]/22 rounded-tr-[110px]" />
              <div className="absolute left-2.5 top-1/2 -translate-y-1/2 w-2.5 h-8 rounded-full border border-[#D4AF6A]/55 bg-[#2A1B10]" />
            </motion.div>

            {/* Center Glowing Golden Keyhole Lockplate */}
            <motion.div
              animate={
                openingDoors
                  ? { scale: 1.35, opacity: 0 }
                  : { scale: [1, 1.04, 1], opacity: 1 }
              }
              transition={
                openingDoors
                  ? { duration: 0.45 }
                  : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
              }
              className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none"
            >
              <svg width="44" height="62" viewBox="0 0 44 62" fill="none" aria-hidden="true">
                <defs>
                  <radialGradient id="keyholeGlow" cx="50%" cy="45%" r="55%">
                    <stop offset="0%" stopColor="#FFF6D6" />
                    <stop offset="55%" stopColor="#D4AF6A" />
                    <stop offset="100%" stopColor="#6D4B1F" />
                  </radialGradient>
                </defs>
                <ellipse
                  cx="22"
                  cy="31"
                  rx="16"
                  ry="25"
                  fill="#170B0E"
                  stroke="#D4AF6A"
                  strokeWidth="1.5"
                />
                <circle cx="22" cy="24" r="5.5" fill="url(#keyholeGlow)" />
                <path d="M19 27 L25 27 L27 42 L17 42 Z" fill="url(#keyholeGlow)" />
              </svg>
            </motion.div>
          </div>

          <div className="space-y-4 max-w-2xl">
            <p className="text-xs tracking-[0.28em] uppercase text-[#D4AF6A]">
              Private Wing · Created for Sonakshi
            </p>
            <h1 className="font-display text-4xl sm:text-6xl md:text-7xl tracking-[0.06em] text-[#F3E5C8] text-balance">
              THE SECRET CHAMBER
            </h1>
            <p className="text-sm sm:text-lg text-[#D6C7BC] leading-relaxed max-w-xl mx-auto">
              Some secrets are not meant to be discovered. Some are waiting for the right person.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 pt-1">
            <button
              type="button"
              onClick={handleEnterChamber}
              disabled={openingDoors}
              className="group relative min-h-[48px] inline-flex items-center gap-3 px-8 py-3.5 rounded-lg border border-[#D4AF6A]/75 bg-gradient-to-b from-[#3A141F] to-[#1D090F] text-[#F6E8CE] hover:border-[#F0D18C] hover:shadow-[0_0_28px_rgba(212,175,106,0.34)] transition-all duration-200 text-xs sm:text-sm tracking-[0.2em] uppercase font-medium cursor-pointer disabled:opacity-70 whitespace-nowrap"
            >
              <KeyRound className="w-4 h-4 text-[#D4AF6A] transition-transform duration-300 group-hover:rotate-12" />
              <span>{progress.enteredChamber ? 'ENTER THE CHAMBER' : 'ENTER THE CHAMBER'}</span>
            </button>
          </div>
        </motion.div>
      </section>
    </main>
  );
}
