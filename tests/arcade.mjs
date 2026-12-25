import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,existsSync} from 'node:fs';
import {playStation} from '../dist/scripts/arcade.js';
import {stations,stationIds,earnSeal,threads,turnMask,looseEnd,followThread,aligned} from '../dist/scripts/workshop.js';
import {fresh,xp,validate} from '../dist/scripts/game.js';
const {JSDOM}=createRequire(process.env.DOM_PATH||import.meta.url)('jsdom');
// No browser or timing sleeps required. Optionally render every frame to a
// CPU canvas, in addition to checking the same Kontra objects and collisions.
const raster=process.env.CANVAS_PATH&&createRequire(process.env.CANVAS_PATH)('@napi-rs/canvas');
const {window}=new JSDOM('<dialog open id="panel"></dialog>',{pretendToBeVisual:true});
const {document}=window;
const frameQ=new Map(),timers=new Map();
let ms=100,uid=0,total=0,collisions=0,checks=0;
const tick=(n=1,dt=1000/60)=>{
 for(let k=0;k<n;k++){
   ms+=dt;
   const tasks=[...frameQ.values()];frameQ.clear();for(const fn of tasks)fn(ms);
   for(const [id,{time,fn}] of timers)if(ms>=time){timers.delete(id);fn()}
   total++;
 }
};
const assets=new Map();
if(raster)for(let i=6;i<9;i++){
 const src='world/tabby-'+i+'.webp';
 assets.set(src,await raster.loadImage(readFileSync(new URL('../dist/'+src,import.meta.url))));
}
const realTimers=[globalThis.setTimeout,globalThis.clearTimeout];
Object.assign(globalThis,{document,window,performance:{now:()=>ms},
 requestAnimationFrame(fn){frameQ.set(++uid,fn);return uid},cancelAnimationFrame(id){frameQ.delete(id)},
 setTimeout(fn,d){timers.set(++uid,{time:ms+d,fn});return uid},clearTimeout(id){timers.delete(id)},
 Image:class{set src(path){this.path=path;this.complete=true;this.naturalWidth=216}}
});
window.CanvasRenderingContext2D=class{};
const contexts=new WeakMap();
window.HTMLCanvasElement.prototype.getContext=function(){
 if(contexts.has(this))return contexts.get(this);
 const canvas=raster?raster.createCanvas(this.width,this.height):this;
 const native=raster?canvas.getContext('2d'):{canvas};
 const ctx=new Proxy(native,{
  get(t,key){
    if(key==='drawImage')return (pic,...coords)=>{
       assert.ok(existsSync(new URL('../dist/'+pic.path,import.meta.url)));
       if(raster)t.drawImage(assets.get(pic.path),...coords);
    };
    if(typeof t[key]==='function')return t[key].bind(t);
    return t[key]??(()=>{});
  },
  set(t,key,v){t[key]=v;return true}
 });
 contexts.set(this,ctx);
 return ctx;
};
const panel=document.querySelector('#panel');
const $=s=>panel.querySelector(s);
function mount(i,quiet=false){
 let handle,ended=0,exited=0;
 const stop=playStation({panel,popup(kind,body,action){
     panel.className=kind;panel.innerHTML=body;handle=action;
   },i,seed:42893,fx(){},quiet,back(){exited++;stop()},done(){ended++;stop()}});
 return {handle,stop,get ended(){return ended},get exited(){return exited}};
}
const press=key=>panel.dispatchEvent(new window.KeyboardEvent('keydown',{bubbles:true,cancelable:true,key}));
const select=k=>$('.lane[data-index="'+k+'"]').dataset.do;
for(const i of stationIds){
 const t=stations[i];
 assert.equal(t.seal,stationIds.indexOf(i));
 assert.ok(existsSync(new URL('../dist/world/medal-'+t.seal+'.webp',import.meta.url)));
 for(let j=0;j<2;j++){
   const a=mount(i);tick(3);
   if(t.type==='catch')a.handle(select(0));
   a.handle('leave');tick(80);
   assert.equal(a.exited,1);assert.equal(a.ended,0);assert.equal(frameQ.size,0);
 }
 if(t.type==='thread'){
   // Exhaust every orientation, including the three initially lit starts.
   const cells=threads(t);
   const distinct=t.route.map(i=>[5,10].includes(cells[i].mask)?2:4);
   const range=distinct.reduce((a,n)=>a*n,1);let solutions=0;
   for(let n=0;n<range;n++){
     let q=n;
     const data=cells.map(cell=>({...cell}));
     t.route.forEach((i,j)=>{
       for(let k=0;k<q%distinct[j];k++)data[i].mask=turnMask(data[i].mask);
       q=Math.floor(q/distinct[j]);
     });
     const observed=followThread(t,data);
     assert.ok(observed.joined>=0&&observed.joined<=t.route.length);
     assert.equal(observed.joined===t.route.length,observed.complete,'count the last outlet');
     if(observed.complete)solutions++;
     for(let j=0;j<10&&!followThread(t,data).complete;j++){
       const next=looseEnd(t,data);assert.notEqual(next,undefined);
       data[next].mask=data[next].goal;
     }
     assert.ok(followThread(t,data).complete);checks++;
   }
   assert.ok(solutions>0);
   const a=mount(i);a.handle('reset');
   assert.doesNotMatch($('.patches').innerHTML,/위과|아래과/);
   if(i===3){
     a.handle('turn:1');a.handle('join');
     assert.equal(panel.querySelectorAll('.patch.lit').length,5);
     assert.equal($('#score').textContent,'4 / 5');
     assert.equal(a.ended,0);
   }
   for(let j=0;j<12&&!a.ended;j++){a.handle('join');tick(30)}
   assert.equal(a.ended,1);
 }else if(t.type==='catch'){
   const a=mount(i);tick(95,80);
   assert.equal(parseFloat($('#board').style.getPropertyValue('--drop')),255/480*100);
   for(let n=0;n<3;n++){
     if(n===0){
       a.handle(select(1));tick(40);
       assert.ok($('.lane.passed:disabled'));a.handle(select(2));tick(40);
       assert.equal(panel.querySelectorAll('.lane:disabled').length,2);
     }
     press('ArrowLeft');press('ArrowRight');
     const yes=select(0);
     press(String(1+Number(yes.split(':')[1])));
     a.handle(yes);
     tick(14,40);
     assert.ok($('.landed'),'missing collision');
     tick(25,40);collisions++;
   }
   assert.equal(a.ended,1);assert.equal(frameQ.size,0);
 }else{
   // An uninterrupted moving target and the auto-assist after two misses.
   const a=mount(i);
   for(let n=0;n<3;n++){
     tick(1);
     let k=0;
     while(!$('#board.lined')&&k++<300)tick(1);
     assert.ok(k<300);
     assert.ok(aligned(parseFloat($('#board').style.getPropertyValue('--head'))/100,n,0));
     a.handle('stamp');a.handle('stamp');tick(n===2?72:44);
   }
   assert.equal(a.ended,1);
   const b=mount(i);tick(1);b.handle('stamp');tick(1);b.handle('stamp');
   assert.ok($('#board.manual'));
   for(let k=0;k<10&&!$('#board.lined');k++)press('ArrowRight');
   assert.ok($('#board.lined'));b.handle('stamp');b.handle('leave');
 }
 assert.equal(frameQ.size,0);assert.equal(timers.size,0);
}
const run=fresh();
assert.ok(!earnSeal(run,15));assert.ok(earnSeal(run,0));
assert.ok(!earnSeal(run,0));assert.equal(xp(run),20);assert.ok(validate(run));
assert.ok(!validate({...run,seals:[0,0]}));assert.ok(!validate({...run,seals:[15]}));
[globalThis.setTimeout,globalThis.clearTimeout]=realTimers;
console.log('Passed · '+stationIds.length+' games, '+checks+' thread layouts, '+total+' frame ticks, '+collisions+' word catches, stamp timing, assistance, exit and cleanup. Canvas: '+(raster?'real CPU rendering':'mock drawing'));
