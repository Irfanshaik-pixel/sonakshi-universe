import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowDown, ArrowLeft } from 'lucide-react';
import {
  computeBirthday2027Countdown,
  type BirthdayCountdownSnapshot,
} from '../../data/birthdayPhotoArchive';
import { BloomingPeonySvg } from '../opening/FloralSvgArtwork';
import { CarnationSvg, RanunculusSvg } from '../chapters/ChapterArtwork';
import { GlowingStarSvg } from '../storybook/StorybookArtwork';

const DECORATIVE_STARS = [
  { top: '12%', left: '8%', size: 12, color: '#F2B8C6', dur: '4.4s', delay: '0.2s' },
  { top: '22%', left: '88%', size: 14, color: '#B8D8EE', dur: '5.1s', delay: '1.1s' },
  { top: '66%', left: '6%', size: 10, color: '#E6C79C', dur: '4.8s', delay: '0.8s' },
  { top: '74%', left: '92%', size: 11, color: '#CBB6E8', dur: '5.6s', delay: '1.7s' },
  { top: '34%', left: '16%', size: 9, color: '#E6C79C', dur: '4.2s', delay: '2.1s' },
  { top: '30%', left: '80%', size: 10, color: '#F2B8C6', dur: '4.9s', delay: '0.5s' },
];

const FLOATING_MOTES = [
  { top: '26%', left: '22%', color: '#F2B8C6', dur: '7.2s', delay: '0s' },
  { top: '48%', left: '78%', color: '#B8D8EE', dur: '8.4s', delay: '1.4s' },
  { top: '62%', left: '28%', color: '#CBB6E8', dur: '7.8s', delay: '2.2s' },
  { top: '18%', left: '68%', color: '#E6C79C', dur: '6.9s', delay: '0.9s' },
];

const QUICK_JUMP_LINKS = [
  { href: '#birthday-film', label: 'Birthday Film' },
  { href: '#photo-archive', label: 'Photo Archive' },
  { href: '#birthday-corridor', label: 'Character Letters' },
  { href: '#keepsake-shelf', label: 'Little Favourites' },
] as const;

interface BirthdayOpeningCountdownProps {
  photoCount: number;
  letterCount: number;
}

