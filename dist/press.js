import { startRiver, riverActive, riverCollection, riverReset, riverBooks, riverBook } from './river-engine.js';
import { volumes, endings } from './river-story.js';
import { sources, outsideHistory } from './river-sources.js';
import { createPressSound } from './press-audio.js';

const el = id => document.getElementById(id);
const game = el('press-game');
const panel = el('river-panel');
const library = el('library');
const audio = createPressSound();
const backgrounds = {
  title: 'title-river', print: 'print', school: 'school', archive: 'archive-historical', dawn: 'dawn', today: 'today',
  'interlude-1919': 'interlude-1919', 'interlude-1929': 'interlude-1929',
  'interlude-1942': 'interlude-1942', 'interlude-1945': 'interlude-1945'
};
const dates = {march:'1919년 3월 1일',gwangju:'1929년 11월 3일',language:'1942년 10월',liberation:'1945년 8월 15일'};
const soundNames = {tap:'tap',clue:'paper',miss:'invalid',win:'match',pulse:'press',paper:'paper',match:'match',press:'press',invalid:'invalid'};
const editionsKey = 'yeobaek-people-endings-v1';
let cleanup;
let currentScene = 'title';
let previousFocus;
let savedEndings = [];
try {
  const saved=JSON.parse(localStorage.getItem(editionsKey)||'[]');
  if (Array.isArray(saved)) savedEndings=saved.filter(id=>endings.some(e=>e.id===id));
} catch {}
function tag(type,txt,cls) {
  const n=document.createElement(type);
  if(txt !== undefined) n.textContent=txt;
  if(cls) n.className=cls;
  return n;
}
function button(txt,cls,fn) {
  const n=tag('button',txt,cls);
  n.type='button'; n.addEventListener('click',fn);
  return n;
}
const p=text=>tag('p',text);
function sourceLink(label,url) {
  const link=tag('a',label,'source-anchor'); link.href=url;link.target='_blank';link.rel='noopener noreferrer';
  return link;
}
function scene(key) {
  if(!Object.hasOwn(backgrounds,key)) return;
  audio.setScene(key);
  if(key === currentScene) return;
  currentScene=key;
  game.dataset.scene=key;
  const layer=game.querySelector('.backdrop');
  layer.style.backgroundImage='url("./assets/'+backgrounds[key]+'.webp")';
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches && layer.animate) layer.animate([{opacity:.6},{opacity:1}],{duration:350});
}
function mode(value) {
  game.dataset.mode=value;
  el('cover').hidden=el('timeline').hidden=value!=='home';
  el('home-btn').hidden=value==='home';
  panel.hidden=el('notes-btn').hidden=el('desk-status').hidden=value!=='play';
  el('colophon').hidden=value!=='result';
}
function home() {
  cleanup?.(); cleanup=null;
  mode('home');scene('title');
  el('begin').querySelector('span').textContent=riverActive()?'읽던 장 이어가기':'첫 장 펼치기';
}
function status(info) {
  const year=info.year || volumes[info.chapter-1].year;
  el('chapter-hud').textContent=(info.phase==='epilogue'?'오늘 · ':'')+year+'년';
  el('found-hud').textContent='연결 '+info.found+'/'+info.total;
  el('ink-hud').hidden=info.mode!=='challenge';
  el('ink-hud').textContent='잉크 '+info.ink;
}
function finish(result) {
  if(!savedEndings.includes(result.endingId)) {
    savedEndings.push(result.endingId);
    try {localStorage.setItem(editionsKey,JSON.stringify(savedEndings))} catch {}
  }
  mode('result');scene('today');
  const area=el('colophon');
  const title=tag('h2','《여백의 사람들》 완간');title.id='colophon-title';title.tabIndex=-1;
  const actions=tag('div',undefined,'ending-actions');
  actions.append(button('내가 엮은 소설 읽기','primary',()=>openBook(result.bookId)),button('내 책장','ghost',()=>openArchive('books')),button('표지로','ghost',home));
  area.replaceChildren(tag('span','모란인쇄소 · 판권지','c-kicker'),title,p('「'+result.endingTitle+'」를 담은 한 권이 나왔다. 열두 살 은서가 그린 신발에서 오늘의 윤슬에게까지, 이번 판에서 만난 사람들의 이야기가 이어진다.'),actions);
  title.focus({preventScroll:true});
}
function start() {
  cleanup?.();
  audio.sfx('press');mode('play');
  cleanup=startRiver({panel,setScene:scene,sfx:key=>audio.sfx(soundNames[key]||'tap'),status,finish,exit:home});
}
function showDialog(title, reading=false) {
  if(!library.open) previousFocus=document.activeElement;
  library.classList.toggle('is-reading',reading);
  el('library-title').textContent=title;
  el('library-body').replaceChildren();
  if(!library.open) library.showModal();
  return el('library-body');
}

