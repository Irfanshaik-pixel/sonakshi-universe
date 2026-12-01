import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, KeyRound, Search, Sparkles } from 'lucide-react';
import {
  LEVEL_ONE_INTRO_CONTENT,
  SECRET_CHAMBER_LEVELS,
} from '../../data/secretChamberLevels';
import type { ChamberLevelId } from '../../types/secretChamber';
import { ChamberAtmosphere } from './ChamberAtmosphere';
import { ChamberTopBar } from './ChamberTopBar';
import { useSecretChamber } from './ProgressManager';
import { chamberAudio } from './AudioController';

export function GameIntroduction() {
  const { levelId } = useParams<{ levelId: string }>();
  const navigate = useNavigate();
  const reducedMotion = Boolean(useReducedMotion());
  const parsedId = Number(levelId) as ChamberLevelId;
  const level = SECRET_CHAMBER_LEVELS.find((l) => l.id === parsedId);

  const { getLevelStatus, hydrationReady, syncRoomPresence, sayZara, setZaraAnimation } =
    useSecretChamber();
  const [enteringStudy, setEnteringStudy] = useState(false);

  const status = level ? getLevelStatus(level.id) : 'locked';

  useEffect(() => {
    if (!hydrationReady || !level || status === 'locked') return;
    const timer = window.setTimeout(() => {
      syncRoomPresence(
        'sitting',
        'beforeGameplay',
        level.id === 1
          ? "All right, detective. Let's see what you've got."
          : 'This door yielded, though the mystery inside awaits the next chapter.',
        5600
      );
    }, 550);
    return () => window.clearTimeout(timer);
  }, [hydrationReady, level, status, syncRoomPresence]);

  if (!hydrationReady) {
    return <main className="min-h-screen w-full bg-[#070305]" />;
  }

  if (!level || status === 'locked') {
    return <Navigate to="/secret-chamber/hub" replace />;
  }

  // Levels 2-5 placeholder chamber preview until future phases
  if (!level.isPlayableInPhaseOne) {
    return (
      <main className="min-h-screen w-full relative overflow-hidden bg-[#070305] text-[#F3E5C8] pb-32">
        <ChamberAtmosphere intensity={0.9} />
        <ChamberTopBar backTo="/secret-chamber/hub" backLabel="All Doors" />

        <div className="max-w-5xl mx-auto px-5 sm:px-8 pt-10 relative z-10 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-2xl border border-[#D4AF6A]/28 bg-[#12070C]/90 p-6 sm:p-10 shadow-2xl">
            <div className="lg:col-span-6 aspect-[4/3] rounded-xl overflow-hidden border border-[#D4AF6A]/25">
              <img
                src={level.artworkUrl}
                alt={level.environmentName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs tracking-[0.22em] uppercase text-[#D4AF6A]">
                {level.codeLabel} · {level.difficulty}
              </p>
              <h1 className="font-display text-3xl sm:text-5xl text-[#F3E5C8]">
                {level.title}
              </h1>
              <p className="text-sm sm:text-base text-[#C8B9AE] leading-relaxed">
                {level.description}
              </p>
              <p className="text-xs sm:text-sm text-[#D4AF6A]/90 border-t border-[#D4AF6A]/18 pt-4">
                This inner chamber has just unlocked from your victory in Level 01. Its five
                puzzles will open in the next chapter.
              </p>
              <Link
                to="/secret-chamber/hub"
                onClick={() => chamberAudio.playFootstep()}
                className="min-h-[44px] inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#D4AF6A]/55 bg-[#240B13] text-xs tracking-[0.16em] uppercase text-[#F3E5C8] hover:border-[#F0D18C] transition-colors"
              >
                <span>Return to Chamber Corridor</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#D4AF6A]" />
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const handleBeginInvestigation = () => {
    if (enteringStudy) return;
    setEnteringStudy(true);
    chamberAudio.playDoorOpening();
    void chamberAudio.resumePreferredAtmosphereIfNeeded();
    setZaraAnimation('looking');
    sayZara('unlocking', 'Step softly. Irfan left the desk exactly as night fell.', 3600);

    window.setTimeout(
      () => {
        navigate('/secret-chamber/level/1/study');
      },
      reducedMotion ? 320 : 1200
    );
  };

  return (
    <main className="min-h-screen w-full relative overflow-hidden bg-[#070305] text-[#F3E5C8] flex flex-col pb-32">
      <ChamberAtmosphere intensity={1.08} />
      <ChamberTopBar
        backTo="/secret-chamber/hub"
        backLabel="All Doors"
        contextLabel="Level 01 · Study Threshold"
        progressMode="level1-puzzles"
      />

      <div className="max-w-6xl w-full mx-auto px-5 sm:px-8 pt-8 sm:pt-12 relative z-10 flex-1 flex items-center">
        <section className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left: Illustrated Victorian Study Entrance Double Doors */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 relative rounded-2xl border border-[#D4AF6A]/35 bg-gradient-to-b from-[#16080D] to-[#0A0406] p-5 sm:p-8 shadow-[0_32px_80px_rgba(0,0,0,0.92)] overflow-hidden"
          >
            {/* Subtle stone arch molding & candlelight vignette */}
            <svg
              viewBox="0 0 640 460"
              className="w-full h-auto rounded-xl border border-[#D4AF6A]/22 bg-[#090406]"
              role="img"
              aria-label="Victorian study entrance double doors flanked by flickering wall candles"
            >
              <defs>
                <radialGradient id="introWallGlow" cx="50%" cy="46%" r="58%">
                  <stop offset="0%" stopColor="#3B131E" stopOpacity="0.92" />
                  <stop offset="55%" stopColor="#19080E" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#070305" stopOpacity="1" />
                </radialGradient>
                <radialGradient id="candleHalo" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.82" />
                  <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#78350F" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="warmInterior" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#F3DCAB" stopOpacity="0.92" />
                  <stop offset="55%" stopColor="#A65E2E" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#260C12" stopOpacity="0.95" />
                </linearGradient>
                <linearGradient id="oakDoor" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#2D151B" />
                  <stop offset="55%" stopColor="#1B0A10" />
                  <stop offset="100%" stopColor="#0F0508" />
                </linearGradient>
              </defs>

              <rect width="640" height="460" fill="url(#introWallGlow)" />

              {/* Wainscot Wood Trim & Floor */}
              <rect x="0" y="348" width="640" height="112" fill="#0B0406" />
              <line x1="0" y1="348" x2="640" y2="348" stroke="#533B22" strokeWidth="2" />
              <polygon points="150,348 490,348 560,460 80,460" fill="#2A0C14" opacity="0.72" />
              <polygon
                points="170,354 470,354 525,454 115,454"
                fill="none"
                stroke="#D4AF6A"
                strokeOpacity="0.32"
                strokeWidth="1.5"
              />

              {/* Left Lancet Rainy Window */}
              <g opacity="0.88">
                <path
                  d="M42 250 L42 128 C42 96 76 74 96 74 C116 74 150 96 150 128 L150 250 Z"
                  fill="#0D131D"
                  stroke="#6A4F2C"
                  strokeWidth="3"
                />
                <line x1="96" y1="74" x2="96" y2="250" stroke="#4D3922" strokeWidth="2" />
                <line x1="42" y1="158" x2="150" y2="158" stroke="#4D3922" strokeWidth="2" />
                <line x1="42" y1="204" x2="150" y2="204" stroke="#4D3922" strokeWidth="2" />
                {/* Rain streaks */}
                <g stroke="#93C5FD" strokeOpacity="0.38" strokeWidth="1.2" strokeLinecap="round">
                  <line x1="60" y1="112" x2="54" y2="132" />
                  <line x1="78" y1="138" x2="72" y2="156" />
                  <line x1="126" y1="106" x2="120" y2="126" />
                  <line x1="118" y1="172" x2="112" y2="196" />
                  <line x1="68" y1="186" x2="62" y2="210" />
                  <line x1="134" y1="210" x2="128" y2="232" />
                </g>
              </g>

              {/* Right Framed Portrait & Bookshelf Silhouette */}
              <g opacity="0.82">
                <rect
                  x="490"
                  y="95"
                  width="106"
                  height="156"
                  rx="4"
                  fill="#14070B"
                  stroke="#5E4323"
                  strokeWidth="2.5"
                />
                <line x1="490" y1="146" x2="596" y2="146" stroke="#3D2A17" strokeWidth="2" />
                <line x1="490" y1="198" x2="596" y2="198" stroke="#3D2A17" strokeWidth="2" />
                {[500, 514, 528, 544, 558, 574].map((bx, i) => (
                  <rect
                    key={bx}
                    x={bx}
                    y={108 + (i % 2) * 5}
                    width="11"
                    height={36 - (i % 2) * 5}
                    fill={i % 2 === 0 ? '#4B1520' : '#2C2119'}
                    stroke="#D4AF6A"
                    strokeOpacity="0.25"
                    strokeWidth="0.8"
                  />
                ))}
                {[502, 518, 534, 552, 570].map((bx, i) => (
                  <rect
                    key={bx}
                    x={bx}
                    y={158 + (i % 3) * 3}
                    width="13"
                    height={38 - (i % 3) * 3}
                    fill={i % 2 === 0 ? '#271A15' : '#581B29'}
                    stroke="#D4AF6A"
                    strokeOpacity="0.22"
                    strokeWidth="0.8"
                  />
                ))}
              </g>

              {/* Flickering Wall Candle Sconces */}
              {[168, 472].map((cx) => (
                <g key={cx}>
                  <motion.circle
                    cx={cx}
                    cy={192}
                    r="44"
                    fill="url(#candleHalo)"
                    animate={reducedMotion ? undefined : { opacity: [0.65, 0.98, 0.72], scale: [0.96, 1.05, 0.98] }}
                    transition={{ duration: 2.3, repeat: Infinity, ease: 'easeInOut' }}
                  />
                  <rect x={cx - 4} y="206" width="8" height="24" rx="2" fill="#E8D8B8" />
                  <path
                    d={`M${cx - 8} 230 L${cx + 8} 230 L${cx + 5} 240 L${cx - 5} 240 Z`}
                    fill="#9D7A43"
                  />
                  <motion.path
                    d={`M${cx} 187 C${cx + 5} 195 ${cx + 4} 204 ${cx} 205 C${cx - 4} 204 ${cx - 5} 195 ${cx} 187 Z`}
                    fill="#FDE047"
                    animate={reducedMotion ? undefined : { scaleY: [1, 1.15, 0.92, 1.08, 1] }}
                    transition={{ duration: 1.6, repeat: Infinity }}
                  />
                </g>
              ))}

              {/* Center Gothic Archway + Opening Double Doors */}
              <path
                d="M212 348 L212 142 C212 88 260 54 320 54 C380 54 428 88 428 142 L428 348 Z"
                fill="#0D0507"
                stroke="#B9914C"
                strokeWidth="4"
              />

              {/* Warm Study Light Revealed Inside */}
              <path
                d="M222 348 L222 146 C222 96 266 64 320 64 C374 64 418 96 418 146 L418 348 Z"
                fill="url(#warmInterior)"
                opacity={enteringStudy ? 0.95 : 0.25}
              />

              {/* Left Double Door */}
              <motion.g
                style={{ transformOrigin: '222px 210px', transformBox: 'view-box' }}
                animate={enteringStudy ? { x: -86, scaleX: 0.22, opacity: 0.25 } : { x: 0, scaleX: 1, opacity: 1 }}
                transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
              >
                <path
                  d="M222 348 L222 146 C222 98 266 66 320 66 L320 348 Z"
                  fill="url(#oakDoor)"
                  stroke="#D4AF6A"
                  strokeOpacity="0.48"
                  strokeWidth="1.5"
                />
                <rect
                  x="236"
                  y="156"
                  width="68"
                  height="86"
                  rx="4"
                  fill="none"
                  stroke="#D4AF6A"
                  strokeOpacity="0.28"
                />
                <rect
                  x="236"
                  y="258"
                  width="68"
                  height="74"
                  rx="4"
                  fill="none"
                  stroke="#D4AF6A"
                  strokeOpacity="0.24"
                />
                <circle cx="308" cy="238" r="5" fill="#D4AF6A" />
              </motion.g>

              {/* Right Double Door */}
              <motion.g
                style={{ transformOrigin: '418px 210px', transformBox: 'view-box' }}
                animate={enteringStudy ? { x: 86, scaleX: 0.22, opacity: 0.25 } : { x: 0, scaleX: 1, opacity: 1 }}
                transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
              >
                <path
                  d="M320 348 L320 66 C374 66 418 98 418 146 L418 348 Z"
                  fill="url(#oakDoor)"
                  stroke="#D4AF6A"
                  strokeOpacity="0.48"
                  strokeWidth="1.5"
                />
                <rect
                  x="336"
                  y="156"
                  width="68"
                  height="86"
                  rx="4"
                  fill="none"
                  stroke="#D4AF6A"
                  strokeOpacity="0.28"
                />
                <rect
                  x="336"
                  y="258"
                  width="68"
                  height="74"
                  rx="4"
                  fill="none"
                  stroke="#D4AF6A"
                  strokeOpacity="0.24"
                />
                <circle cx="332" cy="238" r="5" fill="#D4AF6A" />
              </motion.g>

              {/* Center Brass Keyhole Plate */}
              <motion.g
                animate={enteringStudy ? { opacity: 0, scale: 1.3 } : { opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
              >
                <ellipse
                  cx="320"
                  cy="238"
                  rx="13"
                  ry="20"
                  fill="#17090D"
                  stroke="#E5C47E"
                  strokeWidth="1.6"
                />
                <circle cx="320" cy="233" r="4" fill="#FDE68A" />
                <polygon points="318,236 322,236 324,248 316,248" fill="#FDE68A" />
              </motion.g>
            </svg>
          </motion.div>

          {/* Right: Victorian Case Briefing & BEGIN INVESTIGATION */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 rounded-2xl border border-[#D4AF6A]/30 bg-gradient-to-b from-[#1D0A11]/95 to-[#0D0508]/98 p-7 sm:p-9 flex flex-col justify-between gap-8 shadow-[0_28px_70px_rgba(0,0,0,0.88)]"
          >
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] tracking-[0.2em] uppercase border-b border-[#D4AF6A]/20 pb-4">
                <span className="text-[#D4AF6A] inline-flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>{LEVEL_ONE_INTRO_CONTENT.difficulty}</span>
                </span>
                <span className="text-[#E9D7C2] tabular-nums">
                  {LEVEL_ONE_INTRO_CONTENT.puzzleCountLabel}
                </span>
              </div>

              <div className="space-y-4">
                <p className="text-xs tracking-[0.24em] uppercase text-[#B99E93]">
                  Level 01 · Victorian Detective Study
                </p>
                <h1 className="font-display text-4xl sm:text-5xl text-[#F3E5C8] tracking-[0.04em] leading-[1.06] text-balance">
                  {LEVEL_ONE_INTRO_CONTENT.title}
                </h1>
                <p className="text-base sm:text-lg text-[#DFCFC5] leading-relaxed">
                  {LEVEL_ONE_INTRO_CONTENT.description}
                </p>
              </div>

              <div className="rounded-xl border border-[#D4AF6A]/20 bg-[#14070B]/85 p-4 space-y-2">
                <p className="text-[11px] tracking-[0.18em] uppercase text-[#D4AF6A] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Investigation Protocol</span>
                </p>
                <p className="text-xs sm:text-sm text-[#C8B9AE] leading-relaxed">
                  Step inside Irfan’s private detective study, inspect its artifacts in order, and
                  recover all five hidden words to unseal the vault.
                </p>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#D4AF6A]/20">
              <button
                type="button"
                onClick={handleBeginInvestigation}
                disabled={enteringStudy}
                className="w-full min-h-[50px] inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-lg border border-[#D4AF6A]/85 bg-gradient-to-b from-[#491524] to-[#240911] text-[#F6E8CE] hover:border-[#F5D896] hover:shadow-[0_0_28px_rgba(212,175,106,0.34)] transition-all text-xs sm:text-sm tracking-[0.2em] uppercase font-medium cursor-pointer disabled:opacity-75"
              >
                <Search className="w-4 h-4 text-[#D4AF6A]" />
                <span>{enteringStudy ? 'UNSEALING STUDY…' : LEVEL_ONE_INTRO_CONTENT.ctaLabel}</span>
              </button>
            </div>
          </motion.div>
        </section>
      </div>
    </main>
  );
}
