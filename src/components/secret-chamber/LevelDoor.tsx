import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check, KeyRound, Lock } from 'lucide-react';
import type {
  ChamberLevelDefinition,
  ChamberLevelStatus,
  LockMechanismStyle,
} from '../../types/secretChamber';

function UniqueLockSvg({
  style,
  status,
  accentHex,
}: {
  style: LockMechanismStyle;
  status: ChamberLevelStatus;
  accentHex: string;
}) {
  const locked = status === 'locked';
  const stroke = locked ? '#9E856B' : accentHex;

  if (style === 'wax-keyhole') {
    return (
      <svg width="46" height="46" viewBox="0 0 46 46" fill="none" aria-hidden="true">
        <circle cx="23" cy="23" r="19" fill="#18080D" stroke={stroke} strokeWidth="1.5" />
        <circle cx="23" cy="23" r="13" fill="#641322" stroke={stroke} strokeWidth="1" />
        <circle cx="23" cy="20" r="3.4" fill={locked ? '#2B1418' : accentHex} />
        <path
          d="M21 22 L25 22 L26 30 L20 30 Z"
          fill={locked ? '#2B1418' : accentHex}
        />
      </svg>
    );
  }

  if (style === 'cipher-ring') {
    return (
      <svg width="46" height="46" viewBox="0 0 46 46" fill="none" aria-hidden="true">
        <circle cx="23" cy="23" r="19" fill="#140A0E" stroke={stroke} strokeWidth="1.5" />
        <circle
          cx="23"
          cy="23"
          r="13"
          stroke={stroke}
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />
        <polygon points="23,12 32,29 14,29" stroke={stroke} strokeWidth="1.3" fill="none" />
        <circle cx="23" cy="23" r="3" fill={stroke} />
      </svg>
    );
  }

  if (style === 'gear-pendulum') {
    return (
      <svg width="46" height="46" viewBox="0 0 46 46" fill="none" aria-hidden="true">
        <circle cx="23" cy="23" r="19" fill="#140B09" stroke={stroke} strokeWidth="1.5" />
        <circle cx="23" cy="21" r="9" stroke={stroke} strokeWidth="1.6" strokeDasharray="4 2" />
        <line x1="23" y1="21" x2="23" y2="36" stroke={stroke} strokeWidth="1.6" />
        <circle cx="23" cy="36" r="2.8" fill={stroke} />
      </svg>
    );
  }

  if (style === 'ribbon-seal') {
    return (
      <svg width="46" height="46" viewBox="0 0 46 46" fill="none" aria-hidden="true">
        <rect
          x="6"
          y="8"
          width="34"
          height="30"
          rx="4"
          fill="#190A0F"
          stroke={stroke}
          strokeWidth="1.5"
        />
        <line x1="6" y1="23" x2="40" y2="23" stroke="#6E1728" strokeWidth="4" />
        <circle cx="23" cy="23" r="6" fill="#7C1B2D" stroke={stroke} strokeWidth="1.2" />
      </svg>
    );
  }

  // vault-wheel
  return (
    <svg width="46" height="46" viewBox="0 0 46 46" fill="none" aria-hidden="true">
      <circle cx="23" cy="23" r="19" fill="#12090C" stroke={stroke} strokeWidth="1.8" />
      <circle cx="23" cy="23" r="11" stroke={stroke} strokeWidth="1.3" />
      <line x1="23" y1="7" x2="23" y2="39" stroke={stroke} strokeWidth="1.4" />
      <line x1="7" y1="23" x2="39" y2="23" stroke={stroke} strokeWidth="1.4" />
      <circle cx="23" cy="23" r="4" fill={stroke} />
    </svg>
  );
}

