import { startRiver, riverActive, riverCollection, riverReset, riverBooks, riverBook, riverJourney, riverNotes } from './river-engine.js';
import { volumes, endings } from './river-story.js';
import { sources, outsideHistory } from './river-sources.js';
import { createPressSound } from './press-audio.js';
import { storyMotion } from './story-motion.js';
import { playFilm } from './film.js';

const el = id => document.getElementById(id);
const game = el('press-game');
const panel = el('river-panel');
const library = el('library');
const audio = createPressSound();
const filmVolume = {enabled:audio.getEnabled, toggle:()=>{audio.setEnabled(!audio.getEnabled());updateSound();}};
const backgrounds = {
  treaty: 'press-1905', annex: 'press-1910', 'interlude-1905': 'interlude-1905',
  title: 'title-river', print: 'print', school: 'school', archive: 'archive-historical', dawn: 'dawn', today: 'today', 'today-signed': 'today-signed',
  'interlude-1919': 'interlude-1919', 'interlude-1929': 'interlude-1929',
  children: 'story-children', june: 'story-june', village: 'story-village', spelling: 'story-spelling',
  runner: 'story-runner', chongqing: 'story-chongqing',
  'interlude-1923': 'interlude-1923', 'interlude-1931': 'interlude-1931', 'interlude-1936': 'interlude-1936',
  'interlude-1942': 'interlude-1942', 'interlude-1945': 'interlude-1945'
};
const caseCount = volumes.reduce((sum, volume) => sum + volume.puzzles.length, 0);
const dates = {
  treaty:'1905년 11월 17일', annex:'1910년 8월 22일·29일', march:'1919년 3월 1일',
  children:'1923년 5월 1일', june:'1926년 6월 10일', gwangju:'1929년 11월 3일',
  village:'1931년 여름', spelling:'1933년 10월 29일', runner:'1936년 8월', chongqing:'1940년 9월 17일',
  language:'1942년 10월', liberation:'1945년 8월 15일'
};
const soundNames = {clue:'paper',miss:'invalid',win:'match',pulse:'press'};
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
  audio.setScene(key === 'today-signed' ? 'today' : key);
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
  const journey = riverJourney();
  el('begin').querySelector('span').textContent = journey ? '이어서 플레이' : riverBooks().length ? '새로 플레이' : '첫 사건 시작';
  el('new-play').hidden = !journey;
  el('other-start').textContent = journey ? '먼저 조작 연습하기' : '혼자 추리하기 · 잉크 도전';
  el('cover-place').textContent = journey
    ? journey.year + '년 · 사건 ' + journey.found + '/' + journey.total + ' 해결'
    : '1905년부터 광복까지 · 역사 추리 게임';
  el('cover-question').textContent = journey?.title || '원고에서 사라진 이름, 누가 지웠을까?';
  const earlier = journey && journey.total < caseCount;
  el('cover-control').textContent = journey
    ? journey.next + (earlier ? ' 새 사건까지 보려면 ‘새로 플레이’로 ' + caseCount + '개 사건을 시작해.' : '')
    : '그림 속 인물들을 돕고 카드에서 단서 두 줄을 찾아봐. 사건 ' + caseCount + '개를 풀면 네 이야기가 한 권의 책이 돼.';
}

