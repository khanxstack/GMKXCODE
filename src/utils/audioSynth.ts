export type SoundKind = 'click' | 'nav' | 'modal' | 'achievement';

class AudioSynthEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private volume = 0.35;

  constructor() {
    try {
      const savedEnabled = localStorage.getItem('gmkxcode_sound_enabled');
      const savedVol = localStorage.getItem('gmkxcode_sound_volume');
      if (savedEnabled === '1') this.enabled = true;
      if (savedVol !== null) {
        const parsed = parseFloat(savedVol);
        if (!Number.isNaN(parsed)) this.volume = Math.min(1, Math.max(0, parsed));
      }
    } catch {
      // Ignore storage access failures
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public getVolume(): number {
    return this.volume;
  }

  public setEnabled(val: boolean): void {
    this.enabled = val;
    try {
      localStorage.setItem('gmkxcode_sound_enabled', val ? '1' : '0');
    } catch {
      // Ignore
    }
    if (val) {
      this.play('nav');
    }
  }

  public setVolume(val: number): void {
    this.volume = Math.min(1, Math.max(0, val));
    try {
      localStorage.setItem('gmkxcode_sound_volume', String(this.volume));
    } catch {
      // Ignore
    }
  }

  public play(kind: SoundKind): void {
    if (!this.enabled || this.volume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const gainLevel = Math.min(0.18, this.volume * 0.16);

    const tone = (freq: number, start: number, dur: number, type: OscillatorType = 'sine', endFreq?: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, start + dur);
      }
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(gainLevel, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    };

    if (kind === 'click') {
      tone(680, now, 0.055, 'triangle', 420);
    } else if (kind === 'nav') {
      tone(520, now, 0.09, 'sine', 780);
    } else if (kind === 'modal') {
      tone(380, now, 0.12, 'sine', 640);
    } else if (kind === 'achievement') {
      tone(523.25, now, 0.1, 'triangle');
      tone(659.25, now + 0.08, 0.12, 'triangle');
      tone(783.99, now + 0.16, 0.18, 'triangle');
    }
  }
}

export const audioSynth = new AudioSynthEngine();
