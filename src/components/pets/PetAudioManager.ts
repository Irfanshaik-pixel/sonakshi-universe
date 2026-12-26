import type { PetId } from './petTypes';

export type PetSoundKind = 'meow' | 'purr' | 'chirp' | 'trill' | 'paw';

/**
 * Subtle, organic Web Audio API feline sound synthesizer.
 * - Silent by default until explicitly enabled by the reader.
 * - Never overlaps active video playback or the website soundtrack.
 * - Distinct vocal registers for Zara (higher, bright female tone) and Ash (deeper, velvety Persian tone).
 */
class PetAudioEngine {
  private ctx: AudioContext | null = null;
  private lastPlayedAt = 0;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public play(
    petId: PetId,
    kind: PetSoundKind,
    gates: {
      soundEnabled: boolean;
      videoPlaying: boolean;
      soundtrackPlaying: boolean;
    }
  ): void {
    // Strictly honor mute default, video silence, and non-overlap with the website soundtrack
    if (!gates.soundEnabled || gates.videoPlaying || gates.soundtrackPlaying) {
      return;
    }

    const nowMs = Date.now();
    const minGap = kind === 'paw' ? 420 : 650;
    if (nowMs - this.lastPlayedAt < minGap) return;
    this.lastPlayedAt = nowMs;

    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const isZara = petId === 'zara';

    if (kind === 'meow') {
      this.synthMeow(ctx, now, isZara);
    } else if (kind === 'chirp') {
      this.synthChirp(ctx, now, isZara);
    } else if (kind === 'trill') {
      this.synthTrill(ctx, now, isZara);
    } else if (kind === 'purr') {
      this.synthPurr(ctx, now, isZara);
    } else if (kind === 'paw') {
      this.synthPawStep(ctx, now);
    }
  }

  private synthMeow(ctx: AudioContext, now: number, isZara: boolean): void {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    const base = isZara ? 590 : 340;
    const peak = isZara ? 810 : 455;
    const end = isZara ? 480 : 285;
    const dur = isZara ? 0.36 : 0.44;

    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(peak, now + dur * 0.38);
    osc.frequency.exponentialRampToValueAtTime(end, now + dur);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(isZara ? 1250 : 820, now);
    filter.Q.setValueAtTime(2.6, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.04);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + dur + 0.06);
  }

  private synthChirp(ctx: AudioContext, now: number, isZara: boolean): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const startF = isZara ? 640 : 420;
    const endF = isZara ? 1020 : 620;

    osc.frequency.setValueAtTime(startF, now);
    osc.frequency.exponentialRampToValueAtTime(endF, now + 0.14);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.065, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  private synthTrill(ctx: AudioContext, now: number, isZara: boolean): void {
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    const startF = isZara ? 520 : 330;
    const endF = isZara ? 760 : 480;

    osc.frequency.setValueAtTime(startF, now);
    osc.frequency.exponentialRampToValueAtTime(endF, now + 0.28);

    lfo.frequency.setValueAtTime(28, now);
    lfoGain.gain.setValueAtTime(isZara ? 26 : 18, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.34);
    lfo.stop(now + 0.34);
  }

  private synthPurr(ctx: AudioContext, now: number, isZara: boolean): void {
    const osc = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(isZara ? 30 : 25, now);

    mod.type = 'sine';
    mod.frequency.setValueAtTime(isZara ? 2.1 : 1.7, now);
    modGain.gain.setValueAtTime(0.022, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(145, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.14);
    gain.gain.setValueAtTime(0.042, now + 0.72);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);

    mod.connect(modGain);
    modGain.connect(gain.gain);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    mod.start(now);
    osc.stop(now + 1.1);
    mod.stop(now + 1.1);
  }

  private synthPawStep(ctx: AudioContext, now: number): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.045);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.018, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }
}

export const petAudioManager = new PetAudioEngine();
