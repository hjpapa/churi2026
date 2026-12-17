// Side-on articulated figures, in 500-unit model space. The sole is the origin.
// IK targets stay in this space even while the upper body turns toward a prop.
import { drawFace } from './film-faces.js';

const { sin, cos, atan2, hypot, sqrt, abs, max, min, PI } = Math;
const ink = '#352022';
const linen = ['#a66e56','#e0b28a','#ffe6ba','#fff4d7'];
const mulberry = ['#4f1d2e','#89303b','#ba4947','#eb8367'];
const pine = ['#263039','#43625b','#679484','#a8bd8b'];
const navy = ['#1d2134','#303555','#45587c','#778dab'];
const peony = ['#90353a','#c45157','#ec8372','#ffba92'];
const shell = ['#a96562','#d39885','#fac3a9','#ffe4c2'];
const mustard = ['#915036','#cb8837','#f3bf51','#ffe588'];
const warm = ['#443533','#715551','#9b7864','#c29c7c'];
const slate = ['#282431','#433f4d','#5a6174','#989ba1'];
const jade = ['#435244','#7b8662','#afad7c','#dfd497'];
const lilac = ['#5c3549','#84546b','#ac8191','#e1b69f'];
const coal = ['#1a2631','#264351','#406368','#6c8686'];
// jacket, skirt or vest, goreum, optional cuff bands
const costumes = {
  boy: [linen, slate, warm], father: [linen, warm, slate],
  okbun: [jade, mulberry, mulberry, pine],
  eun12: [linen, navy, navy, navy], eun16: [linen, pine, mulberry, pine],
  eun: [pine, navy, linen, coal], mak: [warm, pine, navy],
  granny: [coal, warm, linen, slate], bok: [mustard, peony, mulberry, mulberry],
  boram: [shell, mulberry, pine], sunju: [lilac, navy, mustard, navy],
  young: [linen, coal, coal], baby: [mustard, peony, pine, peony],
  da6: [peony, navy, linen, shell], da10: [shell, mulberry, mulberry, peony],
  da12: [mulberry, navy, shell, mulberry], da15: [peony, navy, mulberry, mulberry]
};

function grad(c,x,y,X,Y,colors) {
  const g = c.createLinearGradient(x,y,X,Y);
  colors.forEach((s,i) => g.addColorStop(i / (colors.length - 1),s));
  return g;
}

// Each coordinate group is a line, a quadratic or a cubic Bezier.
function path(c, fill, color, width, x,y, ...points) {
  c.beginPath();
  c.moveTo(x,y);
  for (const p of points) {
    if (p.length === 2) c.lineTo(...p);
    else if (p.length === 4) c.quadraticCurveTo(...p);
    else c.bezierCurveTo(...p);
  }
  if (fill) { c.closePath(); c.fillStyle = fill; c.fill(); }
  if (color) { c.lineWidth = width; c.strokeStyle = color; c.stroke(); }
}
function shape(c, color, ...p) { path(c,color,null,0,...p); }
function line(c, color, w, ...p) { path(c,null,color,w,...p); }
function edge(c, fill, ...p) { path(c,fill,ink,2.65,...p); }
function oval(c, col, x,y,rx,ry,a = 0) {
  c.beginPath();
  c.ellipse(x,y,rx,ry,a,0,PI*2);
  c.fillStyle = col;
  c.fill();
}

function joint(a,b,len,side) {
  const x=b[0]-a[0], y=b[1]-a[1], d=max(1, hypot(x,y));
  const h=side*sqrt(max(0,len*len - d*d*.25))/d;
  return [a[0]+x*.5-h*y,a[1]+y*.5+h*x];
}
function bone(c,[x,y],[X,Y]) {
  c.save();
  c.translate(x,y);
  c.rotate(atan2(Y-y,X-x));
  return max(4,hypot(X-x,Y-y));
}

