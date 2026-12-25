import { $,svg,esc,item,face,btn } from './ui.js';
import { current,loc,modern,areaCards,ref,clamp } from './game.js';
import { witness } from '../story/questions.js';
import { placeNames } from './story.js';

// Coordinates express the location of feet, not the center of a sprite.
// Irregular walk zones prevent stepping into walls or market stalls.
const outside=[[10,57,59],[20,52,64],[28,48,87],[42,46,91],[60,46,83],[73,46,80],[81,40,65],[87,54,60]];
const inside=[[20,58,68],[24,44,89],[50,43,91],[73,44,85],[78,53,75]];
const grids={
  press:outside, spring:outside, march:outside, liberation:[[15,57,58],[27,52,83],[50,52,92],[73,53,84],[85,55,68]],
  garden:[[15,54,62],[29,43,78],[46,39,81],[55,32,86],[67,43,81],[77,56,70]],
  lane:[[10,57,64],[27,44,81],[40,42,85],[57,32,88],[67,45,80],[84,55,68]],
  street:[[12,42,69],[28,40,90],[67,39,90],[86,46,61]],
  home:[[24,74,86],[29,50,91],[74,49,91],[80,67,77]]
};
export function ground(map,x,y){
  const range=grids[map]||inside;
  x=clamp(x,range[0][0],range.at(-1)[0]);
  const j=range.findIndex((a,k)=>k>0&&a[0]>=x);
  const lo=range[j-1],hi=range[j],u=(x-lo[0])/(hi[0]-lo[0]);
  const lerp=i=>lo[i]+u*(hi[i]-lo[i]);
  return {x,y:clamp(y,lerp(1),lerp(2))};
}
const interior=['studio','night','sewing','home','library'];
const doors={press:[49,43],spring:[49,43],march:[49,44],liberation:[52,46],lane:[78,45],garden:[55,30],street:[56,36]};
const points={
  press:[[27,64],[74,53]],spring:[[28,62],[75,57]],liberation:[[26,62],[72,56]],
  studio:[[32,48],[73,64]],night:[[31,50],[73,66]],garden:[[29,46],[73,57]],
  march:[[30,56],[76,62]],street:[[24,53],[76,55]],home:[[31,57],[73,55]],
  sewing:[[28,52],[74,64]],lane:[[27,54],[69,56]]
};
export const hasGuide=s=>!!(s.d.star||s.seals?.includes(s.i));
export function entities(s) {
  const c=current(s), map=loc(s);
  if(modern(s))return [
    {key:'jiu',name:'지우',x:58,y:61,sprite:'now',frame:9,say:s.phase==='now'?'우리 이야기도 써 볼까?':'우리 책이 완성됐어!',main:true},
    {key:'archive',name:'오래된 인쇄기',x:31,y:44,object:27},
    {key:'today',name:'운동화와 원고',x:76,y:64,object:30}
  ];
  const hunt=s.phase==='search',off=s.d.area!==0,ready=s.d.pins.length===2;
  const list=[],guide=hasGuide(s);
  if(!off)list.push({key:'talk',name:c.npc,x:58,y:63,...witness(c),
      say:s.phase==='meet'?c.greeting:ready?'이제 알겠어?':'',main:!hunt||ready,
      short:[0,4,5,10,11].includes(c.i),toddler:c.i===9});
  if(hunt){
    const pair=areaCards(s);
    const [px,py]=doors[map]||[45,83];
    const other=placeNames[c.maps[1-s.d.area]];
    const out=pair.some(card=>ref(c,card.id)&&s.d.pins.includes(card.id))&&!ready;
    list.push({key:'door',name:other,x:px,y:py,portal:true,main:out});
    pair.forEach((card,i)=>{
      const [x,y]=points[map][i], index=c.p.cards.indexOf(card),isProof=!!ref(c,card.id);
      const done=isProof?s.d.pins.includes(card.id):s.d.seen.includes(card.id);
      list.push({key:'card:'+card.id,name:card.title,object:c.objects[index],x,y,
        done,clue:true,paw:!done&&isProof&&guide,main:!done&&isProof&&(s.i===0||guide||s.d.hint||s.d.seen.length>0)});
    });
  }
  if(map==='press'||map==='spring'||map==='street'){
    list.push({key:'neighbor',name:'쌀가게 주인',x:84,y:54,sprite:'npc',frame:9,small:true});
  }
  if(map==='lane')list.push({key:'neighbor',name:'학생',x:40,y:44,sprite:'npc',frame:11,small:true});
  if(map==='liberation')list.push({key:'neighbor',name:'이웃 할머니',x:81,y:60,sprite:'npc',frame:10,small:true});
  if(!off&&!s.d.star&&!['solved','choice'].includes(s.phase))list.push({key:'cat',name:'고양이의 숨은 활자',x:interior.includes(map)?34:29,y:interior.includes(map)?78:76,object:guide?27:14,cat:true});
  if(!off&&s.phase==='meet'&&!interior.includes(map)&&map!=='garden'){
    list.push({key:'bird',name:'까치가 떨어뜨린 쪽지',x:map==='lane'?72:32,y:map==='lane'?46:41,object:15,cat:true});
  }
  return list;
}
export function targetKey(s){
  if(modern(s))return 'jiu';
  if(s.phase!=='search')return 'talk';
  if(s.d.pins.length===2)return 'solve';
  const c=current(s), pair=areaCards(s);
  const needed=pair.find(o=>ref(c,o.id)&&!s.d.pins.includes(o.id));
  return needed?'card:'+needed.id:'door';
}
const movement={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],
 ArrowRight:[1,0],KeyD:[1,0],ArrowLeft:[-1,0],KeyA:[-1,0]};
