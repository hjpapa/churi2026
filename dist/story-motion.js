import { drawPaper } from './motion-paper.js';
import { drawWind } from './motion-wind.js';
import { drawTraces } from './motion-traces.js';
import { drawThread } from './motion-thread.js';

// All painters use the uncropped portrait's 800 × 1000 coordinates. They draw
// only the moving details. The underlying illustration stays readable throughout.
const painters = new Map([
  ['treaty-rumor', drawPaper], ['annex-dates', drawPaper],
  ['march-door', drawPaper], ['march-name', drawPaper],
  ['children', drawWind], ['june', drawWind],
  ['gwangju-scope', drawWind], ['gwangju-voice', drawWind],
  ['village', drawTraces], ['spelling', drawTraces],
  ['runner', drawTraces], ['chongqing', drawTraces],
  ['language-meaning', drawThread], ['language-permission', drawThread],
  ['freedom-wait', drawThread], ['freedom-thread', drawThread]
]);

// A short slant of light and a few motes, confined to the opening beat.
function light(ctx, t) {
  const x = 80 + 415 * t;
  ctx.save();
  ctx.translate(x, 0);
  ctx.rotate(.38);
  const glow = ctx.createLinearGradient(-180, 0, 180, 0);
  glow.addColorStop(0, '#ffd78200');
  glow.addColorStop(.44, '#ffe79c1e');
  glow.addColorStop(.48, '#fff1b418');
  glow.addColorStop(.55, '#ffeaaf23');
  glow.addColorStop(1, '#ffda9000');
  ctx.fillStyle = glow;
  ctx.fillRect(-180, -250, 360, 1350);
  ctx.restore();
  for (let i = 1; i <= 17; i++) {
    const u = (i * 167) % 800 + 66 * t + 15 * Math.sin(5 * t + i);
    const v = (i * 263) % 920 + 65 - 96 * t;
    const a = Math.max(0, 1 - Math.abs(u + .4 * v - x) / 300);
    if (a === 0) continue;
    ctx.fillStyle = 'rgba(255,240,181,' + a * .85 + ')';
    ctx.beginPath();
    ctx.arc(u, v, 1.6 + i % 3 * .7, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawStoryFrame(ctx, id, t, choice = null) {
  ctx.clearRect(0, 0, 800, 1000);
  const paint = painters.get(id);
  if (!paint || t <= 0 || t >= 1) return 0;
  ctx.save();
  if (choice === null) light(ctx, t);
  paint(ctx, id, t, choice);
  ctx.restore();
  // Fade the whole drawing together, including overlapping opaque brushstrokes.
  const a = Math.min(1, t / .045, (1 - t) / .13);
  return a * a * (3 - 2 * a);
}

export function storyMotion(host, image, id, { autoplay = true, memory = null, full = false } = {}) {
  if (!painters.has(id) || typeof requestAnimationFrame !== 'function') return;
  const layer = document.createElement('canvas');
  layer.width = 800;
  layer.height = 1000;
  const ctx = layer.getContext?.('2d');
  if (!ctx) return;
  layer.className = 'story-film';
  layer.setAttribute('aria-hidden', 'true');
  host.append(layer);

  const reduce = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'story-replay';
  button.addEventListener('click', () => playing ? stop() : play(memory, true));
  host.append(button);
  let raf, playing = false, choice;
  function state(active) {
    playing = active;
    host.classList.toggle('is-playing', active);
    if (full) host.classList.toggle('is-acting', active && choice !== null);
    layer.hidden = !active;
    button.textContent = active ? '멈추기' : full ? '장면 보기' : '다시 보기';
    button.setAttribute('aria-label', '그림 애니메이션 ' + button.textContent);
  }
  function stop() {
    if (raf != null) cancelAnimationFrame(raf);
    raf = null;
    image.removeEventListener('load', start);
    image.removeEventListener('error', stop);
    document.removeEventListener('visibilitychange', stop);
    reduce?.removeEventListener?.('change', stop);
    state(false);
  }
  function start() {
    let first, last = -Infinity;
    const duration = choice === null ? 3800 : 2400;
    function tick(now) {
      first ??= now;
      const t = (now - first) / duration;
      if (t >= 1 || !host.isConnected || document.hidden) return stop();
      if (now - last >= 32) {
        last = now;
        layer.style.opacity = drawStoryFrame(ctx, id, t, choice);
      }
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
  }
  function play(action = null, manual = false) {
    stop();
    if ((reduce?.matches && !manual) || document.hidden) return;
    choice = action;
    layer.style.opacity = 0;
    state(true);
    document.addEventListener('visibilitychange', stop);
    reduce?.addEventListener?.('change', stop);
    if (image.complete) {
      if (image.naturalWidth) start();
      else stop();
    } else {
      image.addEventListener('load', start, { once: true });
      image.addEventListener('error', stop, { once: true });
    }
  }
  if (autoplay) play(memory);
  else state(false);
  return { play, stop, dispose() { stop(); layer.remove(); button.remove(); } };
}
