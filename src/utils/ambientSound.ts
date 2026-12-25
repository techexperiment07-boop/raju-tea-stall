/**
 * Optional procedural Web Audio API ambient soundscape for Raju Tea Stall.
 * Zero external audio dependencies — synthesizes gentle street warmth,
 * subtle simmering chai hiss, and a soft ceramic clink on interaction.
 */
class StallAmbientSound {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private enabled = false;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0;
      this.masterGain.connect(this.ctx.destination);
      this.buildAmbientBed();
    }
    return this.ctx;
  }

  private buildAmbientBed() {
    if (!this.ctx || !this.masterGain) return;

    // 1. Soft filtered noise for distant morning street breeze & chai simmering
    const bufferSize = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 1.8;
    }

    const streetSource = this.ctx.createBufferSource();
    streetSource.buffer = buffer;
    streetSource.loop = true;

    const streetFilter = this.ctx.createBiquadFilter();
    streetFilter.type = 'lowpass';
    streetFilter.frequency.value = 340;

    const streetGain = this.ctx.createGain();
    streetGain.gain.value = 0.14;

    streetSource.connect(streetFilter);
    streetFilter.connect(streetGain);
    streetGain.connect(this.masterGain);
    streetSource.start();

    // 2. Subtle delicate boiling steam shimmer
    const steamSource = this.ctx.createBufferSource();
    steamSource.buffer = buffer;
    steamSource.loop = true;

    const steamFilter = this.ctx.createBiquadFilter();
    steamFilter.type = 'bandpass';
    steamFilter.frequency.value = 1850;
    steamFilter.Q.value = 2.6;

    const steamGain = this.ctx.createGain();
    steamGain.gain.value = 0.035;

    steamSource.connect(steamFilter);
    steamFilter.connect(steamGain);
    steamGain.connect(this.masterGain);
    steamSource.start();
  }

  public async toggle(on: boolean): Promise<void> {
    this.enabled = on;
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    if (!this.masterGain) return;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.linearRampToValueAtTime(on ? 0.55 : 0.0, now + 0.6);
  }

  public playChime(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1120, now + 0.08);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.3);
  }
}

export const ambientSound = new StallAmbientSound();
