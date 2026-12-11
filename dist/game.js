import {startGame, hasActiveRun, getRunNotebook} from './engine.js';
import {runArcade} from './arcade.js';
import {createSound} from './audio.js';

const byId = id => document.getElementById(id);
const game = byId('game');
const panel = byId('play-panel');
const folio = byId('folio');
const audio = createSound();
const art = {title:'title',stage:'stage',props:'props',costume:'costume',archive:'archive',ending:'ending'};
const phases = ['개막','첫 조사','흔적 추적','단서 연결','종막'];
const historyKey = 'margin-detectives-case-history-v1';
let history = [];
let cleanRun;
let currentScene = 'title';
let mode = 'home';
let lastFocus;
try {
  const stored = JSON.parse(localStorage.getItem(historyKey) || '[]');
  if (Array.isArray(stored)) history = stored.filter(r => typeof r?.route === 'string' && ['S','A','B'].includes(r.rank) && Number.isFinite(r.score)).slice(0,30);
} catch {}

function element(tag, text, css) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (css) node.className = css;
  return node;
}
function newButton(label, css, handler) {
  const button = element('button',label,css);
  button.type = 'button';
  button.addEventListener('click',handler);
  return button;
}
function setScene(key) {
  if (!Object.hasOwn(art,key)) return;
  audio.setScene(key);
  if (currentScene === key) return;
  currentScene = key;
  game.dataset.scene = key;
  const scene = game.querySelector('.scenery');
  scene.style.backgroundImage = 'url("./assets/' + art[key] + '.webp")';
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) scene.animate([{opacity:.62},{opacity:1}],{duration:360,easing:'ease-out'});
}
function setMode(value) {
  mode = value;
  if(value !== 'play') game.classList.remove('crate-scene');
  game.dataset.mode = value;
  byId('title-screen').hidden = byId('home-foot').hidden = value !== 'home';
  byId('play-hud').hidden = panel.hidden = value !== 'play';
  byId('result').hidden = value !== 'result';
}
function home() {
  cleanRun?.();
  cleanRun = null;
  setMode('home');
  setScene('title');
  byId('begin').querySelector('span').textContent = hasActiveRun() ? '수사 이어하기' : '수사 시작';
}
function openFolio(title, contents) {
  audio.sfx('tap');
  lastFocus = document.activeElement;
  byId('folio-title').textContent = title;
  byId('folio-content').replaceChildren(...contents);
  folio.showModal();
}
folio.addEventListener('close',() => {if(lastFocus?.isConnected) lastFocus.focus({preventScroll:true})});
byId('folio-close').onclick = () => folio.close();
folio.addEventListener('click',event => {
  if(event.target !== folio) return;
  const r = folio.getBoundingClientRect();
  if(event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) folio.close();
});
const para = text => element('p',text);
function records() {
  const entries = history.slice(0,6).map((r,i) => {
    const item = element('div',undefined,'folio-record');
    item.append(element('strong',r.rank+' 랭크  ·  '+r.score.toLocaleString('ko-KR')+'점'),para(r.route+'  /  '+(i===0?'최근 기록':r.date||'이전 기록')));
    return item;
  });
  if (!entries.length) entries.push(para('아직 인쇄된 호외가 없어. 용의 알을 찾아 첫 번째 사건 기록을 남겨 보자.'));
  openFolio('사건 기록',entries);
}
function showNotebook() {
  const entries = getRunNotebook().map(note => {
    const div = element('div',undefined,'folio-record');
    div.append(element('strong',note.title),para(note.text));
    return div;
  });
  if (!entries.length) entries.push(para('첫 장이 비어 있다. 무대 대본을 펼치면 수첩에 첫 기록이 남는다.'));
  openFolio('증거 수첩',entries);
}
function setProgress(step,clues,score) {
  byId('phase').textContent = phases[step-1] || '조사';
  byId('clue-count').textContent = clues+'/2';
  byId('pips').replaceChildren(...phases.map((_,i) => element('i',undefined,i<step?'on':'')));
  const scoreNode = byId('run-score');
  const delta = score - Number(scoreNode.dataset.value || 0);
  scoreNode.dataset.value = score;
  scoreNode.textContent = score.toLocaleString('ko-KR') + '점';
  if (delta > 0) {
    const gain = element('b', '+' + delta, 'score-gain');
    gain.setAttribute('aria-hidden','true');
    scoreNode.append(gain);
    window.setTimeout(() => gain.remove(), 1100);
  }
}
async function arcade(type) {
  const layer = byId('arcade-layer');
  const hud = game.querySelector('.hud');
  const nav = byId('play-hud');
  layer.hidden=false;
  nav.inert = hud.inert = true;
  audio.setScene(type);
  try {return await runArcade(layer,type,name=>audio.sfx(name))}
  finally {layer.hidden=true; layer.replaceChildren(); nav.inert=hud.inert=false; audio.setScene(currentScene)}
}
function finish(result) {
  history.unshift({...result,date:new Date().toLocaleDateString('ko-KR')});
  history=history.slice(0,30);
  try {localStorage.setItem(historyKey, JSON.stringify(history))} catch {}
  setMode('result');
  setScene('ending');
  const area=byId('result');
  const rank=element('span',result.rank,'rank');
  rank.setAttribute('aria-label',result.rank+' 랭크');
  const heading=element('h2','용의 알, 무사 귀환!');
  heading.tabIndex=-1;
  const actions=element('div',undefined,'home-actions');
  actions.append(newButton('다른 길로 재수사','gold-btn',begin),newButton('타이틀로','quiet-btn',home));
  area.replaceChildren(rank,element('span','여백 탐정단 호외 · 사건 해결','result-kicker'),heading,para(result.route+'  ·  '+result.score.toLocaleString('ko-KR')+'점'),actions);
  heading.focus({preventScroll:true});
}
function begin() {
  cleanRun?.();
  setMode('play');
  audio.sfx('tap');
  cleanRun=startGame({panel,setScene,sfx:name=>audio.sfx(name),setProgress,arcade,finish,exit:home});
}
byId('begin').onclick = begin;
byId('records').onclick = records;
byId('notes').onclick = showNotebook;
byId('leave').onclick = () => {audio.sfx('tap');home();byId('begin').focus()};
byId('help-open').onclick = () => openFolio('탐정의 조작 수첩',[
  para('현장의 물건이나 조사 행동을 눌러 단서를 모아. 수첩에 모인 두 기록을 연결하면 숨겨진 상자를 찾을 수 있어.'),
  para('흔적 추적은 불이 켜진 자리를 터치하거나 숫자 키를 눌러. 잠금 다이얼은 바늘이 금빛 구간에 왔을 때 터치하거나 스페이스를 눌러.'),
  para('조사 장면은 자동 저장돼. 타이틀로 돌아가도 같은 브라우저에서 이어 할 수 있어.')
]);
function updateSound() {
  const key=audio.getEnabled()?'volume':'mute';
  const label=key==='volume'?'소리 끄기':'소리 켜기';
  const button=byId('sound');
  button.querySelector('use').setAttribute('href','#'+key);
  button.setAttribute('aria-label',label); button.title=label;
  button.setAttribute('aria-pressed',String(audio.getEnabled()));
}
byId('sound').onclick=()=>{audio.setEnabled(!audio.getEnabled());updateSound();if(audio.getEnabled()) audio.sfx('clue')};
const fullscreen=byId('fullscreen');
fullscreen.hidden=!document.fullscreenEnabled;
fullscreen.onclick=async()=>{
  try {if(document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen()}
  catch {openFolio('화면 크기', [para('이 창에서는 전체 화면을 열 수 없어. 지금 화면에서도 모든 조작을 할 수 있어.')])}
};
document.addEventListener('fullscreenchange',()=>{const label=document.fullscreenElement?'전체 화면 종료':'전체 화면';fullscreen.title=label;fullscreen.setAttribute('aria-label',label)});
const spots = element('div',undefined,'scene-spots');
game.insertBefore(spots,panel);
const targets = {
  'open-script':[['대본','open-script',56,48]],props:[['소품실','props',36,43],['의상실','costume',72,46]],
  'inspect-piece':[['조사','inspect-piece',60,41]],'open-notebook':[['수첩','open-notebook',65,43]]
};
new MutationObserver(()=>{
  spots.replaceChildren();
  const crateChoice = mode === 'play' && Boolean(panel.querySelector('[data-action="box-blue"]'));
  game.classList.toggle('crate-scene',crateChoice);
  if (crateChoice) {
    for (const [id,name,x] of [['red','빨간 상자',45],['yellow','노란 상자',58],['blue','파란 상자',72]]) {
      const spot = newButton(name,'scene-spot chest-spot',()=>panel.querySelector('[data-action="box-'+id+'"]')?.click());
      spot.tabIndex=-1;
      spot.setAttribute('aria-hidden','true');
      spot.style.setProperty('--cx',x);
      spots.append(spot);
    }
    return;
  }
  if(mode!=='play') return;
  const first=panel.querySelector('button[data-action]')?.dataset.action;
  for (const [label,action,x,y] of targets[first]||[]) {
    const spot=newButton(label,'scene-spot',()=>panel.querySelector('[data-action="'+action+'"]')?.click());
    spot.tabIndex=-1;
    spot.setAttribute('aria-hidden','true');
    spot.style.setProperty('--sx',x+'%');spot.style.setProperty('--sy',y+'%');
    spots.append(spot);
  }
}).observe(panel,{childList:true});
const dust = game.querySelector('.dust');
for(let i=0;i<17;i++) {
  const mote=document.createElement('i');
  mote.style.left=((i*47+11)%100)+'%';
  mote.style.animationDelay=-(i*1.83)+'s';
  mote.style.animationDuration=(10+i%7)+'s';
  dust.append(mote);
}
updateSound();
home();
for(const file of ['stage','props','costume','archive','ending']) {const img=new Image();img.decoding='async';img.src='./assets/'+file+'.webp'}
