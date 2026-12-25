// Exercise the shipped bundle in separate local DOMs. These checks simulate
// pointer and resize events. They do not measure CSS layout or a hosting limit.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {Script} from 'node:vm';
import {readFileSync,existsSync} from 'node:fs';
import {fresh,begin,current,validate,SLOT,optionsKey} from '../dist/scripts/game.js';
import {chapters,placeNames} from '../dist/scripts/story.js';
import {journey} from '../dist/scripts/session.js';
import {backdrop} from '../dist/scripts/world.js';
import {turnTarget,keepPlace} from '../dist/scripts/reader.js';
const {JSDOM}=createRequire(process.env.DOM_PATH||import.meta.url)('jsdom');
const path=name=>new URL('../dist/'+name,import.meta.url);
const read=name=>readFileSync(path(name),'utf8');
const html=read('index.html'),bundle=new Script(read('rpg.js'),{filename:'rpg.js'});
assert.match(html,/src="rpg\.js\?v=/);
assert.match(html,/href="rpg\.css\?v=/);
const sizes=[[320,568],[360,640],[360,800],[375,667],[390,844],[430,932],[540,740],[600,960],[720,1024],[768,1024],[820,1180],[834,1194],[1024,1366],[1366,768],[1180,757]];
let actions=0;
const failures=[];
function boot(width,height,{record,practice=false,reduced=true}={}){
  const dom=new JSDOM(html,{pretendToBeVisual:true,url:'https://game.test/'+(practice?'?practice=1':''),runScripts:'outside-only'});
  const {window:w}=dom,{document:d,localStorage:storage}=w;
  if(practice)dom.reconfigure({windowTop:{}});
  w.addEventListener('error',e=>{if(e.error)failures.push(e.error)});
  const $=sel=>d.querySelector(sel),field=$('#field');
  let now=1,q=[];
  w.requestAnimationFrame=cb=>{q.push(cb);return q.length};
  w.matchMedia=query=>({matches:query.includes('reduced-motion')?reduced:true});
  w.HTMLElement.prototype.scrollIntoView=function(){};
  w.HTMLMediaElement.prototype.pause=()=>{};
  w.HTMLMediaElement.prototype.play=async()=>{};
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
  w.HTMLDialogElement.prototype.close=function(){this.open=false};
  w.innerWidth=width;w.innerHeight=height;
  Object.defineProperties(field,{clientWidth:{get:()=>w.innerWidth},clientHeight:{get:()=>w.innerHeight}});
  if(record)storage.setItem(SLOT,JSON.stringify(record));
  const raw=()=>storage.getItem(SLOT);
  const state=()=>JSON.parse(raw());
  const tick=(n=1)=>{for(let i=0;i<n;i++){const f=q;q=[];now+=35;for(const job of f)job(now)}};
  const setSize=(x,y)=>{w.innerWidth=x;w.innerHeight=y;w.dispatchEvent(new w.Event('resize'));tick()};
  const tap=key=>{
    const scope=$('#panel').open?'#panel':'#field';
    const btn=$(scope+' [data-do="'+key+'"]');
    assert.ok(btn&&!btn.disabled,key+' unavailable on '+($('#heading')?.textContent||scope));
    btn.click();actions++;tick(reduced?1:60);assert.equal(failures.length,0,String(failures[0]));
    if(!practice)assert.ok(validate(state()),'save corrupted at '+key);
  };
  function pointer(el,type,x,y,id=1,primary=true){
    const event=Object.assign(new w.Event(type,{bubbles:true,cancelable:true}),
      {pointerType:'touch',pointerId:id,isPrimary:primary,clientX:x,clientY:y,button:0});
    el.dispatchEvent(event);
  }
  bundle.runInContext(dom.getInternalVMContext());
  tick();
  return {w,d,$,raw,state,storage,tap,tick,setSize,pointer,dispose:()=>w.close()};
}

// 30 simultaneously open isolated game documents. Interleave actions using
// different choices so a shared mutable journey cannot accidentally pass.
const clients=sizes.flatMap(([a,b])=>[[a,b],[b,a]]).map(([width,height],index)=>{
  const initial=fresh();initial.seed=10200+index;
  return {...boot(width,height,{record:initial}),initial,index,width,height};
});
for(const {width,height,$,setSize} of clients){
  assert.equal($('#back').getAttribute('src'),backdrop('press',width,height));
  const first=$('#back').getAttribute('src');
  setSize(height,width);
  assert.equal($('#back').getAttribute('src'),first);
  assert.equal($('#edge').hidden,true,'rotated entry '+width+'x'+height);
  setSize(width,height);
}
const all=key=>clients.forEach(g=>g.tap(typeof key==='function'?key(g):key));
all('focus');all(g=>'ask:'+g.index%2);all('enter');all('quick');all(g=>'choose:'+Number(g.index%3===0));all('play');
for(let k=0;k<2;k++){
  all('focus');
  for(const client of clients){
    const {state,tap,$}=client;
    const c=current(state()),title=$('#heading').textContent;
    const proof=c.p.solution.proof.find(p=>c.p.cards.find(card=>card.id===p.card).title===title);
    assert.ok(proof,title);
    if(client.index%4===0)tap('pin:'+(1-proof.line));
    tap('pin:'+proof.line);
  }
  all('next');
}
all(g=>'pick:'+current(g.state()).p.solution.option);
for(const {initial,state,index} of clients){
  const s=state();
  assert.equal(s.seed,initial.seed);assert.equal(s.phase,'solved');
  assert.equal(s.records.length,1);assert.equal(s.records[0].ask,index%2);
  assert.equal(s.records[0].memory,Number(index%3===0));
  assert.equal(s.d.errors,index%4===0?2:0);
}
const snapshot=clients[0].state();
clients[0].tap('story');clients[0].tap('exit');
for(const client of clients)client.dispose();
const reopened=boot(844,390,{record:snapshot});
assert.equal(reopened.$('#heading').textContent,'사건 해결');
assert.deepEqual(reopened.state(),snapshot);reopened.dispose();
const practice=boot(390,844,{record:snapshot,practice:true});
practice.tap('focus');practice.tap('ask:1');practice.tap('enter');practice.tap('next');practice.tap('scale');
assert.deepEqual(practice.state(),snapshot,'practice must not write to a real journey');
assert.equal(practice.storage.getItem(optionsKey),null);practice.dispose();

// Save protection within a single profile, including delayed notification.
const map=new Map();
const store={getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,value)};
const a=journey(store);assert.equal(a.write(a.state),'saved');
const b=journey(store);assert.equal(b.state.seed,a.state.seed);
begin(a.state,0);assert.equal(a.write(a.state),'saved');
begin(b.state,1);assert.equal(b.write(b.state),'stale');
assert.equal(journey(store).state.d.memory,0);
const denied=journey(null);
assert.equal(denied.write(denied.state),'unavailable');
const tab=boot(390,844);
const other={...tab.state(),d:{...tab.state().d,ask:1,page:2}};
tab.storage.setItem(SLOT,JSON.stringify(other));
tab.w.dispatchEvent(new tab.w.StorageEvent('storage',{key:SLOT}));
await Promise.resolve();
assert.match(tab.$('#heading').textContent,/다른 탭/);
tab.tap('stay');tab.tap('focus');tab.tap('ask:0');tab.tap('enter');
assert.deepEqual(tab.state(),other);tab.dispose();

const g=boot(390,844,{reduced:false}),{$,w,pointer,tick,setSize,tap}=g;
const stick=$('#stick');
let captured=null;
stick.getBoundingClientRect=()=>({left:10,top:680,width:100,height:100});
stick.setPointerCapture=id=>captured=id;
stick.hasPointerCapture=id=>captured===id;
stick.releasePointerCapture=()=>{captured=null};
const move=()=>parseFloat($('#player').style.left);
let x=move();
pointer(stick,'pointerdown',105,730);
pointer(stick,'pointerdown',12,730,2,false);
pointer(stick,'pointerup',12,730,2,false);
tick(6);assert.ok(move()>x&&captured===1);
pointer(stick,'pointercancel',105,730);x=move();tick(8);
assert.equal(move(),x);assert.equal(captured,null);assert.equal($('#knob').style.transform,'');
pointer(stick,'pointerdown',12,730);tick(4);
setSize(844,390);x=move();tick(4);
assert.equal(move(),x);assert.equal(captured,null);
pointer(stick,'pointerdown',105,730);tick(4);
w.dispatchEvent(new w.Event('blur'));x=move();tick(4);assert.equal(move(),x);
setSize(390,844);
// Choosing a target and immediately changing the classroom device loses
// focus in the iframe. This must not cancel the selected interaction.
$('#hud .primaryAction').click();actions++;
w.dispatchEvent(new w.Event('blur'));setSize(844,390);tick(65);
assert.ok($('#panel.encounter'),'a chosen destination survives a frame switch');
setSize(390,844);tap('ask:0');tap('enter');
const swipe=(x1,y1,x2,y2,sel='.reading p')=>{
  const node=$(sel);pointer(node,'pointerdown',x1,y1);pointer(node,'pointerup',x2,y2);tick();
};
swipe(275,412,237,310);swipe(255,400,239,402);swipe(385,400,47,399);
assert.equal(g.state().d.page,0);
swipe(260,400,32,391,'.scale');assert.equal(g.state().d.page,0);
pointer($('.reading p'),'pointerdown',260,400);
pointer($('.reading p'),'pointerdown',250,410,2,false);
pointer($('.reading p'),'pointerup',33,391);assert.equal(g.state().d.page,0);
tap('scale');assert.equal(JSON.parse(g.storage.getItem(optionsKey)).large,true);
tap('zoom');assert.ok($('.storyStage.viewArt'));assert.equal($('.storyText').inert,true);
const viewport=$('.artViewport'),plate=viewport.querySelector('img');
Object.defineProperties(viewport,{
  clientWidth:{value:300},clientHeight:{value:540},
  scrollWidth:{get:()=>parseFloat(plate.style.width)||300},
  scrollHeight:{get:()=>parseFloat(plate.style.height)||540}
});
Object.defineProperties(plate,{naturalWidth:{value:900},naturalHeight:{value:500}});
tap('detail');assert.ok($('.artViewport.enlarged'));
assert.equal(plate.style.width,'600px');assert.equal(viewport.scrollLeft,150);
assert.equal(plate.style.height,'540px');assert.equal(viewport.scrollTop,0);
plate.click();assert.ok($('.storyStage.viewArt'),'panning must not dismiss the art');
tap('detail');assert.equal(viewport.scrollLeft,0);assert.equal(plate.style.width,'');
tap('detail');
$('#panel').dispatchEvent(new w.Event('cancel',{cancelable:true}));
assert.equal($('.artViewport.enlarged'),null);assert.equal(plate.style.height,'');
assert.equal($('.storyStage.viewArt'),null);assert.ok($('#panel.story'));tap('scale');
swipe(270,413,36,411);assert.equal(g.state().d.page,1);
setSize(844,390);assert.equal(g.state().d.page,1);
swipe(60,110,300,125);assert.equal(g.state().d.page,0);
const reading=$('.reading');
Object.defineProperties(reading,{clientHeight:{value:175},scrollHeight:{value:287}});
swipe(270,116,32,110);assert.equal(g.state().d.page,0);assert.ok(reading.scrollTop>0);
swipe(270,116,32,110);assert.equal(g.state().d.page,1);
for(let i=0;i<8;i++)swipe(270,116,32,110);
assert.ok($('#panel.story'),'swipe must never choose an action or finish a scene');
g.dispose();
const area={clientWidth:335,clientHeight:200,scrollHeight:600,scrollTop:200};
const adjust=keepPlace(area);adjust();Object.assign(area,{clientWidth:610,clientHeight:182,scrollHeight:382});adjust();
assert.equal(area.scrollTop,100);
const paper={offsetTop:12,offsetHeight:288,classList:{toggle(){}}},group={offsetTop:316};
Object.assign(area,{clientHeight:290,scrollHeight:720,scrollTop:0,querySelector:q=>q.includes('reasoning')?group:paper});
let turn=turnTarget(area);
assert.equal(turn.position,304);assert.equal(turn.label,'선택지');
area.scrollTop=430;turn=turnTarget(area);
assert.equal(turn.position,0);assert.equal(turn.label,'단서');
for(const map of Object.keys(placeNames)){
  for(const [w,h] of sizes)assert.ok(existsSync(path(backdrop(map,w,h))));
  assert.ok(existsSync(path(backdrop(map,1440,900,true))));
}
for(const c of chapters){
  const centers=c.scene.actions.map(({x,y})=>[Math.max(24,Math.min(160,x*1.84)),Math.max(24,Math.min(206,y*2.3))]);
  const [[xa,ya],[xb,yb]]=centers;
  assert.ok(Math.hypot(xa-xb,ya-yb)>50,'touch targets overlap in scene '+c.i);
}
// Delay startup recovery while offline, and give each failed resource only
// one second chance even if the fallback itself is unavailable.
const missing=new JSDOM(html,{url:'https://game.test/',runScripts:'outside-only'});
const mw=missing.window,md=mw.document;
new Script(md.querySelector('head script:not([src])').textContent).runInContext(missing.getInternalVMContext());
const later=[];
Object.defineProperty(mw.navigator,'onLine',{value:false,configurable:true});
mw.setTimeout=callback=>later.push(callback);
const errors=['layout','entry'].map(id=>md.getElementById(id));
for(const target of errors)target.dispatchEvent(new mw.Event('error'));
assert.equal(later.length,0);
Object.defineProperty(mw.navigator,'onLine',{value:true});
mw.dispatchEvent(new mw.Event('online'));mw.dispatchEvent(new mw.Event('online'));
assert.equal(later.length,2);
for(const callback of later)callback();
const originals=[...md.querySelectorAll('link[rel=stylesheet]')].slice(1);
assert.deepEqual(originals.map(node=>node.getAttribute('href')),['game.css','pages.css','adventure.css','touch.css']);
const retry=md.querySelector('script[src="./rpg.js"]');assert.equal(retry.type,'module');
let changes=0;mw.addEventListener('resize',()=>changes++);
for(const target of [...errors,...originals,retry])target.dispatchEvent(new mw.Event('error'));
assert.equal(changes,1);assert.equal(later.length,2);
missing.window.close();

// Simulate an interrupted mobile background without creating a live request.
const recovery=boot(320,568);
const image=recovery.$('#back');
image.dispatchEvent(new recovery.w.Event('error'));
recovery.w.dispatchEvent(new recovery.w.Event('online'));
assert.equal(image.getAttribute('src'),'world/press.webp');
assert.equal(recovery.state().phase,'meet');recovery.dispose();

// The teacher can switch the demonstration without opening a new browsing
// context, changing the QR, or restarting the demonstration in another frame.
const school=new JSDOM(read('classroom.html'),{url:'https://game.test/classroom',runScripts:'outside-only'});
const d=school.window.document,box=d.querySelector('.demoFrame'),frame=box.querySelector('iframe');
Object.defineProperties(box,{clientWidth:{value:1066},clientHeight:{value:626}});
new Script(read('scripts/classroom.js')).runInContext(school.getInternalVMContext());
d.querySelector('#expand').click();
for(const [key,size] of [['small',320],['phone',390],['pad',768]]){
  const button=d.querySelector('[data-size="'+key+'"]');button.click();
  assert.equal(button.getAttribute('aria-pressed'),'true');
  assert.equal(box.style.getPropertyValue('--h'),size+'px');
  d.querySelector('#rotate').click();
  assert.equal(box.style.getPropertyValue('--w'),size+'px');
  d.querySelector('#rotate').click();
}
d.querySelector('#restore').click();
assert.ok(!d.querySelector('.expanded'));
assert.equal(frame,d.querySelector('iframe'));
assert.equal(frame.getAttribute('src'),'./?practice=1');
assert.equal(d.querySelector('.qr').getAttribute('href'),'./');
school.window.close();
assert.deepEqual(failures,[]);
console.log('Passed · 30 isolated game DOMs, '+actions+' actions, 15 paired viewport sizes, bundle boot, orientation, duplicate tabs, non-saving practice, touch cancel, reading controls and all 16 pin pairs.');
