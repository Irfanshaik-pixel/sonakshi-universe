import { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ALL_BIRTHDAY_ROSTER_SLOTS,
  buildNarrationSentencesFromParagraphs,
} from './birthdayRegistry';
import type {
  BirthdayCharacterSpec,
  BirthdaySalonAssets,
  ResolvedCharacterLetter,
} from './birthdayTypes';
import type { LetterNarrationController } from './useLetterNarration';
import { StableCharacterSprite } from './StableCharacterSprite';

interface BirthdayLetterPanelProps {
  character: BirthdayCharacterSpec;
  resolvedLetter: ResolvedCharacterLetter;
  salonAssets: BirthdaySalonAssets;
  narration: LetterNarrationController;
  reducedMotion: boolean;
  onFinishReading: () => void;
}

/**
 * Reusable cream-parchment birthday letter panel paired with the active character
 * composited inside the softly blurred candlelit birthday salon.
 * Displays the resolved letter verbatim with zero paraphrasing or truncation,
 * optional user-triggered read-aloud narration, live sentence captions/highlighting,
 * speech-synced lip cadence, and explicit Stop & Close / Fold Letter & Return controls.
 */
export function BirthdayLetterPanel({
  character,
  resolvedLetter,
  salonAssets,
  narration,
  reducedMotion,
  onFinishReading,
}: BirthdayLetterPanelProps) {
  const sentences = useMemo(
    () => buildNarrationSentencesFromParagraphs(resolvedLetter.paragraphs),
    [resolvedLetter.paragraphs]
  );

  const activeSentenceRef = useRef<HTMLElement | null>(null);
  const bindActiveRef = (el: HTMLElement | null) => {
    if (el) {
      activeSentenceRef.current = el;
    }
  };

  const sentencesByParagraph = useMemo(() => {
    const map = new Map<string, typeof sentences>();
    for (const s of sentences) {
      const list = map.get(s.paragraphId) ?? [];
      list.push(s);
      map.set(s.paragraphId, list);
    }
    return map;
  }, [sentences]);

  useEffect(() => {
    if (narration.activeSentenceIndex === null || !activeSentenceRef.current) return;
    activeSentenceRef.current.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'nearest',
    });
  }, [narration.activeSentenceIndex, reducedMotion]);

  const readingCutoutSrc =
    narration.status === 'finished'
      ? character.assets.acting.holdChest ?? character.assets.acting.smile
      : narration.isSpeaking && character.assets.acting.readingExpressions?.[narration.activeExpression]
      ? character.assets.acting.readingExpressions[narration.activeExpression]!
      : character.assets.acting.read;

  const isNarratingOrPaused = narration.isSpeaking || narration.isPaused;
  const orderPadded = String(character.orderNumber).padStart(2, '0');
  const titleId = `birthday-letter-title-${character.id}`;
  const volumeInputId = `birthday-voice-volume-${character.id}`;
  const shortName = character.shortName ?? character.name;

  return (
    <motion.div
      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
    >
      {/* Left Column: Active Character Holding & Reading the Unfolded Letter in the Softly Blurred Salon */}
      <aside className="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-24">
        <div className="relative rounded-2xl overflow-hidden border border-[#E6C79C]/40 bg-[#1B0913] shadow-[0_24px_60px_-20px_rgba(8,2,7,0.85)]">
          {/* Shallow-Depth-of-Field Salon Stage behind Native-Alpha Active Character */}
          <div className="relative aspect-[4/4.5] overflow-hidden bg-[#1D0B15] flex items-end justify-center">
            <img
              src={salonAssets.roomBackground}
              alt=""
              aria-hidden="true"
              draggable={false}
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover scale-110 blur-[4px] brightness-[0.68] saturate-[1.08]"
            />

            {/* Warm Candlelight Rim Glow behind Active Character */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 52% 42%, rgba(255, 214, 150, 0.28) 0%, rgba(40, 12, 24, 0.35) 62%, rgba(18, 5, 12, 0.85) 100%)',
              }}
            />

            {/* Native-Alpha Transparent Active Character Holding & Reading the Unfolded Letter (Zero-Flicker Crossfade!) */}
            <motion.div
              animate={
                reducedMotion
                  ? { scale: 1, y: 0 }
                  : narration.isMouthMoving
                  ? { scale: [1, 1.014, 1.004], y: [0, -2.2, 0] }
                  : { scale: [1, 1.006, 1], y: [0, -1.4, 0] }
              }
              transition={
                narration.isMouthMoving
                  ? { duration: 0.9, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 4.8, repeat: Infinity, ease: 'easeInOut' }
              }
              style={{ transformOrigin: '50% 95%' }}
              className="relative z-10 h-[92%] w-full flex items-end justify-center"
            >
              <StableCharacterSprite
                src={readingCutoutSrc}
                alt={`${character.name} holding and reading the unfolded birthday letter in the candlelit salon`}
                transitionMs={320}
                reducedMotion={reducedMotion}
                eager
                className="h-full min-w-[200px]"
                imgClassName="drop-shadow-[0_22px_34px_rgba(8,2,7,0.82)]"
              />
            </motion.div>

            {/* Speech-Synced Mouth Cadence Indicator aligned to character's mouthBox — pauses immediately on pause */}
            {!reducedMotion &&
              narration.isMouthMoving &&
              readingCutoutSrc === character.assets.acting.read && (
                <motion.span
                  aria-hidden="true"
                  animate={{
                    scaleY: [0.45, 1.25, 0.6, 1.15, 0.5],
                    opacity: [0.35, 0.72, 0.4, 0.68, 0.35],
                  }}
                  transition={{ duration: 0.42, repeat: Infinity, ease: 'easeInOut' }}
                  style={{
                    left: character.placement.mouthBox.left,
                    top: character.placement.mouthBox.top,
                    width: character.placement.mouthBox.width,
                    height: character.placement.mouthBox.height,
                  }}
                  className="pointer-events-none absolute z-20 rounded-full bg-[#6B2D28]/65 blur-[0.5px]"
                />
              )}

            {/* Soft Cinema Caption Gradient at Bottom */}
            <div className="absolute inset-x-0 bottom-0 z-20 px-4 py-3.5 bg-gradient-to-t from-[#15060E] via-[#15060E]/75 to-transparent">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-display text-2xl text-[#FAF2E5] leading-none">
                    {character.name}
                  </p>
                  <p className="text-[11px] tracking-[0.16em] uppercase text-[#E6C79C]/90 mt-1">
                    {narration.isSpeaking
                      ? 'Reading aloud'
                      : narration.isPaused
                      ? 'Paused'
                      : narration.status === 'finished'
                      ? 'Finished reading'
                      : 'Holding the letter for you'}
                  </p>
                </div>

                {/* Acoustic cadence bars — visible ONLY while actively speaking */}
                {narration.isSpeaking && (
                  <div aria-hidden="true" className="flex items-end gap-1 h-5 px-1">
                    {[0.6, 1, 0.75, 0.9].map((heightFactor, idx) => (
                      <motion.span
                        key={idx}
                        animate={
                          reducedMotion
                            ? { scaleY: heightFactor }
                            : { scaleY: [0.3, heightFactor, 0.4, heightFactor * 0.85, 0.3] }
                        }
                        transition={{
                          duration: 0.75 + idx * 0.12,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                        style={{ transformOrigin: 'bottom' }}
                        className="w-[3px] h-full rounded-full bg-[#E6C79C]"
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Reading Mode & Audio Controls */}
          <div className="p-4 space-y-3 bg-[#1A0812] border-t border-[#E6C79C]/18">
            <p className="text-xs text-[#DFC8D4] leading-relaxed">
              {resolvedLetter.hasAuthenticContent
                ? `Choose how you'd like to experience this letter — read quietly at your own pace, or let ${character.name} read it aloud.`
                : `Once ${character.name}'s message is saved in your keepsake archive, you can read it quietly or listen aloud right here.`}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
              {!isNarratingOrPaused ? (
                <button
                  type="button"
                  onClick={narration.start}
                  disabled={!narration.canNarrate}
                  className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#E6C79C] text-[#1A0812] hover:bg-[#F3DAB5] disabled:opacity-45 disabled:cursor-not-allowed transition-colors text-xs tracking-[0.15em] uppercase font-semibold whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF2E5]"
                >
                  <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {narration.status === 'finished'
                      ? `Let ${shortName} Read It Again`
                      : `Let ${shortName} Read It to Me`}
                  </span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={narration.isSpeaking ? narration.pause : narration.resume}
                    className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-[#E6C79C] text-[#1A0812] hover:bg-[#F3DAB5] transition-colors text-xs tracking-[0.15em] uppercase font-semibold whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF2E5]"
                  >
                    {narration.isSpeaking ? (
                      <>
                        <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Resume</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={narration.restart}
                    aria-label="Read again from the beginning"
                    title="Replay from beginning"
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-3 rounded-xl border border-[#E6C79C]/35 text-[#F6E2C5] hover:bg-[#E6C79C]/12 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C79C]"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={narration.stop}
                    aria-label="Stop reading aloud and switch to silent reading"
                    title="Stop voice reading"
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-3 rounded-xl border border-[#F2B8C6]/30 text-[#F2B8C6] hover:bg-[#F2B8C6]/12 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8C6]"
                  >
                    <Square className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}

              {isNarratingOrPaused ? (
                <button
                  type="button"
                  onClick={narration.stop}
                  className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-[#F2B8C6]/28 text-[#F2D9E1] hover:bg-[#F2B8C6]/10 transition-colors text-xs tracking-[0.14em] uppercase whitespace-nowrap"
                >
                  <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Read the Letter Silently</span>
                </button>
              ) : (
                <div className="min-h-[40px] px-3 py-2 rounded-xl border border-white/10 bg-white/[0.03] flex items-center justify-center gap-2 text-xs text-[#E7D4DC]">
                  <BookOpen className="w-3.5 h-3.5 text-[#F2B8C6] shrink-0" aria-hidden="true" />
                  <span>Read the Letter · Silent mode</span>
                </div>
              )}
            </div>

            {narration.canNarrate && (
              <div className="pt-2 border-t border-white/10 space-y-2.5">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => narration.setVolume(narration.volume > 0 ? 0 : 0.92)}
                    aria-label={
                      narration.volume === 0 ? 'Unmute voice volume' : 'Mute voice volume'
                    }
                    className="text-[#E6C79C] hover:text-[#FAF2E5] transition-colors"
                  >
                    {narration.volume === 0 ? (
                      <VolumeX className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                  <label htmlFor={volumeInputId} className="sr-only">
                    Voice reading volume
                  </label>
                  <input
                    id={volumeInputId}
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={narration.volume}
                    onChange={(e) => narration.setVolume(Number(e.target.value))}
                    className="flex-1 accent-[#E6C79C] h-1.5 cursor-pointer"
                  />
                  <span className="text-[11px] text-[#CDB7C4] tabular-nums w-8 text-right">
                    {Math.round(narration.volume * 100)}%
                  </span>
                </div>

                {narration.progressPercent > 0 && (
                  <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#F2B8C6] to-[#E6C79C] transition-all duration-300"
                      style={{ width: `${narration.progressPercent}%` }}
                    />
                  </div>
                )}
              </div>
            )}

            {narration.noticeText && (
              <p className="text-xs text-[#F2C5D0] leading-relaxed">{narration.noticeText}</p>
            )}

            {character.narrationLanguageNote && (
              <p className="text-[11px] text-[#CBB5C3]/85 leading-relaxed">
                {character.narrationLanguageNote}
              </p>
            )}

            {/* Quick Always-Visible Stop & Close Control */}
            <div className="pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={onFinishReading}
                className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-[#E6C79C]/30 text-[#F4E1C5] hover:bg-[#E6C79C]/10 transition-colors text-xs tracking-[0.14em] uppercase whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C79C]"
              >
                <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{isNarratingOrPaused ? 'Stop & Close Letter' : 'Close & Return'}</span>
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Right Column: Cream Parchment Letter Panel (100% Verbatim Text) */}
      <article
        aria-labelledby={titleId}
        className="lg:col-span-8 relative rounded-[24px] border border-[#D8B998]/65 bg-[#FAF1E4] text-[#2A1520] shadow-[0_28px_72px_-20px_rgba(8,2,7,0.85)] overflow-hidden"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 85% 45% at 50% 0%, rgba(242, 184, 198, 0.22) 0%, transparent 65%), linear-gradient(180deg, #FCF5EA 0%, #F7EBDA 55%, #F2E2CC 100%)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 sm:inset-4 rounded-[16px] border border-[#7E243B]/18"
        />

        <div className="relative z-10 px-6 py-8 sm:px-11 sm:py-11 space-y-6">
          {/* Letter Header with Painted Wax-Sealed Envelope Crest */}
          <header className="pb-6 border-b border-[#7E243B]/18 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-[11px] tracking-[0.22em] uppercase text-[#8A3249] font-semibold tabular-nums">
                Birthday Letter · {orderPadded} of {ALL_BIRTHDAY_ROSTER_SLOTS.length}
              </p>
              <h3
                id={titleId}
                className="font-display text-3xl sm:text-4xl text-[#2A121D] leading-tight"
              >
                {resolvedLetter.title}
              </h3>
              <p className="font-display italic text-lg sm:text-xl text-[#6F3849]">
                {resolvedLetter.subtitle}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0 self-start sm:self-center">
              {character.stationeryMotif === 'oggy_playful' && (
                <div
                  aria-hidden="true"
                  className="flex flex-col items-center gap-1.5 text-[#7E243B]/60"
                >
                  {/* Delicate hand-drawn star & football stationery doodle */}
                  <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 3.5l2.7 6.2 6.8.7-5.1 4.5 1.5 6.6L14 18l-5.9 3.5 1.5-6.6-5.1-4.5 6.8-.7L14 3.5z" />
                  </svg>
                  <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="14" cy="14" r="10" />
                    <polygon points="14,9.2 18.2,12.2 16.6,17.2 11.4,17.2 9.8,12.2" />
                    <path d="M14 4v5.2M18.2 12.2l4.8-1.6M16.6 17.2l2.6 4.4M11.4 17.2l-2.6 4.4M9.8 12.2L5 10.6" />
                  </svg>
                </div>
              )}

              {(character.stationeryMotif === 'yusra_floral' ||
                character.stationeryMotif === 'deekshith_floral' ||
                character.stationeryMotif === 'ramya_peony' ||
                character.stationeryMotif === 'sowjanya_peony') && (
                <div
                  aria-hidden="true"
                  className="flex items-center justify-center text-[#9E3A58]/70"
                >
                  {/* Delicate blush-pink botanical floral illustration for parchment letter header */}
                  <svg viewBox="0 0 44 44" className="w-10 h-10" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="22" cy="20" r="6.5" fill="#F2B8C6" fillOpacity="0.45" />
                    <path d="M22 10.5c3.2-3.4 9-1.2 8.2 3.6 4.2 1.2 4.6 7.4.4 9.2 1.4 4.2-3.4 7.8-7.4 5.2-2.6 3.6-8.6 2.6-9.2-2-4.4-.6-5.4-6.8-1.4-9.2-1.8-4.2 2.8-8.2 6.8-5.8.6-.4 1.6-.8 2.6-1z" fill="#F2B8C6" fillOpacity="0.24" />
                    <path d="M19.5 18.5c1.5-1.5 3.8-1.2 4.6.6.8 1.8-.4 3.8-2.4 4-1.8.2-3.4-1.2-3.1-3" />
                    <path d="M22 29v10" />
                    <path d="M22 34c-3.5-1.2-6-3.2-7-5.8 3.2.4 5.6 1.8 7 4" fill="#A96679" fillOpacity="0.18" />
                    <path d="M22 35.5c3.2-1.4 5.6-3.4 6.5-5.6-3 .4-5.2 1.8-6.5 3.8" fill="#A96679" fillOpacity="0.18" />
                  </svg>
                </div>
              )}

              {character.stationeryMotif === 'sheersh_cricket' && (
                <div
                  aria-hidden="true"
                  className="flex flex-col items-center gap-1 text-[#7E243B]/65"
                >
                  {/* Subtle hand-drawn cricket bat & ball ink doodle for Sheersh's playful elder-brother letter */}
                  <svg
                    viewBox="0 0 40 40"
                    className="w-9 h-9"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M27.5 6.5l5 5-3.2 3.2-5-5 3.2-3.2z" />
                    <path d="M24.8 11.2L10.5 25.5c-1.4 1.4-1.6 3.5-.3 4.8l1.5 1.5c1.3 1.3 3.4 1.1 4.8-.3l14.3-14.3" />
                    <path d="M21 15l4 4" />
                    <circle cx="30.5" cy="29.5" r="5" fill="#F2B8C6" fillOpacity="0.28" />
                    <path d="M27 27.5c2 1.2 4.8 1.2 7 0" />
                    <path d="M27 31.5c2-1.2 4.8-1.2 7 0" />
                  </svg>
                </div>
              )}

              <img
                src={salonAssets.waxEnvelope}
                alt="Burgundy wax-sealed parchment envelope"
                referrerPolicy="no-referrer"
                className="w-20 h-auto sm:w-24 object-contain drop-shadow-[0_6px_12px_rgba(58,18,28,0.22)] shrink-0"
                draggable={false}
              />
            </div>
          </header>

          {/* Scrollable Verbatim Letter Body */}
          <div className="max-h-[58vh] lg:max-h-[62vh] overflow-y-auto pr-2 sm:pr-4 space-y-4 sm:space-y-5 text-[15.5px] sm:text-[17px] leading-[1.82] text-[#311A24] selection:bg-[#F2B8C6]/50">
            {resolvedLetter.paragraphs.map((para) => {
              const paraSentences = sentencesByParagraph.get(para.id) ?? [];

              if (para.tone === 'empty_notice') {
                return (
                  <div
                    key={para.id}
                    className="py-6 space-y-5 text-[#4A2535]"
                  >
                    <p className="font-display italic text-xl sm:text-2xl text-[#3E1C2A] leading-relaxed">
                      {para.lines[0]}
                    </p>
                    <p className="text-sm text-[#6B3A4B] leading-relaxed">
                      We keep every friend&apos;s words strictly untouched and never substitute
                      placeholder messages. You can view or add {character.name}&apos;s keepsake
                      note directly on her dedicated archive page.
                    </p>
                    <div>
                      <Link
                        to={resolvedLetter.contributorSlugPath}
                        className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#7E243B]/35 text-[#5D1A30] hover:bg-[#7E243B]/8 transition-colors text-xs tracking-[0.16em] uppercase font-semibold whitespace-nowrap"
                      >
                        <span>Open {character.name}&apos;s Archive Page</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                );
              }

              if (para.tone === 'section_label') {
                return (
                  <p
                    key={para.id}
                    className="pt-3 text-[11px] tracking-[0.2em] uppercase text-[#8A3249] font-semibold"
                  >
                    {para.lines[0]}
                  </p>
                );
              }

              if (para.tone === 'salutation') {
                const s = paraSentences[0];
                const isActive = s && narration.activeSentenceIndex === s.index;
                return (
                  <p key={para.id} className="font-display text-2xl text-[#2A121D] pt-1">
                    <span
                      ref={isActive ? bindActiveRef : undefined}
                      className={
                        isActive
                          ? 'bg-[#E6C79C]/55 text-[#1F0C14] rounded px-1 -mx-1 transition-colors duration-300'
                          : 'transition-colors duration-300'
                      }
                    >
                      {para.lines[0]}
                    </span>
                  </p>
                );
              }

              if (para.tone === 'emphasis') {
                const s = paraSentences[0];
                const isActive = s && narration.activeSentenceIndex === s.index;
                return (
                  <p
                    key={para.id}
                    className="font-display text-2xl sm:text-[26px] text-[#6E1A32] font-semibold py-1"
                  >
                    <strong
                      ref={isActive ? bindActiveRef : undefined}
                      className={
                        isActive
                          ? 'bg-[#E6C79C]/60 rounded px-1.5 -mx-1.5 transition-colors duration-300'
                          : 'transition-colors duration-300'
                      }
                    >
                      {para.lines[0]}
                    </strong>
                  </p>
                );
              }

              if (para.tone === 'signature') {
                const s = paraSentences[0];
                const isActive = s && narration.activeSentenceIndex === s.index;
                const hasLeadLine = para.lines.length >= 2 && Boolean(para.lines[0].trim());
                const signName = hasLeadLine ? para.lines[1] : para.lines[0];
                return (
                  <div
                    key={para.id}
                    ref={isActive ? bindActiveRef : undefined}
                    className={`pt-4 space-y-0.5 ${
                      isActive
                        ? 'bg-[#E6C79C]/45 rounded-lg px-2 py-1 -mx-2 transition-colors duration-300'
                        : ''
                    }`}
                  >
                    {hasLeadLine && (
                      <p className="font-display italic text-xl text-[#5E2A3A]">{para.lines[0]}</p>
                    )}
                    <p className="font-display text-3xl font-bold text-[#2A121D]">{signName}</p>
                  </div>
                );
              }

              if (para.tone === 'ps') {
                const isParaActive = paraSentences.some(
                  (s) => narration.activeSentenceIndex === s.index
                );
                return (
                  <p
                    key={para.id}
                    className="pt-4 mt-2 border-t border-[#7E243B]/15 italic text-[15px] sm:text-base text-[#592E3D]"
                  >
                    {paraSentences.length > 0
                      ? paraSentences.map((s, idx) => {
                          const isActive = narration.activeSentenceIndex === s.index;
                          return (
                            <span
                              key={s.index}
                              ref={isActive ? bindActiveRef : undefined}
                              className={
                                isActive
                                  ? 'bg-[#E6C79C]/55 text-[#220E16] rounded px-1 -mx-0.5 transition-colors duration-300'
                                  : isParaActive
                                  ? 'text-[#4B2231]'
                                  : ''
                              }
                            >
                              {idx > 0 ? ' ' : ''}
                              {s.text}
                            </span>
                          );
                        })
                      : para.lines.join(' ')}
                  </p>
                );
              }

              return (
                <p key={para.id} className="whitespace-pre-line">
                  {paraSentences.length > 0
                    ? paraSentences.map((s, idx) => {
                        const isActive = narration.activeSentenceIndex === s.index;
                        return (
                          <span
                            key={s.index}
                            ref={isActive ? bindActiveRef : undefined}
                            className={
                              isActive
                                ? 'bg-[#E6C79C]/55 text-[#1E0B14] rounded px-1 -mx-0.5 transition-colors duration-300'
                                : 'transition-colors duration-300'
                            }
                          >
                            {idx > 0 ? ' ' : ''}
                            {s.text}
                          </span>
                        );
                      })
                    : para.lines.join(' ')}
                </p>
              );
            })}
          </div>

          <footer className="pt-6 border-t border-[#7E243B]/18 flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs tracking-[0.16em] uppercase text-[#7E3C50]">
              {resolvedLetter.attributionLabel}
            </span>

            <button
              type="button"
              onClick={onFinishReading}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#4C1427] text-[#FAF2E5] hover:bg-[#661D36] transition-colors text-xs tracking-[0.16em] uppercase font-semibold whitespace-nowrap shadow-[0_12px_28px_-10px_rgba(76,20,39,0.65)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4C1427] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF1E4]"
            >
              <span>Fold Letter &amp; Return</span>
            </button>
          </footer>
        </div>
      </article>
    </motion.div>
  );
}
