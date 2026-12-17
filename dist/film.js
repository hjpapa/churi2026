import { volumes } from './river-story.js';
import { earlyFilms } from './film-early.js';
import { letterFilms } from './film-letters.js';
import { middleFilms } from './film-middle.js';
import { lateFilms } from './film-late.js';
import { drawShot, clearSets, shotSeconds } from './film-stage.js';

const cast = {
  boy:'신문 아이', okbun:'옥분', father:'은서 아버지', eun12:'은서', eun16:'은서', eun:'은서',
  mak:'막례 아주머니', granny:'막례 할머니', bok:'복이', boram:'보람', sunju:'순주', young:'영희',
  baby:'다정', da6:'다정', da10:'다정', da12:'다정', da15:'다정'
};
export const speaker = shot => shot.label || cast[shot.who] || '이야기';
const scenes = {...earlyFilms, ...letterFilms, ...middleFilms, ...lateFilms};
export const films = volumes.flatMap(v => v.puzzles.map(p => ({
  id:p.id, title:p.title, year:p.year || v.year, shots:scenes[p.id]
})));

const autoKey = 'yeobaek-story-film-auto';
function autoplay() {
  if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  try { return localStorage.getItem(autoKey) !== 'off'; } catch { return true; }
}
function make(tag, name, value) {
  const n = document.createElement(tag);
  n.className = 'film-' + name;
  if (value) n.textContent = value;
  return n;
}
function control(cls, label, fn) {
  const b = make('button',cls,label);
  b.type='button';
  b.addEventListener('click',fn);
  return b;
}

// The cinema never advances the game clock or changes the player's evidence.
// Launching from the cover is a standalone screening of any of the 16 films.
export function playFilm({id, auto=false, sfx, onClues, returnLabel, volume} = {}) {
  if ((auto && !autoplay()) || typeof requestAnimationFrame !== 'function') return;
  const library = !id;
  let film = id ? films.find(f => f.id === id) : films[0];
  if (!film) return;
  const dialog = make('dialog','cinema');
  const canvas = make('canvas','picture');
  canvas.width=1280;
  canvas.height=640;
  const c = canvas.getContext?.('2d');
  if (!c || !dialog.showModal) return;
  canvas.setAttribute('aria-hidden','true');
  const head=make('header','head');
  const title = make('strong','title');
  const select = make('select','titles');
  if (library) {
    select.setAttribute('aria-label','다른 사건 보기');
    for (const f of films) {
      const option=make('option','option',f.year+'년 · '+f.title);
      option.value=f.id;
      select.append(option);
    }
    select.addEventListener('change',()=>{
      film=films.find(f=>f.id===select.value);
      start(0);
    });
  }
  const speaking=make('div','dialogue');
  const who=make('strong','speaker');
  const words=make('span','words');
  speaking.setAttribute('aria-live','polite');
  speaking.setAttribute('aria-atomic','true');
  speaking.append(who,words);
  const controls=make('div','controls');
  const previous=control('back','이전',()=>jump(-1));
  const pause=control('pause','일시 정지',toggle);
  const next=control('next','다음',()=>jump(1));
  previous.setAttribute('aria-label','이전 장면');
  next.setAttribute('aria-label','다음 장면');
  const position=make('span','position');
  const track=make('div','track');
  const fill=make('div','fill');
  track.append(fill);
  const exitLabel=library?'표지로':'글로 읽기';
  const leave=control('exit',exitLabel,close);
  const finish=control('finish','',()=>{
    if (library) {
      film=films[(films.indexOf(film)+1)%films.length];
      start(0);
    } else {
      close();
      onClues();
    }
  });
  const sound=control('sound','',()=>{volume?.toggle();updateSound();});
  function updateSound(){
    sound.textContent=volume?.enabled()?'소리 끄기':'소리 켜기';
  }
  updateSound();
  head.append(library?select:title);
  if(volume)head.append(sound);
  head.append(leave);
  controls.append(previous,pause,next,position,finish);
  const setting=make('label','setting');
  const box=make('input','check');
  box.type='checkbox';
  box.checked=autoplay();
  box.addEventListener('change',()=>{
    try { localStorage.setItem(autoKey,box.checked?'on':'off'); } catch {}
  });
  if(!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
    setting.append(box, make('span','auto','새 사건 자동 재생'));
  }
  controls.append(setting);
  dialog.append(head,canvas,track,speaking,controls);
  let elapsed=0, index=0, paused=false, ended=false, frame, lastTime, lastPaint, closed=false;
  function sync() {
    const shot=film.shots[index];
    const caption=film.year+'년 · '+film.title;
    title.textContent=caption;
    dialog.setAttribute('aria-label',caption+' 애니메이션');
    select.value=film.id;
    who.textContent=speaker(shot);
    words.textContent=shot.line;
    position.textContent=(index+1)+' / '+film.shots.length;
    pause.textContent=ended?'다시 보기':paused?'재생':'일시 정지';
    previous.disabled=index===0;
    next.hidden=ended;
    next.textContent=index===film.shots.length-1?'끝으로':'다음';
    finish.hidden=!ended;
    finish.textContent=library?(film===films.at(-1)?'첫 편 보기':'다음 편'):(returnLabel || '단서 찾기');
    dialog.dataset.finished=String(ended);
    setting.hidden=ended||!setting.children.length;
  }
  function paint(){
    const shot=film.shots[index];
    const progress=Math.min(1,elapsed/(shotSeconds(shot)*1000));
    drawShot(c,shot,progress);
    fill.style.transform='scaleX('+((index+progress)/film.shots.length)+')';
  }
  function tick(now){
    if (closed || paused || ended) return;
    if (lastTime !== undefined) elapsed+=Math.min(now-lastTime,125);
    lastTime=now;
    if (elapsed>=shotSeconds(film.shots[index])*1000) {
      if (index+1<film.shots.length) return start(index+1);
      return end();
    }
    if (now-lastPaint>=32) {paint();lastPaint=now;}
    frame=requestAnimationFrame(tick);
  }
  function start(target,hold=false){
    if (frame!=null) cancelAnimationFrame(frame);
    index=target; ended=false; paused=hold;
    elapsed=hold?shotSeconds(film.shots[index])*500:0;
    lastTime=undefined;lastPaint=-Infinity;
    sync();paint();
    if(!hold){
      if(film.shots[index].sound) sfx?.(film.shots[index].sound);
      frame=requestAnimationFrame(tick);
    }
  }
  function end(){
    cancelAnimationFrame(frame);
    ended=true;
    elapsed=shotSeconds(film.shots[index])*1000;
    sync();paint();
  }
  function jump(delta){
    if (index+delta>=film.shots.length) return end();
    start(Math.max(0,index+delta),paused && !ended);
  }
  function toggle(){
    if (ended) return start(0);
    paused=!paused;
    if (paused) cancelAnimationFrame(frame);
    else { lastTime=undefined; frame=requestAnimationFrame(tick); }
    sync();
  }
  function hide(){ if(document.hidden && !paused && !ended) toggle(); }
  function close(){
    if(closed)return;
    closed=true;
    cancelAnimationFrame(frame);
    document.removeEventListener('visibilitychange',hide);
    if(dialog.open)dialog.close();
    dialog.remove();
    clearSets();
  }
  dialog.addEventListener('close',close);
  dialog.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.target===select||e.target===box)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();jump(e.key==='ArrowLeft'?-1:1);
    }
  });
  document.addEventListener('visibilitychange',hide);
  document.body.append(dialog);
  dialog.showModal();
  start(0);
  pause.focus({preventScroll:true});
  return close;
}
