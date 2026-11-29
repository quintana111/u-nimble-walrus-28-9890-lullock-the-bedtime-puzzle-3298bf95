// The closing breathing cue: slow breaths in and out, then goodnight.
// One job: the pace and count of the breaths, nothing else.
import { CONFIG } from './config.js';

export class Breath {
  constructor() {
    this.phase = 'in';
    this.phaseTime = 0;
    this.cycles = 0;
    this.done = false;
    // size drives the moon circle: 0 is smallest, 1 is fullest.
    this.size = 0;
  }

  reset() {
    this.phase = 'in';
    this.phaseTime = 0;
    this.cycles = 0;
    this.done = false;
    this.size = 0;
  }

  update(dt) {
    if (this.done) return;
    this.phaseTime += dt;
    const span = this.phase === 'in' ? CONFIG.breathInSeconds : CONFIG.breathOutSeconds;
    const t = Math.min(this.phaseTime / span, 1);
    // Ease the circle open and closed, never a snap.
    const eased = 0.5 - 0.5 * Math.cos(Math.PI * t);
    this.size = this.phase === 'in' ? eased : 1 - eased;
    if (this.phaseTime >= span) {
      this.phaseTime = 0;
      if (this.phase === 'in') {
        this.phase = 'out';
      } else {
        this.phase = 'in';
        this.cycles += 1;
        if (this.cycles >= CONFIG.breathCycles) this.done = true;
      }
    }
  }
}
