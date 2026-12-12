// A slowly turning 3D galaxy for the page background, drawn on a 2D canvas.
// Shared by the main site and the Application Kit. No libraries.
//
// startGalaxy(canvas) returns a stop() function. It:
// - draws stars in spiral arms with perspective, so near stars are bigger and brighter,
// - links nearby stars with faint lines, twinkles, and sends an occasional shooting star,
// - tilts slightly toward the pointer on computers,
// - pauses while the tab is hidden, and draws one still frame when motion is turned off
//   (html[data-motion="off"]) or the device asks for reduced motion,
// - reads html[data-theme] ("light" or "dark") for colours, so it follows the theme switch.

const TAU = Math.PI * 2;
const COLORS = {
  dark: ['#ffffff', '#c9bcff', '#9d84f0', '#ff7aa8', '#7fb2ff', '#ffd36b'],
  light: ['#6a49c4', '#4c2f91', '#e0245e', '#3b82f6', '#c98a00', '#8b6fe0'],
};

function gaussian() {
  let u = 0, v = 0;
  while (!u) u = Math.random();
  while (!v) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v);
}

function makeStars(count) {
  const stars = [], arms = 3, R = 1;
  for (let i = 0; i < count; i++) {
    const halo = Math.random() < 0.18;
    let x, y, z;
    if (halo) {
      // a loose sphere of background stars around the disc
      const r = 0.6 + Math.random() * 1.1, a = Math.random() * TAU, b = Math.acos(2 * Math.random() - 1);
      x = r * Math.sin(b) * Math.cos(a); y = r * Math.cos(b) * 0.6; z = r * Math.sin(b) * Math.sin(a);
    } else {
      const r = R * Math.pow(Math.random(), 0.7);
      const arm = (i % arms) * TAU / arms;
      const angle = arm + r * 4.2 + gaussian() * 0.32 * (1 - r * 0.5);
      x = Math.cos(angle) * r; z = Math.sin(angle) * r;
      y = gaussian() * 0.06 * (1.2 - r);
    }
    stars.push({ x, y, z, size: 0.6 + Math.random() * 1.6, color: Math.floor(Math.random() * 6), phase: Math.random() * TAU, speed: 0.6 + Math.random() * 1.8, sx: 0, sy: 0, depth: 0, scale: 0 });
  }
  return stars;
}

// Pre-drawn star images (a bright centre with a soft glow), one per colour and theme.
// Drawing an image is much cheaper than drawing two circles per star every frame.
const spriteCache = {};
function sprite(color, light) {
  const key = color + light;
  if (spriteCache[key]) return spriteCache[key];
  const size = 32, c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d'), grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  grad.addColorStop(0, color);
  grad.addColorStop(light ? 0.28 : 0.18, color);
  grad.addColorStop(light ? 0.36 : 0.32, color + (light ? '55' : '44'));
  grad.addColorStop(1, color + '00');
  g.fillStyle = grad; g.fillRect(0, 0, size, size);
  return (spriteCache[key] = c);
}