export function BirthdayOpeningCountdown({
  photoCount,
  letterCount,
}: BirthdayOpeningCountdownProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const [countdown, setCountdown] = useState<BirthdayCountdownSnapshot>(() =>
    computeBirthday2027Countdown()
  );

  useEffect(() => {
    const syncNow = () => setCountdown(computeBirthday2027Countdown());

    syncNow();
    const intervalId = window.setInterval(syncNow, 1000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncNow();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', syncNow);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', syncNow);
    };
  }, []);

  const units = [
    { key: 'days', label: 'Days', value: String(countdown.days), accent: '#F2B8C6' },
    {
      key: 'hours',
      label: 'Hours',
      value: String(countdown.hours).padStart(2, '0'),
      accent: '#CBB6E8',
    },
    {
      key: 'minutes',
      label: 'Minutes',
      value: String(countdown.minutes).padStart(2, '0'),
      accent: '#B8D8EE',
    },
    {
      key: 'seconds',
      label: 'Seconds',
      value: String(countdown.seconds).padStart(2, '0'),
      accent: '#E6C79C',
    },
  ];

  const handleJump = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    const id = href.slice(1);
    const el = document.getElementById(id);
    if (el) {
      e.preventDefault();
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="birthday-countdown"
      data-pet-section="birthday-countdown"
      aria-labelledby="birthday-celebration-heading"
      className="relative pt-8 sm:pt-12 pb-16 sm:pb-24 overflow-hidden"
    >
      {/* Soft Pastel Atmospheric Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-[8%] w-72 sm:w-[28rem] h-72 sm:h-[28rem] rounded-full blur-3xl opacity-25"
        style={{ background: 'radial-gradient(circle, #F2B8C6 0%, transparent 72%)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-12 right-[6%] w-72 sm:w-[26rem] h-72 sm:h-[26rem] rounded-full blur-3xl opacity-22"
        style={{ background: 'radial-gradient(circle, #B8D8EE 0%, transparent 72%)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-[30rem] h-56 rounded-full blur-3xl opacity-18"
        style={{ background: 'radial-gradient(circle, #CBB6E8 0%, transparent 74%)' }}
      />

      {/* Restrained Decorative Stars & Floating Motes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {DECORATIVE_STARS.map((star, idx) => (
          <span
            key={idx}
            className={`absolute ${reducedMotion ? 'opacity-50' : 'animate-star-twinkle'}`}
            style={{
              top: star.top,
              left: star.left,
              ['--twinkle-dur' as string]: star.dur,
              ['--twinkle-delay' as string]: star.delay,
            }}
          >
            <GlowingStarSvg size={star.size} color={star.color} />
          </span>
        ))}
        {!reducedMotion &&
          FLOATING_MOTES.map((mote, idx) => (
            <span
              key={idx}
              className="absolute w-1.5 h-1.5 rounded-full animate-firefly opacity-60"
              style={{
                top: mote.top,
                left: mote.left,
                backgroundColor: mote.color,
                boxShadow: `0 0 12px ${mote.color}`,
                ['--ff-dur' as string]: mote.dur,
                ['--ff-delay' as string]: mote.delay,
              }}
            />
          ))}
      </div>

      <div className="max-w-5xl mx-auto px-5 sm:px-8 relative z-10 space-y-10 sm:space-y-12">
        {/* Clean Unboxed Top Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/chapters"
            data-pet-context="navigation"
            data-pet-target="back-to-universe"
            className="inline-flex items-center gap-2 text-xs tracking-[0.18em] uppercase text-[#F2B8C6] hover:text-[#FAF2E5] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Universe</span>
          </Link>

          <p className="text-xs text-[#D3C7E0]/85 flex flex-wrap items-center gap-2">
            <span>Section 03</span>
            <span aria-hidden="true">·</span>
            <span>Things We Hold Dear</span>
            <span aria-hidden="true">·</span>
            <span>Birthday Celebration</span>
          </p>
        </div>

        {/* Central Celebration Hero & Peony Crest */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="text-center space-y-5 max-w-3xl mx-auto"
        >
          {/* Peony Botanical Emblem */}
          <div
            aria-hidden="true"
            className="flex items-center justify-center gap-3 sm:gap-4"
          >
            <motion.div
              animate={reducedMotion ? undefined : { rotate: [-2, 2, -2] }}
              transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
            >
              <CarnationSvg tone="powder" size={44} />
            </motion.div>
            <motion.div
              animate={reducedMotion ? undefined : { scale: [1, 1.03, 1] }}
              transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <BloomingPeonySvg tone="blush" size={68} animateBloom={!reducedMotion} />
            </motion.div>
            <motion.div
              animate={reducedMotion ? undefined : { rotate: [2, -2, 2] }}
              transition={{ duration: 8.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <RanunculusSvg tone="lilac" size={44} />
            </motion.div>
          </div>

          <p className="text-xs sm:text-[13px] tracking-[0.26em] uppercase text-[#F2B8C6] font-medium">
            The World Gets To Celebrate You Again
          </p>

          <h1
            id="birthday-celebration-heading"
            className="font-display text-5xl sm:text-6xl lg:text-7xl text-[#F7F1EB] leading-[1.04] tracking-tight text-balance"
          >
            Things We Hold Dear
          </h1>

          <div className="flex items-center justify-center gap-3 sm:gap-4 pt-1">
            <span aria-hidden="true" className="h-px w-10 sm:w-16 bg-gradient-to-r from-transparent to-[#E6C79C]/55" />
            <p className="font-display text-2xl sm:text-3xl tracking-[0.22em] text-[#E6C79C] tabular-nums">
              06 · 12 · 2027
            </p>
            <span aria-hidden="true" className="h-px w-10 sm:w-16 bg-gradient-to-l from-transparent to-[#E6C79C]/55" />
          </div>

          <p className="text-sm sm:text-base text-[#D4C8E0] leading-relaxed max-w-2xl mx-auto">
            A quiet place built for your birthday — holding your film, the photographs we keep,
            and every letter written for you by the people who love you.
          </p>
        </motion.div>

        {/* Real-Time IST Countdown Stage */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="relative rounded-[28px] border border-[#F2B8C6]/22 bg-[#1A122C]/78 backdrop-blur-sm p-6 sm:p-9 lg:p-10 shadow-[0_28px_72px_-32px_rgba(0,0,0,0.8)]"
        >
          {/* Hairline pastel top highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#F2B8C6]/50 to-transparent"
          />

          {countdown.phase === 'celebration' ? (
            <div className="py-6 text-center space-y-4 max-w-2xl mx-auto">
              <p className="text-xs tracking-[0.24em] uppercase text-[#E6C79C]">
                6 December 2027 · India Standard Time
              </p>
              <h2 className="font-display text-4xl sm:text-5xl text-[#F7F1EB] leading-tight text-balance">
                Today Is Your Day — Happy Birthday, Sonakshi.
              </h2>
              <p className="font-display italic text-xl sm:text-2xl text-[#F2B8C6]">
                Every photograph, film frame and letter on this page is waiting for you.
              </p>
            </div>
          ) : countdown.phase === 'after' ? (
            <div className="py-6 text-center space-y-3 max-w-2xl mx-auto">
              <p className="text-xs tracking-[0.22em] uppercase text-[#E6C79C]">
                6 December 2027 · Preserved Forever
              </p>
              <h2 className="font-display text-3xl sm:text-5xl text-[#F7F1EB] leading-tight">
                Happy Birthday, Sonakshi
              </h2>
              <p className="text-sm sm:text-base text-[#D4C8E0] leading-relaxed">
                {countdown.daysSinceCelebration === 1
                  ? 'One day past 6 December 2027 — every film, photograph and letter stays right here whenever you wish to revisit them.'
                  : `${countdown.daysSinceCelebration} days since 6 December 2027 — every film, photograph and letter stays right here whenever you wish to revisit them.`}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div
                role="timer"
                aria-live="off"
                aria-label={`${countdown.days} days, ${countdown.hours} hours, ${countdown.minutes} minutes, ${countdown.seconds} seconds until 6 December 2027 in India`}
                className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-5"
              >
                {units.map((unit) => (
                  <div
                    key={unit.key}
                    className="relative rounded-2xl border border-white/10 bg-[#130C22]/85 px-4 py-5 sm:py-7 text-center overflow-hidden"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-6 top-0 h-px opacity-55"
                      style={{
                        background: `linear-gradient(90deg, transparent, ${unit.accent}, transparent)`,
                      }}
                    />

                    <div className="h-12 sm:h-16 md:h-[4.5rem] flex items-center justify-center overflow-hidden">
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span
                          key={unit.value}
                          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
                          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                          className="font-display text-4xl sm:text-5xl md:text-6xl text-[#F7F1EB] tabular-nums leading-none"
                        >
                          {unit.value}
                        </motion.span>
                      </AnimatePresence>
                    </div>

                    <p
                      className="text-[11px] sm:text-xs tracking-[0.2em] uppercase mt-2.5"
                      style={{ color: unit.accent }}
                    >
                      {unit.label}
                    </p>
                  </div>
                ))}
              </div>

              {/* Quiet Unboxed Timezone & Archive Summary Line */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-2 border-t border-white/8 text-xs text-[#C8BCD8]">
                <p className="tabular-nums">
                  Counting down to 6 December 2027 · 00:00 Asia/Kolkata (IST)
                </p>
                <p className="tabular-nums text-[#E6C79C]/90">
                  {photoCount} Photographs · {letterCount} Character Letters
                </p>
              </div>
            </div>
          )}
        </motion.div>

        {/* Clean Single-Line Quick Navigation Bar */}
        <nav
          aria-label="Birthday celebration sections"
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 pt-1"
        >
          {QUICK_JUMP_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleJump(e, item.href)}
              className="group inline-flex items-center gap-1.5 py-2 text-xs sm:text-sm text-[#D8CDE6] hover:text-[#F7F1EB] border-b border-transparent hover:border-[#F2B8C6]/65 transition-colors whitespace-nowrap shrink-0"
            >
              <span>{item.label}</span>
              <ArrowDown
                className="w-3.5 h-3.5 text-[#F2B8C6]/75 group-hover:translate-y-0.5 transition-transform"
                aria-hidden="true"
              />
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}
