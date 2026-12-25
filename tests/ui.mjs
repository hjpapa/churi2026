// DOM-only regression. Use a DOM implementation from outside the shipping static site.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const {JSDOM}=createRequire(process.env.DOM_PATH||import.meta.url)('jsdom');
import {current,validate,load,SLOT} from '../dist/scripts/game.js';
import {activeRow,puzzleFor,availablePieces} from '../dist/scripts/puzzles.js';
import {rereadClue} from '../dist/story/reread.js';
import {stations,stationIds,aligned} from '../dist/scripts/workshop.js';
import {modernChoices} from '../dist/scripts/story.js';
const html=fs.readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
let frames=[],clock=1,errors=[],taps=0;
let tools={
  create(width,height,save){
    const {window}=new JSDOM(html,{pretendToBeVisual:true,url:'https://example.test/'});
    const {document}=window;
    Object.assign(globalThis,{document,window,localStorage:window.localStorage,Image:window.Image,matchMedia:()=>({matches:false}),requestAnimationFrame(cb){frames.push(cb)}});
    frames=[];
    window.addEventListener('error',e=>{errors.push(e.error);console.error(e.error)});
    window.HTMLDialogElement.prototype.showModal=function(){this.open=true};
    window.HTMLDialogElement.prototype.close=function(){this.open=false};
    window.HTMLElement.prototype.scrollIntoView=function(){};
    window.HTMLMediaElement.prototype.play=async()=>{};
    window.HTMLMediaElement.prototype.pause=function(){};
    const field=document.querySelector('#field');
    Object.defineProperties(field,{clientWidth:{get:()=>width},clientHeight:{get:()=>height}});
    if(save)window.localStorage.setItem(SLOT,save);
  },
  async boot(width=1280,height=800,save=null){
    this.create(width,height,save);
    await import('../dist/scripts/app.js?t='+(++clock));
    tick(1);
  }
};
const $=sel=>document.querySelector(sel);
const saved=()=>JSON.parse(localStorage.getItem(SLOT));
const buttons=()=>Array.from(document.querySelectorAll(($('#panel').open?'#panel':'#field')+' button')).map(el=>el.dataset.do).join(' ');
function tick(n){for(let i=0;i<n;i++){clock+=40;const jobs=frames;frames=[];for(let cb of jobs)cb(clock)}}
function tap(key){
 const scope=$('#panel').open?'#panel':'#field';
 const el=$(scope+' [data-do="'+key+'"]');
 assert.ok(el,key+' unavailable at '+scope+' '+buttons());
 assert.equal(el.disabled,false,key+' disabled');
 el.click();taps++;tick(90);
 if(process.env.DEBUG) console.log(key,document.querySelector("#player").style.cssText,frames.length,$("#panel").open,$("#heading")?.textContent);
 assert.equal(errors.length,0);
 assert.ok(validate(saved()),'invalid save after '+key);
 assert.doesNotMatch($('#panel').textContent,/““|””|undefined|NaN|\[native code\]|\[object Object\]|\bnull\b/,'unexpected output '+key);
 if($('#panel.story')){
   assert.ok($('.storyText header span').textContent.length>1);
   assert.ok($('.reading p').textContent.trim().length>0);
 }
 for(const img of document.querySelectorAll('img')){
   assert.ok(img.getAttribute('src'),'unassigned image');
   const src=img.getAttribute('src');
   assert.ok(fs.existsSync(new URL('../dist/'+src,import.meta.url)),src);
 }
}
// Simulate limited vertical space because jsdom has no layout engine.
// Changing the scroll destination must never pick an answer or skip the ending.
function limitedHeight(area){
  Object.defineProperties(area,{clientHeight:{configurable:true,value:210},scrollHeight:{configurable:true,value:375}});
  area.dispatchEvent(new window.Event('scroll'));
}
function testScrollTab(){
  const body=$('.sheet>.body'),turn=$('.sheetTurn'),data=JSON.stringify(saved());
  assert.ok(turn.hidden);
  limitedHeight(body);
  assert.equal(turn.hidden,false);
  assert.equal(turn.textContent,'아래로');
  turn.click();assert.ok(body.scrollTop>0);
  assert.equal(turn.textContent,'위로');
  turn.click();assert.equal(body.scrollTop,0);
  assert.equal(JSON.stringify(saved()),data);
}
function forward(){let i=0;while($('#panel.story')&&i++<25)tap('next');assert.ok(i<25)}
function close(){tap('exit')}
function solveStation(n){
  const t=stations[n],rounds=t.rounds||t.plates;
  if(t.type==='thread'){
     tap('turn:'+t.route[0]);tap('reset');
     let count=0;
     while($('#panel.arcade')&&count++<30){
       const el=$('.patch.loose');assert.ok(el);
       tap(n===7?'join':el.dataset.do);
     }
     assert.ok(count<30,'thread never finished');
  }else{
     for(let r=0;r<3;r++){
       if(t.type==='catch'){
         tap($('.lane[data-index="1"]').dataset.do);assert.ok($('#message').textContent);
         tap($('.lane[data-index="0"]').dataset.do);
       }else{
         tap('stamp'); // off center
         assert.ok($('#message').textContent);
         for(let x=.08;!aligned(x,r,1)&&x<1;x+=.1)tap('right');
         tap('stamp');
       }
     }
  }
}
await tools.boot();
const key=(code,type='keydown')=>window.dispatchEvent(new window.KeyboardEvent(type,{code,key:code,cancelable:true,bubbles:true}));
const playerX=()=>parseFloat($('#player').style.left);
const initialX=playerX();
key('ArrowRight');tick(5);key('ArrowRight','keyup');
assert.ok(playerX()>initialX,'keyboard walking');
key('ArrowLeft');tick(5);key('ArrowLeft','keyup');
assert.ok(Math.abs(initialX-playerX())<1,'keyboard release');
key('KeyM');assert.equal($('#heading').textContent,'탐색 지도');close();
key('KeyJ');assert.equal($('#heading').textContent,'붉은 실 수첩');close();
key('KeyB');assert.equal($('#heading').textContent,'기록자의 가방');close();
key('KeyH');assert.equal($('#heading').textContent,'어떻게 플레이할까?');close();
key('KeyE');tick(60);assert.ok($('#panel.encounter'));tap('ask:0');tap('again');tap('ask:1');close();
tap('menu');testScrollTab();tap('large');tap('audio');tap('audio');tap('motion');tap('motion');tap('restart');tap('back');tap('close');
tap('map');tap('cat');tap('clear');tap('later');
tap('go:bird');tap('ok');tap('go:neighbor');tap('ok');
tap('help');tap('ok');tap('ask:0');tap('enter');
limitedHeight($('.reading'));tap('next');assert.equal(saved().d.page,0);
tap('next');tap('back');close();
tap('focus');tap('next');tap('next');
assert.equal(saved().d.page,2);
assert.match($('.storyText header span').textContent,/1905년/);
const paragraph=$('.reading p').textContent;
close();await tools.boot(360,780,localStorage.getItem(SLOT));tap('focus');
assert.equal($('.reading p').textContent,paragraph);tap('back');tap('back');close();
for(let loop=0;loop<2;loop++){
 const choice=loop===0?0:1;
 for(let n=0;n<16;n++){
   const c=current(load());
   assert.equal(n,c.i);assert.ok(!$('#panel').open);
   tap('go:cat');
   for(const letter of c.star[2]){
     const node=[...document.querySelectorAll('.tiles button')].find(el=>el.textContent===letter);
     assert.ok(node);tap(node.dataset.do);
   }
   tap('ok');
   tap('focus');
   if($('#panel.encounter')){tap('ask:'+choice);tap('enter')}
   if(loop&&$('[data-do="quick"]'))tap('quick');else forward();
   tap('choose:'+choice);
   assert.equal(!!$('.bonus'),!!stations[n]);
   if(stations[n]&&!loop){
     tap('arcade');solveStation(n);
     assert.ok(saved().seals.includes(n));assert.ok($('#panel.won'));tap('continue');
   }else tap('play');
   if(n===0){
      assert.ok($('#player img.companion'));
      assert.equal($('#edge').hidden,true);
      assert.equal($('#guide').hasAttribute('data-way'),false);
   }
   tap('book');tap('read');forward();tap('letters');tap('notes');close();
   tap('bag');
   if(n%2&&n!==1)tap('use');else tap('field');
   if($('#panel').open)tap('field');
   for(let step=0;step<6&&load().d.pins.length!==2;step++){
     tap('focus');
     if(!$('#panel').open)continue;
     if($('#panel.clue')){
       const title=$('#heading').textContent;
       const pin=c.p.solution.proof.find(p=>c.p.cards.find(card=>card.id===p.card).title===title);
       if(n===0)tap('hint');
       tap('pin:'+(1-pin.line));
       assert.equal($('#feedback span').textContent,rereadClue[n][pin.card]);
       assert.ok($('.response mark')?.textContent,'red pencil after wrong choice');
       tap('pin:'+pin.line);tap('field');
     }else throw Error('unexpected '+buttons());
   }
   if(n===1){
     const progress=localStorage.getItem(SLOT);
     await tools.boot(360,780,progress);
     assert.equal(load().i,n);assert.equal(load().d.pins.length,2);
   }
   tap('focus');testScrollTab();tap('read');forward();tap('hint');
   if(n>1)assert.equal(document.querySelectorAll('.evidence mark').length,2,'ability '+n);
   if([7,8,14].includes(n))for(const id of load().d.pins){
     assert.ok($('.evidence').textContent.includes(c.p.cards.find(x=>x.id===id).source));
   }
   if(n===0)tap('pick:'+c.p.options.find(o=>o.id!==c.p.solution.option).id);
   if(puzzleFor(load())){
     const run=puzzleFor(load());
     for(let part=0;part<run.steps.length;part++){
       if(n===4||n===7&&part===1){
         assert.equal(document.querySelectorAll('.pieceTray .piecePortrait').length,4);
         for(const asset of n===4?['young-0','npc-4']:['guest-1','guest-2']){
           assert.equal(document.querySelectorAll('.pieceTray .face[src="world/'+asset+'.webp"]').length,2);
         }
       }
       if(availablePieces(load()).length>1){
         const id=availablePieces(load()).find(k=>k.id).id;
         tap('fit:'+part+':'+id);
         assert.equal($('#feedback').textContent,activeRow(load()).pieces[id].hint);
       }
       if(part===1&&n===1){
         const progress=localStorage.getItem(SLOT);await tools.boot(360,780,progress);
         assert.equal(load().d.part,1);tap('focus');assert.ok($('#panel .piece:disabled'));
       }
       tap('fit:'+part+':0');
     }
   }else tap('pick:'+c.p.solution.option);
   assert.equal(document.querySelectorAll('.challenge .evidence article').length,2);
   tap('chat');tap('ok');tap('story');forward();
   if(n%2===0){tap('path:'+choice);forward()}
 }
 tap('ending:'+(loop?'voices':'signed'));
 if(!loop){
   const type=letter=>tap([...document.querySelectorAll('.key')].find(e=>e.textContent===letter).dataset.do);
   type('옥');assert.ok($('#feedback').textContent);
   type('한');tap('clear');type('한');type('막');type('례');
 }else{
   assert.equal(document.querySelectorAll('.responses .piecePortrait').length,3);
   tap('allow:2');assert.ok($('#feedback').textContent);
   tap('allow:1');tap('allow:0');tap('allow:0');tap('allow:0');
 }
 tap('finish');forward();
 tap('go:archive');tap('entry:15');tap('read');forward();tap('back');close();
 tap('go:today');tap('play');forward();
 const modern=modernChoices[load().ending];
 tap('last:'+((modern.right+1)%3));tap('last:'+modern.right);
 assert.equal(load().phase,'finished');
 assert.equal(saved().finalPage,0);tap('next');tap('next');
 const text=$('.reading p').textContent;
 if(!loop){await tools.boot(390,780,localStorage.getItem(SLOT));assert.equal($('.reading p').textContent,text)}
 forward();tap('return');tap('next');tap('promise:'+choice);
 assert.ok($('#panel.horizon'));assert.equal(saved().reflection,choice);tap('again');tap('promise:2');
 limitedHeight($('.endingText'));tap('done');assert.ok($('#panel.horizon'));tap('done');
 assert.match($('.stats').textContent,/32개이어 본 단서/);
 tap('replay');forward();tap('promise:'+choice);tap('done');tap('after');tap('done');
 assert.equal(saved().reflection,choice);
 assert.equal(saved().seals.length,loop?0:stationIds.length);
 tap('games');tap('arcade:14');tap('leave');tap('back');tap('focus');
 tap('entry:0');tap('back');tap('archive');tap('next');tap('restart');tap('reset');
 assert.equal(load().records.length,0);assert.equal(load().i,0);
}
assert.equal(load().unlocked.length,2);
assert.equal(saved().run,3);
const oldSave=localStorage.getItem(SLOT);
await tools.boot(380,645,oldSave);
tap('focus');tap('ask:0');tap('enter');tap('quick');tap('choose:1');tap('play');
assert.equal(saved().d.page,0);
assert.ok($('#edge').hidden);
const dir=parseFloat($('.node.pickup.lead').style.left)>50?'ArrowLeft':'ArrowRight';
key(dir);tick(60);key(dir,'keyup');tick(25);
assert.ok(!$('#edge').hidden);
assert.match($('#edge').textContent,/단서/);
assert.match($('.edgeHint').textContent,/쪽의 ‘단서’/);
$('#edge').click();tick(70);assert.ok($('#panel.clue'));close();
console.log('Passed · '+taps+' DOM actions, all 32 case playthroughs, all 9 workshop games, all 3 reflections, ending resume, help, talking, motion, keyboard focus, maps, tools, hints, wrong guesses, optional typesetting, both endings, review, restart and reload.');

