// Run with node tests/motion.mjs. Record drawing commands without needing a display.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { drawStoryFrame, storyMotion } from '../dist/story-motion.js';
import { scenes } from '../dist/scene-actions.js';

let calls = [], depth = 0;
const ctx = {
  globalAlpha: 1,
  save() { depth++; },
  restore() { assert(depth > 0); depth--; },
  createRadialGradient() { return ctx; },
  createLinearGradient() { return ctx; },
};
for (const op of ['arc','beginPath','bezierCurveTo','clearRect','clip','closePath','ellipse','fill',
  'fillRect','lineTo','moveTo','quadraticCurveTo','rotate','scale','setLineDash','stroke','transform',
  'translate','addColorStop']) {
  ctx[op] = (...args) => {
    for (const arg of args) if (typeof arg === 'number') assert(Number.isFinite(arg), op);
    if (op === 'ellipse') assert(args[2] >= 0 && args[3] >= 0);
    calls.push(op, ...args);
  };
}
function sample(id, t, action) {
  calls = [];
  const opacity = drawStoryFrame(ctx, id, t, action);
  assert.equal(depth, 0, id);
  assert(opacity >= 0 && opacity <= 1);
  if (!t || t === 1) {
    assert.equal(opacity, 0);
    assert.deepEqual(calls, ['clearRect',0,0,800,1000]);
  } else {
    assert(opacity > 0 && ['fill', 'fillRect', 'stroke'].some(op => calls.includes(op)), id);
  }
  return createHash('sha256').update(JSON.stringify(calls)).digest('hex');
}

const sequences = new Set();
for (const id of Object.keys(scenes)) {
  for (const action of [null, 0, 1]) {
    const frames = Array.from({ length: 21 }, (_, i) => sample(id, i / 20, action));
    assert(new Set(frames).size > 7, id);
    assert.equal(frames[9], sample(id, .45, action));
    sequences.add(frames.join(''));
  }
}
assert.equal(sequences.size, 48);

class Node extends EventTarget {
  isConnected = true;
  style = {};
  classList = { toggle() {} };
  children = [];
  append(child) { this.children.push(child); }
  remove() { this.isConnected = false; }
  setAttribute(k, v) { this[k] = v; }
  getContext() { return ctx; }
  click() { this.dispatchEvent(new Event('click')); }
}
const frames = new Map();
let request = 0;
globalThis.requestAnimationFrame = cb => { frames.set(++request, cb); return request; };
globalThis.cancelAnimationFrame = i => frames.delete(i);
const media = new EventTarget();
globalThis.matchMedia = () => media;
globalThis.document = new Node();
document.createElement = () => new Node();
function step(t) {
  assert.equal(frames.size, 1);
  const [i, cb] = frames.entries().next().value;
  frames.delete(i);
  cb(t);
}

const image = new Node(), plate = new Node();
const player = storyMotion(plate, image, 'children');
const [canvas, replay] = plate.children;
assert.equal(frames.size, 0); // Don't use up the opening while the image is loading.
image.complete = true;
image.naturalWidth = 800;
image.dispatchEvent(new Event('load'));
step(0);
step(2000);
assert.equal(canvas.hidden, false);
step(3800);
assert.equal(canvas.hidden, true);
replay.click();
step(3900);
replay.click();
assert.equal(frames.size, 0);
player.play(0);
step(4100);
player.play(1);
step(4500);
step(6899);
assert(!canvas.hidden);
step(6900);
assert(canvas.hidden);
media.matches = true;
player.play(0);
assert.equal(frames.size, 0);
replay.click();
step(7200);
document.dispatchEvent(new Event('visibilitychange'));
assert.equal(frames.size, 0);
media.matches = false;
player.play();
media.dispatchEvent(new Event('change'));
assert.equal(frames.size, 0);
image.complete = false;
player.play();
player.dispose();
image.dispatchEvent(new Event('load'));
assert.equal(frames.size, 0);
assert(!replay.isConnected && !canvas.isConnected);
console.log('도입 16개와 선택 32개, 그림 로딩, 멈춤, 재생, 동작 줄이기와 화면 이탈을 확인했습니다.');
