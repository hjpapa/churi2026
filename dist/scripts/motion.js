// One fixed-step Kontra loop is shared by all the stations. The DOM keeps
// the Korean text and real buttons accessible, even if Canvas is unavailable.
import {init,GameLoop,Sprite,collides} from '../vendor/kontra-10.0.2.js';
import {course} from './workshop.js';

let loop,active=null;
const W=720,H=480,tracks=[156,360,564];
const images=[];
function frame(n){
 if(!images[n]){const img=new Image();img.src='world/tabby-'+n+'.webp';images[n]=img}
 return images[n];
}
export function createMotion(canvas,kind,onFrame){
 if(!window.CanvasRenderingContext2D||!canvas.getContext('2d'))return null;
 const {context}=init(canvas);
 context.imageSmoothingEnabled=true;
 const catcher=Sprite({x:W/2,y:H-90,width:146,height:132,anchor:{x:.5,y:.5},context});
 const type=Sprite({x:W/2,y:80,width:90,height:66,anchor:{x:.5,y:.5},context});
 const dust=[];
 let t=0,elapsed=0,round=0,misses=0,lane=null,release=null,winner=false,frozen=false,stampX=.08;
 if(kind==='catch')for(let n=6;n<9;n++)frame(n);
 function spark(x,y){
    for(let k=0;k<24;k++){
      const angle=Math.PI*2*k/24;
      const power=65+Math.random()*208;
      dust.push(Sprite({x,y,dx:Math.cos(angle)*power,dy:Math.sin(angle)*power-70,ddy:450,
        width:4+k%4,height:6+k%6,color:['#ffc745','#ff7950','#fff4b7','#7beac4'][k%4],ttl:26+k,context}));
    }
 }
 function update(dt){
   if(!canvas.isConnected||document.hidden)return;
   if(!frozen){
      t+=dt;
      if(kind==='catch'){
         const dest=lane===null?W/2:tracks[lane];
         if(release){
            elapsed+=dt;
            const d=dest-catcher.x;
            catcher.x+=Math.sign(d)*Math.min(Math.abs(d),dt*1300);
            type.x=dest;
            if(elapsed>.14)type.y=Math.min(360,type.y+dt*960);
            if(collides(catcher,type)||elapsed>.58){
              const cb=release;release=null;
              cb();
            }
         }else if(!winner){
            // Wait at the catch line for as long as a reader needs.
            type.y=Math.min(255,91+t*32);
         }
         onFrame(type.y/H);
      }else if(kind==='print'){
         stampX=course(t,round,misses);onFrame(stampX);
      }
   }
   for(let i=dust.length-1;i>=0;i--){
      const dot=dust[i];dot.update(dt);dot.rotation+=.12;
      if(!dot.isAlive())dust.splice(i,1);
   }
 }
 function render(){
    if(kind==='catch'){
      context.save();
      context.strokeStyle='#e0d8ac45';context.lineWidth=3;context.setLineDash([8,14]);
      for(const x of tracks){
        context.beginPath();context.moveTo(x,72);context.lineTo(x,411);context.stroke();
      }
      context.restore();
      const pic=frame(winner?8:release?7:6);
      if(pic.complete&&pic.naturalWidth){
         context.drawImage(pic,catcher.x-93,catcher.y-113+Math.sin(t*3.8)*3,186,186);
      }else{
         context.fillStyle='#f9cc70';context.fillRect(catcher.x-73,catcher.y-4,146,46);
      }
    }
    for(const dot of dust)dot.render();
 }
 function start(){
   if(active&&loop&&!loop.isStopped)loop.stop();
   active={update,render};
   if(!loop)loop=GameLoop({fps:60,context,blur:true,update:dt=>active?.update(dt),render:()=>active?.render()});
   loop.context=context;
   loop.start();
 }
 start();
 return {
   aim(i){if(!frozen&&!release)lane=i},
   choose(i,cb){elapsed=0;lane=i;release=cb},
   reset(n,m){
     t=0;round=n;misses=m;lane=null;release=null;winner=false;frozen=false;type.y=91;
   },
   point(){return stampX},
   hit(){
     frozen=true;winner=true;
     spark(kind==='print'?stampX*W:catcher.x,kind==='print'?230:300);
   },
   stop(){
     if(loop.context===context){active=null;loop.stop()}
     release=null;dust.length=0;
   }
 };
}