function shoe(c, ankle, lift, male, kids, palette) {
  c.save();
  c.translate(...ankle);
  c.rotate(.84 * lift);
  edge(c,grad(c,1,-18,0,8,linen),-16,-26,[14,-29],[16,-1],[30,4],[19,13],[-13,14]);
  edge(c,male?'#342831':palette[0],-18,0,[-9,4,14,4,18,-4],[26,1,43,0,45,-3],
    [49,7,38,15,20,16],[-8,18,-22,17,-18,0]);
  shape(c,'#fce0ad',-17,11,[-4,15,39,14,45,3],[38,17,28,17,-16,15]);
  line(c,male?'#916a4b':palette[3],1.8,-14,3,[4,9,19,0],[27,4,42,1]);
  if (kids) oval(c, '#ffd381',26,6,4,2.6,-.2);
  c.restore();
}

function leg(c, near, male, kids, palette, walk, stride, rise) {
  const phase = walk + (near ? 0 : PI);
  const step = sin(phase) * stride;
  const swing = max(0,cos(phase)) * stride;
  const hip=[near ? -22 : 21,-171+rise];
  const ankle=[hip[0]+95*step-20*swing,-17 - 64*swing - 6*stride*stride*abs(step)];
  const knee=joint(hip, ankle, 78+5*stride,-1);
  const fabric=male ? slate : linen;
  shoe(c,ankle,swing*max(0,.74-step),male,kids,palette);
  // The long chima conceals the knees but must leave feet free to move.
  if (!male) {
    c.save();
    c.beginPath();
    c.rect(-200,-84,400,148);
    c.clip();
  }
  const thigh=bone(c,hip,knee);
  edge(c,grad(c,0,34,0,-32,fabric),-15,-28,
    [21,-39,thigh*.67,-30,thigh,-24],[thigh+28,-21,thigh+22,20,thigh,27],
    [thigh*.65,35,17,38,-20,28]);
  shape(c,'#3423354c',-12,26,[thigh-12,13],[thigh*.63,28],[27,32]);
  c.restore();
  const calf=bone(c,knee,ankle);
  edge(c,grad(c,0,28,0,-30,fabric),-7,-25,
    [calf*.3,-33,calf*.63,-25,calf-19,-15],[calf-11,-21],[calf-8,-13],
    [calf-5,18],[calf-17,19],[calf-33,32,4,34,-14,24],[-20,15,-18,-8,-7,-25]);
  shape(c,'#35203347',0,23,[calf-5,11],[calf-22,22],[12,29]);
  line(c,'#4c354987',1.9,calf*.24,19,[calf-24,4,calf-15,6]);
  path(c,fabric[1],ink,1.8,calf-12,-13,[calf-8,19],[calf-2,16],[calf-5,-14]);
  c.restore();
  if (!male) c.restore();
}

function skirt(c,palette,kids,sway,stride,step) {
  // Fan the folds from one gathered waistband, with the hem trailing each step.
  const L=-94-54*stride+5*sway, R=84+39*abs(step)+10*stride;
  const H=-40-(kids?14:0)-15*stride;
  const shapeAt = f => L + (R-L)*f;
  edge(c,palette[0],L+8,H,[-65,H+19,63,H+19,R-7,H-3],[29,-128],[-45,-133]);
  edge(c,grad(c,L,0,R,17,palette),-45,-238,[46,-231],
    [52,-182,R-10,-120,R,H-4],[R-14,H+9,R-34,H+4],
    [34,H+13,9,H+9],[-3,H+17,L+46,H+6],[L+19,H+12,L,H-8],
    [L+9,-123,-56,-181,-45,-238]);
  for (let i=0;i<6;i++) {
    const h=H+(i===0?-5:4)+sin(i*4)*3;
    const x=shapeAt((i+.44)/6);
    const v=(i-2.45)*15;
    const d=(x-v)*.67 + 4*sway;
    shape(c,'#28132550',v,-211,[v+.4*d,-155,v+d,-101,x-8,h],[x+10,h+1],
      [v+d,-118,v+4,-160,v+2,-211]);
    shape(c,'#ffe3b524',v+4,-222,[v+5,-173,v+d+8,-81,x+12,h-2],
      [x+19,h-3],[v+d+8,-148,v+4,-185,v+4,-222]);
    line(c,'#30192e70',1.7,v,-211,[v+3,-187,v+d*.45,-150]);
  }
  line(c,'#f9d6aa63',1.6,L+6,H-17,[L+35,H-2,R-24,H-1,R-4,H-13]);
  line(c,'#3c1c3960',2.7,L+7,H-12,[L+36,H+2,R-21,H+4,R-4,H-8]);
  shape(c,'#3820326e',-47,-233,[48,-233],[58,-191],[-37,-182,-61,-169]);
}

