import { $,svg,esc,item,face,btn,ico,items,p } from './ui.js';
import { placeNames,chapter,chapters,opening,taleArt,cardImg,endings,modernEpilogues,afterword,modernChoices,gearNames,gearIcons,foreword,markedPhrase } from './story.js';
import { current,read,save,optionsKey,SLOT,level,xp,stars,rank,loc,modern,two,solved,begin,pin,ref,line,order,areaCards,available,applyTool,deduce,advance,chooseEnding,finish,fresh,place } from './game.js';
import { activeRow,availablePieces,puzzleFor } from './puzzles.js';
import { buildWorld,targetKey,entities,backdrop } from './world.js';
import { questions, witness, speaker } from '../story/questions.js';
import { stations, modes, stationIds, earnSeal } from './workshop.js';
import { playStation, medal } from './arcade.js';
import { finalPages, promises, lastArt, lastAlt, libraryAlt } from '../story/last-page.js';
import { rereadClue, missing } from '../story/reread.js';
import { createSound } from './audio.js';
import { journey,currentStore,watchImages } from './session.js';
import { paperGesture,keepPlace,turnTarget,artViewer } from './reader.js';

// A classroom demonstration in its own frame must never change the teacher's journey.
const practice=window.self!==window.top&&new URLSearchParams(window.location.search).has('practice');
const store=practice?null:journey(currentStore());
let s=store?.state??fresh(), c=current(s);
watchImages(document);
const prefs=practice?{}:read(optionsKey,{});
let sound=!practice&&prefs?.sound===true, large=prefs?.large===true, reduced=prefs?.reduced===true||matchMedia('(prefers-reduced-motion: reduce)').matches;
const audio=createSound(), {fx}=audio;
const panel=$('#panel'), hud=$('#hud'), guide=$('#guide');
let endActivity;
function release(){endActivity?.();endActivity=null}
let saved=true,view='',handler=()=>{},leave=null,timer=0;
const world=buildWorld({state:()=>s,action:dispatch,fx,quiet:()=>reduced});
function options(){
  document.body.classList.toggle('large',large);document.body.classList.toggle('still',reduced);
  if(!practice&&!outdated)save({large,reduced,sound},optionsKey);
  audio.setSound(sound);
}
function music(){
 const song=s.i>=14||modern(s)?'hope':s.phase==='search'||[1,2,3,5,7,11,12,13].includes(s.i)?'ink':'town';
 audio.theme(song,panel.open);
}
let outdated=false;
function checkForChanges(){
  if(!store||outdated||!store.changed())return;
  outdated=true;saved=false;
  // Allow the current click to finish before replacing any panels it opened.
  queueMicrotask(()=>{
    drawHUD();
    sheet('다른 탭에서 기록이 바뀌었어','이 기기의 자동 저장',
      p('다른 탭에서 저장한 기록을 지키려고 이 탭의 자동 저장을 멈췄어.')+
      p('최근 기록을 열면 이 탭을 새로 불러와. 여기서 더 플레이한 내용은 남지 않아.'),
      small('stay','저장 없이 계속')+button('load','최근 기록 열기'),
      a=>a==='load'?window.location.reload():close(),{icon:1});
  });
}
if(store){
  window.addEventListener('storage',e=>{if(e.key===SLOT||e.key===null)checkForChanges()});
  window.addEventListener('pageshow',checkForChanges);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkForChanges()});
}
function sync(){
  c=current(s);
  if(!store||outdated)return;
  const result=store.write(s);
  saved=result==='saved';
  if(result==='stale')checkForChanges();
}
function tell(message){
  const el=$('#bar');el.textContent=message;el.className='show';
  clearTimeout(timer);timer=setTimeout(()=>el.className='',2850);
}
function plan(){
  if(s.phase==='finished')return ['완성한 책 다시 보기','완주 기록','book'];
  if(s.phase==='now')return ['지우와 우리 이야기 쓰기','말 걸기','chat'];
  if(s.phase==='choice')return ['마지막 원고 완성하기','결정하기','book'];
  if(s.phase==='solved')return ['사건 뒷이야기 읽기','계속하기','book'];
  if(s.phase==='meet')return s.d.page?['이야기 이어 읽기','이어 읽기','book']:[c.npc+' 만나기','말 걸기','chat'];
  if(s.d.pins.length===2)return ['두 단서로 사건 풀기','추리하기','bulb'];
  if(targetKey(s)==='door')return [placeNames[c.maps[1-s.d.area]]+' 가기','이동하기','door'];
  return [s.i===0?'반짝이는 물건 조사하기':'단서가 담긴 문장 찾기','조사하기','glass'];
}
function hudButton(id,img,title){
  return btn(id,item(img)+'<span>'+title+'</span>','orb util','aria-label="'+title+'"');
}
function drawHUD(){
  const here=modern(s), data=plan(),ready=s.phase==='search'&&s.d.pins.length===2;
  const subtitle=here?'후일담':`사건 ${two(s.i+1)} / 16`;
  const foot=here?modernEpilogues[s.ending].title:c.title;
  const name=here?'윤슬':c.hero.name;
  const icon=here?'now':c.sprite;
  const xpValue=xp(s)%100;
  const where=placeNames[loc(s)];
  hud.innerHTML=`<div class="topLeft">
   ${btn('bag',`<span class="portrait">${face(icon)}</span><span class="hudIdentity"><span><strong>${name}</strong> <em>Lv. ${level(s)}</em></span>
      <span class="meter" aria-label="경험치 ${xpValue} / 100"><i style="width:${xpValue}%"></i></span>
      <small>${rank(s)}</small></span>`,'profile','aria-label="'+name+'의 성장과 소지품"')}
   ${btn('focus',`<span class="questTop">${svg('quest',18)} ${subtitle} <span class="questLine"></span></span>
      <strong>${esc(data[0])}</strong><span class="taskInfo">${s.phase==='search'?'단서 '+s.d.pins.length+' / 2  ·  ':''}${esc(foot)}</span>`,'quest','aria-label="임무 안내 · '+esc(data[0])+'"')}
  </div>
  <div class="where"><span>${svg('pin',17)} ${here?'2026':c.year}년 · ${here?'서울':c.city}</span><b>${where}</b></div>
  <div class="topRight">${ico('audio',sound?'소리 끄기':'소리 켜기',sound?'sound':'mute','orb small')+ico('help','조작 방법','help','orb small help')+ico('menu','게임 메뉴','menu','orb small')}</div>
  <div class="actions">${hudButton('map',2,'지도')+hudButton('book',1,'수첩')+hudButton('bag',0,'가방')}
   ${btn('focus',svg(data[2],35)+'<span>'+data[1]+'</span>','orb primaryAction '+(ready?'ready':''),'aria-label="'+data[1]+'"')}
  </div>
  ${!saved?'<span class="saveAlert" role="status">'+(outdated?'다른 탭에서 진행 중 · 이 탭은 저장 안 됨':'이 기기에서는 진행을 저장할 수 없어요.')+'</span>':''}`;
  guide.innerHTML='';
  if(s.i===0&&s.phase==='meet'&&!s.d.page){
    guide.innerHTML=btn('focus',svg('walk',19)+' <span><b>신문 배달 아이</b>를 눌러 말을 걸어 봐!</span>','hintPill');
  }else if(s.phase==='search'&&(s.i===0||ready||targetKey(s)==='door')){
    const line=ready?'단서 두 개를 찾았어! 이제 추리해 보자.':targetKey(s)==='door'?'문 표시를 눌러 다른 장소로 가자.':'빛나는 물건을 눌러 단서를 찾아봐.';
    guide.innerHTML=btn('focus',svg(ready?'bulb':'spark',19)+'<span class="onMap">'+esc(line)+'</span><span class="edgeHint"></span>','hintPill');
  }
}
function refresh(reset=false){
  c=current(s);drawHUD();world.draw(reset);music();
}
function close(){
  release();
  if(panel.open)panel.close();
  view='';handler=()=>{};leave=null;panel.className='';panel.replaceChildren();
  $('#field').focus({preventScroll:true});refresh();
}
function go(action){
  close();world.go(action);
}
function commit(message='',reset=false){
  sync();close();if(reset)world.draw(true);if(message)tell(message);
}
const button=(key,label)=>btn(key,label,'gold','data-forward');
const small=(key,label)=>btn(key,label,'subtle');
function popup(kind,content,onClick,back=close){
  release();world.stop();
  view=kind;handler=onClick;leave=back;
  panel.className=kind;
  panel.innerHTML=content;
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
  panel.querySelector('#heading')?.setAttribute('tabindex','-1');
  panel.querySelector('#heading')?.focus({preventScroll:true});
  music();
}
// Keep the next part discoverable when evidence, choices, or the last line
// falls below the fold, including when a reader enlarges the type.
const hasMore=area=>area.scrollHeight-area.clientHeight-area.scrollTop>6;
function pageDown(area){
  area.scrollTop+=Math.max(44,area.clientHeight-36);
}
function watchPages(area,update){
  area.addEventListener('scroll',update,{passive:true});
  area.addEventListener('load',update,true);
  area.addEventListener('toggle',event=>{
    if(event.target.open)event.target.scrollIntoView({block:'nearest'});
    update();
  },true);
  if(typeof ResizeObserver!=='undefined'){
    const observer=new ResizeObserver(update);
    observer.observe(area);
    for(const child of area.children)observer.observe(child);
    endActivity=()=>observer.disconnect();
  }
  update();
}
function readThrough(area,forward){
  const label=forward.textContent,restore=keepPlace(area);
  const update=()=>{
    restore();
    const remaining=hasMore(area);
    area.classList.toggle('unread',remaining);
    const next=remaining?'아래로 읽기':label;
    if(forward.textContent!==next)forward.textContent=next;
  };
  forward.addEventListener('click',e=>{
    restore();
    if(!hasMore(area))return;
    e.stopPropagation();fx('paper');pageDown(area);update();
  });
  watchPages(area,update);
}
function sheetTurn(){
  const body=panel.querySelector('.sheet>.body'),turn=panel.querySelector('.sheetTurn');
  const update=()=>{
    turn.hidden=body.scrollHeight<=body.clientHeight+6;
    const {position,label,name}=turnTarget(body);
    if(turn.lastElementChild.textContent!==label){
      turn.lastElementChild.textContent=label;
      turn.classList.toggle('toTop',position===0);
      turn.setAttribute('aria-label',name);
    }
  };
  turn.addEventListener('click',()=>{
    fx('paper');
    body.scrollTop=turnTarget(body).position;
    update();
  });
  watchPages(body,update);
}
function sheet(title,kicker,body,controls,onClick,config={}){
  const {type='page',icon=1,back=close,style=''}=config;
  const titleImg=icon==null?'':item(icon);
  popup(type,`<section class="sheet ${style}">
    <header><button type="button" class="sheetTurn" hidden><svg aria-hidden="true" viewBox="0 0 20 12"><path d="M3 3l7 6 7-6" stroke="currentColor" fill="none" stroke-linecap="round" stroke-width="3"/></svg><span></span></button>${titleImg}<div><small>${esc(kicker)}</small><h2 id="heading">${esc(title)}</h2></div>${ico('exit','닫기','close','dismiss')}</header>
    <div class="body" tabindex="0" role="region" aria-labelledby="heading">${body}</div>
    ${controls?'<footer>'+controls+'</footer>':''}
  </section>`,onClick,back);
  sheetTurn();
}
function choiceRow(action,label,i,extra='',attrs=''){
 return btn(action,`<span class="index">${i}</span><span>${esc(label)}</span>`,'response '+extra,attrs);
}
function response(message,ok=false){
  const target=$('#feedback');
  if(!target)return;
  target.className=ok?'feedback ok':'feedback';
  target.innerHTML=svg(ok?'check':'bulb')+'<span>'+esc(message)+'</span>';
  target.scrollIntoView({block:'nearest'});
}
function story({art,title,sub,pages,last='계속하기',end,quick,alt='',words=[],back=close,bookmark=false,onPage=null},page=0){
  const steps=pages.filter(Boolean);
  page=Math.min(page,steps.length-1);
  const render=()=>{
    if(bookmark&&page!==s.d.page){s.d.page=page;sync()}
    onPage?.(page);
    const currentPage=steps[page];
    // Normalize text before looking up metadata such as 'sub' (a legacy String method).
    const para=typeof currentPage==='string'?{body:currentPage}:currentPage;
    const body=para.body;
    const image=para.art||art;
    const panoramic=/art\/(final-|today)/.test(image);
    const more=page<steps.length-1;
    const known=words.filter(([term])=>body.includes(term));
    const role=para.by||sub;
    const text=esc(body).replace(/“([^”]+)”/g,'<q>$1</q>');
    const scaleLabel=()=>large?'보통 글씨':'큰 글씨';
    function zoom(expand){
      const stage=panel.querySelector('.storyStage');
      viewer.reset();
      stage.classList.toggle('viewArt',expand);
      stage.querySelector('.storyText').inert=expand;
      const control=stage.querySelector('.zoom');
      control.title=expand?'본문으로 돌아가기':'삽화 크게 보기';
      control.setAttribute('aria-label',control.title);
      control.setAttribute('aria-expanded',String(expand));
      control.innerHTML=svg(expand?'close':'full',21);
      control.focus({preventScroll:true});
    }
    const leaveStory=()=>panel.querySelector('.viewArt')?zoom(false):back();
    popup('story',`<section class="storyStage${panoramic?' panorama':''}">
      <div class="illust">
        <div class="artViewport"><img src="${image}" alt="${esc(para.alt||alt)}" draggable="false"></div>
        ${btn('detail','두 배 확대','detail','aria-pressed="false"')}
        ${ico('zoom','삽화 크게 보기','full','zoom')}
        ${quick&&more?btn('quick','조사로 건너뛰기','skip'):''}
      </div>
      <div class="storyText"><header><span>${esc(para.sub||sub)}</span>
        ${btn('scale',scaleLabel(),'scale','aria-pressed="'+large+'"')}
        ${ico('exit','닫기','close','dismiss')}</header>
        <div class="reading" role="region" aria-labelledby="heading" tabindex="0">
          <h2 id="heading">${esc(para.title||title)}</h2><span class="rule"></span>
          ${para.by?`<strong class="by">${esc(role)}</strong>`:''}
          <p>${text}</p>
          ${known.length?`<details><summary>낱말 풀이</summary>${known.map(([term,def])=>`<p><b>${esc(term)}</b> · ${esc(def)}</p>`).join('')}</details>`:''}
        </div>
        <footer>${page?small('back','앞장'):''}
          <div class="pages"><span>${page+1} / ${steps.length}</span><i style="--fill:${100*(page+1)/steps.length}%"></i></div>
          ${button('next',more?(para===foreword?'1905년으로':'다음 장'):last)}
        </footer>
      </div></section>`,a=>{
        if(a==='zoom')return zoom(!panel.querySelector('.viewArt'));
        if(a==='detail')return viewer.toggle();
        if(a==='scale'){
          large=!large;options();
          const scale=panel.querySelector('.scale');
          scale.textContent=scaleLabel();scale.setAttribute('aria-pressed',String(large));
          panel.querySelector('.reading').dispatchEvent(new window.Event('scroll'));
          return;
        }
        if(a==='next'){
          fx('paper');if(more){page++;render()}else end();
        }
        if(a==='back'&&page){page--;render()}
        if(a==='quick'&&quick)quick();
      },leaveStory);
    const stage=panel.querySelector('.storyStage'),area=stage.querySelector('.reading');
    const forward=stage.querySelector('[data-do="next"]');
    const zoomControl=stage.querySelector('.zoom');
    zoomControl.setAttribute('aria-expanded','false');
    readThrough(area,forward);
    const viewer=artViewer(stage,zoomControl),stopReading=endActivity;
    endActivity=()=>{stopReading?.();viewer.dispose()};
    paperGesture(stage,forward,stage.querySelector('[data-do="back"]'),()=>more||hasMore(area));
  };
  render();
}
function encounter(answer=null){
  const cast=witness(c),chosen=questions[c.i][answer];
  const options=questions[c.i].map(([q],i)=>btn('ask:'+i,`<span>${i+1}</span>${esc(q)}`,'ask')).join('');
  const nav=chosen?small('again','다른 질문')+button('enter',c.i===0?'첫 장 펼치기':'사건 읽기'):options;
  popup('encounter',`<section class="exchange">
    <header><small>${c.year}년 · ${esc(placeNames[c.maps[0]])}</small>${ico('exit','닫기','close','dismiss')}</header>
    <div class="actors" aria-hidden="true">
      ${face(c.sprite)}<span>${svg('chat',26)}</span>${face(cast.sprite,cast.frame)}
    </div>
    <div class="speechBox" tabindex="0" role="region" aria-labelledby="heading">
      ${chosen?`<div class="asked">${esc(c.hero.name)}<span>${esc(chosen[0])}</span></div>`:''}
      <div class="answerLine"><span class="speakerBadge">${face(cast.sprite,cast.frame)}</span><div>
        <h2 id="heading">${esc(c.npc)}</h2><p>“${esc(chosen?chosen[1]:c.quote)}”</p>
      </div></div>
      <div class="askRow ${chosen?'answered':''}">${chosen?'':`<b>${esc(c.hero.name)} · 어떤 말을 건넬까?</b>`}${nav}</div>
    </div></section>`,a=>{
      if(a.startsWith('ask:')){fx('paper');return encounter(Number(a.slice(4)))}
      if(a==='again')return encounter();
      if(a==='enter'&&chosen){s.d.ask=answer;sync();fx('paper');meet()}
    });
}
function meet(fromStart=false){
  if(s.phase==='solved')return reward();
  if(s.phase==='choice')return finalChoice();
  if(s.phase==='search')return s.d.pins.length===2?quiz():advice();
  if(modern(s))return today();
  if(s.d.ask==null&&!s.d.page&&!fromStart)return encounter();
  const pages=opening(c,s.paths);
  if(c.i===0)pages.unshift(foreword);
  else if(s.d.ask==null)pages.unshift({by:c.npc,body:'“'+c.quote+'”'});
  story({art:c.art,alt:c.scene.alt,title:c.title,sub:`${c.p.date||c.year+'년'} · ${c.city}`,
    pages,words:c.words,last:'이야기 속으로',end:memory,quick:memory,bookmark:true},fromStart?0:s.d.page||0);
}
function memory(){
  const scene=c.scene;
  const art=`<div class="memoryArt"><img src="${c.art}" alt="${esc(scene.alt)}">${scene.actions.map((a,i)=>btn('choose:'+i,i+1,'spot',`style="--spotX:${a.x}%;--spotY:${a.y}%" aria-label="${esc(a.label)}"`)).join('')}</div>`;
  const choices=scene.actions.map((o,i)=>choiceRow('choose:'+i,o.label,i+1)).join('');
  sheet('네가 곁에 있었다면?','이야기를 읽는 너의 선택',`<div class="spread">${art}<div><p class="task">${esc(scene.prompt)}</p><div class="responses">${choices}</div><p class="tiny">고른 행동에 따라 나중에 받는 편지가 달라져.</p>${small('read','처음부터 읽기')}</div></div>`,
  '',a=>{
    if(a==='read')return meet(true);
    if(!a.startsWith('choose:'))return;
    const value=+a.split(':')[1];
    if(!begin(s,value))return;
    fx(c.scene.actions[value].sound);sync();drawHUD();
    brief();
  },{type:'action',icon:4});
}
function arcade(i,back=close,here=false){
  const stage=stations[i];
  if(!stage||i>s.i)return back();
  function win(){
    const earned=earnSeal(s,i);
    sync();drawHUD();fx('chime');
    const follow=here&&s.phase==='search';
    sheet(stage.badge,earned?'기억 배지 획득 · 경험치 +20':'다시 완성한 기억 배지',
      `<div class="medalReveal">${medal(i)}<b>기억 배지 ${s.seals.length} / ${stationIds.length}</b></div>
      <p class="task">${esc(stage.note)}</p>
      ${follow?'<p class="tiny">고양이가 단서가 있는 물건에 발자국을 남겨 줄 거야.</p>':''}`,
      small('again','한 번 더')+button('continue',follow?'조사 시작':'배지함으로'),a=>{
        if(a==='again')return arcade(i,back,here);
        if(follow)return commit('고양이 발자국이 찍힌 물건을 찾아봐!');
        back();
      },{icon:null,back:follow?close:back,type:'won'});
  }
  endActivity=playStation({panel,popup,i,seed:s.seed,fx,quiet:reduced,back,done:win});
}
function badges(){
 const rows=stationIds.map(i=>{
   const stage=stations[i],got=s.seals?.includes(i),locked=s.i<i;
   return btn('arcade:'+i,`${locked?item(41):medal(i)}<span><small>사건 ${two(i+1)} · ${modes[stage.type]}</small><b>${locked?'아직 닫힌 놀이':stage.title}</b></span>
    <strong>${locked?'잠김':got?'다시 하기':'해 보기'}</strong>`,'caseGame '+(got?'cleared':''),locked?'disabled':'');
 }).join('');
 sheet('인쇄소 놀이',`기억 배지 ${s.seals?.length||0} / ${stationIds.length}`,
   `<p class="tiny">놀이를 처음 마치면 기억 배지와 경험치 20을 받아. 여기서는 몇 번을 해도 사건 진행이 바뀌지 않아.</p><div class="caseGames">${rows}</div>`,
   button('back','모험으로 돌아가기'),a=>a==='back'?close():arcade(Number(a.slice(7)),badges),{icon:27});
}
function brief(){
  const memory=c.scene.actions[s.d.memory];
  const stage=stations[c.i],offer=stage&&!s.seals?.includes(c.i);
  const invite=offer?`<div class="inviteGame">${face('tabby',6)}<div><b>${stage.from}의 부탁 · 선택 놀이</b><p>${esc(stage.ask)}</p><small>완성하면 고양이가 단서를 찾아 줘.</small></div></div>`:'';
  sheet('첫 단서를 찾아서',c.title,
    `<blockquote>${esc(memory.memory)}</blockquote>
    <div class="objective">${item(3)}<div><b>${esc(c.mission.title)}</b>${p(c.task)}</div></div>
    <p class="tiny">두 장소에서 단서를 하나씩 찾아. 빛나는 물건을 누르고 사건과 이어지는 문장을 골라 봐.</p>${invite}`,
    offer?small('play','바로 조사')+button('arcade',`<span class="bonus">선택 놀이</span>${modes[stage.type]}`):button('play','조사 시작'),
    a=>a==='arcade'?arcade(s.i,close,true):commit(),{icon:2,back:close,style:'brief'});
}
function clue(id){
  if(s.phase!=='search')return;
  const card=c.p.cards.find(t=>t.id===id);
  if(!card)return;
  const hit=ref(c,id),got=s.d.pins.includes(id),seen=s.d.seen.includes(id);
  if(!seen){s.d.seen.push(id);sync()}
  const art=`<div class="cardArt"><img src="${cardImg(c,card)}" alt="${esc(card.title)}"><b>${esc(card.source)}</b></div>`;
  const choices=card.lines.map((l,i)=>hit&&!got?choiceRow('pin:'+i,l,i+1):`<p class="noteLine ${hit?.line===i?'marked':''}">${esc(l)}</p>`).join('');
  const prompt=!hit?'곁이야기':got?'간직한 단서':'어느 문장이 단서일까?';
  const help=hit?c.mission.clues[id]:c.task;
  sheet(card.title,prompt,`<div class="spread">${art}<div>
    ${hit&&!got?`<p class="task">${esc(help)}</p>`:''}
    <div class="responses">${choices}</div>
    ${!hit?`<div class="feedback ok">${svg('book')}<span>다른 이야기였어. ${!seen?'탐색 경험치 +10':''} ${esc(c.task)}</span></div>`:''}
    <div id="feedback" aria-live="polite"></div></div></div>`,
    (hit&&!got?small('hint','힌트 보기'):small('field','돌아가기'))+(!hit||got?button('next','다음 목표로'):small('field','다른 곳 보기')),a=>{
      if(a==='field')return close();
      if(a==='next')return go(targetKey(s));
      if(a==='hint'){showHint();if(level(s)>=3||s.d.errors)markKeyLine();return}
      if(!a.startsWith('pin:')||got)return;
      const k=+a.split(':')[1],el=panel.querySelector('[data-do="'+a+'"]');
      if(!pin(s,id,k)){
        el.disabled=true;el.classList.add('wrong');el.firstElementChild.textContent='×';
        fx('invalid');sync();markKeyLine();response(rereadClue[c.i][id]||help);return;
      }
      fx('match');sync();drawHUD();
      found();
    },{type:'clue',icon:hit?3:1});
  function markKeyLine(){
    const button=panel.querySelector('[data-do="pin:'+hit.line+'"] span:last-child');
    if(button)button.innerHTML=evidenceLine(c,id,true);
  }
}
function found(){
  const done=s.d.pins.length===2;
  sheet(done?'두 단서가 이어졌어!':'단서를 찾았어!',`경험치 +20 · 단서 ${s.d.pins.length} / 2`,
   evidence()+`<p class="task">${esc(done?c.p.question:targetKey(s)==='door'?placeNames[c.maps[1-s.d.area]]+'에도 단서가 있어. 문을 눌러 이동해 봐.':'다른 단서도 찾아보자.')}</p>`,
   small('field','계속 탐색')+button('next',done?'추리 시작':targetKey(s)==='door'?placeNames[c.maps[1-s.d.area]]+' 가기':'다음 단서 찾기'),
   a=>a==='next'?(done?quiz():go(targetKey(s))):close(),{icon:4});
}
function evidenceLine(cc,id,force=false){
 const text=line(cc,id);
 const marked=force||(level(s)>=3&&s.d.hint&&cc.i===s.i)?markedPhrase(cc,id,text):'';
 if(!marked)return esc(text);
 const at=text.indexOf(marked);
 return esc(text.slice(0,at))+'<mark>'+esc(marked)+'</mark>'+esc(text.slice(at+marked.length));
}
function showHint(){
 s.d.hint=true;sync();
 if(level(s)>=3)panel.querySelectorAll('.evidence article p').forEach((el,i)=>el.innerHTML=evidenceLine(c,s.d.pins[i]));
 response(c.p.hint);
}
function evidence(cc=c,ids=s.d.pins){
 return `<div class="evidence">${ids.map(id=>{
   const card=cc.p.cards.find(t=>t.id===id);
   // A first-person statement has to travel with its speaker. The artwork and
   // the original title stay paired even after the collection dialog closes.
   const voices=[7,8,14].includes(cc.i);
   return `<article><img src="${cardImg(cc,card)}" alt="${voices?esc(card.title):''}"><div><b>${esc(voices?card.source:card.title)}</b><p>${evidenceLine(cc,id)}</p></div></article>`;
 }).join('')}</div>`;
}
function actorMedals(cast){
 return `<span class="pieceActors" aria-hidden="true">${cast.map(({sprite,frame})=>`<span class="piecePortrait">${face(sprite,frame)}</span>`).join('')}</span>`;
}
function pieceArt(piece){
 const pair=c.i===4?[{sprite:c.sprite,frame:0},witness(c)]:c.i===7?[witness(chapters[6]),witness(c)]:null;
 if(!pair)return item(piece.icon);
 const who={'은서':[0],'복이':[1],'둘이 함께':[0,1],'보람':[0],'순주':[1],'두 사람 모두':[0,1]}[piece.name];
 if(!who)return item(piece.icon);
 return actorMedals(who.map(n=>pair[n]));
}
function reasoningTools(canUse){
 const hint=small('hint',svg('bulb',18)+' 힌트');
 const gear=canUse?btn('gear','오답<span>하나</span> 지우기','subtle','aria-label="오답 하나 지우기"'):'';
 return hint+gear+btn('read','<span>이야기</span> 다시 읽기','subtle','aria-label="이야기 다시 읽기"');
}
function workbench(){
 const puzzle=puzzleFor(s),part=s.d.part||0,step=activeRow(s);
 const placed=puzzle.steps.map((row,n)=>{
   const done=n<part,act=n===part;
   const partName=done?row.pieces[0].name:act?'여기에 놓기':'…';
   return `<div class="imprint ${act?'active':done?'fixed':''}"><small>${esc(row.label)}</small>
    <span>${done?pieceArt(row.pieces[0]):''}<b>${esc(partName)}</b></span></div>`;
 }).join('');
 const pieces=order(s,step.pieces,203+part*8671);
 const canUse=available(s)&&s.paths.at(-1)===1&&availablePieces(s).length>1;
 const buttons=pieces.map(t=>{
   const done=s.d.missed?.includes(t.id);
   return btn('fit:'+part+':'+t.id,pieceArt(t)+'<span>'+esc(t.name)+'</span>',
       'piece',done?'disabled':'');
 }).join('');
 const type=puzzle.timeline?' timeStrip':'';
 sheet(puzzle.title,`사건 ${two(c.i+1)} · ${c.title}`,
  evidence()+`<div class="reasoning"><div class="pressRow${type}">${placed}</div>
  <p class="task" aria-live="polite"><b class="number">${part+1} / ${puzzle.steps.length}</b> ${esc(step.prompt)}</p>
  <div class="pieceTray">${buttons}</div><div id="feedback" aria-live="polite"></div></div>`,
  reasoningTools(canUse),
  a=>{
    if(a==='hint'){showHint();return}
    if(a==='gear'){applyTool(s);sync();return workbench()}
    if(a==='read')return reread(c,workbench);
    if(!a.startsWith('fit:'+part+':'))return;
    const id=Number(a.split(':')[2]);
    const result=place(s,id);
    if(!result)return;
    if(result==='complete')return solvedCase();
    sync();
    if(result==='next'){fx('press');workbench();panel.querySelector('.pieceTray')?.scrollIntoView({block:'nearest'});return}
    panel.querySelector('[data-do="'+a+'"]').disabled=true;
    if(availablePieces(s).length===1)panel.querySelector('[data-do="gear"]')?.remove();
    fx('invalid');response(step.pieces[id].hint);
  },{icon:puzzle.icon,type:'quiz',style:'bench'});
}
function solvedCase(){
 s.d.area=0;fx('match');sync();drawHUD();reward();
}
function quiz(){
 if(s.phase!=='search'||s.d.pins.length!==2)return;
 if(puzzleFor(s))return workbench();
 const opts=order(s,c.p.options);
 const wrong=id=>s.d.wrong.includes(id)||s.d.excluded===id;
 const answers=opts.map((o,i)=>choiceRow('pick:'+o.id,o.text,wrong(o.id)?'×':i+1,wrong(o.id)?'wrong':'',wrong(o.id)?'disabled':'')).join('');
 const canUse=available(s)&&s.paths.at(-1)===1&&s.d.wrong.length<2;
 sheet('두 단서로 추리하기',`사건 ${two(c.i+1)} · ${c.title}`,
   evidence()+`<div class="reasoning"><p class="question">${esc(c.p.question)}</p><div class="responses">${answers}</div><div id="feedback" aria-live="polite"></div></div>`,
   reasoningTools(canUse),
   a=>{
     if(a==='hint'){showHint();return}
     if(a==='gear'){applyTool(s);sync();return quiz()}
     if(a==='read')return reread(c,quiz);
     if(!a.startsWith('pick:'))return;
     const id=a.slice(5),result=deduce(s,id);
     if(result===false){
       const el=panel.querySelector('[data-do="'+a+'"]');el.disabled=true;el.classList.add('wrong');el.firstElementChild.textContent='×';
       fx('invalid');sync();response(c.p.options.find(o=>o.id===id).feedback+' 다른 답을 골라 보자.');return;
     }
     if(result===true)solvedCase();
   },{type:'quiz',icon:3});
}
function hideOne(cc){
 const ids=cc.p.solution.proof.map(d=>d.card);
 const index=(s.seed+cc.i)%2;
 const titles=ids.map(id=>cc.p.cards.find(d=>d.id===id).title);
 return `<details class="post challenge"><summary>단서가 하나만 남았다면?</summary>
  <p class="tiny">이 문장 하나로 어디까지 말할 수 있을까?</p>
  ${evidence(cc,[ids[index]])}
  <p class="task">${esc(missing[cc.i][index])}</p>
  <details><summary>${svg('glass',19)} 가려 둔 단서 펼치기</summary>
  ${evidence(cc,[ids[1-index]])}<p class="tiny">‘${esc(titles[index])}’와 ‘${esc(titles[1-index])}’가 각각 알려 준 것을 친구에게 한 문장씩 들려줘.</p></details></details>`;
}
function reward(){
 const opt=c.p.options.find(o=>o.id===c.p.solution.option);
 const rec=s.records[c.i];
 const skill=c.i===1?'<div class="objective">'+item(17)+'<div><b>새 능력 · 빨간 연필</b><p>추리할 때 힌트를 누르면 두 단서에서 눈여겨볼 말에 밑줄이 생겨.</p></div></div>':'';
 sheet('사건 해결',`${two(c.i+1)} / 16 · ${c.title}`,
   `<div class="award"><span>${svg('star',30)}</span><div><b>기록자의 별 +1</b><small>경험치 +60 · Lv. ${level(s)}</small></div></div>
   ${skill}<p class="task">${esc(opt.text)}</p><p>${esc(opt.feedback)}</p>
   <div class="fact"><b>${esc(c.history.title)} · 실제 역사</b>${p(c.fact)}</div>
   ${hideOne(c)}
   <details class="post"><summary>도착한 편지 · ${esc(c.letter.from)}</summary>${p(c.letter.lines[rec.memory])}</details>`,
   small('chat','한마디 더 듣기')+button('story','뒷이야기 읽기'),
   a=>a==='chat'?chat(reward):aftermath(),{type:'success',icon:5});
}
function chat(back){
  const cast=speaker(c);
  sheet(c.chat.person,'그날의 작은 대화',`<p class="task">${esc(c.chat.ask)}</p><div class="afterChat">${face(cast.sprite,cast.frame)}<p>“${esc(c.chat.reply)}”</p></div>`,button('ok','돌아가기'),back,{icon:5,back});
}
function aftermath(){
 const pages=[...c.p.aftermath,...(c.n===1?c.v.closing:[])];
 const letter={by:c.letter.from+'의 편지',body:c.letter.lines[s.d.memory]};
 if(c.i===14){
   pages.push('다정은 외할머니 옥분의 공책을 펼쳤다. ‘모두 찬성했대.’ 그 옛날 소문에도 똑같은 두 글자가 있었다. “나도 ‘모두’라고 써 버렸네. 할머니 손을 꼭 잡고 있었는데.”');
 }
 pages.push(letter);
 story({art:c.art,alt:c.scene.alt,title:c.title,sub:'사건을 풀고 난 뒤',pages,last:c.n===0?'갈림길로':c.i===15?'마지막 선택':'다음 사건으로',
   end:()=>c.n===0?interlude():nextCase(),back:reward});
}
function interlude(){
 const extra=c.extra;
 const opts=extra.paths.map((path,k)=>btn('path:'+k,`${item(gearIcons[c.ch][k])}<span><b>${esc(path.label)}</b><small>${gearNames[c.ch][k]} · ${k?'추리할 때 오답 하나 지우기':'단서 하나 바로 찾기'}</small></span>`,'path')).join('');
 sheet(extra.title,'갈림길 · 다음 사건의 선물',
  `<div class="spread"><div class="memoryArt"><img src="${taleArt(c)}" alt="${esc(extra.alt)}"></div><div>${items(extra.opening)}<div class="responses">${opts}</div></div></div>`,
  '',a=>{
    if(!a.startsWith('path:'))return;
    const which=+a.slice(5),path=extra.paths[which];
    const pages=path.pages.flatMap(page=>page.body.map(body=>({body,by:page.title})));
    pages.push(extra.parting);
    fx('thread');
    story({title:extra.title,sub:`${gearNames[c.ch][which]} 획득 · 다음 사건에서 사용`,pages,art:taleArt(c),alt:extra.alt,last:'다음 사건으로',end:()=>nextCase(which),back:interlude});
  },{icon:2,type:'action',back:reward});
}
function nextCase(path){
 if(!advance(s,path))return;
 sync();fx('wind');
 if(s.phase==='choice')return finalChoice();
 commit(`${c.year}년 · ${c.title}`,true);
}
function finalChoice(){
 const acts=endings.map(e=>btn('ending:'+e.id,item(e.id==='signed'?1:6)+`<span><b>${esc(e.title)}</b><small>${esc(e.choice)}</small></span>`,'path')).join('');
 sheet('이 이야기를 어떻게 전할까?','1945년 · 마지막 원고',
 `<blockquote>“언니, 무슨 이야기예요?” 문턱에 발을 걸친 아이가 기다린다. 다정은 아직 이름을 적어도 좋다는 답을 받지 못한 사람들을 떠올렸다.</blockquote>
 <p>허락받은 이야기만 골라 이웃에게 전하자. 어떤 방법을 고를까?</p><div class="responses">${acts}</div>`,
 '',a=>{
    if(!a.startsWith('ending:'))return;
    if(a==='ending:signed')return printing();
    if(a==='ending:voices')readingList();
 },{icon:4});
}
function publishStory(id){
 const end=endings.find(e=>e.id===id);
 fx(id==='signed'?'press':'chime');
 story({art:'art/'+id+'-night.webp',alt:id==='signed'?'막례 할머니가 이름을 찍은 책을 한 손으로 짚어 읽고 다정이 곁에서 웃는다.':'다정이 문 앞에서 원고를 읽고, 앞줄의 막례 할머니와 아이들이 손을 벌려 신발을 기운 천의 크기를 보여 준다.',title:end.title,sub:'다정의 선택',pages:end.body,last:'2026년 도서관으로',
   end:()=>{chooseEnding(s,end.id);commit('2026년 · 이제 윤슬의 차례야.',true)},back:finalChoice});
}
function printing(){
 const name='한막례';
 const letters=order(s,Array.from(name+'옥은'),777);
 let word='';
 function print(){
   const ready=word===name;
   const slots=Array.from(name,(_,i)=>`<span class="${word[i]?'':'open'}">${word[i]||' '}</span>`).join('');
   const keys=letters.map((v,k)=>btn('type:'+k,v,'key',word.includes(v)||ready?'disabled':'')).join('');
   sheet('스물여섯 해 만에 돌아온 이름','1945년 · 모란인쇄소',`
    <blockquote>“그때 신발을 기운 사람은 나, 한막례란다. 이제 내 이름을 써도 좋다.”</blockquote>
    <p class="center tiny">${ready?'활자판이 완성됐어. 인쇄기를 눌러 이름을 돌려주자.':'할머니가 허락한 이름 석 자를 순서대로 눌러 줘.'}</p>
    <div class="board" aria-live="polite">${slots}</div><div class="tiles">${keys}</div>
    <div id="feedback" aria-live="polite"></div>`,
    small('back','결말 다시 고르기')+(ready?button('finish','인쇄기 누르기'):small('clear','다시 놓기')),
    a=>{
      if(a==='back')return finalChoice();
      if(a==='finish'&&ready)return publishStory('signed');
      if(a==='clear'){word='';return print()}
      if(!a.startsWith('type:')||ready)return;
      const next=letters[+a.slice(5)];
      if(next!==name[word.length]){
        fx('invalid');response('할머니가 직접 쓰신 글에서 ‘나’ 다음에 놓인 이름을 천천히 읽어 봐.');return;
      }
      word+=next;fx('wood');print();
    },{icon:27,back:finalChoice});
 }
 print();
}
function readingList(){
 const approved=[
   ['한막례 · 신발에 천을 덧댄 일',witness(c)],
   ['보람 · 학생들이 모퉁이를 돌던 순간',witness(chapters[6])],
   ['순주 · 모퉁이 너머에서 맞잡은 손',witness(chapters[7])]
 ];
 const chosen=new Set();
 function render(){
   const rows=order(s,[0,1,2],319).map(i=>btn('allow:'+i,actorMedals([approved[i][1]])+
     `<span>${approved[i][0]}</span>${chosen.has(i)?svg('check'):''}`,'path '+(chosen.has(i)?'checked':''),'aria-pressed="'+chosen.has(i)+'"')).join('');
   sheet('낭독할 원고 고르기','1945년 · 모란인쇄소 문턱',`
     <p>막례 할머니는 신발 이야기를, 보람이는 자기가 본 곳까지 읽어도 좋다고 했어. 순주에게서는 아직 답이 없어.</p>
     <p class="task">허락받은 원고 두 장을 골라 줘. (${chosen.size}/2)</p>
     <div class="responses">${rows}</div><div id="feedback" aria-live="polite"></div>`,
     small('back','결말 다시 고르기')+(chosen.size===2?button('finish','낭독회 열기'):''),
     a=>{
       if(a==='back')return finalChoice();
       if(a==='finish'&&chosen.size===2)return publishStory('voices');
       if(!a.startsWith('allow:'))return;
       const who=+a.slice(6);
       if(who===2){fx('thread');response('순주의 원고에는 빨간 실을 한 번 둘러 놓자. 대답이 올 때까지 말이야.');return}
       chosen.has(who)?chosen.delete(who):chosen.add(who);fx('paper');render();
     },{icon:19,back:finalChoice});
 }
 render();
}
function today(){
 if(s.phase==='finished')return report();
 const page=modernEpilogues[s.ending];
 const pages=afterword(s.ending,s.records,s.paths).map((body,i)=>{
   if(i===1||i===2)return {body,art:i===1?taleArt(chapters[0]):chapters[0].art,alt:i===1?chapters[0].extra.alt:chapters[0].scene.alt,title:'옥분이 남긴 흔적'};
   if(i===3)return {body,art:modernArt(),alt:'책과 기운 운동화가 놓인 도서관 창가.',title:'한 장을 더 넘기자'};
   return {body};
 });
 story({title:page.title,sub:'2026년 · 5학년 윤슬과 지우',art:'art/final-library.webp',alt:libraryAlt,pages,
   last:'지우와 약속하기',end:modernQuiz});
}
const modernArt=()=>s.ending==='signed'?'art/today-signed.webp':'art/today.webp';
function modernQuiz(){
 const data=modernChoices[s.ending];
 const choices=data.answers.map((v,i)=>choiceRow('last:'+i,v,s.modernWrong.includes(i)?'×':i+1,s.modernWrong.includes(i)?'wrong':'',s.modernWrong.includes(i)?'disabled':'')).join('');
 sheet('우리에게 이어진 약속','2026년 · 마지막 한 걸음',
   `<blockquote>${s.ending==='signed'?'“이건 내가 했어. 그것도 써 줘. 내 이름은 빼고.”':'“실 얘기는 여기 있는 애들한테만 하고 싶어.”'}</blockquote>
    <p class="task">${esc(data.question)}</p><div class="responses">${choices}</div><div id="feedback" aria-live="polite"></div>`,
   small('read','다시 읽기'),a=>{
      if(a==='read')return today();
      const i=+a.slice(5);
      if(i!==data.right){
        if(!s.modernWrong.includes(i))s.modernWrong.push(i);
        sync();fx('invalid');modernQuiz();response(data.why[i]);return;
      }
      finish(s);s.finalPage=0;sync();fx('match');drawHUD();lastChapter();
   },{icon:4});
}
function lastChapter(page=s.finalPage||0){
 const bookmark=n=>{if(s.finalPage!==n){s.finalPage=n;sync()}};
 story({title:'우리의 마지막 장',sub:'2026년 · 지우와 나눈 약속',art:lastArt,alt:lastAlt,
   pages:finalPages(s.ending),last:'내 한 줄 남기기',onPage:bookmark,end:bookmarkChoice,back:report},page);
}
function bookmarkChoice(){
 const choices=promises.map((t,i)=>btn('promise:'+i,item(t.icon)+`<span><b>${t.year}년 · ${t.title}</b><span>${esc(t.answer)}</span></span>`,'path promise')).join('');
 sheet('다음에 이 책을 펼칠 아이에게','2026년 · 마지막 빈칸',
   `<p class="task">네 마음에 남은 한 줄을 골라 줘.</p><p class="tiny">어느 쪽이든 좋아. 고른 한 줄이 내일의 이야기가 돼.</p>
    <div class="responses">${choices}</div>`,
   small('return','앞장으로'),a=>{
      if(a==='return')return lastChapter(finalPages(s.ending).length-1);
      const n=Number(a.slice(8));if(!a.startsWith('promise:')||!promises[n])return;
      s.reflection=n;delete s.finalPage;sync();fx('thread');morning();
   },{icon:4,back:report});
}
function morning(){
 const pick=promises[s.reflection];if(!pick)return bookmarkChoice();
 popup('horizon',`<section class="closingArt">
   <div class="windowLight"><img src="${lastArt}" alt="${esc(lastAlt)}">${ico('exit','완주 기록으로','close','dismiss')}</div>
   <div class="endingText">
    <small>마지막 장 · 그다음 날</small>
    <h2 id="heading">우리는 왜 역사를 배울까?</h2>
    <p>${esc(pick.today)}</p>
    <blockquote>“${esc(pick.answer)}”</blockquote>
    <p class="lastWord">어제의 기록 덕분에, 오늘 한 사람의 이야기를 놓치지 않았다.</p>
   </div><footer>${small('again','다른 한 줄')+button('done','완주 기록 보기')}</footer>
   </section>`,a=>a==='again'?bookmarkChoice():report(),report);
 readThrough(panel.querySelector('.endingText'),panel.querySelector('[data-do="done"]'));
}
function report(){
 const end=endings.find(e=>e.id===s.ending);
 const review=s.records.filter(r=>r.hint||!r.first);
 const list=review.map(r=>entryButton(r.i)).join('');
 sheet('붉은 실의 약속','여백의 사람들 · 완주',
   `<div class="finalArt"><img src="${lastArt}" alt="${esc(lastAlt)}"><div><b>${esc(end.title)}</b><p>결말 ${s.unlocked.length} / 2</p></div></div>
    ${s.reflection!=null?`<blockquote>“${esc(promises[s.reflection].answer)}”</blockquote><p class="tiny">${esc(promises[s.reflection].echo)}</p>`:''}
    <div class="takeHome">${button('after',s.finalPage!=null?'마지막 장 이어 읽기':s.reflection!=null?'내 마지막 장 보기':'마지막 장 읽기')}${s.reflection!=null?small('replay','결말 다시 읽기'):''}</div>
    <p class="tiny center">옥분이 펼친 신문에서 윤슬과 지우의 책까지 · 1905–2026</p>
    ${btn('games',face('tabby',8)+`<b>인쇄소 놀이 · 기억 배지 ${s.seals?.length||0} / ${stationIds.length}</b><span>열기</span>`,'playBox')}
    <div class="stats"><span><b>16 / 16</b>기록자의 별</span><span><b>${s.records.length*2}개</b>이어 본 단서</span><span><b>${stars(s)} / 16</b>숨은 활자</span></div>
    ${list?`<details class="post"><summary>힌트나 선물을 쓰거나 다시 도전한 사건 · ${review.length}개</summary>${list}</details>`:'<p>단서와 추리를 한 번에 맞혔어!</p>'}
    <p class="tiny">실제 역사 속에 모란인쇄소와 가족의 이야기를 더해 만든 역사 소설이야. 인물과 대사, 편지는 창작했어.</p>`,
   small('restart','새로 플레이')+button('archive','내 기록 읽기'),
   a=>{
     if(a==='restart')return confirmRestart();
     if(a==='archive')return book();
     if(a==='games')return badges();
     if(a==='after')return s.finalPage!=null||s.reflection==null?lastChapter():morning();
     if(a==='replay')return lastChapter(0);
     if(a.startsWith('entry:'))return record(+a.slice(6),report);
   },{icon:4,type:'final'});
}
function catPuzzle(){
 if(s.d.star||solved(s))return;
 const [answer,tip,missing,why]=c.star;
 const at=answer.indexOf(missing),blank=Array.from(answer);
 const letters=order(s,[...missing,...Array.from('가민그수조빛꿈힘').filter(k=>!answer.includes(k)).slice(0,3)],44);
 let chosen=[];
 function render(msg=''){
   const board=blank.map((v,k)=>k<at||k>=at+missing.length?`<span>${v}</span>`:`<span class="open">${letters[chosen[k-at]]||' '}</span>`).join('');
   const tiles=letters.map((v,k)=>btn('tile:'+k,v,'key',chosen.includes(k)?'disabled':'')).join('');
   sheet('고양이가 떨어뜨린 활자','선택 임무 · 경험치 +20',
    `<div class="catIntro">${item(14)}<p>${esc(tip)}</p></div>
     <div class="board">${board}</div><p class="tiny center">빈칸에 들어갈 글자를 순서대로 눌러 줘.</p>
     <div class="tiles">${tiles}</div><div id="feedback" aria-live="polite">${msg}</div>`,
    small('clear','다시 놓기')+small('later','나중에 할래'),a=>{
      if(a==='later')return close();
      if(a==='clear'){chosen=[];render();return}
      const k=+a.slice(5);if(!a.startsWith('tile:')||chosen.includes(k))return;
      chosen.push(k);fx('press');
      if(chosen.length<missing.length)return render();
      if(chosen.map(k=>letters[k]).join('')!==missing){chosen=[];fx('invalid');return render('이 글자를 넣으면 말이 어색해. 다른 활자를 써 볼까?')}
      s.d.star=true;sync();drawHUD();fx('chime');
      sheet('활자 복원 성공!',`경험치 +20 · 모은 활자 ${stars(s)} / 16`,
        `<div class="board">${Array.from(answer).map(k=>'<span>'+k+'</span>').join('')}</div>${p(why)}<p class="tiny">이번 사건에서는 고양이가 함께 다녀. 지도에 발자국이 나타나는 물건을 찾아봐!</p>`,
        button('ok','탐색 계속하기'),close,{icon:14});
    },{icon:9});
 }
 render();
}
function advice(){
 sheet(c.mission.title,'사건의 실마리',`<blockquote>${esc(c.mission.voice)}</blockquote>${p(c.task)}${evidence()}`,
  small('hint','힌트 보기')+button('move','목표로 가기'),a=>{
    if(a==='move')return go(targetKey(s));
    s.d.hint=true;sync();
    sheet('한 번 더 살펴봐','기록자의 힌트',p(c.p.hint),button('ok','목표로 가기'),()=>go(targetKey(s)),{icon:3,back:advice});
  },{icon:3});
}
function reread(cc,back=close){
 const pages=opening(cc,s.paths);
 if(cc.i===0)pages.unshift(foreword);
 const done=s.records[cc.i];
 if(done)pages.push(...cc.p.aftermath,...(cc.n===1?cc.v.closing:[]));
 story({title:cc.title,art:cc.art,alt:cc.scene.alt,sub:cc.year+'년 · 다시 읽기',words:cc.words,pages,end:back,back,last:'돌아가기'});
}
function mapView(){
 const list=entities(s);
 const areaButton=(key,i)=>{
   const currentMap=loc(s)===key;
   const pins=!modern(s)&&areaCards(s,i).filter(o=>s.d.pins.includes(o.id)).length;
   const disabled=!currentMap&&s.phase!=='search';
   return btn(currentMap?'stay':'door',`<img alt="" src="${currentMap?$('#back').getAttribute('src'):backdrop(key,$('#field').clientWidth,$('#field').clientHeight,window.navigator.connection?.saveData)}"><span><b>${placeNames[key]}</b><small>${currentMap?'현재 위치':disabled?'이야기를 읽으면 열려':'이동하기'}${s.phase==='search'?` · 단서 ${pins}/1`:''}</small></span>`,'mapPlace '+(currentMap?'here':''),disabled?'disabled':'');
 };
 const entries=list.filter(t=>!t.portal).map(t=>btn(t.key,`${t.sprite?face(t.sprite,t.frame):item(t.object)}<span>${esc(t.name)}</span>${t.done?svg('check'):t.paw?svg('paw'):t.main?svg('quest'):''}`,'mapItem')).join('');
 sheet('탐색 지도',modern(s)?'2026년 서울':`${c.year}년 · ${c.city}`,
  `<div class="locations">${(modern(s)?['library']:c.maps).map(areaButton).join('')}</div>
   <p class="task">만나거나 조사할 대상을 눌러 봐.</p><div class="mapList">${entries}</div>`,
  button('goal',plan()[0]),a=>a==='stay'?close():a==='goal'?focusQuest():go(a),{icon:2});
}
function entryButton(i){
 const cc=chapters[i];
 return btn('entry:'+i,`<img loading="lazy" decoding="async" src="${cc.art}" alt=""><span><small>${cc.year}년 · 사건 ${two(i+1)}</small><b>${esc(cc.title)}</b></span>${s.records[i]?.star?item(9):''}`,'archiveRow');
}
function record(i,back=book){
 const cc=chapter(i,s.variants[i]),r=s.records[i];
 const correct=cc.p.options.find(o=>o.id===cc.p.solution.option);
 const text=`<p class="question">${esc(cc.p.question)}</p>${evidence(cc,cc.p.solution.proof.map(t=>t.card))}
 <div class="fact"><b>${esc(correct.text)}</b>${p(correct.feedback)}</div>
 ${hideOne(cc)}
 ${r.ask==null?'':`<details class="post"><summary>내가 나눈 대화 · ${esc(cc.npc)}</summary>${p(questions[i][r.ask][0])}<blockquote>“${esc(questions[i][r.ask][1])}”</blockquote></details>`}
 <details class="post"><summary>그날의 편지 · ${esc(cc.letter.from)}</summary>${p(cc.letter.lines[r.memory])}</details>
 <details class="post"><summary>실제 역사 · ${esc(cc.history.title)}</summary>${p(cc.history.summary)}
 <p class="tiny">출처 · ${esc(cc.history.institution)} 〈${esc(cc.history.title)}〉</p>${cc.external?p(cc.external.summary)+`<p class="tiny">${esc(cc.external.institution)}</p>`:''}</details>`;
 sheet(cc.title,cc.year+'년 · 사건 '+two(i+1),text,
  small('back','목록으로')+button('read','이야기 다시 읽기'),a=>a==='read'?reread(cc,()=>record(i,back)):back(),{back});
}
function book(tab='notes'){
 const recs=s.records.slice().reverse();
 let active='';
 if(!modern(s)){
  active=`<div class="fact"><b>${c.year}년 · ${esc(c.title)}</b>${p(c.mission.title)}
  ${s.phase==='meet'?'<p>먼저 '+esc(c.npc)+'에게 말을 걸어 보자.</p>':evidence()+small('read','이야기 다시 읽기')}</div>`;
 }
 const letters=recs.map(r=>{
  const v=chapters[r.i];
  return `<details class="post"><summary>${v.year}년 · ${esc(v.letter.from)}</summary>${p(v.scene.actions[r.memory].memory)}<blockquote>${esc(v.letter.lines[r.memory])}</blockquote></details>`;
 }).join('');
 const rows=tab==='notes'?recs.map(r=>entryButton(r.i)).join(''):letters;
 const notes=`<div class="tabs">${btn('notes','사건 기록','subtle '+(tab==='notes'?'selected':''))}${btn('letters','편지함 '+s.records.length,'subtle '+(tab==='letters'?'selected':''))}</div>
 ${tab==='notes'?active:''}${rows||'<p class="tiny">사건을 풀 때마다 이야기와 새 편지가 여기에 모여.</p>'}
 <p class="tiny">실제 역사에서 출발한 소설이야. 모란인쇄소와 등장인물, 이들의 기록은 지어낸 이야기야.</p>`;
 sheet('붉은 실 수첩',`기록자의 별 ${s.records.length} / 16`,notes,button('next',plan()[0]),a=>{
   if(a==='next')return focusQuest();
   if(a==='read')return reread(c,book);
   if(a.startsWith('entry:'))return record(+a.slice(6));
   book(a);
 });
}
function bag(){
 const collectible=available(s),kind=s.paths.at(-1);
 const tool=s.phase==='search'&&collectible&&((kind===0&&s.d.pins.length<2)||(kind===1&&(puzzleFor(s)?availablePieces(s).length>1:s.d.wrong.length<2)));
 const info=collectible&&!solved(s)?`<div class="objective">${item(gearIcons[c.ch][kind])}<div><b>이번 사건의 선물 · ${collectible}</b><p>${kind?'틀린 추리 하나를 지워 줘.':'단서 한 개를 대신 찾아 줘.'} ${s.phase==='meet'?'조사를 시작하면 쓸 수 있어.':'한 번만 쓸 수 있어.'}</p></div></div>`:'';
 const objects=s.paths.map((k,i)=>`<span>${item(gearIcons[i][k])}${gearNames[i][k]}</span>`).join('');
 const collected=chapters.filter(t=>s.records[t.i]?.star||s.i===t.i&&s.d.star).map(t=>`<span>${item(27)}${t.star[0]}</span>`).join('');
 const name=modern(s)?'윤슬':c.hero.name;
 sheet('기록자의 가방',`${s.run}번째 여정 · 경험치 ${xp(s)}`,`
  <div class="heroBio">${face(modern(s)?'now':c.sprite)}<div><b>${name} · Lv. ${level(s)} ${rank(s)}</b>
   ${p(modern(s)?'모란인쇄소의 기록을 읽고, 친구 지우와 함께 책을 만드는 5학년 기록자.':c.hero.bio)}
   <span class="meter"><i style="width:${xp(s)%100}%"></i></span><small>다음 레벨까지 경험치 ${100-xp(s)%100}</small></div></div>
   ${info}
   ${btn('games',face('tabby',8)+`<b>인쇄소 놀이 · 기억 배지 ${s.seals?.length||0} / ${stationIds.length}</b><span>열기</span>`,'playBox')}
   ${level(s)>=3?'<p class="tiny">획득한 능력 · 추리할 때 힌트를 누르면 빨간 연필이 중요한 말을 짚어 줘.</p>':''}
   <h3>갈림길에서 받은 선물 · ${s.paths.length} / 8</h3>
   <div class="inventory">${objects||'<p>첫 사건을 풀고 다음 조사에 쓸 선물을 골라 봐.</p>'}</div>
   <h3>고양이의 숨은 활자 · ${stars(s)} / 16</h3><div class="inventory">${collected||'<p>고양이가 떨어뜨린 글자를 찾아 낱말을 완성해 봐.</p>'}</div>`,
   (tool?button('use',collectible+' 쓰기'):'')+small('field','돌아가기'),a=>{
     if(a==='games')return badges();
     if(a!=='use')return close();
     const id=applyTool(s);if(!id)return close();
     fx('chime');sync();drawHUD();
     if(kind===0)found();
     else if(s.d.pins.length===2)quiz();else commit('추리할 때 틀린 답 하나가 지워져.');
   },{icon:0});
}
function help(){
 sheet('어떻게 플레이할까?','여백의 사람들 · 붉은 실의 약속',
 `<div class="helpRows">
  <div>${item(2)}<span><b>1. 인물을 만나자</b>느낌표가 뜬 사람을 누르면 자동으로 걸어가. 빈 땅을 누르거나 왼쪽 조이스틱을 밀어서 직접 움직여도 돼.</span></div>
  <div>${item(1)}<span><b>이야기 읽기</b>본문을 왼쪽으로 쓸면 다음 내용을 읽을 수 있어. ‘큰 글씨’를 누르면 글씨가 커져. 삽화를 누르면 그림 전체가 보여. ‘두 배 확대’를 누르고 손가락으로 옮겨 봐.</span></div>
  <div>${item(3)}<span><b>2. 단서를 두 개 찾자</b>빛나는 물건을 누르고 사건에 필요한 문장을 골라. 문 표시를 누르면 옆 장소로 이동해.</span></div>
  <div>${item(1)}<span><b>3. 두 문장을 이어 보자</b>‘추리하기’를 누르고, 두 단서에 맞는 답을 고르거나 빈칸에 놓을 그림을 눌러. 틀려도 힌트를 보고 다시 해 봐.</span></div>
  <div>${face('tabby',6)}<span><b>인쇄소 놀이</b>활자를 받고 실을 잇거나 인쇄판을 맞춰 봐. ‘바로 조사’를 눌러도 돼. 놓친 놀이는 가방에서 다시 할 수 있어.</span></div>
  <div>${item(14)}<span><b>길을 잃었다면</b>화면의 임무를 누르면 다음 목표로 가. 고양이의 활자 찾기는 건너뛰어도 좋아.</span></div>
 </div>
 <p class="tiny">키보드 · 방향키 또는 WASD로 이동, E 또는 스페이스로 말 걸기와 조사, M 지도, J 수첩, B 가방, Esc 메뉴와 닫기</p>`,
 button('ok',plan()[0]),focusQuest,{icon:3});
}
function menu(){
 const rows=[
 ['audio','소리',sound?'켜짐':'꺼짐'],['large','이야기 글자',large?'크게':'보통'],['motion','움직임 줄이기',reduced?'켜짐':'꺼짐'],
 ...(document.fullscreenEnabled?[['full','전체 화면',document.fullscreenElement?'끝내기':'시작']]:[]),
 ['games','인쇄소 놀이 · 기억 배지',(s.seals?.length||0)+' / '+stationIds.length],['help','조작 방법','보기'],...(!practice?[['classroom','교실용 QR과 시범 플레이','열기']]:[]),['restart','새로 플레이','처음부터']
 ];
 sheet('여백의 사람들','붉은 실의 약속 · 게임 메뉴',
  `<p class="tiny">${practice?'교실 시범 플레이야. 진행은 저장하지 않아.':saved?'이 기기의 같은 브라우저에 자동으로 저장돼.':outdated?'다른 탭에 최근 기록이 있어. 이 탭은 저장되지 않아.':'저장이 차단된 기기야. 창을 닫으면 기록이 사라져.'} · 사건 ${s.records.length} / 16</p>
  <div class="menuRows">${rows.map(([key,label,value])=>btn(key,`<span>${label}</span><b>${value}</b>`)).join('')}</div>
  <p class="tiny">1905년부터 광복까지의 역사를 바탕으로 쓴 소설이야. 실제 사건과 출처는 사건을 푼 뒤 수첩에서 볼 수 있어.</p>`,
  button('close','게임으로 돌아가기'),async a=>{
   if(a==='close')return close();
   if(a==='restart')return confirmRestart();
   if(a==='classroom'&&!practice){window.location.assign('./classroom.html');return}
   if(a==='help')return help();
   if(a==='games')return badges();
   if(a==='large')large=!large;
   if(a==='motion'){reduced=!reduced;world.sky()}
   if(a==='audio')sound=!sound;
   if(a==='full'){
     try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}
     catch{close();tell('이 기기에서는 전체 화면을 쓸 수 없어.');return}
   }
   options();drawHUD();menu();
  },{icon:0});
}
function confirmRestart(){
 const back=s.phase==='finished'?report:menu;
 sheet('새 여정을 시작할까?','새로 플레이',
   p('이번 여정의 사건, 편지와 활자, 기억 배지를 지우고 1905년부터 다시 시작해. 이미 본 결말의 표시는 남아.')+
   p('이번에는 여덟 사건의 단서가 달라져. 갈림길에서 다른 선택도 해 볼 수 있어.'),
   small('back','취소')+btn('reset','처음부터 시작','gold'),a=>{
    if(a!=='reset')return back();
    s=fresh(s);commit('새로운 여정이 시작됐어.',true);
   },{icon:4,back});
}
function neighbor(){
 const talk=loc(s)==='lane'?'저 모퉁이를 돌면 학교예요. 여기서 보면 길이 곧은 것 같지만 저 너머는 잘 안 보여요.':loc(s)==='liberation'?'문 앞에 의자를 놓았단다. 누구든 길을 걷다 우리 소식을 듣고 잠시 앉아 쉬어 가렴.':s.i===0?'찻잔을 들고 소문을 한참 들었지. 그런데 아무도 황제께서 직접 뭐라 하셨는지는 모르더구나.':'종이 한 장이 가볍다고? 바람 부는 날은 그 종이 붙잡으려고 몇 사람이 뛰는지 몰라.';
 sheet(entities(s).find(t=>t.key==='neighbor')?.name||'이웃','골목의 이야기',p('“'+talk+'”'),button('ok','둘러보기'),close,{icon:6});
}
function focusQuest(){
 if(s.phase==='finished')return report();
 if(s.phase==='solved')return reward();
 if(s.phase==='choice')return finalChoice();
 const key=targetKey(s);
 if(key==='solve')return quiz();
 if(panel.open)close();
 world.go(key);
}
function dispatch(a){
 if(a.startsWith('go:'))return world.go(a.slice(3));
 if(a.startsWith('card:'))return clue(a.slice(5));
 switch(a){
   case 'focus':return focusQuest();
   case 'audio':sound=!sound;options();drawHUD();music();tell(sound?'소리를 켰어.':'소리를 껐어.');return;
   case 'menu':return menu();
   case 'help':return help();
   case 'map':return mapView();
   case 'book':return book();
   case 'bag':return bag();
   case 'talk':return meet();
   case 'cat':return catPuzzle();
   case 'neighbor':return neighbor();
   case 'bird':return sheet('까치가 떨어뜨린 쪽지','2026년 · 도서관에서 온 목소리',p('“여긴 이름이 들어갈 자리 같은데. 왜 비었지?” 윤슬이가 빨간 실을 따라 책장을 거슬러 넘기자 신문 한 장을 맞잡은 두 사람이 보였다.')+p('매듭 끝에 있는 한 사람의 이름을 찾아줘.'),button('ok','쪽지 접기'),close,{icon:15});
   case 'door':
     if(s.phase!=='search')return;
     s.d.area=1-s.d.area;fx('wood');commit(placeNames[loc(s)]+'에 도착했어.');return;
   case 'solve':return quiz();
   case 'jiu':return today();
   case 'archive':return book();
   case 'today':return sheet('한 땀의 비밀','2026년 · 작업대',p('가지런한 네 땀과 비스듬한 마지막 한 땀. 지우의 운동화엔 어째서 다른 자국이 남았을까?'),button('play','지우 만나기'),focusQuest,{icon:12});
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-do]');
 if(!el||el.disabled||!el.isConnected)return;
 const action=el.dataset.do;
 if(panel.open){
   if(!panel.contains(el))return;
   fx('tap');
   if(action==='exit')return leave?.();
   handler(action);
 }else{
   fx('tap');dispatch(action);
 }
});
panel.addEventListener('cancel',e=>{e.preventDefault();leave?.()});
panel.addEventListener('keydown',e=>{
 if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.key==='Escape')return;
 if(view==='encounter'&&/^[12]$/.test(e.key)){e.preventDefault();panel.querySelector('[data-do="ask:'+(Number(e.key)-1)+'"]')?.click();return}
 if(view==='story'&&panel.querySelector('.viewArt'))return;
 if(view==='story'&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();
   const direction=e.key==='ArrowLeft'?'back':'next';
   panel.querySelector('[data-do="'+direction+'"]')?.click();return;
 }
 if(e.target.closest('button,summary,a,input'))return;
 if([' ','Enter'].includes(e.key)){
   e.preventDefault();panel.querySelector('[data-forward]')?.click();
 }
});
options();sync();refresh();
const curtain=$('#boot');
const ready=()=>{clearTimeout(bootTimer);curtain?.remove()};
const bootTimer=setTimeout(ready,4500);
Promise.allSettled([$('#back'),$('#player img'),...document.querySelectorAll('.node .figure img')].map(img=>img.decode?.())).then(ready);
if(s.phase==='finished')s.finalPage!=null?lastChapter():report();
if(s.phase==='choice')finalChoice();
if(s.phase==='solved')reward();

