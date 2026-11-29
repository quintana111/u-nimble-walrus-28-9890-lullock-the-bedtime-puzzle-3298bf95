// WebAudio: a soft pad that quiets as the night deepens, and a quiet bell
// each time a wisp settles. One job: sound, started only after a gesture.
import { CONFIG } from './config.js';

const BELL_NOTES = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0];

export class Sound {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.padGain = null;
    this.muted = false;
    this.started = false;
  }

  // Build the audio graph on the first user gesture; browsers need one.
  start() {
    if (this.started) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.5;
      this.master.connect(this.ctx.destination);
      // The pad: two detuned sines through a slow, breathing low-pass swell.
      this.padGain = this.ctx.createGain();
      this.padGain.gain.value = 0.16;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 620;
      const lfo = this.ctx.createOscillator();
      lfo.frequency.value = 0.07;
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
      for (const freq of [196.0, 196.0 * 1.005, 294.0]) {
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        osc.connect(filter);
        osc.start();
      }
      filter.connect(this.padGain);
      this.padGain.connect(this.master);
      this.started = true;
    } catch {
      this.ctx = null;
    }
  }

  // The pad quiets one step with each settled wisp.
  setDim(dim) {
    if (!this.padGain || !this.ctx) return;
    const target = 0.16 * (1 - dim * 0.75);
    this.padGain.gain.setTargetAtTime(target, this.ctx.currentTime, 1.2);
  }

  // A soft bell, one note per wisp, long decay, never loud.
  bell(index) {
    if (!this.ctx || !this.master) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = BELL_NOTES[index % BELL_NOTES.length];
    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.22, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 3.4);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.5, this.ctx.currentTime, 0.2);
    }
    return this.muted;
  }
}
