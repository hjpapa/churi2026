import {activeRow,availablePieces,puzzleFor,checkBoard} from './puzzles.js';
import {finalPages} from '../story/last-page.js';
import {stationIds} from './workshop.js';
import {chapter,chapters,gearNames,guardianWords} from './story.js';

export const SLOT='red-thread-rpg:1';
export const optionsKey=SLOT+':settings';
export const lastCase=chapters.length-1;
export const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
export const two=n=>String(n).padStart(2,'0');
const bit=v=>v===0||v===1;
const unique=a=>Array.isArray(a)&&a.length===new Set(a).size;
const seed=()=>Math.floor(Math.random()*2147483646)+1;
export function shuffle(array,value) {
  let a=[...array], x=value>>>0;
  for(let i=a.length-1;i>0;i--){
    x=(Math.imul(x,1664525)+1013904223)>>>0;
    const j=Math.floor((x/4294967296)*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
export const order=(s,array,extra=0)=>shuffle(array,s.seed+s.i*7967+extra);
export function fresh(previous=null){
  const run=previous?previous.run+1:1;
  return {version:1,seed:seed(),run,i:0,phase:'meet',paths:[],records:[],ending:null,
    variants:chapters.map(c=>c.alt?(previous?1-previous.variants[c.i]:0):0),
    d:entry(),seals:[],modernWrong:[],unlocked:[...(previous?.unlocked||[])]};
}
function entry(){
  return {area:0,seen:[],pins:[],memory:null,wrong:[],errors:0,hint:false,star:false,tool:false,excluded:null,read:false,part:0,missed:[],page:0};
}
const phases=['meet','search','solved','choice','now','finished'];
export function validate(s){
  if(!s||s.version!==1||!Number.isInteger(s.i)||s.i<0||s.i>lastCase||!Number.isSafeInteger(s.seed)||!Number.isInteger(s.run)||s.run<1||!phases.includes(s.phase))return false;
  if(!Array.isArray(s.variants)||s.variants.length!==chapters.length||!s.variants.every(bit)||!Array.isArray(s.paths)||!s.paths.every(bit)||s.paths.length!==Math.ceil(s.i/2))return false;
  if(!unique(s.unlocked)||!s.unlocked.every(id=>['voices','signed'].includes(id))||!unique(s.modernWrong)||!s.modernWrong.every(id=>[0,1,2].includes(id)))return false;
  if(['choice','now','finished'].includes(s.phase)&&s.i!==lastCase)return false;
  if(['now','finished'].includes(s.phase)?!['signed','voices'].includes(s.ending):s.ending!==null)return false;
  const done=!['meet','search'].includes(s.phase);
  if(!Array.isArray(s.records)||s.records.length!==s.i+Number(done))return false;
  const c=current(s), d=s.d,proofIds=c.p.solution.proof.map(p=>p.card);
  if(!d||!bit(d.area)||!unique(d.seen)||!d.seen.every(k=>c.p.cards.some(o=>o.id===k))||!unique(d.pins)||!d.pins.every(k=>proofIds.includes(k)&&d.seen.includes(k)))return false;
  if(s.phase==='meet'?(d.memory!==null||d.pins.length!==0||d.area!==0):!bit(d.memory))return false;
  if(done&&d.pins.length!==2)return false;
  const distractor=k=>c.p.options.some(o=>o.id===k&&k!==c.p.solution.option);
  if(!unique(d.wrong)||!d.wrong.every(distractor)||!(d.excluded===null||distractor(d.excluded))||!Number.isInteger(d.errors)||d.errors<0||![d.star,d.hint,d.tool,d.read].every(x=>typeof x==='boolean'))return false;
  if(!checkBoard(s))return false;
  if(d.ask!==undefined&&!bit(d.ask))return false;
  if(s.seals!==undefined&&(!unique(s.seals)||!s.seals.every(i=>stationIds.includes(i)&&i<=s.i)))return false;
  if(s.finalPage!==undefined&&(!Number.isInteger(s.finalPage)||s.finalPage<0||s.phase!=='finished'||s.finalPage>=finalPages(s.ending).length))return false;
  if(s.reflection!==undefined&&(![0,1,2].includes(s.reflection)||s.phase!=='finished'))return false;
  if(d.page!==undefined&&(!Number.isInteger(d.page)||d.page<0||d.page>100))return false;
  return s.records.every((r,i)=>r&&r.i===i&&r.variant===s.variants[i]&&bit(r.memory)&&(r.ask===undefined||bit(r.ask))&&[r.star,r.hint,r.first].every(x=>typeof x==='boolean')&&Number.isInteger(r.extra)&&r.extra>=0&&r.extra<=2);
}
export function read(key,defaultValue=null){
  try{return JSON.parse(localStorage.getItem(key))??defaultValue}catch{return defaultValue}
}
export function save(s,key=SLOT){
  try{localStorage.setItem(key,JSON.stringify(s));return true}catch{return false}
}
export function load(){
  let s=read(SLOT);
  return validate(s)?s:fresh();
}
export const current=s=>chapter(s.i,s.variants[s.i]);
export const modern=s=>['now','finished'].includes(s.phase);
export const loc=s=>modern(s)?'library':current(s).maps[s.d.area];
export const solved=s=>s.records.length>s.i;
export function xp(s){
  const archived=s.records.reduce((a,r)=>a+100+Number(r.star)*20+r.extra*10,0)+20*(s.seals?.length||0);
  if(solved(s))return archived;
  const c=current(s);
  return archived+s.d.pins.length*20+Number(s.d.star)*20+s.d.seen.filter(id=>!ref(c,id)).length*10;
}
export const level=s=>Math.floor(xp(s)/100)+1;
export const rank=s=>guardianWords[Math.min(guardianWords.length-1,Math.floor((level(s)-1)/4))];
export const stars=s=>s.records.filter(r=>r.star).length+Number(!solved(s)&&s.d.star);
export const ref=(c,id)=>c.p.solution.proof.find(p=>p.card===id);
export const line=(c,id)=>c.p.cards.find(card=>card.id===id).lines[ref(c,id).line];
export const available=s=>s.i%2&&!s.d.tool?gearNames[Math.floor(s.i/2)][s.paths.at(-1)]:null;
export function begin(s,memory){
  if(s.phase!=='meet'||!bit(memory))return false;
  s.d.memory=memory;s.phase='search';return true;
}
export function pin(s,id,index){
  if(s.phase!=='search'||s.d.pins.includes(id)||!bit(index))return false;
  const correct=ref(current(s),id);
  if(!correct)return false;
  if(!s.d.seen.includes(id))s.d.seen.push(id);
  if(correct.line!==index){s.d.errors++;return false}
  s.d.pins.push(id);return true;
}
export function place(s,id){
  if(s.phase!=='search'||s.d.pins.length!==2)return;
  const piece=availablePieces(s).find(p=>p.id===id);
  if(!piece)return;
  s.d.part??=0;s.d.missed??=[];
  if(piece.hint){
    s.d.errors++;s.d.missed.push(id);return 'retry';
  }
  s.d.part++;s.d.missed=[];
  if(activeRow(s))return 'next';
  return deduce(s,current(s).p.solution.option)?'complete':undefined;
}
export function deduce(s,id){
  if(s.phase!=='search'||s.d.pins.length!==2||activeRow(s)||s.d.wrong.includes(id)||s.d.excluded===id)return;
  const c=current(s),opt=c.p.options.find(o=>o.id===id);
  if(!opt)return;
  if(id!==c.p.solution.option){
    s.d.wrong.push(id);s.d.errors++;return false;
  }
  s.records.push({i:s.i,variant:s.variants[s.i],memory:s.d.memory,ask:s.d.ask,star:s.d.star,hint:s.d.hint||s.d.tool,
    first:s.d.errors===0,extra:s.d.seen.filter(k=>!ref(c,k)).length});
  s.phase='solved';return true;
}
export function advance(s,path){
  if(s.phase!=='solved')return false;
  if(s.i===lastCase){s.phase='choice';return true}
  if(s.i%2===0){if(!bit(path))return false;s.paths.push(path)}
  s.i++;s.d=entry();s.phase='meet';return true;
}
export function applyTool(s){
  if(!available(s)||s.phase!=='search')return null;
  const kind=s.paths.at(-1),c=current(s);
  if(kind===0){
    const missing=c.p.solution.proof.find(p=>!s.d.pins.includes(p.card));
    if(!missing)return null;
    pin(s,missing.card,missing.line);
    s.d.tool=true;return missing.card;
  }
  if(puzzleFor(s)){
    const piece=order(s,availablePieces(s),35).find(p=>p.hint);
    if(!piece)return null;
    s.d.part??=0;s.d.missed??=[];s.d.missed.push(piece.id);s.d.tool=true;
    return 'piece:'+piece.id;
  }
  const opt=order(s,c.p.options).find(o=>o.id!==c.p.solution.option&&!s.d.wrong.includes(o.id));
  if(!opt)return null;
  s.d.excluded=opt.id;s.d.tool=true;return opt.id;
}
export function chooseEnding(s,id){
  if(s.phase!=='choice'||!['signed','voices'].includes(id))return;
  s.phase='now';s.ending=id;
}
export function finish(s){
  if(s.phase!=='now')return;
  s.phase='finished';if(!s.unlocked.includes(s.ending))s.unlocked.push(s.ending);
}
// Placement stays fixed until the next playthrough, even across reloads.
// Keep room-specific evidence near its source. The other clue goes beyond the door.
const firstWitness=[
  'palace','desk','paper','type','pinwheel','window','room','corner',
  'primer','daughter','vest','map','shape','print','chair','past'
];
const otherWitness={0:'messenger',2:'loader',4:'knot',6:'floor',8:'chalk',10:'boy',12:'palm',14:'steps'};
export function areaCards(s,area=s.d.area){
  const c=current(s);
  const proof=c.p.solution.proof.map(r=>c.p.cards.find(k=>k.id===r.card));
  const side=c.p.cards.filter(k=>!ref(c,k.id));
  const orderInMap=(s.seed+s.i+area)%2;
  const alt=s.variants[c.i]&&c.alt;
  const first=alt?otherWitness[c.i]:firstWitness[c.i];
  const swap=proof[0].id===first?0:1;
  const sideSwap=Number(!!alt&&[0,4].includes(c.i));
  const pair=[proof[area^swap],side[area^sideSwap]];
  return orderInMap===0?pair:pair.reverse();
}
