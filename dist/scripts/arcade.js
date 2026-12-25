import {item,face,esc,svg,btn,ico} from './ui.js';
import {shuffle} from './game.js';
import {createMotion} from './motion.js';
import {modes,stations,threads,turnMask,followThread,looseEnd,centerFor,windowSize,aligned} from './workshop.js';

const lanes=[21.67,50,78.33];
const pipePoints=['50 0','100 50','50 100','0 50'];
const sides=['위쪽','오른쪽','아래쪽','왼쪽'];
export const medal=i=>`<img class="medal" src="world/medal-${stations[i].seal}.webp" alt="">`;
const instruction={
 catch:'뜻에 맞는 활자를 누르면 고양이가 받아 줘. 천천히 읽어도 돼.',
 print:'도장 밑의 선이 금빛 칸에 들어오면 ‘찍기’를 눌러!',
 thread:'조각을 누르면 돌아가. 왼쪽에서 오른쪽까지 빨간 실을 이어 줘.'
};
function pipe(mask){
 const dirs=pipePoints.flatMap((_,d)=>mask&(1<<d)?[d]:[]);
 const line=`M${pipePoints[dirs[0]]} Q50 50 ${pipePoints[dirs[1]]}`;
 return {desc:dirs.map(d=>sides[d]).join('과 '),
    art:`<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${line}"/><path d="${line}"/><path d="${line}"/></svg>`};
}
function loom(board,stage,fx,info,progress,finish){
 let cells=threads(stage),moves=0;
 const shape=stage.route[0]===0?'top':'bottom';
 board.className='loom';
 let art=0;
 board.innerHTML=`<div class="railStart ${shape}">${item(stage.ends[0])}<span>${stage.labels[0]}</span></div>
  <div class="patches">${cells.map((cell,i)=>cell.mask?btn('turn:'+i,'','patch'):`<div class="unused">${item(stage.decor[art++])}</div>`).join('')}</div>
  <div class="railEnd">${item(stage.ends[1])}<span>${stage.labels[1]}</span></div>`;
 const update=()=>{
   const {path,complete,joined}=followThread(stage,cells);
   const next=looseEnd(stage,cells);
   cells.forEach(({mask},i)=>{
     if(!mask)return;
     const el=board.querySelector('[data-do="turn:'+i+'"]');
     const art=pipe(mask);
     el.innerHTML=art.art;el.classList.toggle('lit',path.includes(i));
     el.classList.toggle('loose',i===next&&!complete);
     el.setAttribute('aria-label',`${Math.floor(i/3)+1}행 ${i%3+1}열, ${art.desc} 연결, ${path.includes(i)?'실이 지나감, ':''}${i===next?'추천, ':''}돌리기`);
   });
   progress(joined,stage.route.length);
   if(complete){fx('thread');finish();return}
   const cell=next==null?'':`${Math.floor(next/3)+1}번째 줄, ${next%3+1}번째 칸`;
   info(moves>0?`${cell}을 돌려 봐. 금빛 테두리를 따라가면 돼.`:'금빛 테두리가 있는 조각부터 눌러 봐.');
 };
 update();
 return a=>{
   if(a==='reset'){cells=threads(stage);moves=0;return update()}
   const help=a==='join';
   if(!a.startsWith('turn:')&&!help)return;
   const i=help?looseEnd(stage,cells):Number(a.slice(5));
   if(!cells[i]?.mask)return;
   const cell=cells[i];
   cell.mask=help?cell.goal:turnMask(cell.mask);
   moves++;fx('wood');update();
 };
}