function openMap() {
  const journey = riverJourney();
  const notes = journey ? riverNotes() : [];
  const routeVolumes = journey?.volumes || volumes;
  const total = journey?.total || caseCount;
  const body = showDialog('사건 지도');
  library.classList.add('is-map');
  const summary = tag('div', undefined, 'route-intro');
  const go = button(journey ? '계속하기' : '첫 사건 시작', 'primary', () => {
    library.close();
    if (game.dataset.mode === 'home') start();
  });
  const directions = tag('div');
  directions.append(tag('strong', journey ? journey.title : '사라진 이름의 비밀을 찾아라'),
    p(journey?.next || '한 사건마다 카드 두 장에서 한 줄씩 찾아. 사건 ' + total + '개를 풀면 내 책이 완성돼.'));
  summary.append(directions, go);
  body.append(summary);
  const route = tag('ol', undefined, 'case-route');
  const found = journey?.found || 0;
  const current = journey ? journey.chapter : 0;
  const between = journey && ['interlude','aftermath','closing'].includes(journey.phase);
  let index = 0;
  for (const [chapter, vol] of routeVolumes.entries()) {
    const era = tag('li', undefined, 'route-era');
    const illustration = tag('img');
    illustration.src = './assets/' + backgrounds[vol.puzzles[0].scene] + '.webp';
    illustration.alt = '';
    const list = tag('div');
    const years = [...new Set(vol.puzzles.map(p => p.year || vol.year))];
    const span = years.join('·');
    list.append(tag('strong', span + '년 · ' + vol.title));
    if (current === chapter && found < total) era.setAttribute('aria-current', 'step');
    for (const puzzle of vol.puzzles) {
      const solved = index < found;
      const active = index === found && !between;
      const status = solved ? '해결' : active ? '지금' : '다음';
      const row = tag(solved ? 'details' : 'div', undefined, 'route-node');
      row.dataset.state = solved ? 'solved' : active ? 'current' : 'future';
      const caption = tag(solved ? 'summary' : 'span');
      caption.append(tag('b', status), tag('span', (years.length > 1 ? (puzzle.year || vol.year) + '년 · ' : '') + puzzle.title));
      row.append(caption);
      if (solved) row.append(p(notes[index].text));
      list.append(row);
      index++;
    }
    era.append(illustration, list);
    route.append(era);
  }
  const progress = '해결한 사건 ' + found + '/' + total + ' · ' + (journey?.score || 0) + '점';
  body.append(route, tag('p', progress + (found === total ? ' · 마지막 이야기를 담아 네 책을 완성해.' :
    ' · 마지막에는 2026년의 독자에게 책이 닿아.'), 'route-goal'));
  if (journey) body.append(button('새로 플레이','reset-link',()=>confirmReplay(openMap)));
  go.focus({preventScroll:true});
}

function status(info) {
  const year=info.year;
  const toggle=el('story-btn');
  toggle.hidden=info.phase!=='puzzle';
  toggle.dataset.reading=String(info.reading);
  toggle.title=info.reading?'추리 화면으로':'사건 이야기 읽기';
  toggle.setAttribute('aria-label',toggle.title);
  toggle.querySelector('use').setAttribute('href', info.reading?'#cards':'#book');
  el('story-label').textContent=info.reading?'추리 화면':'사건 이야기';
  el('chapter-hud').textContent=(info.phase==='epilogue'?'오늘 · ':'')+year+'년';
  el('found-hud').textContent=info.found+'/'+info.total;
  el('ink-hud').hidden=info.mode!=='challenge';
  el('ink-hud').textContent='잉크 '+info.ink;
}
function finish(result) {
  if(!savedEndings.includes(result.endingId)) {
    savedEndings.push(result.endingId);
    try {localStorage.setItem(editionsKey,JSON.stringify(savedEndings))} catch {}
  }
  mode('result');scene(result.endingId === 'signed' ? 'today-signed' : 'today');
  const area=el('colophon');
  const title=tag('h2','《여백의 사람들》 완간');title.id='colophon-title';title.tabIndex=-1;
  const actions=tag('div',undefined,'ending-actions');
  actions.append(button('내가 엮은 소설 읽기','primary',()=>openBook(result.bookId)),button('내 책장','ghost',()=>openArchive('books')),button('새로 플레이','ghost',()=>start()),button('표지로','ghost',home));
  area.replaceChildren(tag('span','사건 '+result.total+'/'+result.total+' 해결 · '+result.score+'점','c-kicker'),title,p('「'+result.endingTitle+'」를 담은 한 권이 나왔다. 열두 살 은서가 그린 신발에서 오늘의 윤슬에게까지, 이번 판에서 만난 사람들의 이야기가 이어진다.'),actions);
  title.focus({preventScroll:true});
}
function start(entry='guided') {
  cleanup?.();
  audio.sfx('press');mode('play');
  const saved=riverActive();
  cleanup=startRiver({panel,storyButton:el('story-btn'),setScene:scene,sfx:key=>audio.sfx(soundNames[key]||key),volume:filmVolume,status,finish,exit:home,showHelp},saved?undefined:entry);
}
let bookMotion;
function stopBookMotion() {
  bookMotion?.dispose();
  bookMotion=undefined;
}
library.addEventListener('close',stopBookMotion);
function showDialog(title, reading=false) {
  stopBookMotion();
  if(!library.open) previousFocus=document.activeElement;
  library.classList.toggle('is-reading',reading);
  library.classList.remove('is-map');
  library.scrollTop=0;
  el('library-title').textContent=title;
  el('library-body').replaceChildren();
  if(!library.open) library.showModal();
  return el('library-body');
}

