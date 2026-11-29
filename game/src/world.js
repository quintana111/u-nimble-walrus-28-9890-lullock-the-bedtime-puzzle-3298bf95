// Puzzle state: the night ring, six wisps and their home hollows, settling and
// dimming. One job: what the puzzle is, not how it is drawn or heard.
import { CONFIG } from './config.js';
import { mulberry32, range } from './random.js';

// A wisp drifts at a fixed angle around the ring, glowing until it settles.
// Its hollow rides on the ring; turn the ring until hollow meets wisp.
export class World {
  constructor(seed) {
    this.seed = seed;
    this.rng = mulberry32(seed);
    this.ringAngle = 0;
    this.ringVelocity = 0;
    this.settledCount = 0;
    this.dim = 0;
    this.elapsed = 0;
    this.complete = false;
    this.justSettled = null;
    this.wisps = [];
    // Wisps rest at scattered angles; hollows sit at different ring angles so
    // the player turns the ring to bring each pair together, one at a time.
    const wispAngles = [0.4, 1.5, 2.5, 3.6, 4.6, 5.6];
    const hollowAngles = [2.2, 4.1, 0.3, 5.1, 1.2, 3.3];
    for (let i = 0; i < 6; i++) {
      this.wisps.push({
        index: i,
        color: CONFIG.wispColors[i],
        wispAngle: wispAngles[i] + range(this.rng, -0.12, 0.12),
        hollowAngle: hollowAngles[i],
        settled: false,
        settlePulse: 0,
        bobPhase: range(this.rng, 0, Math.PI * 2),
      });
    }
    // Stars and fireflies are placed once, from the same seed.
    this.stars = [];
    for (let i = 0; i < CONFIG.starCount; i++) {
      this.stars.push({
        x: this.rng(),
        y: this.rng() * 0.62,
        r: range(this.rng, 0.6, 1.8),
        twinkle: range(this.rng, 0, Math.PI * 2),
      });
    }
    this.fireflies = [];
    for (let i = 0; i < CONFIG.fireflyCount; i++) {
      this.fireflies.push({
        x: this.rng(),
        y: range(this.rng, 0.55, 0.95),
        phase: range(this.rng, 0, Math.PI * 2),
        speed: range(this.rng, 0.2, 0.6),
      });
    }
  }

  // Shortest signed distance between two angles.
  static angleGap(a, b) {
    let d = (a - b) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  // Where a hollow sits in the world right now (its ring angle plus the ring).
  hollowWorldAngle(wisp) {
    return this.ringAngle + wisp.hollowAngle;
  }

  // Advance the world one step. turn is the player's eased turn input
  // (radians per second, from input.js); autoTurn keeps the ring drifting.
  update(dt, turn) {
    this.elapsed += dt;
    this.ringVelocity = turn + CONFIG.autoTurnSpeed;
    this.ringAngle += this.ringVelocity * dt;
    this.justSettled = null;
    for (const wisp of this.wisps) {
      if (wisp.settled) {
        if (wisp.settlePulse > 0) wisp.settlePulse = Math.max(0, wisp.settlePulse - dt * 0.8);
        continue;
      }
      const gap = Math.abs(World.angleGap(this.hollowWorldAngle(wisp), wisp.wispAngle));
      if (gap < CONFIG.captureArc) {
        wisp.settled = true;
        wisp.settlePulse = 1;
        this.settledCount += 1;
        this.dim = this.settledCount * CONFIG.dimPerSettle;
        this.justSettled = wisp;
        if (this.settledCount === this.wisps.length) this.complete = true;
      }
    }
  }

  // The next wisp still waiting for its hollow, for the autopilot and hints.
  nextWaiting() {
    return this.wisps.find((w) => !w.settled) ?? null;
  }
}
