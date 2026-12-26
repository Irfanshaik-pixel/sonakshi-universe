// =============================================================================
// REAL-TIME BIRTHDAY COUNTDOWN ENGINE — 6 DECEMBER 2027 (Asia/Kolkata / IST)
// =============================================================================

export const TARGET_BIRTHDAY_ISO_IST = '2027-12-06T00:00:00+05:30';
export const TARGET_BIRTHDAY_END_ISO_IST = '2027-12-07T00:00:00+05:30';
export const TARGET_BIRTHDAY_MS = Date.parse(TARGET_BIRTHDAY_ISO_IST);
export const TARGET_BIRTHDAY_END_MS = Date.parse(TARGET_BIRTHDAY_END_ISO_IST);
export const TARGET_BIRTHDAY_TIMEZONE = 'Asia/Kolkata';

export type BirthdayCountdownPhase = 'countdown' | 'celebration' | 'after';

export interface BirthdayCountdownSnapshot {
  phase: BirthdayCountdownPhase;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalRemainingMs: number;
  daysSinceCelebration: number;
  istClockLabel: string;
}

const istClockFormatter =
  typeof Intl !== 'undefined'
    ? new Intl.DateTimeFormat('en-IN', {
        timeZone: TARGET_BIRTHDAY_TIMEZONE,
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })
    : null;

/**
 * Pure IST birthday countdown calculation targeting 2027-12-06 00:00:00 Asia/Kolkata.
 * Guaranteed never to return negative numbers in any timezone or clock state.
 */
export function computeBirthday2027Countdown(nowMs: number = Date.now()): BirthdayCountdownSnapshot {
  const safeNow = Number.isFinite(nowMs) ? nowMs : Date.now();
  const istClockLabel = istClockFormatter ? istClockFormatter.format(new Date(safeNow)) : '';

  if (safeNow >= TARGET_BIRTHDAY_MS && safeNow < TARGET_BIRTHDAY_END_MS) {
    return {
      phase: 'celebration',
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalRemainingMs: 0,
      daysSinceCelebration: 0,
      istClockLabel,
    };
  }

  if (safeNow >= TARGET_BIRTHDAY_END_MS) {
    const elapsedDays = Math.max(
      1,
      Math.floor((safeNow - TARGET_BIRTHDAY_MS) / (1000 * 60 * 60 * 24))
    );
    return {
      phase: 'after',
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalRemainingMs: 0,
      daysSinceCelebration: elapsedDays,
      istClockLabel,
    };
  }

  const diffMs = Math.max(0, TARGET_BIRTHDAY_MS - safeNow);
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    phase: 'countdown',
    days,
    hours,
    minutes,
    seconds,
    totalRemainingMs: diffMs,
    daysSinceCelebration: 0,
    istClockLabel,
  };
}

export {
  BIRTHDAY_VIDEO_CONFIG,
  BIRTHDAY_YOUTUBE_URL,
  birthdayPhotoCollection,
  extractYouTubeVideoId,
  resolveBirthdayYouTubeVideo,
  type BirthdayPhotoEntry,
  type ParsedYouTubeVideo,
  type ParsedYouTubeVideoValid,
} from './birthdayMediaConfig';
