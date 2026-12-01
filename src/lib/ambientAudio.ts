/**
 * Self-contained Web Audio API felt-piano & warm lavender ambient score
 * paired with optional hosted MP3 playback. Never autoplays without user gesture.
 */
class AmbientScoreEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private htmlAudio: HTMLAudioElement | null = null;
  private timerId: number | null = null;
  private isPlaying = false;
  private volume = 0.45;
  private customAudioUrl = '';
  private step = 0;

  // Warm romantic progression (Fmaj9 -> Dm9 -> Bbmaj7 -> C6sus4)
  private readonly chords: number[][] = [
    [174.61, 220.0, 261.63, 329.63, 392.0],
    [146.83, 220.0, 261.63, 329.63, 349.23],
    [116.54, 174.61, 220.0, 293.66, 349.23],
    [130.81, 196.0, 220.0, 261.63, 329.63],
  ];

  public setCustomAudioUrl(url: string) {
    if (this.customAudioUrl === url) return;
    const wasPlaying = this.isPlaying;
    this.stop();
    this.customAudioUrl = url;
    if (wasPlaying) {
      void this.play();
    }
  }

  public setVolume(nextVol: number) {
    this.volume = Math.max(0, Math.min(1, nextVol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.28, this.ctx.currentTime, 0.08);
    }
    if (this.htmlAudio) {
      this.htmlAudio.volume = this.volume;
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public async play(): Promise<boolean> {
    if (this.isPlaying) return true;

    if (this.customAudioUrl && this.customAudioUrl.startsWith('https://')) {
      try {
        if (!this.htmlAudio || this.htmlAudio.src !== this.customAudioUrl) {
          this.htmlAudio = new Audio(this.customAudioUrl);
          this.htmlAudio.loop = true;
          this.htmlAudio.crossOrigin = 'anonymous';
        }
        this.htmlAudio.volume = this.volume;
        await this.htmlAudio.play();
        this.isPlaying = true;
        return true;
      } catch {
        // Fallback smoothly to built-in felt-piano synthesis if external audio fails
      }
    }

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;

      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.value = 920;
      this.filterNode.Q.value = 0.7;

      this.filterNode.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    this.isPlaying = true;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.28, this.ctx.currentTime, 0.45);
    }

    this.triggerChordArpeggio();
    this.timerId = window.setInterval(() => {
      this.triggerChordArpeggio();
    }, 4200);

    return true;
  }

  private triggerChordArpeggio() {
    if (!this.ctx || !this.filterNode || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const chord = this.chords[this.step % this.chords.length];
    this.step += 1;

    chord.forEach((freq, idx) => {
      if (!this.ctx || !this.filterNode) return;
      const startTime = now + idx * 0.28;
      const osc = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();

      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);

      noteGain.gain.setValueAtTime(0.0001, startTime);
      noteGain.gain.exponentialRampToValueAtTime(idx === 0 ? 0.26 : 0.14, startTime + 0.18);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 4.4);

      osc.connect(noteGain);
      noteGain.connect(this.filterNode);

      osc.start(startTime);
      osc.stop(startTime + 4.5);
    });
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.2);
    }
    if (this.htmlAudio) {
      this.htmlAudio.pause();
    }
  }
}

export const ambientScore = new AmbientScoreEngine();
