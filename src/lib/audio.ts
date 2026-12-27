// Procedural Web Audio API Engine / Electric Hyper-GT Sound Synthesizer
// Works on Windows & mobile browsers without relying on external MP3 URLs.

class EngineAudioSynthesizer {
  private ctx: AudioContext | null = null;
  private oscPrimary: OscillatorNode | null = null;
  private oscSub: OscillatorNode | null = null;
  private oscHarmonic: OscillatorNode | null = null;
  private gainMaster: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private isPlaying = false;
  private isElectric = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public start(electric = false, initialRpm = 1100): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.isPlaying) {
      this.setRpm(initialRpm, electric);
      return;
    }

    this.isElectric = electric;
    this.gainMaster = ctx.createGain();
    this.gainMaster.gain.setValueAtTime(0.001, ctx.currentTime);
    this.gainMaster.gain.exponentialRampToValueAtTime(electric ? 0.08 : 0.11, ctx.currentTime + 0.35);

    this.filter = ctx.createBiquadFilter();
    this.filter.type = electric ? 'bandpass' : 'lowpass';
    this.filter.frequency.setValueAtTime(electric ? 520 : 280, ctx.currentTime);
    this.filter.Q.setValueAtTime(electric ? 2.4 : 1.5, ctx.currentTime);

    this.oscPrimary = ctx.createOscillator();
    this.oscSub = ctx.createOscillator();
    this.oscHarmonic = ctx.createOscillator();

    this.oscPrimary.type = electric ? 'sine' : 'sawtooth';
    this.oscSub.type = electric ? 'triangle' : 'square';
    this.oscHarmonic.type = electric ? 'sine' : 'sawtooth';

    this.oscPrimary.frequency.setValueAtTime(electric ? 180 : 62, ctx.currentTime);
    this.oscSub.frequency.setValueAtTime(electric ? 360 : 31, ctx.currentTime);
    this.oscHarmonic.frequency.setValueAtTime(electric ? 720 : 124, ctx.currentTime);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(electric ? 0.35 : 0.45, ctx.currentTime);
    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(electric ? 0.18 : 0.25, ctx.currentTime);

    this.oscPrimary.connect(this.filter);
    this.oscSub.connect(subGain);
    subGain.connect(this.filter);
    this.oscHarmonic.connect(harmGain);
    harmGain.connect(this.filter);
    this.filter.connect(this.gainMaster);
    this.gainMaster.connect(ctx.destination);

    this.oscPrimary.start();
    this.oscSub.start();
    this.oscHarmonic.start();
    this.isPlaying = true;
    this.setRpm(initialRpm, electric);
  }

  public setRpm(rpm: number, electric = this.isElectric): void {
    if (!this.isPlaying || !this.ctx || !this.oscPrimary || !this.oscSub || !this.oscHarmonic || !this.filter) return;
    const now = this.ctx.currentTime;
    const clamped = Math.max(800, Math.min(9500, rpm));
    const ratio = (clamped - 800) / 8700;

    if (electric) {
      const f = 170 + ratio * 740;
      this.oscPrimary.frequency.setTargetAtTime(f, now, 0.06);
      this.oscSub.frequency.setTargetAtTime(f * 1.5, now, 0.06);
      this.oscHarmonic.frequency.setTargetAtTime(f * 2.5, now, 0.06);
      this.filter.frequency.setTargetAtTime(420 + ratio * 1900, now, 0.08);
    } else {
      const f = 46 + ratio * 225;
      this.oscPrimary.frequency.setTargetAtTime(f, now, 0.05);
      this.oscSub.frequency.setTargetAtTime(f * 0.5, now, 0.05);
      this.oscHarmonic.frequency.setTargetAtTime(f * 1.98, now, 0.05);
      this.filter.frequency.setTargetAtTime(220 + ratio * 1550, now, 0.06);
    }
  }

  public revBurst(electric = false): void {
    this.start(electric, 1100);
    const steps = [1800, 3600, 5800, 7900, 6200, 4100, 2100, 1100];
    steps.forEach((rpm, i) => {
      window.setTimeout(() => this.setRpm(rpm, electric), i * 210);
    });
    window.setTimeout(() => this.stop(), steps.length * 210 + 350);
  }

  public stop(): void {
    if (!this.isPlaying || !this.ctx || !this.gainMaster) return;
    const now = this.ctx.currentTime;
    this.gainMaster.gain.cancelScheduledValues(now);
    this.gainMaster.gain.setTargetAtTime(0.0001, now, 0.08);
    const p = this.oscPrimary;
    const s = this.oscSub;
    const h = this.oscHarmonic;
    window.setTimeout(() => {
      try {
        p?.stop();
        s?.stop();
        h?.stop();
      } catch {
        // already stopped
      }
    }, 260);
    this.oscPrimary = null;
    this.oscSub = null;
    this.oscHarmonic = null;
    this.gainMaster = null;
    this.filter = null;
    this.isPlaying = false;
  }

  public get playing(): boolean {
    return this.isPlaying;
  }
}

export const engineAudio = new EngineAudioSynthesizer();