export function playStation({panel,popup,i,seed,fx,quiet,back,done}){
 const stage=stations[i],type=stage.type;
 let round=0,misses=0,manual=quiet||!window.CanvasRenderingContext2D,stopClock=null,engine=null,busy=false,stopped=false;
 let turn,activeLane=1,excluded=[],point=.08,aiming=false;
 const controls=type==='thread'?btn('reset','처음 모양','subtle')+btn('join','한 칸 도와줘','gold'):
    btn('mode',type==='catch'?'멈춰서 고르기':'손으로 맞추기','subtle');
 const body=`<section class="sheet cabinet">
  <header>${face('tabby',type==='catch'?6:2)}<div><small>${modes[type]} · 선택 놀이</small>
  <h2 id="heading">${stage.title}</h2></div>${ico('exit','놀이 닫기','close','dismiss')}</header>
  <div class="body">
    <div class="rules"><p id="how">${instruction[type]}</p><b id="score"></b></div>
    <div id="round" aria-live="polite"></div>
    <div id="board"></div>
    <div id="switches"></div>
    <p id="message" aria-live="polite" aria-atomic="true"></p>
  </div>
  <footer>${btn('leave','나가기','subtle')}${controls}</footer>
 </section>`;
 popup('arcade '+type,body,action,back);
 const find=q=>panel.querySelector(q);
 const board=find('#board'),line=find('#round'),control=find('#switches'),mode=find('[data-do="mode"]');
 function info(msg,ok=false){
   const el=find('#message');if(!el)return;
   el.textContent=msg;el.classList.toggle('ok',ok);
 }
 function progress(n,outOf=3){find('#score').textContent=n+' / '+outOf}
 function stop(){
   stopped=true;
   clearTimeout(stopClock);engine?.stop();panel.removeEventListener('keydown',keyboard);
 }
 function later(fn,ms=620){
    if(manual)return fn();
    stopClock=setTimeout(()=>{if(!stopped)fn()},ms);
 }
 function finish(){
   busy=true;fx('match');info('완성했어!',true);
   later(done,400);
 }
 function advance(){
   const keepFocus=board.contains(document.activeElement)||control.contains(document.activeElement);
   round++;progress(round);excluded=[];misses=0;activeLane=1;
   if(round===3)return finish();
   busy=false;
   startRound();
   if(keepFocus)(find('[data-do="catch:1"]')||find('[data-do="stamp"]'))?.focus({preventScroll:true});
 }
 function complete(msg){
   busy=true;engine?.hit();fx('match');info(msg,true);progress(round+1);
   later(advance,720);
 }
 function answer(lane){
   const el=find('[data-do="catch:'+lane+'"]');
   if(!el||stopped)return;
   if(Number(el.dataset.index)===0){
     el.classList.add('landed');
     complete(stage.rounds[round][1]+' · 받았어!');
   }else{
     excluded.push(lane);busy=false;
     el.disabled=true;el.classList.add('passed');fx('invalid');
     info(stage.rounds[round][4]);engine?.reset(round,excluded.length);
     const next=find('.lane:not(:disabled)');
     if(next){
       activeLane=Number(next.dataset.do.split(':')[1]);
       if(!board.contains(document.activeElement)||document.activeElement===el)next.focus({preventScroll:true});
     }
   }
 }
 function catchWord(lane){
   if(busy||excluded.includes(lane)||!Number.isInteger(lane)||lane<0||lane>2)return;
   busy=true;fx('roll');
   find('[data-do="catch:'+lane+'"]').classList.add('chosen');
   if(engine)engine.choose(lane,()=>answer(lane));
   else answer(lane);
 }
 function placeMarker(n){
   point=n;
   board.style.setProperty('--head',(n*100)+'%');
   const fits=aligned(n,round,misses);
   board.classList.toggle('lined',fits);
   if(manual){
     info(fits?'딱 맞아! 이제 찍어 봐.':n<centerFor[round]?'오른쪽으로 한 칸씩 옮겨 봐.':'왼쪽으로 한 칸씩 옮겨 봐.',fits);
   }
 }
 function stamp(){
   if(busy)return;
   if(aligned(point,round,misses)){
     board.classList.add('printed');
     const plate=line.querySelectorAll('.printCell')[round];
     plate.classList.add('inked');fx('press');
     complete(stage.plates[round][1]+' · 꾹!');
   }else{
     misses++;fx('wood');
     if(!manual&&misses>=2){
       manual=true;startRound();
       info('잠깐 멈췄어. 한 칸씩 옮겨서 금빛 칸에 맞춰 봐.');return;
     }
     board.style.setProperty('--radius',windowSize(misses)*100+'%');
     if(manual)placeMarker(point);
     else{info('금빛 칸을 넓혔어. 다음 바퀴에 찍어 봐!');engine?.reset(round,misses)}
   }
 }
 function startRound(){
   progress(round+1);
   if(type==='catch'){
     const row=stage.rounds[round];
     const order=shuffle([0,1,2],seed+round*8371+i*1231);
     line.innerHTML=`<strong>${esc(row[0])}</strong>`;
     board.innerHTML=`<canvas aria-hidden="true" width="720" height="480"></canvas>${face('tabby',7)}
      ${order.map((n,l)=>btn('catch:'+l,`<span>${esc(row[1+n])}</span><b>${l+1}</b>`,
         'lane'+(excluded.includes(l)?' passed':''),`data-index="${n}" style="left:${lanes[l]}%" aria-label="${l+1}번 ${esc(row[1+n])} 받기" ${excluded.includes(l)?'disabled':''}`)).join('')}`;
     info(window.matchMedia?.('(pointer:coarse), (max-height:560px)')?.matches?'활자나 그 아래 칸을 눌러 봐.':'활자나 그 아래 칸을 눌러 봐. 숫자 1, 2, 3으로도 받을 수 있어.');
   }else{
     line.innerHTML=stage.plates.map(([id,label],k)=>`<div class="printCell ${k===round?'current':''} ${k<round?'inked':''}">${item(id)}<b>${esc(label)}</b></div>`).join('');
     board.innerHTML=`<canvas aria-hidden="true" width="720" height="480"></canvas>
       <div class="printTrack"><div class="target"></div><span class="pointer">${item(25)}<i></i></span></div>`;
     board.style.setProperty('--target',(centerFor[round]*100)+'%');
     board.style.setProperty('--radius',windowSize(misses)*100+'%');
     board.classList.remove('printed');
   }
   engine?.stop();engine=null;
   if(!manual)engine=createMotion(find('canvas'),type,n=>{
     if(type==='catch')board.style.setProperty('--drop',(100*n)+'%');
     else placeMarker(n);
   });
   if(!engine)manual=true;
   if(engine)engine.reset(round,misses);
   board.className='machine'+(manual?' manual':'');
   mode.hidden=manual;
   if(type==='print'){
     find('#how').textContent=manual?'왼쪽과 오른쪽 버튼으로 도장을 금빛 칸에 맞추고 찍어 봐.':instruction.print;
     control.innerHTML=(manual?btn('left','왼쪽','subtle','aria-label="왼쪽으로 한 칸"'):'')+
       btn('stamp',svg('spark',21)+' 찍기','gold','aria-label="인쇄판 찍기" data-forward')+
       (manual?btn('right','오른쪽','subtle','aria-label="오른쪽으로 한 칸"'):'');
     placeMarker(.08);
     if(!manual)info(window.matchMedia?.('(pointer:coarse), (max-height:560px)')?.matches?'금빛 칸에 닿으면 테두리가 빛나.':'‘찍기’ 버튼이나 스페이스를 눌러 줘.');
   }
 }
 function action(a){
   if(a==='leave')return back();
   if(busy||stopped)return;
   if(type==='thread')return turn(a);
   if(a==='mode'){manual=true;startRound();find('#heading').focus({preventScroll:true});return}
   if(type==='catch'&&a.startsWith('catch:'))return catchWord(Number(a.slice(6)));
   if(type==='print'){
     if(a==='stamp')return stamp();
     if(manual&&['left','right'].includes(a))placeMarker(Math.min(.92,Math.max(.08,point+(a==='left'?-.1:.1))));
   }
 }
 function keyboard(e){
    if(e.ctrlKey||e.altKey||e.metaKey||e.defaultPrevented||e.repeat||stopped||busy)return;
    if(type==='catch'){
       if(/^[123]$/.test(e.key)){e.preventDefault();catchWord(Number(e.key)-1);return}
       if(['ArrowRight','ArrowLeft'].includes(e.key)){
          e.preventDefault();activeLane=(activeLane+(e.key==='ArrowRight'?1:2))%3;
          while(excluded.includes(activeLane))activeLane=(activeLane+1)%3;
          find('[data-do="catch:'+activeLane+'"]')?.focus({preventScroll:true});
          engine?.aim(activeLane);aiming=true;return;
       }
       if(aiming&&e.key==='ArrowDown'){e.preventDefault();catchWord(activeLane)}
    }else if(type==='print'&&manual&&['ArrowRight','ArrowLeft'].includes(e.key)){
        e.preventDefault();action(e.key==='ArrowRight'?'right':'left');
    }
 }
 if(type==='thread'){
   line.remove();turn=loom(board,stage,fx,info,progress,finish);
 }else startRound();
 panel.addEventListener('keydown',keyboard);
 return stop;
}