function confirmReplay(onCancel = () => library.close()) {
  const journey = riverJourney();
  if (!journey) { library.close(); start(); return; }
  const body = showDialog('1905년부터 새로 시작할까?');
  const actions = tag('div',undefined,'replay-actions');
  const cancel = button('취소','ghost',onCancel);
  actions.append(cancel,button('새로 플레이','primary',()=>{
    riverReset();
    library.close();
    start('guided');
  }));
  body.append(tag('strong', journey.year + '년 · 사건 ' + journey.found + '/' + journey.total + ' 해결'),
    p('새 판에서는 사건 ' + caseCount + '개를 풀게 돼. 지금 하던 판은 이어 할 수 없어. 기록첩에 모은 단서와 책장에 있는 책은 그대로 남아.'),actions);
  cancel.focus({preventScroll:true});
}

function chooseStart() {
  if(riverActive()) {showHelp();return}
  const body=showDialog('어떻게 사건을 풀까?');
  const list=tag('div',undefined,'start-choices');
  for(const [id,title,description] of [
    ['free','혼자 추리하기','두 문장을 모아 추리를 확인할 때까지 어떤 단서가 맞는지 알려 주지 않아. 몇 번이고 다시 해도 돼.'],
    ['challenge','잉크 세 방울 도전','추리 확인에 실패하면 한 방울을 써. 세 방울을 다 쓰면 그 장부터 다시 도전해.']
  ]) {
    const pick=button('','start-choice',()=>{library.close();start(id)});
    pick.dataset.startMode=id;
    pick.append(tag('strong',title),tag('span',description));list.append(pick);
  }
  body.append(list);
  list.firstElementChild.focus({preventScroll:true});
}

