import { motion } from 'motion/react';
import type {
  BirthdayCharacterId,
  BirthdayCharacterSpec,
  BirthdaySalonAssets,
  CharacterAnimState,
} from './birthdayTypes';

interface LetterStationPropProps {
  salonAssets: BirthdaySalonAssets;
  characters: BirthdayCharacterSpec[];
  activeCharacterId: BirthdayCharacterId | null;
  animState: CharacterAnimState;
  reducedMotion: boolean;
  onSelectCharacter: (id: BirthdayCharacterId) => void;
}

/**
 * Crafted vintage dark cherrywood writing desk prop (painted anime illustration)
 * holding separate, independently animated wax-sealed cream parchment envelopes
 * for each developed character (Irfan & Snigdha).
 * Only the currently active character's envelope lifts and opens; all other
 * envelopes rest untouched on the leather blotter.
 */
export function LetterStationProp({
  salonAssets,
  characters,
  activeCharacterId,
  animState,
  reducedMotion,
  onSelectCharacter,
}: LetterStationPropProps) {
  const isSalonUnlocked = activeCharacterId === null && animState === 'idle';

  return (
    <div
      className="relative select-none"
      aria-label="Vintage dark cherrywood writing desk with wax-sealed birthday letters"
    >
      {/* Realistic Soft Floor Ambient Occlusion Shadow beneath the Four Carved Desk Legs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-2 left-[4%] right-[2%] h-10 rounded-[100%] bg-[#090206]/78 blur-[12px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-[12%] right-[10%] h-5 rounded-[100%] bg-[#050104]/85 blur-[6px]"
      />

      {/* Warm Animated Banker Lamp Ambient Radiance Pool on Desktop & Wall */}
      <motion.div
        aria-hidden="true"
        animate={
          reducedMotion
            ? { opacity: 0.42 }
            : {
                opacity: [0.34, 0.5, 0.38, 0.48, 0.34],
                scale: [0.98, 1.03, 0.99, 1.02, 0.98],
              }
        }
        transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute right-[2%] top-[4%] w-[46%] h-[46%] rounded-full blur-2xl mix-blend-screen"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 210, 126, 0.58) 0%, rgba(235, 162, 82, 0.22) 52%, transparent 78%)',
        }}
      />

      {/* Painted Anime Vintage Cherrywood Writing Desk (Transparent PNG) */}
      <img
        src={salonAssets.writingDesk}
        alt="Vintage dark cherrywood writing desk with glowing brass banker lamp, blush peonies, fountain pen, and leather blotter"
        draggable={false}
        referrerPolicy="no-referrer"
        className="relative z-10 w-full h-auto object-contain select-none pointer-events-none drop-shadow-[0_18px_28px_rgba(8,2,6,0.68)]"
        style={{
          filter: 'contrast(1.03) saturate(1.04) brightness(0.95)',
        }}
      />

      {/* Independent Wax-Sealed Envelope Per Developed Character */}
      {characters.map((character, idx) => {
        const isThisCharActive = activeCharacterId === character.id;
        const envelopeIsInHand =
          isThisCharActive &&
          (animState === 'open_envelope' ||
            animState === 'unfold_letter' ||
            animState === 'present_letter' ||
            animState === 'dialogue_hold' ||
            animState === 'await_user_choice' ||
            animState === 'letter_reading');
        const envelopeIsLifting = isThisCharActive && animState === 'retrieve_envelope';
        const envelopeIsReturning = isThisCharActive && animState === 'finish';
        const baseRotate = character.placement.deskEnvelopeSlot.rotate;

        return (
          <motion.button
            key={character.id}
            type="button"
            onClick={() => {
              if (isSalonUnlocked) onSelectCharacter(character.id);
            }}
            disabled={!isSalonUnlocked}
            aria-label={`Open ${character.name}'s wax-sealed birthday envelope`}
            initial={false}
            animate={
              envelopeIsInHand
                ? { opacity: 0, y: -44, scale: 0.88, rotate: baseRotate - 8 }
                : envelopeIsLifting
                ? { opacity: 1, y: -26, scale: 1.12, rotate: baseRotate - 5 }
                : envelopeIsReturning
                ? { opacity: 1, y: -6, scale: 1.02, rotate: baseRotate }
                : { opacity: 1, y: 0, scale: 1, rotate: baseRotate }
            }
            transition={{ duration: reducedMotion ? 0.15 : 0.7, ease: [0.22, 1, 0.36, 1] }}
            style={{
              left: character.placement.deskEnvelopeSlot.left,
              top: character.placement.deskEnvelopeSlot.top,
              width: character.placement.deskEnvelopeSlot.width,
            }}
            className={`absolute z-20 flex flex-col items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C79C] rounded-lg ${
              isSalonUnlocked ? 'cursor-pointer group' : 'pointer-events-none'
            }`}
          >
            {/* Subtle Candlelight Invitation Halo around resting envelopes when unlocked */}
            {isSalonUnlocked && !reducedMotion && (
              <motion.span
                aria-hidden="true"
                animate={{ opacity: [0.2, 0.52, 0.2], scale: [0.95, 1.08, 0.95] }}
                transition={{
                  duration: 3.4 + idx * 0.6,
                  delay: idx * 0.8,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="pointer-events-none absolute -inset-2.5 rounded-full blur-lg mix-blend-screen"
                style={{
                  background:
                    'radial-gradient(circle, rgba(255, 218, 152, 0.65) 0%, rgba(242, 184, 198, 0.2) 60%, transparent 80%)',
                }}
              />
            )}

            {/* Contact shadow of envelope resting flat on the leather blotter */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-1 bottom-3.5 h-2 rounded-full bg-[#120608]/75 blur-[3px]"
            />

            <img
              src={salonAssets.waxEnvelope}
              alt={`${character.name}'s cream parchment envelope sealed with a burgundy wax seal`}
              draggable={false}
              referrerPolicy="no-referrer"
              className="relative w-full h-auto object-contain select-none drop-shadow-[0_6px_10px_rgba(16,5,8,0.72)] transition-transform duration-200 group-hover:-translate-y-1.5 group-hover:scale-105"
              style={{
                transform: 'perspective(380px) rotateX(26deg)',
              }}
            />

            {/* Crisp Antique-Gold Name Label directly beneath each envelope */}
            <span className="mt-0.5 text-[9px] sm:text-[10px] tracking-[0.14em] uppercase text-[#F4DFBC] drop-shadow-[0_1px_5px_rgba(0,0,0,0.95)] whitespace-nowrap">
              {character.deskLabel}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
