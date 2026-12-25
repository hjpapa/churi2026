import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {chapter,chapters,markedPhrase,afterword,modernChoices,modernEpilogues,cardImg} from '../dist/scripts/story.js';
import {activeRow} from '../dist/scripts/puzzles.js';
import {fresh,begin,pin,advance,deduce,place,line,validate,chooseEnding,finish} from '../dist/scripts/game.js';
import {approach,entities,ground} from '../dist/scripts/world.js';
import {questions,speaker,witness} from '../dist/story/questions.js';
import {promises,finalPages} from '../dist/story/last-page.js';
import {missing,rereadClue} from '../dist/story/reread.js';
import {stations,stationIds} from '../dist/scripts/workshop.js';
function file(name){assert.ok(existsSync(new URL('../dist/'+name,import.meta.url)),name)}
for(const img of ['workbench','signed-night','voices-night','final-window','final-library'])file('art/'+img+'.webp');
for(const src of ['adventure.css','vendor/kontra-license.txt','vendor/kontra-10.0.2.js'])file(src);
for(let i=0;i<9;i++)for(const id of ['guest','tabby','medal','rose','grown'])file('world/'+id+'-'+i+'.webp');
assert.equal(promises.length,3);
const years=[1905,1910,1919,1919,1923,1926,1929,1929,1931,1933,1936,1940,1942,1942,1945,1945];
assert.deepEqual(chapters.map(c=>c.year),years);
assert.equal(new Set(chapters.map(c=>c.source)).size,12);
const allClues=new Set();
let contexts=0,sets=0,arrivals=0;
for(let i=0;i<16;i++){
 const c=chapter(i);
 assert.ok(c.history.url.startsWith('https://')&&c.history.institution&&c.fact);
 for(const line of [c.quote,c.chat.reply,...questions[i].map(q=>q[1])])assert.doesNotMatch(line,/[“”]/,'inner speech uses single quotation marks');
 assert.ok(questions[i].length===2&&questions[i].every(([a,b])=>a.length>4&&b.length>10));
 assert.ok(missing[i].length===2&&missing[i].every(q=>q.endsWith('?')));
 for(const {sprite,frame} of [witness(c),speaker(c)])file('world/'+sprite+'-'+frame+'.webp');
 for(const variant of c.alt?[0,1]:[0]){
   const cc=chapter(i,variant);
   for(const {card,line:correct} of cc.p.solution.proof){
     const text=line(cc,card);
     const data=cc.p.cards.find(t=>t.id===card);
     assert.ok(cc.mission.clues[card]);assert.ok(data.lines[1-correct]!==text);
     assert.ok(markedPhrase(cc,card,text).length>0,'pencil '+i+' '+card);
     const hint=rereadClue[i][card];
     assert.ok(hint&&hint.length>16,'missing wrong evidence feedback '+i+' '+card);
     allClues.add(hint);file(cardImg(cc,data));
   }
   sets++;
 }
}
assert.equal(sets,24);assert.equal(allClues.size,48);
assert.ok(!chapter(6,1).p.cards.some(c=>c.source.includes('써 본')));
assert.ok(!chapter(8,1).task.includes('두 편지'));
const empty=fresh();
delete empty.seals;assert.ok(validate(empty),'old v1 save');
assert.equal(validate({...empty,finalPage:1}),false);
assert.equal(validate({...empty,d:{...empty.d,ask:7}}),false);
for(const variant of [0,1]){
 const s=fresh(variant?fresh():null);
 delete s.seals;
 for(let i=0;i<16;i++){
    const c=chapter(i,variant);
    const character=entities(s).find(t=>t.key==='talk');
    assert.deepEqual(witness(c),{frame:character.frame,sprite:character.sprite});
    assert.ok(begin(s,variant));assert.ok(validate(s));
    for(let k of [0,1]){
      s.d.area=k;
      for(const target of entities(s))for(const [W,u] of [[720,72],[1170,94],[1440,137],[2010,180]]){
        const map=c.maps[k];
        const point=approach(map,target,{x:44,y:64},u,W);
        const again=ground(map,point.x,point.y);
        assert.ok(Number.isFinite(point.x)&&point.x===again.x&&point.y===again.y);
        if(!target.portal)assert.ok(Math.hypot((point.x-target.x)*1.78,point.y-target.y)>2.5,'obscured target');
        arrivals++;
      }
    }
    for(const p of c.p.solution.proof.slice().reverse()){
       assert.equal(pin(s,p.card,1-p.line),false);assert.ok(validate(s));
       assert.ok(pin(s,p.card,p.line));assert.ok(validate(s));
    }
    if(activeRow(s))while(activeRow(s)){
       for(const bad of activeRow(s).pieces.filter(p=>p.hint))assert.equal(place(s,bad.id),'retry');
       assert.ok(validate(JSON.parse(JSON.stringify(s))));place(s,0);
    }else{
       for(const bad of c.p.options.filter(k=>k.id!==c.p.solution.option))assert.equal(deduce(s,bad.id),false);
       assert.ok(deduce(s,c.p.solution.option));
    }
    assert.ok(advance(s,variant));assert.ok(validate(s));
 }
 for(const id of ['signed','voices']){
   for(let j=0;j<256;j++){
     const paths=Array.from({length:8},(_,k)=>(j>>k)&1);
     const pre=afterword(id,s.records,paths);
     assert.equal(pre.length,5);assert.ok(pre.every(s=>typeof s==='string'&&s.length>10));
     assert.ok(pre.at(-1).includes(id==='signed'?'내 이름은 빼고':'여기 있는 애들한테만'));
     const hidden=id==='signed'?'윤슬은 그대로 찍었다':'실 이야기를 지웠다';
     assert.ok(!pre.join('').includes(hidden));
     assert.ok(!pre.includes(modernEpilogues[id].lastLine));
     const quiz=modernChoices[id];assert.equal(quiz.why.filter(Boolean).length,2);
     assert.ok(!quiz.answers.some(a=>a.includes('강아지')));
     const tail=finalPages(id);
     assert.ok(tail[0].body.includes(hidden));
     assert.ok(tail.some(p=>p.body.includes('한국광복군')));
     assert.ok(tail.some(p=>p.body.includes('칸볕')));
     contexts++;
   }
   const end=structuredClone(s);chooseEnding(end,id);finish(end);
   for(const [n,page] of finalPages(id).entries()){
     file(page.art);assert.ok(page.alt&&page.title);end.finalPage=n;assert.ok(validate(end));
   }
   end.finalPage++;assert.ok(!validate(end));delete end.finalPage;
   for(const n of [0,1,2])assert.ok(validate({...end,reflection:n}));
 }
}
assert.ok(stationIds.every(i=>stations[i].ask&&stations[i].note));
console.log('Passed · '+sets+' sets, '+allClues.size+' distinct clue explanations, '+contexts+' epilogue combinations, '+arrivals+' approach positions, previous saves, all wrong answers followed by recovery.');
