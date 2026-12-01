/**
 * Self-contained Web Audio API Gothic Sound, Rain & Atmospheric Score Controller.
 * Strictly user-initiated: never autoplays sound before explicit user gesture.
 */

const AUDIO_PREF_KEY = 'secret_chamber_audio_pref_v1';

interface StoredAudioPref {
  sfxEnabled: boolean;
  rainEnabled: boolean;
}

function readAudioPref(): StoredAudioPref {
  if (typeof window === 'undefined') return { sfxEnabled: true, rainEnabled: false };
  try {
    const raw = window.localStorage.getItem(AUDIO_PREF_KEY);
    if (!raw) return { sfxEnabled: true, rainEnabled: false };
    const parsed = JSON.parse(raw) as Partial<StoredAudioPref>;
    return {
      sfxEnabled: typeof parsed.sfxEnabled === 'boolean' ? parsed.sfxEnabled : true,
      rainEnabled: typeof parsed.rainEnabled === 'boolean' ? parsed.rainEnabled : false,
    };
  } catch {
    return { sfxEnabled: true, rainEnabled: false };
  }
}

function writeAudioPref(pref: StoredAudioPref) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AUDIO_PREF_KEY, JSON.stringify(pref));
  } catch {
    // Ignore storage errors
  }
}

class SecretChamberAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientOscs: OscillatorNode[] = [];
  private ambientTimer: number | null = null;
  private rainSource: AudioBufferSourceNode | null = null;
  private rainGain: GainNode | null = null;

  private sfxEnabled: boolean;
  private ambientEnabled = false;
  private rainPreferred: boolean;
  private volume = 0.55;

  constructor() {
    const pref = readAudioPref();
    this.sfxEnabled = pref.sfxEnabled;
    this.rainPreferred = pref.rainEnabled;
  }

  private ensureContext(allowCreate: boolean): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx && !allowCreate) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended' && allowCreate) {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public isSfxEnabled(): boolean {
    return this.sfxEnabled;
  }

  public isAmbientEnabled(): boolean {
    return this.ambientEnabled;
  }

  public isRainPreferred(): boolean {
    return this.rainPreferred;
  }

  public getVolume(): number {
    return this.volume;
  }

  public setVolume(next: number) {
    this.volume = Math.max(0, Math.min(1, next));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.06);
    }
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
    writeAudioPref({ sfxEnabled: enabled, rainEnabled: this.rainPreferred });
  }

  public async toggleAmbient(): Promise<boolean> {
    if (this.ambientEnabled) {
      this.stopAmbient();
      return false;
    }
    const ctx = this.ensureContext(true);
    if (!ctx || !this.masterGain) return false;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    this.ambientEnabled = true;
    this.rainPreferred = true;
    writeAudioPref({ sfxEnabled: this.sfxEnabled, rainEnabled: true });
    this.startAmbientDrone(ctx);
    this.startRainBed(ctx);
    return true;
  }

  /** Resumes preferred rain/score softly after an explicit user click if previously opted in. */
  public async resumePreferredAtmosphereIfNeeded(): Promise<void> {
    if (!this.rainPreferred || this.ambientEnabled) return;
    const ctx = this.ensureContext(true);
    if (!ctx || !this.masterGain) return;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    this.ambientEnabled = true;
    this.startAmbientDrone(ctx);
    this.startRainBed(ctx);
  }

  private startRainBed(ctx: AudioContext) {
    if (!this.masterGain || this.rainSource) return;
    const duration = 3.0;
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    // Gentle pink-filtered rain noise
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.08;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 1150;
    band.Q.value = 0.55;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + 1.1);

    source.connect(band);
    band.connect(gain);
    gain.connect(this.masterGain);
    source.start(ctx.currentTime);

    this.rainSource = source;
    this.rainGain = gain;
  }

  private startAmbientDrone(ctx: AudioContext) {
    if (!this.masterGain) return;
    this.stopAmbientNodesOnly();

    const gain = ctx.createGain();
    gain.gain.value = 0.0001;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 460;
    filter.Q.value = 1.2;

    filter.connect(gain);
    gain.connect(this.masterGain);
    this.ambientGain = gain;

    const now = ctx.currentTime;
    gain.gain.exponentialRampToValueAtTime(0.11, now + 1.4);

    // D minor / antique chamber harmonic drone (D2, A2, F3)
    const freqs = [73.42, 110.0, 174.61];
    this.ambientOscs = freqs.map((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(idx === 1 ? -4 : idx === 2 ? 3 : 0, now);

      const g = ctx.createGain();
      g.gain.value = idx === 0 ? 0.35 : 0.22;
      osc.connect(g);
      g.connect(filter);
      osc.start(now);
      return osc;
    });

    this.ambientTimer = window.setInterval(() => {
      if (!this.ambientEnabled || !this.ctx || !this.masterGain) return;
      const notes = [293.66, 329.63, 349.23, 277.18];
      const note = notes[Math.floor(Math.random() * notes.length)];
      const t = this.ctx.currentTime;
      const chime = this.ctx.createOscillator();
      const chimeGain = this.ctx.createGain();
      chime.type = 'sine';
      chime.frequency.setValueAtTime(note, t);
      chimeGain.gain.setValueAtTime(0.0001, t);
      chimeGain.gain.exponentialRampToValueAtTime(0.04, t + 0.08);
      chimeGain.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
      chime.connect(chimeGain);
      chimeGain.connect(this.masterGain);
      chime.start(t);
      chime.stop(t + 2.9);
    }, 6500);
  }

  private stopAmbientNodesOnly() {
    if (this.ambientTimer !== null) {
      window.clearInterval(this.ambientTimer);
      this.ambientTimer = null;
    }
    for (const osc of this.ambientOscs) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already stopped oscillators
      }
    }
    this.ambientOscs = [];
    if (this.ambientGain && this.ctx) {
      try {
        this.ambientGain.disconnect();
      } catch {
        // Ignore
      }
      this.ambientGain = null;
    }
    if (this.rainSource) {
      try {
        this.rainSource.stop();
        this.rainSource.disconnect();
      } catch {
        // Ignore
      }
      this.rainSource = null;
    }
    if (this.rainGain) {
      try {
        this.rainGain.disconnect();
      } catch {
        // Ignore
      }
      this.rainGain = null;
    }
  }

  public stopAmbient() {
    this.ambientEnabled = false;
    this.rainPreferred = false;
    writeAudioPref({ sfxEnabled: this.sfxEnabled, rainEnabled: false });
    this.stopAmbientNodesOnly();
  }

  private createNoiseBuffer(ctx: AudioContext, durationSeconds: number): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * durationSeconds));
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  public playDoorOpening() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext(true);
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const latch = ctx.createOscillator();
    const latchGain = ctx.createGain();
    latch.type = 'triangle';
    latch.frequency.setValueAtTime(520, now);
    latch.frequency.exponentialRampToValueAtTime(190, now + 0.09);
    latchGain.gain.setValueAtTime(0.18, now);
    latchGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    latch.connect(latchGain);
    latchGain.connect(this.masterGain);
    latch.start(now);
    latch.stop(now + 0.12);

    const groan = ctx.createOscillator();
    const groanFilter = ctx.createBiquadFilter();
    const groanGain = ctx.createGain();
    groan.type = 'sawtooth';
    groan.frequency.setValueAtTime(92, now + 0.1);
    groan.frequency.linearRampToValueAtTime(64, now + 1.05);
    groanFilter.type = 'bandpass';
    groanFilter.frequency.value = 180;
    groanFilter.Q.value = 3.2;
    groanGain.gain.setValueAtTime(0.0001, now + 0.1);
    groanGain.gain.exponentialRampToValueAtTime(0.18, now + 0.28);
    groanGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
    groan.connect(groanFilter);
    groanFilter.connect(groanGain);
    groanGain.connect(this.masterGain);
    groan.start(now + 0.1);
    groan.stop(now + 1.2);

    [293.66, 440, 587.33].forEach((freq, idx) => {
      const bell = ctx.createOscillator();
      const bg = ctx.createGain();
      bell.type = 'sine';
      bell.frequency.setValueAtTime(freq, now + 0.35 + idx * 0.09);
      bg.gain.setValueAtTime(0.0001, now + 0.35 + idx * 0.09);
      bg.gain.exponentialRampToValueAtTime(0.09, now + 0.4 + idx * 0.09);
      bg.gain.exponentialRampToValueAtTime(0.0001, now + 1.9 + idx * 0.1);
      bell.connect(bg);
      bg.connect(this.masterGain!);
      bell.start(now + 0.35 + idx * 0.09);
      bell.stop(now + 2.0 + idx * 0.1);
    });
  }

  public playLockMechanism() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext(true);
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    [0, 0.08, 0.17].forEach((offset, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(280 - i * 45, now + offset);
      osc.frequency.exponentialRampToValueAtTime(95, now + offset + 0.05);
      gain.gain.setValueAtTime(0.09, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.06);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + offset);
      osc.stop(now + offset + 0.07);
    });
  }

  public playDrawerSlide() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext(true);
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.linearRampToValueAtTime(92, now + 0.22);
    filter.type = 'lowpass';
    filter.frequency.value = 340;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  public playWaxSealBreak() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext(true);
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, 0.12);
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1600;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.11);
  }

  public playErrorThud() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext(true);
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    [155, 118].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + i * 0.07);
      osc.frequency.exponentialRampToValueAtTime(75, now + i * 0.07 + 0.14);
      gain.gain.setValueAtTime(0.09, now + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.07 + 0.16);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.17);
    });
  }

  public playVaultOpen() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext(true);
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // 5 heavy tumbler bolts sliding open sequentially, followed by resonant golden chord
    [0, 0.12, 0.24, 0.36, 0.48].forEach((offset, i) => {
      const bolt = ctx.createOscillator();
      const bg = ctx.createGain();
      bolt.type = 'triangle';
      bolt.frequency.setValueAtTime(220 + i * 48, now + offset);
      bolt.frequency.exponentialRampToValueAtTime(110, now + offset + 0.09);
      bg.gain.setValueAtTime(0.12, now + offset);
      bg.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.1);
      bolt.connect(bg);
      bg.connect(this.masterGain!);
      bolt.start(now + offset);
      bolt.stop(now + offset + 0.11);
    });

    [293.66, 369.99, 440, 587.33, 880].forEach((freq, i) => {
      const chord = ctx.createOscillator();
      const cg = ctx.createGain();
      chord.type = 'sine';
      chord.frequency.setValueAtTime(freq, now + 0.62 + i * 0.06);
      cg.gain.setValueAtTime(0.0001, now + 0.62 + i * 0.06);
      cg.gain.exponentialRampToValueAtTime(0.085, now + 0.68 + i * 0.06);
      cg.gain.exponentialRampToValueAtTime(0.0001, now + 2.4 + i * 0.08);
      chord.connect(cg);
      cg.connect(this.masterGain!);
      chord.start(now + 0.62 + i * 0.06);
      chord.stop(now + 2.5 + i * 0.08);
    });
  }

  public playClockTick() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext(true);
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.025);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.038);
  }

  public playPaperMovement() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext(true);
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, 0.22);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2100, now);
    filter.Q.value = 1.6;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.22);
  }

  public playFootstep() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext(true);
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.08);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playCatSound(kind: 'chirp' | 'purr' = 'chirp') {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext(true);
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    if (kind === 'purr') {
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(52, now);
      lfo.frequency.setValueAtTime(24, now);
      lfoGain.gain.value = 0.04;
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      osc.connect(gain);
      gain.connect(this.masterGain);
      lfo.start(now);
      osc.start(now);
      lfo.stop(now + 0.46);
      osc.stop(now + 0.46);
      return;
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.07);
    osc.frequency.exponentialRampToValueAtTime(590, now + 0.19);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  public playUnlockChime() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext(true);
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    [293.66, 349.23, 440, 587.33].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.0001, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.095, now + i * 0.08 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 1.25);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 1.3);
    });
  }
}

export const chamberAudio = new SecretChamberAudioEngine();
