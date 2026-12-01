import { useEffect, useState } from 'react';

interface IstCountdownState {
  phase: 'before' | 'birthday-day' | 'after';
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  daysSinceCelebration: number;
}

// December 6, 2026 00:00:00 IST (UTC+05:30)
const DEC_6_2026_IST_START_MS = Date.parse('2026-12-06T00:00:00+05:30');
const DEC_6_2026_IST_END_MS = Date.parse('2026-12-07T00:00:00+05:30');

function getIstBirthdayState(): IstCountdownState {
  const nowMs = Date.now();

  if (nowMs >= DEC_6_2026_IST_START_MS && nowMs < DEC_6_2026_IST_END_MS) {
    return {
      phase: 'birthday-day',
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      daysSinceCelebration: 0,
    };
  }

  if (nowMs >= DEC_6_2026_IST_END_MS) {
    const elapsedDays = Math.max(
      1,
      Math.floor((nowMs - DEC_6_2026_IST_START_MS) / (1000 * 60 * 60 * 24))
    );
    return {
      phase: 'after',
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      daysSinceCelebration: elapsedDays,
    };
  }

  const diff = Math.max(0, DEC_6_2026_IST_START_MS - nowMs);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return {
    phase: 'before',
    days,
    hours,
    minutes,
    seconds,
    daysSinceCelebration: 0,
  };
}

export function CountdownDigits({ compact = false }: { compact?: boolean }) {
  const [state, setState] = useState<IstCountdownState>(() => getIstBirthdayState());

  useEffect(() => {
    const id = window.setInterval(() => {
      setState(getIstBirthdayState());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  if (state.phase === 'birthday-day') {
    return (
      <div className="py-5 px-4 rounded-2xl border border-[#E6C79C]/35 bg-[#1E122B]/80">
        <p className="text-[11px] tracking-[0.22em] uppercase text-[#E6C79C] mb-2">
          December 6, 2026 · IST
        </p>
        <p className="font-display text-3xl sm:text-4xl text-[#F7F1EB]">
          Today is December 6 — Happy Birthday, Sonakshi.
        </p>
      </div>
    );
  }

  if (state.phase === 'after') {
    return (
      <div className="py-5 px-6 rounded-2xl border border-[#E6C79C]/30 bg-[#1E122B]/80 max-w-xl mx-auto">
        <p className="text-[11px] tracking-[0.22em] uppercase text-[#E6C79C] mb-2">
          December 6, 2026
        </p>
        <p className="font-display text-2xl sm:text-3xl text-[#F7F1EB]">
          Happy Belated Birthday, Sonakshi
        </p>
        <p className="text-xs sm:text-sm text-[#C4B7CE] mt-2 leading-relaxed">
          {state.daysSinceCelebration === 1
            ? 'One day after December 6 — everything people left for you here stays right where it is.'
            : `${state.daysSinceCelebration} days since December 6, 2026 — everything people left for you here stays right where it is.`}
        </p>
      </div>
    );
  }

  const units = [
    { label: 'Days', value: state.days },
    { label: 'Hours', value: state.hours },
    { label: 'Minutes', value: state.minutes },
    { label: 'Seconds', value: state.seconds },
  ];

  return (
    <div className="space-y-3">
      <div className={`grid grid-cols-4 ${compact ? 'gap-2.5' : 'gap-3 sm:gap-6'}`}>
        {units.map((unit) => (
          <div
            key={unit.label}
            className={`${
              compact
                ? 'bg-[#140B1E]/85 border border-[#E6C79C]/18 rounded-xl py-3 px-2 text-center'
                : 'bg-[#1B1026]/90 border border-[#E6C79C]/22 rounded-2xl py-5 sm:py-6 px-2 sm:px-5 text-center'
            }`}
          >
            <p
              className={`font-display tabular-nums text-[#F7F1EB] ${
                compact ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-5xl md:text-6xl'
              }`}
            >
              {String(unit.value).padStart(2, '0')}
            </p>
            <p className="text-[10px] sm:text-xs tracking-[0.16em] uppercase text-[#C4B7CE] mt-1.5">
              {unit.label}
            </p>
          </div>
        ))}
      </div>
      <p className="text-[11px] tracking-[0.16em] uppercase text-[#E6C79C]/80">
        Countdown to December 6, 2026 · Indian Standard Time (IST)
      </p>
    </div>
  );
}
