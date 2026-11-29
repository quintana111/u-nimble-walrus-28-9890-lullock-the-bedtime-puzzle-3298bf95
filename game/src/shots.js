// Deterministic staging for ?shot= screenshots: a scripted autopilot plays the
// real world forward until the scene matches the shot, so each picture is
// what genuine play looks like. One job: stage a scene, never draw it.
import { World } from './world.js';
import { Breath } from './breath.js';

const STEP = 1 / 60;

// Steer the ring so the next waiting wisp's hollow glides onto its wisp.
function autopilotStep(world) {
  const waiting = world.nextWaiting();
  if (!waiting) {
    world.update(STEP, -0.052);
    return;
  }
  const desired = waiting.wispAngle - waiting.hollowAngle;
  const gap = World.angleGap(desired, world.ringAngle);
  const turn = Math.max(-0.8, Math.min(0.8, gap * 2.5));
  world.update(STEP, turn);
}

// Run the autopilot until `count` wisps have settled (or the step budget ends).
function settleUpTo(world, count) {
  let guard = 60 * 300;
  while (world.settledCount < count && guard-- > 0) autopilotStep(world);
}

// Hold the ring still while the sky lives a little (cancels auto-turn).
function idle(world, seconds) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i++) world.update(STEP, -0.052);
}

// Stage one named scene. Returns the world, breath state and screen to paint.
export function stageShot(name, seed) {
  const world = new World(seed);
  const breath = new Breath();
  if (name === 'start') {
    // Opening: nothing settled, the first hollow near its wisp, sky still dusk.
    const first = world.wisps[0];
    world.ringAngle = first.wispAngle - first.hollowAngle - 0.6;
    idle(world, 4);
    return { world, breath, screen: 'play' };
  }
  if (name === 'play') {
    settleUpTo(world, 3);
    idle(world, 2);
    return { world, breath, screen: 'play' };
  }
  if (name === 'dim') {
    settleUpTo(world, 5);
    idle(world, 2);
    return { world, breath, screen: 'play' };
  }
  // breath: all six settled, mid-way through a slow breath in.
  settleUpTo(world, 6);
  breath.update(2.5);
  world.elapsed += 2.5;
  return { world, breath, screen: 'breath' };
}