// Remember each edition independently, including when persistent storage is unavailable.
const sessionBookmarks=new Map();
function bookmarkedPage(id) {
  if(sessionBookmarks.has(id)) return sessionBookmarks.get(id);
  try {
    const stored=Number(localStorage.getItem('yeobaek-bookmark-v1:'+id));
    if(Number.isSafeInteger(stored)&&stored>0) return stored;
  } catch {}
  return 1;
}
function rememberPage(id, page) {
  try {
    localStorage.setItem('yeobaek-bookmark-v1:'+id,String(page));
    sessionBookmarks.delete(id);
  } catch {sessionBookmarks.set(id,page)}
}
function shelfContent() {
  const editions=riverBooks();
  if(!editions.length) return [p('아직 책장이 비어 있다. 이야기를 끝까지 엮으면 내가 고른 기록과 결말이 한 권의 소설로 남는다.')];
  const shelf=tag('ol',undefined,'edition-shelf');
  editions.forEach((edition,index)=>{
    const number=editions.length-index;
    const mark=bookmarkedPage(edition.id);
    const item=tag('li');
    const open=button('', 'edition-open',()=>openBook(edition.id));
    const cover=tag('span',undefined,'edition-cover');
    cover.setAttribute('aria-hidden','true');
    cover.dataset.ending=edition.endingId;
    const copy=tag('span',undefined,'edition-info');
    const metadata='제'+number+'판 · '+edition.title+(edition.legacy?' · 이전 기록 복원본':'');
    copy.append(tag('small',metadata),tag('strong',edition.endingTitle),tag('span',mark>1?mark+'쪽부터 이어 읽기':'첫 쪽 펼치기'));
    open.append(cover,copy);item.append(open);shelf.append(item);
  });
  return [shelf];
}

