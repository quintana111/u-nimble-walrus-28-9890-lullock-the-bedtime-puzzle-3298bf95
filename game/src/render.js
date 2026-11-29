// Canvas painting: sky, moon, hills, the ring, wisps, hollows and the dimming
// night. One job: draw the world, never change it.
import { CONFIG } from './config.js';
import { World } from './world.js';

function lerpColor(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const mixed = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${mixed[0]},${mixed[1]},${mixed[2]})`;
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 1280;
    this.height = 800;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = this.canvas.clientWidth || window.innerWidth;
    this.height = this.canvas.clientHeight || window.innerHeight;
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  center() {
    return { x: this.width / 2, y: this.height * 0.52 };
  }

  ringRadius() {
    return Math.min(this.width, this.height) * CONFIG.ringRadiusShare;
  }

  draw(world, breath, screen) {
    const ctx = this.ctx;
    const dim = world.dim;
    const { x: cx, y: cy } = this.center();
    const R = this.ringRadius();

    // Sky: dusk indigo that deepens toward night as wisps settle.
    const sky = ctx.createLinearGradient(0, 0, 0, this.height);
    sky.addColorStop(0, lerpColor(CONFIG.skyTopStart, CONFIG.skyTopEnd, dim));
    sky.addColorStop(1, lerpColor(CONFIG.skyBottomStart, CONFIG.skyBottomEnd, dim));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, this.width, this.height);

    // Stars grow brighter as the night deepens.
    for (const star of world.stars) {
      const tw = 0.5 + 0.5 * Math.sin(world.elapsed * 1.2 + star.twinkle);
      ctx.globalAlpha = (0.25 + 0.65 * dim) * tw;
      ctx.fillStyle = '#e8ecff';
      ctx.beginPath();
      ctx.arc(star.x * this.width, star.y * this.height, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // The moon, high and soft, watching over the ring.
    const moonX = this.width * 0.78;
    const moonY = this.height * 0.16;
    const moonGlow = ctx.createRadialGradient(moonX, moonY, 4, moonX, moonY, 90);
    moonGlow.addColorStop(0, 'rgba(244,234,208,0.35)');
    moonGlow.addColorStop(1, 'rgba(244,234,208,0)');
    ctx.fillStyle = moonGlow;
    ctx.fillRect(moonX - 90, moonY - 90, 180, 180);
    ctx.fillStyle = CONFIG.moon;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = lerpColor(CONFIG.skyTopStart, CONFIG.skyTopEnd, dim);
    ctx.beginPath();
    ctx.arc(moonX + 12, moonY - 6, 26, 0, Math.PI * 2);
    ctx.fill();

    // Two quiet hill silhouettes along the bottom.
    this.hills(ctx, this.height * 0.86, CONFIG.hillFar, 26, 0.9);
    this.hills(ctx, this.height * 0.93, CONFIG.hillNear, 18, 2.3);

    // Fireflies drift low, fading as the night deepens.
    for (const fly of world.fireflies) {
      const fx = (fly.x + Math.sin(world.elapsed * fly.speed + fly.phase) * 0.02) * this.width;
      const fy = fly.y * this.height + Math.sin(world.elapsed * fly.speed * 1.7 + fly.phase) * 8;
      ctx.globalAlpha = (0.5 + 0.5 * Math.sin(world.elapsed * 2 + fly.phase)) * (1 - dim * 0.5);
      ctx.fillStyle = '#e8f0a8';
      ctx.beginPath();
      ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    this.ring(ctx, world, cx, cy, R);
    this.wisps(ctx, world, cx, cy, R);

    // Dim overlay last, capped so every shape stays readable.
    if (dim > 0) {
      ctx.fillStyle = `rgba(5,8,22,${(dim * CONFIG.maxDimOverlay).toFixed(3)})`;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    if (screen === 'breath' || screen === 'goodnight') this.breathCue(ctx, breath, cx, cy, R, screen);
    this.words(ctx, world, screen);
  }

  hills(ctx, baseY, color, amp, phase) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, this.height);
    ctx.lineTo(0, baseY);
    for (let x = 0; x <= this.width; x += 16) {
      ctx.lineTo(x, baseY - Math.sin(x * 0.004 + phase) * amp - Math.sin(x * 0.0013 + phase * 2) * amp * 0.6);
    }
    ctx.lineTo(this.width, this.height);
    ctx.closePath();
    ctx.fill();
  }

  ring(ctx, world, cx, cy, R) {
    // A soft halo, then the ring itself, then its turning spokes.
    const halo = ctx.createRadialGradient(cx, cy, R - 26, cx, cy, R + 26);
    halo.addColorStop(0, 'rgba(207,214,238,0)');
    halo.addColorStop(0.5, 'rgba(207,214,238,0.10)');
    halo.addColorStop(1, 'rgba(207,214,238,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(cx - R - 30, cy - R - 30, (R + 30) * 2, (R + 30) * 2);
    ctx.strokeStyle = CONFIG.ringStroke;
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, R - 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    // Spokes turn with the ring so the turning is easy to see.
    for (let i = 0; i < 6; i++) {
      const a = world.ringAngle + (i * Math.PI) / 3;
      ctx.globalAlpha = 0.3;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (R - 14), cy + Math.sin(a) * (R - 14));
      ctx.lineTo(cx + Math.cos(a) * (R - 2), cy + Math.sin(a) * (R - 2));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // Hollows: open notches on the ring, each tinted like its wisp.
    for (const wisp of world.wisps) {
      const a = world.hollowWorldAngle(wisp);
      const hx = cx + Math.cos(a) * R;
      const hy = cy + Math.sin(a) * R;
      ctx.fillStyle = wisp.settled ? wisp.color : 'rgba(10,14,34,0.9)';
      ctx.strokeStyle = wisp.color;
      ctx.globalAlpha = wisp.settled ? 0.95 : 0.8;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(hx, hy, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  wisps(ctx, world, cx, cy, R) {
    for (const wisp of world.wisps) {
      const bob = Math.sin(world.elapsed * 0.9 + wisp.bobPhase) * 6;
      let x;
      let y;
      if (wisp.settled) {
        const a = world.hollowWorldAngle(wisp);
        x = cx + Math.cos(a) * R;
        y = cy + Math.sin(a) * R;
      } else {
        x = cx + Math.cos(wisp.wispAngle) * (R + 44) + Math.sin(world.elapsed * 0.5 + wisp.bobPhase) * 5;
        y = cy + Math.sin(wisp.wispAngle) * (R + 44) + bob;
      }
      const pulse = 1 + wisp.settlePulse * 0.9 + Math.sin(world.elapsed * 2 + wisp.bobPhase) * 0.08;
      const glow = ctx.createRadialGradient(x, y, 1, x, y, 34 * pulse);
      glow.addColorStop(0, wisp.color);
      glow.addColorStop(0.35, wisp.color + '55');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = wisp.settled ? 0.95 : 0.85;
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, 34 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#fffbe8';
      ctx.beginPath();
      ctx.arc(x, y, 6 * pulse, 0, Math.PI * 2);
      ctx.fill();
      // A settled wisp rests inside its hollow, ringed in its own colour.
      if (wisp.settled) {
        ctx.strokeStyle = wisp.color;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.arc(x, y, 11, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
  }

  breathCue(ctx, breath, cx, cy, R, screen) {
    if (!breath) return;
    const radius = R * (0.55 + breath.size * 0.45);
    const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius + 40);
    glow.addColorStop(0, 'rgba(244,234,208,0.28)');
    glow.addColorStop(1, 'rgba(244,234,208,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - radius - 44, cy - radius - 44, (radius + 44) * 2, (radius + 44) * 2);
    ctx.strokeStyle = '#f4ead0';
    ctx.globalAlpha = 0.9;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f4ead0';
    ctx.font = '300 30px Georgia, serif';
    ctx.textAlign = 'center';
    if (screen === 'breath') ctx.fillText(breath.phase === 'in' ? 'breathe in…' : 'breathe out…', cx, cy + 10);
    else ctx.fillText('goodnight.', cx, cy + 10);
  }

  words(ctx, world, screen) {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(232,236,255,0.92)';
    if (screen === 'title') {
      ctx.font = '300 64px Georgia, serif';
      ctx.fillText('Lullock', this.width / 2, this.height * 0.16);
      ctx.font = '300 22px Georgia, serif';
      ctx.fillStyle = 'rgba(232,236,255,0.75)';
      ctx.fillText('turn the night down, one wisp at a time', this.width / 2, this.height * 0.16 + 38);
      ctx.font = '18px Georgia, serif';
      ctx.fillText('drag the ring, or use the arrow keys · settle each glowing wisp into its hollow', this.width / 2, this.height * 0.90);
      ctx.fillText('there is no hurry · press any key or tap to begin', this.width / 2, this.height * 0.90 + 28);
    } else if (screen === 'play') {
      ctx.font = '18px Georgia, serif';
      ctx.fillStyle = 'rgba(232,236,255,0.78)';
      const waiting = world.nextWaiting();
      if (waiting) ctx.fillText('turn the ring until the hollow meets its wisp', this.width / 2, this.height * 0.88);
      ctx.fillText('drag the ring · arrow keys · M for sound', this.width / 2, this.height * 0.88 + 26);
    } else if (screen === 'goodnight') {
      ctx.font = '18px Georgia, serif';
      ctx.fillStyle = 'rgba(232,236,255,0.65)';
      ctx.fillText('press any key or tap to play again', this.width / 2, this.height * 0.90);
    }
  }
}
