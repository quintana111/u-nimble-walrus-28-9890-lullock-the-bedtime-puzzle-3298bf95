// Pointer drag and keyboard turning, eased so the ring never snaps.
// One job: turn the player's gestures into a smooth turn rate.
import { CONFIG } from './config.js';

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.turnRate = 0;
    this.dragging = false;
    this.lastPointerAngle = 0;
    this.keyLeft = false;
    this.keyRight = false;
    this.onFirstGesture = null;
    this.onAdvance = null;
    this.gestureSeen = false;
    canvas.addEventListener('pointerdown', (e) => this.press(e));
    canvas.addEventListener('pointermove', (e) => this.move(e));
    window.addEventListener('pointerup', () => this.release());
    window.addEventListener('pointercancel', () => this.release());
    window.addEventListener('keydown', (e) => this.key(e, true));
    window.addEventListener('keyup', (e) => this.key(e, false));
  }

  center() {
    const rect = this.canvas.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }

  pointerAngle(e) {
    const c = this.center();
    return Math.atan2(e.clientY - c.y, e.clientX - c.x);
  }

  noteGesture() {
    if (!this.gestureSeen) {
      this.gestureSeen = true;
      if (this.onFirstGesture) this.onFirstGesture();
    }
  }

  press(e) {
    this.noteGesture();
    this.dragging = true;
    this.lastPointerAngle = this.pointerAngle(e);
    if (this.onAdvance) this.onAdvance();
    e.preventDefault();
  }

  move(e) {
    if (!this.dragging) return;
    const angle = this.pointerAngle(e);
    let delta = angle - this.lastPointerAngle;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    this.lastPointerAngle = angle;
    // A drag sets the turn rate directly; the world damps it to a glide.
    this.turnRate = delta * 60;
  }

  release() {
    this.dragging = false;
  }

  key(e, down) {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      this.keyLeft = down;
      this.noteGesture();
      if (down && this.onAdvance) this.onAdvance();
      e.preventDefault();
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      this.keyRight = down;
      this.noteGesture();
      if (down && this.onAdvance) this.onAdvance();
      e.preventDefault();
    } else if ((e.key === ' ' || e.key === 'Enter') && down && this.onAdvance) {
      this.noteGesture();
      this.onAdvance();
      e.preventDefault();
    }
  }

  // The turn rate for this frame: keys push, drags glide, everything damps.
  update(dt) {
    let target = 0;
    if (this.keyLeft) target -= CONFIG.keyTurnSpeed;
    if (this.keyRight) target += CONFIG.keyTurnSpeed;
    if (this.dragging) target = this.turnRate;
    const blend = 1 - Math.exp(-CONFIG.turnDamping * dt);
    this.turnRate += (target - this.turnRate) * blend;
    if (!this.dragging && !this.keyLeft && !this.keyRight) {
      this.turnRate *= Math.exp(-2.5 * dt);
    }
    return this.turnRate;
  }
}
