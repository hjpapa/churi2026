import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {chapter,chapters,placeNames,opening,cardImg,taleArt,afterword,modernChoices} from '../dist/scripts/story.js';
import {fresh,current,xp,validate,begin,pin,ref,line,areaCards,applyTool,deduce,advance,chooseEnding,finish,load,save,stars} from '../dist/scripts/game.js';
import {activeRow,availablePieces,puzzleFor,puzzles} from '../dist/scripts/puzzles.js';
import {place} from '../dist/scripts/game.js';
import {entities,targetKey,ground,spawnX,cameraX,followProp,placeProp} from '../dist/scripts/world.js';
const art=new Set();
function file(path) {if(!art.has(path)){assert.ok(existsSync(new URL('../dist/'+path,import.meta.url)),path);art.add(path)}}
const seen=new Set(),variants=new Set(),endings=new Set(),orderTable=new Set();
function valid(s){assert.ok(validate(s),'invalid '+JSON.stringify(s))}
function run(s,pathBits,tryMiss,itemMode){
  const seed=s.seed;
  for(let i=0;i<16;i++){
    valid(s);
    const c=current(s);
    assert.equal(c.i,i);assert.equal(s.phase,'meet');assert.equal(c.maps.length,2);
    const [word,tip,key,why]=c.star;
    assert.ok(word.includes(key)&&tip&&why);
    assert.ok(c.hero.name&&c.p.title&&c.scene.alt&&c.letter.lines[1]&&c.mission.title&&c.history.summary&&c.fact&&c.chat.ask&&c.chat.reply);
    c.maps.forEach(map=>{assert.ok(placeNames[map]);file('world/'+map+'.webp')});
    for(let k=0;k<9;k++)file('world/'+c.sprite+'-'+k+'.webp');
    file('world/npc-'+c.actor+'.webp');
    file(c.art);file(taleArt(c));
    for(const para of opening(c,s.paths))assert.equal(typeof para,'string');
    assert.ok(c.p.options.every(t=>t.feedback&&t.text));
    assert.equal(c.p.options.filter(o=>o.id===c.p.solution.option).length,1);
    assert.equal(c.p.solution.proof.length,2);
    assert.equal(c.p.cards.length,4);
    assert.equal(targetKey(s),'talk');
    if(c.i===1){
       assert.ok(areaCards(s,0).some(t=>t.id==='desk'));
       assert.ok(areaCards(s,1).some(t=>t.id==='street'));
    }
    if(c.i===8)assert.ok(areaCards(s,1).some(t=>['gourd','sieve'].includes(t.id)));
    if(c.i===10&&s.variants[c.i])assert.ok(areaCards(s,0).some(t=>t.id==='boy'));
    if(c.i===11)assert.ok(areaCards(s,0).some(t=>t.id==='map'));
    assert.equal(begin(s,pathBits%2),true);assert.equal(begin(s,pathBits%2),false);valid(s);
    assert.equal(deduce(s,c.p.solution.option),undefined);
    if(itemMode&&i%2) {assert.ok(applyTool(s));assert.equal(applyTool(s),null)}
    if(!itemMode)s.d.star=true;
    for(let a=0;a<=1;a++){
      s.d.area=(pathBits%2)^a;
      const cards=areaCards(s);
      let n=0;
      for(const b of cards){
        file(cardImg(c,b));
        const before=xp(s);
        if(!ref(c,b.id)){
          assert.equal(pin(s,b.id,0),false);
          if(!itemMode)s.d.seen.push(b.id);
          continue;
        }
        n++;
        assert.ok(c.mission.clues[b.id],b.id+' clue prompt');
        assert.ok(line(c,b.id));
        const index=ref(c,b.id).line;
        if(s.d.pins.includes(b.id))continue;
        assert.equal(targetKey(s),'card:'+b.id);
        if(tryMiss){assert.equal(pin(s,b.id,1-index),false);assert.equal(before,xp(s))}
        assert.ok(pin(s,b.id,index));assert.equal(pin(s,b.id,index),false);assert.equal(before+20,xp(s));
        valid(s);
      }
      assert.equal(n,1);
    }
    assert.equal(targetKey(s),'solve');
    if(puzzleFor(s)){
      assert.equal(deduce(s,c.p.solution.option),undefined);
      const count=puzzleFor(s).steps.length;
      for(let n=0;n<count;n++){
        const r=activeRow(s);
        assert.ok(r.prompt&&r.label&&r.pieces[0].name);
        for(const p of r.pieces){file('world/icons-'+p.icon+'.webp');if(p.id)assert.ok(p.hint)}
        if(tryMiss)for(const p of availablePieces(s).filter(p=>p.id)){
          assert.equal(place(s,p.id),'retry');assert.equal(place(s,p.id),undefined);valid(s);
        }
        s=JSON.parse(JSON.stringify(s));valid(s);
        assert.equal(place(s,0),n===count-1?'complete':'next');valid(s);
      }
    }else{
    const misses=c.p.options.filter(o=>o.id!==c.p.solution.option&&o.id!==s.d.excluded);
    if(tryMiss)for(const o of misses){
      assert.equal(deduce(s,o.id),false);assert.equal(deduce(s,o.id),undefined);valid(s);
    }
    assert.equal(deduce(s,c.p.solution.option),true);
    }
    assert.equal(deduce(s,c.p.solution.option),undefined);valid(s);assert.equal(s.records.length,i+1);
    assert.equal(s.records[i].first,!tryMiss);
    s=JSON.parse(JSON.stringify(s));
    valid(s);
    const which=(pathBits>>c.ch)&1;
    const path=c.extra.paths[which];assert.ok(path.pages[0].body.length);
    if(!c.n){seen.add(path.id);assert.equal(advance(s,-1),false)}
    variants.add(c.i+'-'+s.variants[c.i]);
    assert.equal(advance(s,which),true);valid(s);
  }
  assert.equal(s.phase,'choice');
  assert.equal(xp(s),itemMode?1600:2240);
  const id=pathBits%2?'voices':'signed';endings.add(id);
  chooseEnding(s,id);valid(s);
  assert.equal(entities(s)[0].key,'jiu');
  assert.ok(afterword(id,s.records,s.paths).every(k=>typeof k==='string'));
  const quiz=modernChoices[id];assert.equal(quiz.why[quiz.right],'');
  finish(s);assert.equal(s.phase,'finished');valid(s);
  assert.equal(stars(s),itemMode?0:16);
  return s;
}
assert.equal(chapters.length,16);
for(const bad of [{},null,{...fresh(),i:16},{...fresh(),d:{pins:null}},{...fresh(),paths:[0]}])assert.equal(validate(bad),false);
for(let p=0;p<256;p++){
 const a=run(fresh(),p,Boolean(p%2),Boolean(p%3));
 const b=run(fresh(a),255-p,Boolean(p%3),Boolean(p%2));
 assert.equal(b.unlocked.length,2);
}
assert.equal(seen.size,16);assert.equal(variants.size,24);assert.equal(endings.size,2);
for(const map of Object.keys(placeNames))for(let x=-2;x<105;x+=3)for(let y=-2;y<104;y+=7){
 const point=ground(map,x,y);
 assert.ok(point.x>=0&&point.x<=100&&point.y>=0&&point.y<=100);
}
assert.equal(Object.keys(puzzles).length,8);
for(const [width,height] of [[320,568],[360,800],[390,844],[430,932],[540,720],[768,1024],[844,390],[1024,768],[1180,757],[1366,768],[1920,1080]]){
 const W=Math.ceil(Math.max(width,height*1.7778)),x=spawnX(width,height),left=cameraX(width,W,x,true);
 const talk=.58*W+left,hero=x*.01*W+left;
 if(width<height){
   for(const px of [27,32,73,74]){
     const start=px===32||px===73?50:51.9;
     const target=placeProp(width,W,px,53,true).x;
     const xShift=followProp(width,W,start,target);
     const center=target*.01*W+xShift;
     assert.ok(center>58&&center<width-58,'first pickup '+width+'x'+height+' '+center);
   }
 }
 assert.ok(hero>50&&talk<width-Math.min(90,width*.23)&&talk-hero>82,'talk out of frame '+width+' '+height+' '+hero+' '+talk);
}
for(let n=0;n<48;n++)file('world/icons-'+n+'.webp');
for(let i=0;i<12;i++)file('world/now-'+i+'.webp');
for(const path of ['art/today.webp','art/today-signed.webp','media/town.mp3','media/ink.mp3','media/hope.mp3','media/step.wav'])file(path);
for(const path of ['game.css','pages.css','index.html'])file(path);
globalThis.localStorage={getItem(){throw Error()},setItem(){throw Error()}};
assert.ok(validate(load()));assert.equal(save(fresh()),false);
console.log('Passed · 512 journeys, 8,192 case solutions, 256 branch combinations × 2 witness sets, '+seen.size+' side stories, both modern endings, '+art.size+' asset paths.');