function blossom(c,x,y,s,col) {
  for (let i=0;i<5;i++) {
    const a=i*PI*.4;
    oval(c,col,x+cos(a)*4*s,y+sin(a)*4*s,4*s,2.7*s,a);
  }
  oval(c,'#efae52',x,y,2.4*s,2.4*s);
}

function goreum(c,p,sway,lean) {
  c.save();
  c.translate(30,-248);
  c.rotate(-.6*lean+.11*sway);
  const silk=grad(c,-10,1,28,0,p);
  edge(c,silk,0,0,[6,12,-1,49,-8,80],[5,84],[17,64,16,18,10,0]);
  edge(c,silk,-2,0,[-8,19,-12,54,-23,70],[-9,77],[1,63,9,30,7,2]);
  line(c,p[3],1,-18,65,[-8,71]);
  edge(c,grad(c,-30,11,-26,-10,p),0,3,[-13,13,-41,20,-48,8],
    [-55,-8,-34,-15,-1,-5]);
  shape(c,p[0],-46,7,[-37,3,-10,-2,-1,0],[-21,7,-41,11,-46,7]);
  edge(c,silk,5,1,[15,-5,23,-7,30,-15],[36,1],[25,6,8,8]);
  edge(c,grad(c,-5,0,10,0,p),-5,-9,[4,-12,10,-7],[11,-1,9,9],[4,14,-6,11],[-9,1,-5,-9]);
  line(c,p[3],1.8,-2,-6,[1,-9,6,-6]);
  c.restore();
}

function torso(c,id,[top,base,ribbon],male,kids,sway,lean) {
  // Jeogori lapels cross right over left as seen by the viewer.
  edge(c,grad(c,-53,-235,56,-266,top),-57,-298,[-51,-316,-21,-322],
    [14,-321],[53,-315,57,-294],[65,-252,56,-218],[45,-206,-29,-203,-60,-212],
    [-50,-270,-57,-298]);
  shape(c,top[1],-55,-302,[20,-271,-28,-211],[-59,-213]);
  edge(c,'#ffdbaf',-21,-369,[17,-369],[18,-322],[33,-311],[12,-282],[-28,-316],[-16,-331]);
  shape(c,'#ac544a94',-19,-349,[19,-344],[16,-330],[-13,-312],[-21,-323]);
  edge(c,kids?top[1]:ribbon[1],0,-279,[18,-324],[28,-318],[40,-310],[14,-262]);
  shape(c,'#fff7dd',2,-281,[19,-325],[24,-319],[8,-277]);
  const trim=(id==='eun12'||id==='young') ? top : ribbon;
  edge(c,trim[1],-25,-323,[-16,-329],[10,-294,40,-261],[33,-242],[-29,-305]);
  shape(c,'#fff6dc',-22,-321,[-16,-329],[19,-286,38,-265],[34,-256]);
  line(c,'#4e27263d',1.4,-22,-315,[32,-257]);
  if (male) {
    edge(c,grad(c,-59,-230,63,-231,base),-47,-311,[-31,-317],
      [8,-270,23,-243],[44,-307],[54,-302],[60,-259,57,-219],[65,-155],
      [36,-142,24,-150],[17,-172],[10,-149],[-69,-149],[-60,-223],[-64,-282]);
    shape(c,'#40203362',-43,-287,[-4,-209,-37,-152],[-62,-152]);
    line(c,base[0],3,21,-243,[15,-178,17,-166]);
    line(c,base[3],1.5,-30,-312,[20,-254,23,-238],[44,-299]);
    path(c,base[1],base[0],2,-34,-209,[4,-208],[3,-179],[-26,-178],[-33,-185]);
    line(c,base[3],1.4,-33,-205,[3,-204]);
    for (const y of [-232,-209,-186]) {
      oval(c,base[0],23,y,4.4,4.6);
      oval(c,'#edc280',24,y-2,2.7,2.5);
    }
    edge(c,top[1],-62,-149,[16,-155,63,-157],[65,-149],[40,-131,-63,-138]);
  } else {
    shape(c,'#54253836',-51,-234,[-20,-221,39,-238],[12,-220,-52,-214]);
    line(c,top[3],2,-53,-216,[-10,-212,54,-224]);
    if (id==='bok'||id==='da6'||id==='da15'||id==='baby') {
      blossom(c,13,-231,.77,'#fff5d1bc');
      blossom(c,1,-221,.48,'#fff5d1a0');
    }
    goreum(c,ribbon,sway,lean);
  }
}