export function LevelDoor({
  level,
  status,
  onSelectUnlocked,
  onSelectLocked,
}: {
  level: ChamberLevelDefinition;
  status: ChamberLevelStatus;
  onSelectUnlocked: (level: ChamberLevelDefinition) => void;
  onSelectLocked: (level: ChamberLevelDefinition) => void;
}) {
  const [rattling, setRattling] = useState(false);

  const isLocked = status === 'locked';
  const isCompleted = status === 'completed';

  const handleClick = () => {
    if (isLocked) {
      setRattling(true);
      window.setTimeout(() => setRattling(false), 520);
      onSelectLocked(level);
      return;
    }
    onSelectUnlocked(level);
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      animate={rattling ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
      transition={{ duration: 0.42, ease: 'easeInOut' }}
      whileHover={isLocked ? undefined : { y: -4 }}
      className={`group text-left relative w-full rounded-t-[130px] rounded-b-xl border p-4 sm:p-5 flex flex-col justify-between gap-5 transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A] ${
        isLocked
          ? 'bg-[#10070B]/92 border-[#D4AF6A]/18 hover:border-[#D4AF6A]/35'
          : 'bg-gradient-to-b from-[#230E16] via-[#16090E] to-[#0D0508] border-[#D4AF6A]/48 hover:border-[#E5C47E] shadow-[0_24px_50px_-14px_rgba(0,0,0,0.9)]'
      }`}
    >
      {/* Arched Portal Environment Viewport */}
      <div className="relative w-full aspect-[4/3] rounded-t-[108px] rounded-b-lg overflow-hidden border border-[#D4AF6A]/25 bg-[#080305]">
        <img
          src={level.artworkUrl}
          alt={level.environmentName}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          className={`w-full h-full object-cover transition-transform duration-700 ${
            isLocked
              ? 'opacity-42 grayscale-[35%] scale-100'
              : 'opacity-90 group-hover:scale-[1.04]'
          }`}
        />

        {/* Atmospheric vignette inside door frame */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#090305] via-black/25 to-black/35"
        />

        {/* Unique Center Lock Escutcheon */}
        <motion.div
          animate={rattling ? { rotate: [0, -10, 10, -6, 6, 0] } : { rotate: 0 }}
          transition={{ duration: 0.4 }}
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
        >
          <div
            className={`rounded-full p-2 backdrop-blur-sm transition-transform duration-300 ${
              isLocked
                ? 'bg-[#090406]/85 border border-[#D4AF6A]/25'
                : 'bg-[#16080D]/80 border border-[#D4AF6A]/55 group-hover:scale-105'
            }`}
          >
            <UniqueLockSvg
              style={level.lockStyle}
              status={status}
              accentHex={level.accentHex}
            />
          </div>
        </motion.div>
      </div>

      {/* Door Inscription & Status */}
      <div className="space-y-2.5 px-1">
        <div className="flex items-center justify-between gap-2 text-[11px] tracking-[0.18em] uppercase">
          <span style={{ color: isLocked ? '#9B897E' : level.accentHex }}>
            {level.codeLabel} · {level.romanNumeral}
          </span>

          <span
            className={`inline-flex items-center gap-1.5 font-medium ${
              isCompleted
                ? 'text-[#A7D7B8]'
                : isLocked
                  ? 'text-[#9B897E]'
                  : 'text-[#E5C47E]'
            }`}
          >
            {isCompleted ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Completed</span>
              </>
            ) : isLocked ? (
              <>
                <Lock className="w-3.5 h-3.5" />
                <span>Locked</span>
              </>
            ) : (
              <>
                <KeyRound className="w-3.5 h-3.5" />
                <span>Unlocked</span>
              </>
            )}
          </span>
        </div>

        <p className="text-[11px] tracking-[0.16em] uppercase text-[#B5A399]">
          {level.environmentName}
        </p>

        <h2
          className={`font-display text-2xl sm:text-[26px] leading-snug tracking-[0.03em] ${
            isLocked ? 'text-[#C8B9AE]' : 'text-[#F3E5C8]'
          }`}
        >
          {level.title}
        </h2>

        <p className="text-xs sm:text-sm text-[#AE9B90] leading-relaxed">
          {level.description}
        </p>

        <div className="pt-2 border-t border-[#D4AF6A]/14 flex items-center justify-between gap-2 text-xs tracking-[0.15em] uppercase">
          {isLocked ? (
            <span className="text-[#8E7B71]">Awaiting prerequisite</span>
          ) : (
            <span className="inline-flex items-center gap-2 text-[#D4AF6A] group-hover:text-[#F3E5C8] transition-colors">
              <span>{isCompleted ? 'Revisit Chamber' : 'Approach Door'}</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </span>
          )}
        </div>
      </div>
    </motion.button>
  );
}