export function startGalaxy(canvas) {
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return () => {};
  const root = document.documentElement;
  const fine = matchMedia('(pointer: fine)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0, height = 0, dpr = 1, stars = [], frame = 0, last = 0, time = 0, spin = 0;
  let tiltX = 0, tiltY = 0, aimX = 0, aimY = 0, meteor = null, nextMeteor = 5;
  const frameStep = fine ? 0 : 1 / 30; // phones: about 30 frames a second to save battery
  let pending = 0;

  const still = () => root.dataset.motion === 'off' || reduce.matches;
  const theme = () => (root.dataset.theme === 'light' ? 'light' : 'dark');

  function resize() {
    const box = canvas.parentElement.getBoundingClientRect();
    width = Math.max(1, box.width); height = Math.max(1, box.height);
    dpr = Math.min(window.devicePixelRatio || 1, fine ? 1.5 : 1);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
    const count = Math.round(Math.min(fine ? 260 : 120, Math.max(70, (width * height) / 7000)));
    if (stars.length !== count) stars = makeStars(count);
    if (!frame) draw(0);
  }

  function draw(dt) {
    const mode = theme(), palette = COLORS[mode], light = mode === 'light';
    time += dt; spin += dt * 0.035;
    tiltX += (aimX - tiltX) * Math.min(1, dt * 2.5);
    tiltY += (aimY - tiltY) * Math.min(1, dt * 2.5);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    // Galaxy centre sits to the right so the busiest part stays away from headings.
    const cx = width * (width > 900 ? 0.68 : 0.5), cy = height * 0.42;
    const scale = Math.min(width, height) * (width > 900 ? 0.62 : 0.75), focal = 2.4;
    const pitch = 1.05 + tiltY * 0.25, yaw = spin + tiltX * 0.35;
    const cp = Math.cos(pitch), sp = Math.sin(pitch), cyw = Math.cos(yaw), syw = Math.sin(yaw);

    // soft core glow
    const coreR = scale * 0.5, core = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR);
    core.addColorStop(0, light ? 'rgba(124,92,255,0.16)' : 'rgba(190,160,255,0.22)');
    core.addColorStop(1, 'rgba(124,92,255,0)');
    ctx.fillStyle = core; ctx.beginPath(); ctx.arc(cx, cy, coreR, 0, TAU); ctx.fill();

    for (const s of stars) {
      const x1 = s.x * cyw - s.z * syw, z1 = s.x * syw + s.z * cyw;
      const y2 = s.y * cp - z1 * sp, z2 = s.y * sp + z1 * cp;
      const persp = focal / (focal + z2);
      s.sx = cx + x1 * scale * persp; s.sy = cy + y2 * scale * persp;
      s.depth = z2; s.scale = persp;
    }
    stars.sort((a, b) => b.depth - a.depth);

    // constellation lines between near, nearby stars
    ctx.lineWidth = 0.6;
    const reach = Math.min(110, width * 0.08), reach2 = reach * reach;
    for (let i = 0; i < stars.length; i++) {
      const a = stars[i];
      if (a.depth > 0.2) continue;
      for (let j = i + 1; j < stars.length; j++) {
        const b = stars[j];
        if (b.depth > 0.2) continue;
        const dx = a.sx - b.sx, dy = a.sy - b.sy, d2 = dx * dx + dy * dy;
        if (d2 > reach2) continue;
        const alpha = (1 - d2 / reach2) * (light ? 0.17 : 0.16);
        ctx.strokeStyle = light ? `rgba(76,47,145,${alpha})` : `rgba(200,185,255,${alpha})`;
        ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke();
      }
    }

    // stars
    ctx.globalCompositeOperation = light ? 'source-over' : 'lighter';
    for (const s of stars) {
      const twinkle = 0.65 + 0.35 * Math.sin(time * s.speed + s.phase);
      const near = Math.max(0, Math.min(1, (1.2 - s.depth) / 1.6));
      const r = Math.max(0.5, s.size * s.scale * (light ? 1.05 : 1.15)) * (light ? 3.4 : 5);
      ctx.globalAlpha = (light ? 0.78 : 0.9) * near * twinkle;
      ctx.drawImage(sprite(palette[s.color], light), s.sx - r, s.sy - r, r * 2, r * 2);
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';

    // an occasional shooting star
    if (dt) {
      nextMeteor -= dt;
      if (!meteor && nextMeteor <= 0) {
        meteor = { x: Math.random() * width * 0.8, y: Math.random() * height * 0.35, vx: 520 + Math.random() * 260, vy: 160 + Math.random() * 120, life: 0 };
        nextMeteor = 7 + Math.random() * 9;
      }
      if (meteor) {
        meteor.life += dt; meteor.x += meteor.vx * dt; meteor.y += meteor.vy * dt;
        const fade = Math.max(0, 1 - meteor.life / 1.1);
        const tail = ctx.createLinearGradient(meteor.x, meteor.y, meteor.x - meteor.vx * 0.18, meteor.y - meteor.vy * 0.18);
        tail.addColorStop(0, light ? `rgba(76,47,145,${0.5 * fade})` : `rgba(255,255,255,${0.85 * fade})`);
        tail.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = tail; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(meteor.x, meteor.y); ctx.lineTo(meteor.x - meteor.vx * 0.18, meteor.y - meteor.vy * 0.18); ctx.stroke();
        if (fade <= 0 || meteor.x > width + 50) meteor = null;
      }
    }
  }

  function loop(now) {
    frame = 0;
    if (document.hidden || still()) { last = 0; draw(0); return; }
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    pending += dt;
    if (pending >= frameStep) { draw(pending); pending = 0; }
    frame = requestAnimationFrame(loop);
  }
  const start = () => { if (!frame && !document.hidden && !still()) frame = requestAnimationFrame(loop); else if (!frame) draw(0); };

  const onMove = (e) => { aimX = (e.clientX / innerWidth - 0.5) * 2; aimY = (e.clientY / innerHeight - 0.5) * 2; };
  const onVisible = () => { last = 0; start(); };
  const observer = new MutationObserver(() => { last = 0; if (frame) { cancelAnimationFrame(frame); frame = 0; } start(); });
  observer.observe(root, { attributes: true, attributeFilter: ['data-motion', 'data-theme'] });
  const sizer = new ResizeObserver(resize);
  sizer.observe(canvas.parentElement);
  if (fine) addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('visibilitychange', onVisible);
  reduce.addEventListener?.('change', onVisible);
  resize(); start();

  return () => {
    cancelAnimationFrame(frame); frame = 0;
    observer.disconnect(); sizer.disconnect();
    removeEventListener('pointermove', onMove);
    document.removeEventListener('visibilitychange', onVisible);
    reduce.removeEventListener?.('change', onVisible);
  };
}