function hand(c,pose,near) {
  const tone=grad(c,-13,16,5,-10,['#be7359','#e49870','#ffdbaf','#fff0c4']);
  const edgeColor='#69362b';
  if (pose==='point') {
    path(c,tone,edgeColor,2.4,-22,-9,[-12,-9,-11,-16,1,-16],
      [12,-16,24,-15,36,-15],[44,-15,45,-6,36,-6],[13,-5],[13,0,12,3],
      [13,8,9,10],[9,17,0,17],[-9,16,-14,9,-22,9]);
    line(c,edgeColor,1.8,12,-2,[4,-3,3,0],[1,4,12,4]);
    line(c,edgeColor,1.7,9,10,[1,11,-1,8],[0,4,7,4]);
    line(c,edgeColor,2,-7,-14,[2,-22,11,-15,5,-8],[-2,-1,-8,-4]);
    line(c,'#fff9dc',1.7,14,-13,[36,-13]);
  } else if (pose==='fist') {
    path(c,tone,edgeColor,2.5,-21,-9,[-10,-9,-8,-16,4,-16],
      [17,-16,18,-8,17,-4],[18,4,16,7],[13,17,8,17],[-9,18,-10,9,-21,9]);
    for (let i=0;i<3;i++) {
      const y=i*6-5;
      line(c,edgeColor,1.55,14-i,y,[7,y+2,4-i,y-1]);
    }
    path(c,'#ffdcac',edgeColor,2,-11,-8,[-3,-15,12,-12,11,-6],
      [11,-4,5,-2,0,-3],[-3,-3,-6,-5,-11,-8]);
  } else {
    c.scale(1,near?1:-1);
    path(c,tone,edgeColor,2.3,-24,-10,[-14,-9,-4,-13,5,-13],
      [15,-13,27,-12,28,-8],[29,-5,27,-4,25,-4],
      [31,-3,31,2,26,4],[24,9,20,10],[15,16,3,16],[-10,16,-13,8,-24,10]);
    line(c,edgeColor,1.35,11,-5,[20,-5,26,-4]);
    line(c,edgeColor,1.45,10,2,[20,3,26,4]);
    line(c,edgeColor,1.35,8,8,[14,9,20,10]);
    if (near) {
      path(c,'#ffdcac',edgeColor,2.1,-11,-10,[-3,-17,3,-20,11,-19],
        [19,-18,14,-12,9,-11],[6,-10,3,-7,1,-6]);
    } else line(c,edgeColor,1.5,-5,8,[4,6,6,1]);
    line(c,'#fff5cf',1.7,12,-11,[22,-10]);
  }
}

function sleeve(c,a,b,top,cuff,lower,kids) {
  const w=bone(c,a,b);
  const tone=grad(c,0,36,0,-28,top);
  if (!lower) {
    edge(c,tone,-8,-26,[w*.18,-31,w*.66,-26,w+5,-22],
      [w+32,-14,w+30,22,w+8,29],[w*.5,39,9,33,-9,23],[-30,16,-31,-18,-8,-26]);
    shape(c,'#45233c3b',-15,16,[14,16,w*.6,17,w+12,3],
      [w+17,20,w+4,28],[w*.25,37,-11,23]);
    shape(c,'#fff0ba66',-17,-16,[-9,-29,w*.14,-31,w*.9,-21],
      [w*.48,-24,2,-21,-17,-16]);
    line(c,'#49253464',1.7,w*.58,29,[w*.38,13,w*.37,-9]);
    line(c,'#49253443',1.5,w*.82,22,[w*.62,17,w*.5,4]);
  } else {
    edge(c,tone,-9,-23,[w*.45,-23,w*.7,-20,w+2,-20],[w+4,7,w+1,25],
      [w*.66,37,8,42,-15,27],[-33,15,-29,-19,-9,-23]);
    shape(c,'#4a21332c',-23,15,[w*.19,23,w*.69,6,w,12],
      [w,24],[w*.41,37,2,41,-14,26]);
    line(c,'#fff0bb82',2,-8,-20,[w*.4,-23,w-5,-17]);
    line(c,'#5b30374e',1.8,-19,16,[3,19,18,9]);
    line(c,'#5b30374e',1.8,w*.33,-19,[w*.66,-8,w*.72,6]);
    const accent=cuff||top;
    const width=min(w*.5,cuff?24:17);
    path(c,grad(c,0,26,0,-21,accent),ink,2,w-width,-20,
      [w-5,-22,w+3,-20],[w+9,2,w+2,25],[w-width+2,30],
      [w-width+6,5,w-width,-20]);
    line(c,'#fff2bdad',1.6,w-2,-17,[w+3,6,w-2,22]);
    line(c,'#4926326e',1.45,w-width+4,-16,[w-width+8,4,w-width+6,25]);
    if (cuff && kids) blossom(c,w-width*.45,1,.75,'#ffe7a7b0');
  }
  c.restore();
}

