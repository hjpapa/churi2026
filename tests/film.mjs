// Run with node tests/film.mjs. No browser or installed dependencies required.
import assert from 'node:assert/strict';
import { volumes } from '../dist/river-story.js';
import { films, playFilm, speaker } from '../dist/film.js';
import { drawShot, shotSeconds } from '../dist/film-stage.js';

const cases = volumes.flatMap(v => v.puzzles);
assert.deepEqual(films.map(f => f.id), cases.map(p => p.id));
const shots = films.flatMap(f => f.shots);
assert.equal(shots.length,99);

// Exercise geometry even on machines with no Canvas implementation.
let depth = 0;
const c = {
  save(){ depth++; },
  restore(){ assert(--depth >= 0); },
  createRadialGradient(){ return c; },
  createLinearGradient(){ return c; }
};
for (const op of ['arc','beginPath','bezierCurveTo','clip','closePath','drawImage','ellipse','fill',
  'fillRect','lineTo','moveTo','quadraticCurveTo','rect','rotate','scale','stroke','strokeRect',
  'translate','transform','fillText','addColorStop']) {
  c[op]=(...args)=>{
    for(const arg of args) if(typeof arg==='number') assert(Number.isFinite(arg),op);
    if(op==='ellipse') assert(args[2]>=0 && args[3]>=0);
  };
}
for (const film of films) {
  assert(film.shots.length >= 5);
  assert(new Set(film.shots.map(speaker)).size >= 2);
  for (const shot of film.shots) {
    assert(shot.line && shot.line.length <= 38);
    assert(!shot.who || speaker(shot) !== '이야기');
    assert(shotSeconds(shot) > 3);
    for(const t of [0,.24,.5,.79,1]) {
      drawShot(c,shot,t);
      assert.equal(depth,0,film.id+' / '+shot.line);
    }
  }
}

class Element extends EventTarget {
  style = {};
  children = [];
  append(...nodes) { this.children.push(...nodes); }
  setAttribute(k,v) { this[k]=v; }
  focus() {}
  showModal(){ this.open=true; }
  close(){ this.open=false; this.dispatchEvent(new Event('close')); }
  getContext(){ return c; }
  remove(){ this.removed=true; }
  click(){ this.dispatchEvent(new Event('click')); }
  dataset={};
}

const media={matches:true};
globalThis.matchMedia=()=>media;
globalThis.document=new Element();
document.createElement=()=>new Element();
document.body=new Element();
let frame, time=0;
globalThis.requestAnimationFrame=fn=>{assert(!frame);frame=fn;return 1;};
globalThis.cancelAnimationFrame=()=>{frame=null;};
function tick() {
  const func=frame;
  frame=null;
  func(time+=125);
}
const id=films[0].id;
let clues=0;
assert.equal(playFilm({id,auto:true}),undefined);
assert.equal(document.body.children.length,0);
media.matches=false;
playFilm({id,auto:true,onClues:()=>clues++});
const dialog=document.body.children[0];
const button=name=>dialog.children.find(n=>n.className==='film-controls')
  .children.find(n=>n.className==='film-'+name);
assert(dialog.open && frame);
tick();
button('pause').click();
assert(!frame);
button('next').click();
assert(!frame);
assert.equal(button('position').textContent,'2 / 9');
button('back').click();
button('pause').click();
for(let i=0;i<500 && frame;i++)tick();
assert(!frame);
assert(!button('finish').hidden);
assert.equal(clues,0);
button('pause').click();
assert(frame);
document.hidden=true;
document.dispatchEvent(new Event('visibilitychange'));
assert(!frame);
document.hidden=false;
for(let i=0;i<9;i++)button('next').click();
button('finish').click();
assert.equal(clues,1);
assert(dialog.removed && !frame);
console.log('16편의 99장면, 대사, 재생, 멈춤, 다시 보기와 추리 화면 전환을 확인했습니다.');