function openBook(id) {
  const book=riverBook(id);
  if(!book?.pages.length) {openArchive('books');return}
  const body=showDialog(book.title,true);
  const reader=tag('div',undefined,'edition-reader');
  const tools=tag('div',undefined,'book-tools');
  const back=button('내 책장','book-back',()=>openArchive('books'));
  const contents=tag('label',undefined,'book-contents');
  const jump=tag('select');
  contents.append(tag('span','목차'),jump);
  book.pages.forEach((page,index)=>{
    const option=tag('option',(index+1)+'쪽 · '+page.year+'년 · '+page.title);
    option.value=String(index);jump.append(option);
  });
  tools.append(back,contents);

  const spread=tag('article',undefined,'book-spread');
  spread.setAttribute('aria-labelledby','book-page-title');
  const figure=tag('figure',undefined,'book-illustration');
  const illustration=tag('img');figure.append(illustration);
  const sheet=tag('div',undefined,'book-sheet');
  const section=tag('p',undefined,'book-section');
  const title=tag('h3');title.id='book-page-title';title.tabIndex=-1;
  title.setAttribute('aria-describedby','book-page-count');
  const prose=tag('div',undefined,'book-prose');
  sheet.append(section,title,prose);spread.append(figure,sheet);

  const turns=tag('nav',undefined,'book-turns');
  turns.setAttribute('aria-label','소설 쪽 넘기기');
  const previous=button('이전 쪽','book-turn',()=>turn(index-1));
  const counter=tag('span',undefined,'book-counter');counter.id='book-page-count';
  const next=button('다음 쪽','book-turn',()=>turn(index+1));
  turns.append(previous,counter,next);
  reader.append(tools,spread,turns);body.append(reader);
  let index=Math.min(book.pages.length,bookmarkedPage(book.id))-1;
  function render() {
    const page=book.pages[index];
    illustration.src=page.image;illustration.alt=page.alt||'';
    figure.classList.toggle('is-card',page.image.includes('/cards/'));
    section.textContent=page.year+'년 · '+page.label;
    title.textContent=page.title;
    prose.replaceChildren(...page.body.map(p));
    jump.value=String(index);counter.textContent=(index+1)+' / '+book.pages.length+'쪽';
    previous.disabled=index===0;next.disabled=index===book.pages.length-1;
    spread.scrollTop=0;sheet.scrollTop=0;library.scrollTop=0;
    title.focus({preventScroll:true});
  }
  function turn(target) {
    if(!Number.isInteger(target)||target<0||target>=book.pages.length||target===index) return;
    index=target;rememberPage(book.id,index+1);audio.sfx('paper');render();
  }
  jump.addEventListener('change',()=>turn(Number(jump.value)));
  reader.addEventListener('keydown',event=>{
    if(event.target===jump||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey) return;
    const step=event.key==='ArrowLeft'?-1:event.key==='ArrowRight'?1:0;
    if(step) {event.preventDefault();turn(index+step)}
  });
  render();
}
function record(title,parts) {
  const wrap=tag('article',undefined,'record-entry');wrap.append(tag('strong',title),...parts);return wrap;
}
function facts(key) {
  const source=sources[key];
  const info=tag('section',undefined,'history-fact');
  info.append(tag('h3',source.title),p(source.summary),sourceLink(source.institution+' · 역사 해설',source.url));
  for(const item of source.records||[]) {
    const wrap=record(item.title,[p(item.description),sourceLink(item.institution+' · 소장 자료 열기',item.url)]);
    info.append(wrap);
  }
  return info;
}
function notesContent() {
  const nodes=[];
  const set=riverCollection();
  if(set.length) {
    nodes.push(p('엮어 낸 기록 '+set.length+'/8. 제목을 누르면 어떤 두 문장이 만났는지 다시 읽을 수 있다.'));
    for(const n of set) {
      const row=tag('details',undefined,'notepage');
      row.append(tag('summary',n.title),p(n.text));nodes.push(row);
    }
  } else nodes.push(p('아직 빈 기록첩이다. 서로 다른 카드의 문장 두 개로 하나의 해석을 엮으면 첫 쪽이 이곳에 남는다.'));
  if(savedEndings.length) nodes.push(record('펴낸 마지막 쪽',savedEndings.map(id=>p(endings.find(e=>e.id===id).title))));
  if(riverActive()) {
    nodes.push(button('처음부터 새로 읽기','reset-link',()=>{
      const body=showDialog('새 판을 펼칠까요?');
      const actions=tag('div',undefined,'ending-actions');
      actions.append(button('읽던 판 간직하기','ghost',()=>openArchive('notes')),button('새 판 펼치기','primary',()=>{
        riverReset();library.close();start();
      }));
      body.append(p('현재 장에서 고른 문장과 잉크는 새로 시작합니다. 이미 엮은 기록과 완간한 결말은 보관함에 남습니다.'),actions);
    }));
  }
  try {
    if (localStorage.getItem('egg-run-v1') || localStorage.getItem('margin-detectives-case-history-v1')) {
      const old=tag('a','이전에 플레이한 《사라진 용의 알》 열기');old.href='./first-case.html';nodes.push(record('이전 판의 저장 기록',[old]));
    }
  } catch {}
  return nodes;
}
function people() {
  const entries=[
    ['eunseo','은서','1919년, 열두 살','모란인쇄소의 딸. 뒤집힌 납 글자를 손바닥에 얹고 읽는다. 집 앞에서 들은 소리를 적기 시작한다.'],
    ['dajeong','다정','1942년, 열두 살','은서의 딸. 어머니가 남긴 종이의 여백에서 한 번도 책에 실리지 않은 사람들의 목소리를 읽는다.']
  ];
  const nodes=[p('모란인쇄소와 인물들은 창작입니다. 인물이 사는 시대의 실제 사건은 역사 연표에서 확인할 수 있습니다.')];
  for(const [file,name,year,bio] of entries){
    const item=tag('article',undefined,'person');
    const picture=document.createElement('img');picture.src='./assets/'+file+'.webp';picture.alt='';picture.width=80;picture.height=95;
    const text=tag('div');text.append(tag('strong',name+' · '+year),p(bio));item.append(picture,text);nodes.push(item);
  }
  nodes.push(record('인쇄소에서 쓰는 말',[p('활자는 글씨를 볼록하게 새긴 작은 금속 조각이다. 조판공은 활자를 한 줄씩 짠다. 교정쇄는 잘못된 곳을 고치려고 책을 내기 전에 먼저 찍어 본 종이다.')]));
  return nodes;
}
function openArchive(section='notes',selected) {
  const navigating=library.open;
  const body=showDialog('기록 보관함');
  const tabs=tag('div',undefined,'archive-tabs');tabs.setAttribute('aria-label','보관함 항목');
  let currentTab;
  for(const [id,label] of [['notes','내 기록첩'],['books','내 책장'],['history','역사 연표'],['people','인물첩']]){
    const b=button(label,'',()=>openArchive(id));b.setAttribute('aria-pressed',String(section===id));tabs.append(b);
    if(section===id) currentTab=b;
  }
  body.append(tabs);
  if(section==='history') {
    body.append(p('네 장의 배경이 된 실제 사건입니다. 게임 속 가족의 말과 인쇄소 문서는 이 시대를 바탕으로 창작했습니다.'));
    for(const key of Object.keys(sources)){
      const row=tag('details',undefined,'notepage');
      row.open=selected===key;
      row.append(tag('summary',dates[key]+' · '+sources[key].title),facts(key));body.append(row);
      const side = outsideHistory[key];
      if(side) {
        const extra = tag('details',undefined,'notepage');
        extra.append(tag('summary',side.date+' · '+side.title),p(side.summary),sourceLink(side.institution+' · 역사 해설',side.url));
        body.append(extra);
      }
    }
  } else if(section==='books') body.append(...shelfContent());
  else body.append(...(section==='people'?people():notesContent()));
  if(navigating) currentTab?.focus({preventScroll:true});
}
el('begin').onclick=start;
el('home-btn').onclick=()=>{audio.sfx('paper');home();el('begin').focus()};
el('notes-btn').onclick=el('archive-btn').onclick=()=>{audio.sfx('paper');openArchive('notes')};
document.querySelectorAll('[data-source]').forEach(b=>b.addEventListener('click',()=>{audio.sfx('paper');openArchive('history',b.dataset.source)}));
el('close-library').onclick=()=>library.close();
library.addEventListener('close',()=>{if(previousFocus?.isConnected && previousFocus.getClientRects().length) previousFocus.focus({preventScroll:true})});
library.addEventListener('click',e=>{
  if(e.target!==library)return;
  const r=library.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)library.close();
});
function updateSound(){
  const on=audio.getEnabled();const b=el('volume-btn');
  b.title=on?'소리 끄기':'소리 켜기';b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(on));
  b.querySelector('use').setAttribute('href',on?'#sound':'#muted');
}
el('volume-btn').onclick=()=>{audio.setEnabled(!audio.getEnabled());updateSound();audio.sfx('paper')};
const size=el('size-btn');size.hidden=!document.fullscreenEnabled;
size.onclick=async()=>{try{if(document.fullscreenElement) await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{const body=showDialog('화면 크기');body.append(p('이 창에서는 전체 화면 기능을 사용할 수 없습니다. 현재 화면에서 그대로 플레이할 수 있습니다.'))}};
document.addEventListener('fullscreenchange',()=>{size.title=document.fullscreenElement?'전체 화면 종료':'전체 화면';size.setAttribute('aria-label',size.title)});
home();updateSound();