const metric=(a,b)=>Math.hypot((a.x-b.x)*1.78,a.y-b.y);
// The wide painting scrolls on a phone. Leave room on both sides of the speaker.
export function spawnX(width,height){
  const fieldWidth=Math.ceil(Math.max(width,height*1.7778));
  return 58-Math.min(14,36*width/fieldWidth);
}
export function cameraX(width,fieldWidth,x,talk){
  const frame=talk?Math.max(0,Math.min(58-x,36*width/fieldWidth))*0.5:0;
  return clamp(width*.5-fieldWidth*(x+frame)*.01,width-fieldWidth,0);
}
// Keep a paper clue and its label in view alongside the hero on a narrow screen.
// This only affects staging. Evidence identity and order in each room stay fixed.
export function placeProp(width,fieldWidth,x,y,hasSpeaker){
  const extent=40*width/fieldWidth;
  const framed=clamp(x,50-extent,50+extent);
  return {x:framed,y:hasSpeaker&&x>50&&framed<68?Math.min(41,y):y};
}
export function followProp(width,fieldWidth,x,target){
  const delta=(target-x)*.01*fieldWidth;
  const center=clamp(.5*width-Math.sign(delta)*Math.max(0,Math.abs(delta)-width*.28),.20*width,.80*width);
  return clamp(center-fieldWidth*x*.01,width-fieldWidth,0);
}
// Stand *beside* an object or speaker, keeping the clue and the player visible.
export function approach(map,t,pos,unit,W){
 const pad=t.portal?0:clamp(100*unit*(t.sprite ? .8 : .66)/W,3.6,9);
 const sign=Math.abs(pos.x-t.x)<.3?(t.x>50?-1:1):Math.sign(pos.x-t.x);
 const preferred=ground(map,t.x+sign*pad,t.y+(t.sprite?1:4));
 if(Math.abs(preferred.x-t.x)>=pad*.75)return preferred;
 return ground(map,t.x-sign*pad,t.y+4);
}
const offsets=[-10,0,10,-7,0,10,-9,0,9];
// Keep the same image across a rotation, including the thumbnails on the map.
export function backdrop(map,width,height,saveData=false){
 const small=saveData||Math.max(width,height)<=1280&&Math.min(width,height)<=920;
 return 'world/'+(small?'mobile/':'')+map+'.webp';
}
export function buildWorld({state,action,fx,quiet}){
 const field=$('#field'), root=$('#world'), back=$('#back'), cast=$('#cast');
 const guide=$('#guide');
 const player=$('#player'), hero=player.querySelector('img'), wind=$('#weather');
 const knob=$('#knob'), stick=$('#stick'), edge=$('#edge'), tap=$('#tap'), modal=$('#panel');
 const keys=new Set();
 const pos={x:44,y:64},cat={x:0,y:0,side:-1,clock:0,frame:-1};
 let companion=null,glow=null;
 const steps=[];
 const pictures=new Map();
 let stickId=null,atStart=true,safeL=0,safeR=0,pending=false;
 const picture=key=>'world/'+key+'.webp';
 // Leave the last frame on the screen while an uncached step arrives.
 function sprite(el,key){
    const src=picture(key);
    el.dataset.frame=key;
    if(el.getAttribute('src')===src)return;
    if(!el.getAttribute('src')||el.dataset.actor!==key.split('-')[0]){
       el.dataset.actor=key.split('-')[0];el.src=src;return;
    }
    let im=pictures.get(key);
    if(!im){
       im=new Image();pictures.set(key,im);
       im.onload=()=>{if(el.dataset.frame===key&&el.isConnected)el.src=src};
       im.onerror=()=>pictures.delete(key);
       im.src=src;
    }
    if(im.complete&&im.naturalWidth)el.src=src;
 }
 let map,actor,scene=-1,group=[],goal=null,faceDir=0,stickX=0,stickY=0,xShift=0,yShift=0,
     W=0,H=0,w=0,h=0,unit=0,frame=0,elapsed=0,last=0,frameKey='',footstep=0,nowKey='',moving=false;
 function resize(){
    const width=field.clientWidth,height=field.clientHeight;
    if(!width||!height)return;
    if(w!==width||h!==height)endStick();
    w=width;h=height;
    const styles=window.getComputedStyle(field);
    safeL=parseFloat(styles.paddingLeft)||0; safeR=parseFloat(styles.paddingRight)||0;
    if(atStart)pos.x=spawnX(w,h);
    W=Math.ceil(Math.max(w,h*1.7778));H=Math.ceil(W/1.7778);
    unit=Math.min(182,Math.max(72,h*(w/h<.72?.144:.183)),w*.31);
    if(h<500)unit=Math.min(h*.225,w*.22);
    field.style.setProperty('--unit',unit+'px');
    root.style.width=W+'px';root.style.height=H+'px';
    const hasSpeaker=group.some(t=>t.key==='talk');
    group.forEach((t,i)=>{
       if(!t.clue)return;
       t.original??={x:t.x,y:t.y};
       Object.assign(t,placeProp(w,W,t.original.x,t.original.y,hasSpeaker));
       const el=cast.children[i];el.style.left=t.x+'%';el.style.top=t.y+'%';el.style.zIndex=Math.floor(t.y*10);
    });
    if(goal?.t)Object.assign(goal,approach(map,goal.t,pos,unit,W));
    renderPosition(true);followCat(0,true);animate();
 }
 function camera(){
   if(w<h){
      const goal=group.find(t=>t.key===nowKey);
      if(goal?.clue&&goal.main)return followProp(w,W,pos.x,goal.x);
   }
   return cameraX(w,W,pos.x,nowKey==='talk'||nowKey==='jiu');
 }
 function renderPosition(snap=false) {
    const wantedX=camera();
    const wantedY=clamp(h*.61-H*(pos.y*.01),h-H,0);
    xShift=snap?wantedX:xShift+(wantedX-xShift)*.15;
    yShift=snap?wantedY:yShift+(wantedY-yShift)*.15;
    if(Math.abs(xShift-wantedX)<.3)xShift=wantedX;
    if(Math.abs(yShift-wantedY)<.3)yShift=wantedY;
    root.style.transform=`translate3d(${Math.round(xShift)}px,${Math.round(yShift)}px,0)`;
    player.style.left=pos.x+'%';player.style.top=pos.y+'%';
    player.style.zIndex=Math.floor(pos.y*10);
    const target=group.find(t=>t.key===nowKey);
    if(!target){edge.hidden=true;guide.removeAttribute('data-way');return}
    const tx=target.x*.01*W+xShift,ty=target.y*.01*H+yShift;
    const outside=tx<safeL+58||tx>w-safeR-58||ty>h-42||ty<82;
    edge.hidden=!outside;
    if(outside){
       const side=tx<safeL+58?'left':tx>w-safeR-58?'right':ty<82?'up':'down';
       const arrow={left:'←',right:'→',up:'↑',down:'↓'}[side];
       const label=target.clue?'단서':target.portal?'문':'대화';
       const where={left:'왼쪽',right:'오른쪽',up:'위쪽',down:'아래쪽'}[side];
       if(edge.dataset.pointer!==side+label){
         edge.dataset.pointer=side+label;
         edge.innerHTML=`<strong>${arrow}</strong><small>${label}</small>`;
         edge.setAttribute('aria-label',where+' '+label+'로 이동');
       }
       guide.dataset.way=side;
       const hint=guide.querySelector('.edgeHint');
       if(hint){
          const txt=where+'의 ‘'+label+'’ 표시를 눌러 봐.';
          if(hint.textContent!==txt)hint.textContent=txt;
       }
       edge.style.left=clamp(tx,safeL+40,w-safeR-40)+'px';edge.style.top=clamp(ty-unit*.4,h*.43,h*.65)+'px';
    }else guide.removeAttribute('data-way');
 }
 function sky(){
   const rain=map==='march',leaves=['press','garden','lane','spring','liberation'].includes(map);
   wind.className=rain?'rain':leaves?'leaves':'dust';
   wind.replaceChildren();
   if(quiet())return;
   for(let i=0;i<(rain?48:leaves?15:22);i++){
     const drop=document.createElement('i');
     const duration=rain?.55+Math.random()*.18:6+Math.random()*7;
     drop.style.cssText=`left:${Math.random()*110-4}%;animation-duration:${duration}s;animation-delay:-${Math.random()*duration}s;opacity:${.24+Math.random()*.62}`;
     wind.append(drop);
   }
 }
 function setFrame(n,flip=false){
    if(!actor)return;
    let key=actor+'-'+n;
    if(frameKey!==key){sprite(hero,key);frameKey=key}
    const trim=['grown','rose'].includes(actor)?0:actor==='now'?[-5,4,12,-7,6,13,-5,4,12][n]:offsets[n];
    hero.style.transform=`scaleX(${flip?-1:1}) translateX(${trim}%)`;
    hero.style.translate=!quiet()&&n%3?'0 -2%':'none';
 }
 // A separate pursuit position lets the cat accelerate, follow a turn and
 // settle at the player's heel. Its raised paw signals an uncollected lead.
 function followCat(dt,snap=false){
   if(!companion)return;
   cat.clock+=dt;
   const clue=group.find(t=>t.paw);
   const found=clue&&metric(pos,clue)<22;
   const facing=faceDir===1||faceDir===-1;
   if(moving&&facing)cat.side=-faceDir;
   if(found&&!moving)cat.side=clue.x>pos.x?1:-1;
   const x=pos.x+cat.side*unit*.43/W*100,y=pos.y+unit*.025/H*100;
   const gap=metric(cat,pos);
   if(snap||quiet()||gap>40){cat.x=x;cat.y=y}
   else{
     const catchUp=1-Math.exp(-dt*9);
     cat.x+=(x-cat.x)*catchUp;cat.y+=(y-cat.y)*catchUp;
   }
   const trot=moving||metric(cat,{x,y})>1.2;
   const n=quiet()?0:trot?[3,4,5,3][Math.floor(cat.clock*10)%4]:found?2:cat.clock%3.9<.19?1:0;
   if(cat.frame!==n){sprite(companion,'tabby-'+n);cat.frame=n}
   const dx=(cat.x-pos.x)*W*.01,dy=(cat.y-pos.y)*H*.01;
   const hop=!quiet()&&n===4?-3:0;
   const direction=trot&&cat.side===1?-1:1;
   companion.style.transform=`translate3d(${dx.toFixed(1)}px,${(dy+hop).toFixed(1)}px,0) translateX(-50%) scaleX(${direction})`;
   if(glow)glow.classList.toggle('sniff',!!found&&!moving);
 }
 function footprint(){
    if(quiet())return;
    const mark=document.createElement('i');
    mark.className='footprint';mark.style.left=pos.x+'%';mark.style.top=pos.y+'%';
    steps.push(mark);root.append(mark);
    if(steps.length>6)steps.shift().remove();
 }
 function draw(reset=false){
    stop();
    const s=state(),c=current(s),nextMap=loc(s);
    const nextActor=modern(s)?'now':c.sprite;
    const switched=map!==nextMap||scene!==s.i||reset;
    if(switched){
      const newCase=scene!==s.i||modern(s)||reset;
      for(const mark of steps.splice(0))mark.remove();
      map=nextMap;scene=s.i;
      if(actor!==nextActor){
        actor=nextActor;
        pictures.clear();
      }
      atStart=newCase;
      const startX=newCase?spawnX(field.clientWidth,field.clientHeight):50;
      Object.assign(pos,{x:startX,y:newCase?64:(interior.includes(map)?65:54)});
      const src=backdrop(map,field.clientWidth,field.clientHeight,window.navigator.connection?.saveData);
      if(back.getAttribute('src')!==src)back.src=src;
      back.alt=placeNames[map];
      field.dataset.map=map;
      field.classList.toggle('inside',interior.includes(map));
      faceDir=0;setFrame(0);sky();
      const f=$('#fade');f.classList.remove('play');void f.offsetWidth;f.classList.add('play');
    }
    const playerName=modern(s)?'윤슬':c.hero.name;
    player.querySelector('b').textContent=playerName;
    player.setAttribute('aria-label',playerName);
    player.querySelector('.companion')?.remove();
    companion=null;cat.frame=-1;
    if(hasGuide(s)&&!modern(s)&&s.phase!=='solved'&&s.phase!=='choice'){
      companion=document.createElement('img');companion.className='companion';companion.alt='';
      player.append(companion);cat.side=-1;
    }
    group=entities(s);
    nowKey=targetKey(s);
    cast.innerHTML=group.map(t=>{
      const type=t.sprite?'person':t.portal?'gate':t.cat?'animal':'pickup';
      const tag=t.main&&!t.portal&&t.sprite?'<i class="bang">!</i>':'';
      const bubble=t.say?`<span class="speech">${esc(t.say)}</span>`:'';
      const fig=t.sprite?face(t.sprite,t.frame):t.portal?svg('door',25):t.key==='cat'&&t.object===14?face('tabby',1):item(t.object);
      const label=t.cat||t.small?'':`<span class="nodeName">${esc(t.name)}</span>`;
      const flag=t.done?svg('check',21):t.paw?svg('paw',22):t.clue?svg('spark',18):'';
      return btn('go:'+t.key,tag+bubble+`<span class="figure">${fig}</span>`+(flag?`<i class="shine">${flag}</i>`:'')+label,
        `node ${type} ${t.main?'lead':''} ${t.done?'taken':''} ${t.short?'short':''} ${t.toddler?'toddler':''} ${t.small?'minor':''} ${t.paw?'tracked':''}`,
        `aria-label="${esc(t.name)}" style="left:${t.x}%;top:${t.y}%;z-index:${Math.floor(t.y*10)}"`);
    }).join('');
    glow=cast.querySelector('.tracked');
    resize();
 }
 function stop(){
    keys.clear();endStick();goal=null;tap.className='';moving=false;player.classList.remove('walking');
    if(actor)setFrame(faceDir===2?6:faceDir?3:0,faceDir===-1);
 }
 function interact(key){
    if(modal.open)return;
    if(key==='solve'){action('solve');return}
    const t=group.find(n=>n.key===key);if(!t)return;
    stop();
    const dest=approach(map,t,pos,unit,W);
    if(!quiet()){
      tap.style.left=dest.x+'%';tap.style.top=dest.y+'%';
      void tap.offsetWidth;tap.className='mark';
    }
    atStart=false;animate();
    goal={...dest,t,speed:Math.max(43,metric(pos,dest)/1.1),until:performance.now()+1250};
    if(quiet()){Object.assign(pos,dest);step(0)}
 }
 function step(dt){
    if(modal.open||!map||document.hidden)return;
    let dx=stickX,dy=stickY;
    for(const key of keys){dx+=movement[key][0];dy+=movement[key][1]}
    if(dx||dy){goal=null;atStart=false}
    const speed=dt*(goal?.speed||37);
    let reached=false;
    if(goal){
      dx=(goal.x-pos.x)*1.778;dy=goal.y-pos.y;
      if(Math.hypot(dx,dy)<=speed+.1||performance.now()>=goal.until){reached=true;}
    }
    const was=moving;
    moving=!!(dx||dy)&&!reached;
    if(moving!==was)player.classList.toggle('walking',moving);
    if(moving){
      const norm=Math.hypot(dx,dy);
      const next=ground(map,pos.x+dx/norm*speed/1.778,pos.y+dy/norm*speed);
      if(goal&&metric(pos,next)<.01)reached=true;
      Object.assign(pos,next);
      if(Math.abs(dx)>Math.abs(dy)*.8)faceDir=dx>0?1:-1;
      else faceDir=dy<0?2:0;
      elapsed+=dt;
      frame=quiet()?0:[1,0,2,0][Math.floor(elapsed*9)%4];
      footstep-=dt;
      if(footstep<0){fx('step');footprint();footstep=.24}
    }else frame=0;
    if(reached&&goal){
      const {x,y,t}=goal;goal=null;
      Object.assign(pos,{x,y});moving=false;frame=0;
      player.classList.remove('walking');
      if(t&&!t.portal)faceDir=t.x>pos.x?1:-1;
      followCat(dt);
      renderPosition(quiet());
      setFrame(faceDir===2?6:faceDir?3:0,faceDir===-1);
      if(t){action(t.key);return}
    }
    if(moving||was)setFrame((faceDir===2?6:faceDir?3:0)+frame,faceDir===-1);
    const px=camera(),py=clamp(h*.61-H*pos.y*.01,h-H,0);
    if(moving||was||Math.abs(xShift-px)>.2||Math.abs(yShift-py)>.2)renderPosition();
 }
 // No game loop running under a book or while an idle street is still.
 function animate(){
    if(pending||modal.open||document.hidden)return;
    pending=true;requestAnimationFrame(tick);
 }
 function tick(ms){
    pending=false;
    if(modal.open||document.hidden)return;
    const dt=Math.min(goal?.t ? .1 : .06,Math.max(0,(ms-last)/1000));last=ms;
    step(dt);
    if(modal.open)return;
    followCat(dt);
    const settling=Math.abs(xShift-camera())>.2||Math.abs(yShift-clamp(h*.61-H*pos.y*.01,h-H,0))>.2;
    if(moving||goal||keys.size||stickX||stickY||settling||(companion&&!quiet()))animate();
 }
 const focusKey=()=>{
    const candidates=group.filter(t=>!t.done&&metric(t,pos)<12.7);
    candidates.sort((a,b)=>metric(a,pos)-metric(b,pos));
    return candidates[0]?.key||nowKey;
 };
 const go=key=>{if(!key)return;interact(key)};
 field.addEventListener('click',e=>{
    if(modal.open||e.target.closest('button,#hud,#stick,#guide'))return;
    const x=(e.clientX-xShift)/W*100,y=(e.clientY-yShift)/H*100;
    const dest=ground(map,x,y);atStart=false;goal=dest;animate();
    if(quiet()){Object.assign(pos,goal);renderPosition(true);goal=null}
    tap.style.left=dest.x+'%';tap.style.top=dest.y+'%';tap.className='';void tap.offsetWidth;tap.className='mark';
    field.focus({preventScroll:true});
 });
 edge.onclick=()=>go(nowKey);
 function analog(e){
    const r=stick.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;
    const max=r.width*.29;if(!max)return;
    const distance=Math.hypot(dx,dy),ratio=distance>max?max/distance:1;
    knob.style.transform=`translate(${dx*ratio}px,${dy*ratio}px)`;
    stickX=distance>max*.14?dx/max:0;stickY=distance>max*.14?dy/max:0;
 }
 function endStick(e){
    if(e&&e.pointerId!==stickId)return;
    const id=stickId;
    stickId=null;stickX=stickY=0;knob.style.transform='';
    if(id!=null&&stick.hasPointerCapture?.(id))stick.releasePointerCapture(id);
 }
 stick.addEventListener('pointerdown',e=>{
    if(modal.open||stickId!=null||e.button!==0)return;
    stickId=e.pointerId;goal=null;
    stick.setPointerCapture(e.pointerId);analog(e);animate();
 });
 stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId){analog(e);animate()}});
 for(const name of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(name,endStick);
 window.addEventListener('keydown',e=>{
    if(e.defaultPrevented||modal.open||e.altKey||e.ctrlKey||e.metaKey)return;
    if(movement[e.code]){e.preventDefault();keys.add(e.code);animate();field.focus({preventScroll:true});return}
    if(e.repeat)return;
    if((e.code==='Enter'||e.code==='Space')&&document.activeElement?.matches('button'))return;
    if(e.code==='Space'||e.code==='KeyE'||e.code==='Enter'){e.preventDefault();go(focusKey());return}
    const key={Escape:'menu',KeyM:'map',KeyB:'bag',KeyJ:'book',KeyH:'help'}[e.code];
    if(key){e.preventDefault();action(key)}
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));
 // A device or classroom frame may lose focus while resizing. Release held
 // controls, but finish a destination the reader has already chosen.
 window.addEventListener('blur',()=>{
    if(goal?.t&&!document.hidden){keys.clear();endStick()}
    else stop();
 });
 window.addEventListener('resize',resize);
 document.addEventListener('visibilitychange',()=>document.hidden?stop():animate());
 window.addEventListener('pageshow',resize);
 draw(true);
 return {draw,stop,go,sky,resize};
}
