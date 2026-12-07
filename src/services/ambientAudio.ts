/**
 * Synthesized Nordic Ambient Audio Engine using Web Audio API.
 * Zero external audio file dependencies — never 404s or breaks offline.
 */

export type SoundChannel = 'wind' | 'murmur' | 'lofi';

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private nodes: Partial<Record<SoundChannel, { gain: GainNode; stop: () => void }>> = {};
  private volumes: Record<SoundChannel, number> = {
    wind: 0,
    murmur: 0,
    lofi: 0,
  };

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, type: 'pink' | 'brown'): AudioBuffer {
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);

    if (type === 'brown') {
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 2.8;
      }
    } else {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
        output[i] *= 0.09;
        b6 = white * 0.115926;
      }
    }
    return buffer;
  }

  public setChannelVolume(channel: SoundChannel, volume: number): void {
    const clamped = Math.max(0, Math.min(1, volume));
    this.volumes[channel] = clamped;

    if (clamped === 0) {
      const existing = this.nodes[channel];
      if (existing) {
        existing.stop();
        delete this.nodes[channel];
      }
      return;
    }

    const ctx = this.ensureContext();
    if (!this.nodes[channel]) {
      this.startChannel(ctx, channel, clamped);
    } else {
      this.nodes[channel]!.gain.gain.setTargetAtTime(clamped * 0.35, ctx.currentTime, 0.15);
    }
  }

  public getVolumes(): Record<SoundChannel, number> {
    return { ...this.volumes };
  }

  private startChannel(ctx: AudioContext, channel: SoundChannel, volume: number): void {
    const gain = ctx.createGain();
    gain.gain.value = volume * 0.35;
    gain.connect(ctx.destination);

    if (channel === 'wind') {
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 'pink');
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 340;
      filter.Q.value = 1.6;

      // Gentle wind swell LFO
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.14;
      lfoGain.gain.value = 120;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      src.connect(filter);
      filter.connect(gain);
      src.start();
      lfo.start();

      this.nodes.wind = {
        gain,
        stop: () => {
          src.stop();
          lfo.stop();
          gain.disconnect();
        },
      };
    } else if (channel === 'murmur') {
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 'brown');
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 520;

      src.connect(filter);
      filter.connect(gain);
      src.start();

      this.nodes.murmur = {
        gain,
        stop: () => {
          src.stop();
          gain.disconnect();
        },
      };
    } else if (channel === 'lofi') {
      // Warm Nordic maj7 ambient pad (Fmaj7: F3, A3, C4, E4)
      const freqs = [174.61, 220.0, 261.63, 329.63];
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 620;
      filter.connect(gain);

      const oscs = freqs.map((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = f;
        const oscGain = ctx.createGain();
        oscGain.gain.value = 0.14;
        osc.connect(oscGain);
        oscGain.connect(filter);
        osc.start();
        return osc;
      });

      this.nodes.lofi = {
        gain,
        stop: () => {
          oscs.forEach((o) => o.stop());
          gain.disconnect();
        },
      };
    }
  }

  public playChime(): void {
    try {
      const ctx = this.ensureContext();
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99]; // C5, E5, G5 warm chime
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0.001, now + i * 0.11);
        g.gain.exponentialRampToValueAtTime(0.14, now + i * 0.11 + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.11 + 1.1);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + i * 0.11);
        osc.stop(now + i * 0.11 + 1.2);
      });
    } catch {
      // Ignore audio errors if blocked by browser autoplay policy
    }
  }
}

export const ambientAudio = new AmbientAudioEngine();