function showHelp() {
  audio.sfx('paper');
  const body=showDialog('게임 방법');
  const guide=tag('div',undefined,'help-practice');
  const heading=tag('h3','연습 · 종이별을 찾아라');
  const instruction=p('이야기를 읽고 ‘단서 찾기’를 눌러. 그림 카드 두 장에서 한 줄씩 골라 두 줄에 모두 맞는 추리를 확인해 봐. 위쪽 ‘사건 이야기’를 누르면 언제든 다시 읽을 수 있어.');
  const playScene=p('그림을 누르면 인물을 도울 수 있어. 반짝이는 번호를 누르거나 행동을 골라 봐. 마지막에 고른 행동이 네 책에 남아. 바로 추리를 시작해도 돼.');
  const exercise=tag('div',undefined,'help-exercise');
  const feedback=tag('p',undefined,'help-feedback');
  feedback.setAttribute('role','status');
  const saved=riverJourney();
  if(saved) {
    const current=tag('div',undefined,'history-fact');
    current.append(tag('strong',saved.title),p(saved.next));
    guide.append(current);
  }
  const leaveText=saved?'읽던 사건으로':game.dataset.mode==='home'?'첫 사건 시작':'원래 화면으로';
  const leave=button(leaveText,'help-leave',()=>{
    library.close();
    if(game.dataset.mode==='home') start();
  });
  guide.append(instruction,playScene,heading,exercise,feedback,leave);body.append(guide);

  const steps=[
    {label:'첫 번째 카드 · 미나의 쪽지', question:'종이별을 어디에 넣었을까?', answers:[
      ['yellow','종이별은 노란색이야.','별 색깔을 알게 됐어. 이번에는 어디에 넣었는지 찾아봐.'],
      ['star-envelope','종이별을 봉투에 넣었어.']
    ]},
    {label:'두 번째 카드 · 준이의 쪽지', question:'그 봉투는 어디로 갔을까?', answers:[
      ['envelope-green','그 봉투를 초록 상자에 넣었어.'],
      ['wood','상자는 나무로 만들었어.','상자의 재료를 알게 됐어. 봉투가 들어간 쪽은 어느 상자일까?']
    ]},
    {label:'두 문장을 이으면', question:'종이별은 어느 상자 안에 있을까?', answers:[
      ['green','초록 상자'],
      ['red','빨간 상자','봉투가 들어간 상자의 색깔을 다시 살펴봐.']
    ]}
  ];
  const clues=[];
  function draw(index,focus=true) {
    exercise.replaceChildren();feedback.textContent='';
    if(clues.length) {
      const found=tag('ul',undefined,'help-found');
      found.setAttribute('aria-label','내가 고른 단서');
      for(const clue of clues) found.append(tag('li',clue));
      exercise.append(found);
    }
    if(index===steps.length) {
      const done=tag('strong','맞았어. 종이별이 봉투에 있고 봉투는 초록 상자에 있으니, 별도 그 안에 있어.','help-done');
      done.tabIndex=-1;
      const replay=button('다시 해 보기','help-replay',()=>{clues.length=0;draw(0)});
      replay.dataset.helpAction='replay';exercise.append(done,replay);done.focus({preventScroll:true});return;
    }
    const step=steps[index];
    const label=tag('span',step.label,'help-label');
    const prompt=tag('h4',step.question);prompt.tabIndex=-1;
    const answers=tag('div',undefined,'help-answers');
    for(const [id,answer,tryAgain] of step.answers) {
      const pick=button(answer,'help-answer',()=>{
        if(tryAgain) {feedback.textContent=tryAgain;return}
        if(index<2) clues.push(answer);
        audio.sfx('paper');draw(index+1);
      });
      pick.dataset.helpAction=id;answers.append(pick);
    }
    exercise.append(label,prompt,answers);
    if(focus) prompt.focus({preventScroll:true});
  }
  draw(0,false);
  heading.tabIndex=-1;heading.focus({preventScroll:true});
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
    stopBookMotion();
    illustration.src=page.image;illustration.alt=page.alt||'';
    if(page.portrait) bookMotion=storyMotion(figure,illustration,page.portrait,{memory:page.memory});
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
    nodes.push(p('엮어 낸 기록 '+set.length+'/'+caseCount+'. 제목을 누르면 어떤 두 문장이 만났는지 다시 읽을 수 있다.'));
    for(const n of set) {
      const row=tag('details',undefined,'notepage');
      row.append(tag('summary',n.title),p(n.text));nodes.push(row);
    }
  } else nodes.push(p('아직 빈 기록첩이다. 서로 다른 카드의 문장 두 개로 하나의 해석을 엮으면 첫 쪽이 이곳에 남는다.'));
  if(savedEndings.length) nodes.push(record('펴낸 마지막 쪽',savedEndings.map(id=>p(endings.find(e=>e.id===id).title))));
  if(riverActive()) nodes.push(button('새로 플레이','reset-link',()=>confirmReplay(()=>openArchive('notes'))));
  try {
    if (localStorage.getItem('egg-run-v1') || localStorage.getItem('margin-detectives-case-history-v1')) {
      const old=tag('a','이전에 플레이한 《사라진 용의 알》 열기');old.href='./first-case.html';nodes.push(record('이전 판의 저장 기록',[old]));
    }
  } catch {}
  return nodes;
}
function people() {
  const entries=[
    ['okbun','옥분','1905년과 1910년','은서의 어머니. 인쇄소에 찾아온 아이의 물음에서 시작해 가족의 첫 공책을 엮는다.'],
    ['eunseo','은서','1919년, 열두 살','모란인쇄소의 딸. 뒤집힌 납 글자를 손바닥에 얹고 읽는다. 집 앞에서 들은 소리를 적기 시작한다.'],
    ['eunseo-1929','은서','1929년, 스물두 살','사촌 보람이 보낸 편지의 한마디가 마음에 걸려 광주로 향한다.'],
    ['dajeong','다정','1942년, 열두 살','은서의 딸. 어머니가 남긴 종이의 여백에서 한 번도 책에 실리지 않은 사람들의 목소리를 읽는다.'],
    ['dajeong-1945','다정','1945년, 열다섯 살','광복을 맞은 날, 막례 할머니와 함께 의자를 문 앞으로 옮긴다.']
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
    body.append(p('서장부터 광복까지, 이야기의 배경이 된 실제 사건입니다. 게임 속 가족의 말과 인쇄소 문서는 이 시대를 바탕으로 창작했습니다.'));
    for(const key of Object.keys(dates)){
      const row=tag('details',undefined,'notepage');
      row.open=selected===key;
      row.append(tag('summary',dates[key]+' · '+sources[key].title),facts(key));body.append(row);
      if (row.open) row.scrollIntoView({ block: 'nearest' });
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
el('map-btn').onclick=el('home-map').onclick=openMap;
el('begin').onclick=()=>start('guided');
el('cinema-btn').onclick=()=>playFilm({sfx:audio.sfx,volume:filmVolume});
el('new-play').onclick=()=>confirmReplay();
el('other-start').onclick=chooseStart;
el('help-btn').onclick=showHelp;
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
