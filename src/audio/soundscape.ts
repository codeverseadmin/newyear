import type { ChapterId } from '../data/journeyContent';

/**
 * Lightweight, zero-dependency Web Audio synthesizer for A Little Universe V3.
 * Never autoplays before explicit user interaction and fails gracefully when unavailable.
 */

interface AmbientNodes {
  oscs: OscillatorNode[];
  lfo: OscillatorNode;
  bus: GainNode;
}

type AudioContextCtor = typeof AudioContext;

function getAudioContextConstructor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window & typeof globalThis & { webkitAudioContext?: AudioContextCtor };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

export class CelestialSoundscape {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambient: AmbientNodes | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = false;
  private reducedMotion = false;

  public setReducedMotion(reduced: boolean) {
    this.reducedMotion = reduced;
  }

  public isActive(): boolean {
    return this.enabled && this.ctx !== null && this.ctx.state === 'running';
  }

  private ensureContext(): AudioContext | null {
    if (this.ctx) return this.ctx;
    const Ctor = getAudioContextConstructor();
    if (!Ctor) return null;

    try {
      const ctx = new Ctor();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0, ctx.currentTime);
      master.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = master;
      this.noiseBuffer = this.buildNoiseBuffer(ctx);
      return ctx;
    } catch {
      return null;
    }
  }

  private buildNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 1.4);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      channel[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  public async enable(): Promise<boolean> {
    this.enabled = true;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return false;

    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.85, now + 0.35);

      this.startAmbience();
      return true;
    } catch {
      return false;
    }
  }

  public disable() {
    this.enabled = false;
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(0, now + 0.25);

    const ctxRef = this.ctx;
    window.setTimeout(() => {
      if (!this.enabled) {
        this.stopAmbience();
        if (ctxRef.state === 'running') {
          ctxRef.suspend().catch(() => {});
        }
      }
    }, 280);
  }

  public handleVisibilityChange(hidden: boolean) {
    if (!this.ctx || !this.masterGain) return;
    if (!this.enabled) return;

    const now = this.ctx.currentTime;
    if (hidden) {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0, now, 0.08);
      this.ctx.suspend().catch(() => {});
    } else if (document.visibilityState === 'visible') {
      this.ctx
        .resume()
        .then(() => {
          if (this.enabled && this.ctx && this.masterGain) {
            const t = this.ctx.currentTime;
            this.masterGain.gain.cancelScheduledValues(t);
            this.masterGain.gain.linearRampToValueAtTime(0.85, t + 0.4);
          }
        })
        .catch(() => {});
    }
  }

  private startAmbience() {
    if (!this.ctx || !this.masterGain || this.ambient) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);

    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, now);
    bus.gain.linearRampToValueAtTime(0.036, now + 1.6);

    filter.connect(bus);
    bus.connect(this.masterGain);

    // Warm D-Lydian celestial bed (D3, A3, E4)
    const freqs = [146.83, 220.0, 329.63];
    const oscs = freqs.map((freq, index) => {
      const osc = ctx.createOscillator();
      osc.type = index === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(index === 0 ? 0.55 : 0.24, now);
      osc.connect(voiceGain);
      voiceGain.connect(filter);
      osc.start(now);
      return osc;
    });

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(this.reducedMotion ? 0.02 : 0.07, now);
    lfoGain.gain.setValueAtTime(this.reducedMotion ? 0.003 : 0.01, now);
    lfo.connect(lfoGain);
    lfoGain.connect(bus.gain);
    lfo.start(now);

    this.ambient = { oscs, lfo, bus };
  }

  private stopAmbience() {
    if (!this.ambient) return;
    const { oscs, lfo, bus } = this.ambient;
    this.ambient = null;

    for (const osc of oscs) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // already stopped
      }
    }
    try {
      lfo.stop();
      lfo.disconnect();
      bus.disconnect();
    } catch {
      // already disconnected
    }
  }

  private playTone(freq: number, startTime: number, duration: number, peakGain: number) {
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, startTime);
    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.18, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + duration + 0.03);
    overtone.stop(startTime + duration + 0.03);
  }

  public playChapterChime(chapter: ChapterId) {
    if (!this.isActive() || !this.ctx) return;
    const now = this.ctx.currentTime;

    const chords: Record<ChapterId, number[]> = {
      1: [587.33, 880.0],             // D5, A5
      2: [659.25, 987.77],            // E5, B5
      3: [739.99, 1108.73],           // F#5, C#6
      4: [440.0, 587.33, 739.99],     // A4, D5, F#5
    };

    const notes = chords[chapter];
    notes.forEach((freq, idx) => {
      this.playTone(freq, now + idx * 0.11, 1.55, 0.042);
    });
  }

  public playMidnightCelebration() {
    if (!this.isActive() || !this.ctx) return;
    const now = this.ctx.currentTime;

    // Gentle rising air breath
    if (this.noiseBuffer && this.masterGain) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(2.2, now);
      filter.frequency.setValueAtTime(240, now);
      filter.frequency.exponentialRampToValueAtTime(1100, now + 0.65);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.024, now + 0.28);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(now);
      src.stop(now + 0.75);
    }

    // Warm ascending celesta arpeggio for 2027 arrival
    const celebrationNotes = [293.66, 440.0, 587.33, 659.25, 739.99];
    celebrationNotes.forEach((freq, idx) => {
      this.playTone(freq, now + 0.25 + idx * 0.15, 2.5, 0.045);
    });
  }

  public playFireworkLaunch() {
    if (!this.isActive() || !this.ctx || !this.noiseBuffer || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(2.6, now);
    filter.frequency.setValueAtTime(260, now);
    filter.frequency.exponentialRampToValueAtTime(980, now + 0.36);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.022, now + 0.07);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.4);
  }

  public playFireworkBurst(isGrand = false) {
    if (!this.isActive() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    // Soft warm low bloom
    const thump = this.ctx.createOscillator();
    const thumpGain = this.ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(isGrand ? 112 : 98, now);
    thump.frequency.exponentialRampToValueAtTime(42, now + 0.18);
    thumpGain.gain.setValueAtTime(isGrand ? 0.055 : 0.038, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    thump.connect(thumpGain);
    thumpGain.connect(this.masterGain);
    thump.start(now);
    thump.stop(now + 0.24);

    // Delicate airy sparkle decay
    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(1650, now);

      const sparkGain = this.ctx.createGain();
      sparkGain.gain.setValueAtTime(0.0001, now);
      sparkGain.gain.linearRampToValueAtTime(isGrand ? 0.028 : 0.018, now + 0.025);
      sparkGain.gain.exponentialRampToValueAtTime(0.0001, now + (isGrand ? 0.95 : 0.65));

      src.connect(filter);
      filter.connect(sparkGain);
      sparkGain.connect(this.masterGain);
      src.start(now);
      src.stop(now + (isGrand ? 1.0 : 0.7));
    }

    // Gentle starlight harmonic glints
    const glints = isGrand ? [1174.66, 1479.98, 1760.0] : [1318.51, 1760.0];
    glints.forEach((freq, i) => {
      this.playTone(freq, now + 0.04 + i * 0.07, isGrand ? 1.1 : 0.75, 0.012);
    });
  }

  public playStarWhisper() {
    if (!this.isActive() || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.playTone(1046.5, now, 1.35, 0.025);
    this.playTone(1567.98, now + 0.09, 1.45, 0.016);
  }

  public playMidnightDiscovery() {
    if (!this.isActive() || !this.ctx) return;
    const now = this.ctx.currentTime;
    [369.99, 554.37, 880.0].forEach((freq, idx) => {
      this.playTone(freq, now + idx * 0.14, 2.0, 0.028);
    });
  }

  public playPuzzleNote(step: number, valid: boolean) {
    if (!this.isActive() || !this.ctx) return;
    const now = this.ctx.currentTime;
    if (!valid) {
      this.playTone(246.94, now, 0.45, 0.014);
      return;
    }
    const notes = [587.33, 659.25, 739.99, 880.0, 1174.66];
    const freq = notes[Math.min(notes.length - 1, Math.max(0, step))];
    this.playTone(freq, now, step === 4 ? 2.1 : 1.45, 0.03);
    if (step === 4) {
      this.playTone(1479.98, now + 0.14, 2.2, 0.022);
    }
  }

  public playMessageChime(index: number) {
    if (!this.isActive() || !this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = [739.99, 880.0, 987.77, 1108.73, 1318.51];
    const base = notes[index % notes.length];
    this.playTone(base, now, 1.4, 0.022);
    this.playTone(base * 1.5, now + 0.08, 1.5, 0.014);
  }

  public playMidnightFinaleCelebration() {
    if (!this.isActive() || !this.ctx) return;
    const now = this.ctx.currentTime;
    const arc = [220.0, 293.66, 369.99, 440.0, 554.37, 659.25, 880.0, 1174.66];
    arc.forEach((freq, idx) => {
      this.playTone(freq, now + 0.12 + idx * 0.16, 2.8, 0.036);
    });
  }

  public dispose() {
    this.enabled = false;
    this.stopAmbience();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
      this.noiseBuffer = null;
    }
  }
}