function arm(c,near,target,shoulder,cloth,kids,step,stride,point) {
  const [sx,sy]=shoulder;
  const swing=step*(near?-1:1);
  const idle=near?-31:29;
  const x=target?.[0]??(sx+idle*(1-stride)+(swing+.29*stride)*116);
  const y=target?.[1]??(sy+165-stride*64-47*abs(swing));
  const pose=point?'point':(!target&&stride>.36?'fist':'open');
  const dir=atan2(y-sy,x-sx);
  let angle=point?min(.64,max(-.65,dir)) : dir;
  const length=point?56:17;
  const elbow=joint(shoulder,[x-length*cos(angle),y-length*sin(angle)],85,1);
  // A hand touching the collar should leave the elbow hanging down, even
  // when the target crosses the shoulder and has no preferred bend angle.
  const close=max(0,min(1,(81-hypot(y-sy,x-sx))/38));
  elbow[0]+=(sx-24-elbow[0])*close;
  elbow[1]+=(sy+82-elbow[1])*close;
  if (!point) angle=atan2(y-elbow[1],x-elbow[0]);
  const wrist=[x-length*cos(angle),y-length*sin(angle)];
  const [top,,,cuff]=cloth;
  sleeve(c,shoulder,elbow,top,null,false,kids);
  c.save();
  c.translate(x,y);
  c.rotate(angle);
  if (point) c.translate(-40,10);
  hand(c,pose,near);
  c.restore();
  sleeve(c,elbow,wrist,top,cuff,true,kids);
}

// The far arm is behind the jacket. The near arm passes in front of it.
// A pointing target denotes the tip of the index finger, other targets the palm.
export function drawActor(c,id,o={}) {
  const {walk=0,stride=0,lean=0,nod=0,sway=0}=o;
  const cloth=costumes[id] || costumes.eun;
  const male=id==='boy' || id==='father';
  const kids=['boy','bok','eun12','baby','da6','da10','da12'].includes(id);
  const step=sin(walk)*stride;
  const rise=-(6+8*sin(2*walk))*stride;
  function upper(x,y) {
    return [x*cos(lean)-(170+y)*sin(lean),-170+rise+x*sin(lean)+(170+y)*cos(lean)];
  }
  c.save();
  c.lineCap=c.lineJoin='round';
  leg(c,false,male,kids,cloth[1],walk,stride,rise);
  leg(c,true,male,kids,cloth[1],walk,stride,rise);
  arm(c,false,o.left,upper(36,-292),cloth,kids,step,stride,false);
  if (!male) {
    c.save();
    c.translate(0,rise);
    skirt(c,cloth[1],kids,sway,stride,step);
    c.restore();
  }
  c.save();
  c.translate(0,-170+rise);
  c.rotate(lean);
  c.translate(0,170);
  torso(c,id,cloth,male,kids,sway,lean);
  c.restore();
  arm(c,true,o.right,upper(-39,-292),cloth,kids,step,stride,o.pose==='point');
  c.save();
  c.translate(...upper(0,-410));
  c.rotate(lean+nod);
  drawFace(c,id,o);
  c.restore();
  c.restore();
}
