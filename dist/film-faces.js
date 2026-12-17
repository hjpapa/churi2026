// The cast shares a three-quarter view. All coordinates are relative to the
// eye line. The actor controls the head turn and tilt, the eyelids and speech.
const ink = '#352022';
const profiles = {
  boy:   ['crop', 1, '#554037'],
  okbun: ['bun', 0, '#47302c'],
  father:['part', 0, '#46322c'],
  eun12: ['plait', .85, '#413030'],
  eun16: ['plait', .38, '#413030'],
  eun:   ['bun', 0, '#413030'],
  mak:   ['bun', 0, '#594039'],
  granny:['bun', 0, '#8d8078'],
  bok:   ['twins', 1, '#47312c'],
  boram: ['bob', .45, '#392831'],
  sunju: ['plait', .4, '#514032'],
  young: ['bob', .4, '#4b302a'],
  baby:  ['tail', 1.38, '#583e35'],
  da6:   ['bob', 1.1, '#452b29'],
  da10:  ['bob', .95, '#452b29'],
  da12:  ['tail', .74, '#452b29'],
  da15:  ['plait', .45, '#452b29']
};

function path(c, fill, weight, x, y, ...pieces) {
  c.beginPath();
  c.moveTo(x,y);
  for (const p of pieces) {
    if (p.length === 6) c.bezierCurveTo(...p);
    else if (p.length === 4) c.quadraticCurveTo(...p);
    else c.lineTo(...p);
  }
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (weight) {
    c.lineWidth = weight;
    c.strokeStyle = fill ? ink : '#915142';
    c.stroke();
  }
}
function oval(c,x,y,rx,ry,color,angle = 0) {
  c.beginPath();
  c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);
  c.fillStyle = color;
  c.fill();
}
function wash(c,x,y,w,h,colour) {
  c.save();
  c.translate(x,y);
  c.scale(w,h);
  const g = c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,colour);
  g.addColorStop(1,colour.slice(0,7)+'00');
  oval(c,0,0,1,1,g);
  c.restore();
}
function shade(c,x,y,dx,dy,...colors) {
  const g = c.createLinearGradient(x,y,dx,dy);
  colors.forEach((color,i) => g.addColorStop(i/(colors.length-1),color));
  return g;
}
function eye(c, far, { child, male, mood, blink, look, aged, id }) {
  const f = far ? -1 : 1;
  const joy = mood === 'smile', sad = mood === 'sad';
  const worry = mood === 'worry' || sad, startle = mood === 'surprise', focus = mood === 'focus';
  const height = (aged ? .67 : .84 + child*.31) * (startle ? 1.25 : joy || focus ? .8 : 1);
  const open = (1-blink) * height;
  const tilt = sad ? -7 : worry ? -4 : focus ? 3 : -1;
  c.save();
  c.translate(far ? 54 : -4, (far ? -1.3 : 0)+4*child);
  c.scale(f*(far ? .68 : 1)*(1+.06*child),1);
  c.rotate((worry ? -.1 : focus ? .045 : -.03) + (id === 'eun' || id === 'eun16' || id === 'eun12' ? .068 : 0));
  // Brow narrows, lifts at the inner corner or rises in a surprised arc.
  c.save();
  c.translate(0, -17 - 2*child + (startle ? -6 : focus ? 2 : joy ? -1 : 0));
  c.rotate(tilt*.045);
  c.scale(1, male ? 1.5 : 1);
  path(c,aged ? '#6e554a' : ink,0,-24,3,[-18,-3,-12,-7,-5,-6],[1,-6,8,-3,16,-2],
    [16,1,10,2,4,0],[-7,-4,-11,-5,-24,3]);
  c.restore();
  const corner = joy ? -1 : 0;
  const inner = joy ? 3 : 4;
  const lid = joy ? -1.4 - 6.5*blink : 3;
  const upper = lid - 16*open, lower = lid + 10*open;
  if (open > .04) {
    c.save();
    path(c,'#fff8ea',0,-17,corner,[-10,upper,8,upper,16,inner],[9,lower,-9,lower,-17,corner]);
    c.clip();
    const px = f*(4.5 + (startle ? -1.5 : 0));
    const py = -1 + look*(joy ? 3.6 : 4.7) + (joy ? -2 : 0);
    const r = (male ? 8.5 : 9) + child*1.45 - (startle ? 1.25 : 0);
    oval(c,px,py,r,r*1.14,ink);
    oval(c,px,py,r-1.35,r*1.14-1.5,shade(c,0,-6,0,10,'#291d27','#573026','#c47c39'));
    oval(c,px,py-1.5,r*.63,r*.9,'#241722');
    oval(c,px,py+6,r*.48,1.45,'#e39d54cf');
    path(c,'#371d393b',0,-17,-17,[17,-17],[17,3],[4,-6,-7,-3,-17,1]);
    oval(c,px-3*f,py-3.7,2.6,2.75,'#fffbec');
    oval(c,px+3.6*f,py+3.5,1.05,1.35,'#fff4c6');
    c.restore();
    path(c,null,.95,-14,corner+3,[-9,lower,-3,lower,6,lower*.76]);
  }
  path(c,ink,0,male ? -19 : -22,corner-(male ? 0 : 3),[-17,corner-1],[-10,upper-3,7,upper-3,16,inner],
    [6,upper+1,-10,upper+2,-16,corner+2],[-19,corner+1,male ? -19 : -21,corner]);
  if (!male) path(c,ink,0,-12,upper*.62,[-17,upper*.61,-20,upper*.85],[-17,upper*.28,-14,upper*.16]);
  if (open > .35 && child<1) path(c,null,.72,-15,-6,[-7,upper*.98,3,upper*.9,7,upper*.86]);
  if (aged || id === 'mak') {
    path(c,null,.86,-26,4,[-23,1,-19,1]);
    path(c,null,.83,-24,8,[-19,5,-16,5]);
    path(c,null,.88,-16,9,[-12,13,1,13]);
  }
  if (sad) {
    oval(c,-8,8,7,2,'#fffbe9ca');
    oval(c,-13,12,2.2,3.5,'#fffbf7');
  }
  c.restore();
}
function lips(c, { child, mood, talk, male }) {
  const joy = mood === 'smile', round = mood === 'surprise';
  const anxious = mood === 'worry' || mood === 'sad';
  const aperture = 18*talk + (round ? 6 : 0);
  const arch = joy ? 6 : mood === 'sad' ? -5.3 : anxious ? -3 : mood === 'focus' ? -1.65 : .72;
  c.save();
  c.translate(32,43+child);
  c.rotate(-.075);
  c.scale((round ? .5 : 1)*(1-.13*child)*(1+.22*talk),1);
  const top = arch - aperture*.24, base = arch + aperture*.86;
  path(c, male ? '#b56c4e' : '#cd715d',0,-17,0,[-8,top-2,-1,top-3,2,top-1],[8,top-3,12,top-2,16,0],
    [6,base+6,-6,base+6,-17,0]);
  path(c, '#632b2b',1.5,-16,0,[-8,top,8,top,15,0],[10,base,-9,base,-16,0]);
  if (aperture > 2) {
    c.save();
    c.clip();
    oval(c,-1,base*.8+2,10,aperture*.32,'#f38d76');
    if (!round && !anxious) path(c,'#fff2cf',0,-16,-7,[16,-7],[15,1],[8,top+4,-7,top+4,-16,1]);
    c.restore();
  }
  oval(c,1,base*.77+2.55,3.8,.81,'#ffe0bc');
  if (!joy) path(c,'#ad5c4d84',0,-4,base*.8+7,[9,base*.8+7],[0,base*.8+10,-4,base*.8+7]);
  c.restore();
}

function ribbon(c,size) {
  c.save();
  c.scale(size,size);
  const silk = shade(c,-20,-8,23,8,'#821d31','#ec5c43','#b5292a');
  path(c,silk,1.6,-3,0,[-22,3,-25,0,-27,5],[-32,14,-25,15,-30,23],[-11,20,-1,8,-3,0]);
  path(c,silk,1.6,0,0,[16,-2,24,9,25,16],[18,17,15,20,11,24],[7,16,0,11,0,0]);
  path(c,silk,1.6,-5,0,[-12,-4,-24,-10,-20,-17],[-15,-27,-4,-17,2,-3],[14,-21,28,-16,21,-6],[18,0,11,2,6,3],[-5,0]);
  path(c,'#86242e',0,1,1,[-16,-14,-12,-3,-5,-1],[13,-2,23,-17,1,1]);
  oval(c,0,0,6,7,'#821d31');
  oval(c,0,-2,5,5,'#e45542');
  oval(c,-2,-4,2,1,'#ffc78f');
  c.restore();
}
function braid(c,hair,gleam,sway,scale) {
  c.save();
  c.scale(scale,scale);
  c.rotate(.09*sway);
  path(c,hair,2,-12,0,[6,1],[14,104],[-10,104],[-12,0]);
  for (let i=0;i<6;i++) {
    c.save();
    c.translate(2*Math.sin(i*.9),17*i);
    const s = 1-i*.055;
    c.scale(i%2 ? s : -s,s);
    path(c,hair,1.7,-11,-3,[-4,5,12,3,13,23],[6,24,-1,20,-8,17],[-18,14,-18,5,-11,-3]);
    path(c,gleam,0,-12,1,[-7,8,0,6,6,15],[-4,10,-9,12,-12,1]);
    c.restore();
  }
  path(c,hair,2,-5,98,[-9,113,-2,126,8,131],[5,126,6,120],[10,124,14,126],[9,114,18,112,5,98]);
  c.translate(0,102);
  ribbon(c,.69);
  c.restore();
}
function hairBack(c,{style,hair,gleam,aged,child,sway,id}) {
  if (style === 'twins') {
    c.save();
    c.translate(52,18);
    c.rotate(-.16);
    braid(c,hair,gleam,-sway,.77);
    c.restore();
  }
  if (style === 'plait' || style === 'twins') {
    c.save();
    c.translate(-55,20);
    c.rotate(.085);
    braid(c,hair,gleam,sway,style === 'twins' ? .8 : 1);
    c.restore();
  }
  if (style === 'bun' || style === 'tail') {
    c.save();
    c.translate(-69,29 - child*40);
    if (style === 'tail') {
      c.rotate(.14*sway);
      const l = id === 'baby' ? .59 : 1;
      c.scale(l,l);
      path(c,hair,2.4,0,-15,[-54,-18,-11,64,-43,80],[-29,80,-23,71],[-24,77,-29,86],[-6,78,8,45,0,10]);
      path(c,gleam,0,-12,0,[-25,11,-11,32,-28,57],[-17,26,-38,9,-12,0]);
      c.translate(-4,-3);
      ribbon(c,1.2);
    } else {
      oval(c,-5,3,35,31,ink,-.25);
      oval(c,-5,1,32,29,hair,-.25);
      for(let i=0;i<3;i++) {
        c.rotate(.39);
        path(c,gleam,0,-33,7,[-35,-14,-17,-22,8,-24],[-16,-19,-31,-9,-33,7]);
      }
      c.rotate(-1.46);
      if (id !== 'mak') {
        path(c,'#e6ac53',1.4,-45,0,[19,-2],[16,3],[-45,5],[-45,0]);
        oval(c,-45,2,7,7,ink);
        oval(c,-45,2,6,6,aged ? '#e2cca0' : id === 'okbun' ? '#669c92' : '#c4543a');
        oval(c,-47,0,2.2,2.2,'#fff4ca');
      }
    }
    c.restore();
  }
  if (style === 'bob') {
    c.save();
    c.rotate(.038*sway);
    path(c,hair,2.5,-77,-24,[-86,14,-67,27,-86,59],[-79,60,-73,55],[-77,64,-81,66],
      [-52,79,-32,72,-3,64],[46,62,81,50,85,39],[69,27,82,0,69,-38]);
    path(c,gleam,0,-74,9,[-67,36,-79,49],[-70,43,-64,29,-74,9]);
    c.restore();
  }
  path(c,hair,2.9,-43,48,[-72,39,-91,-8,-70,-54],[-40,-111,48,-103,69,-51],[81,-23,75,-5,67,9],[-43,48]);
}
function hairFront(c,{id,style,hair,gleam,sway,aged}) {
  const short = style === 'crop';
  const bangs = id.startsWith('da') || id === 'baby' || id === 'bok' || id === 'young';
  const strand = aged ? '#dac9b0' : '#e6b48372';
  if (style === 'part') {
    path(c,hair,2.4,-68,4,[-82,-18,-74,-65,-39,-78],[-10,-96,8,-89,16,-83],
      [33,-95,62,-72,72,-53],[83,-35,74,-15,69,-11],[66,-35,47,-39,31,-49],
      [28,-51,23,-55,19,-56],[15,-48,8,-39,-8,-34],[-21,-29,-35,-30,-40,-13],
      [-42,-8,-39,10,-45,15],[-49,4,-53,-3,-68,4]);
    path(c,gleam,0,-68,-31,[-61,-67,-20,-90,12,-78],[-11,-73,-18,-67,-26,-62],
      [-17,-66,-5,-68,5,-66],[-12,-60,-27,-50,-37,-37],[-34,-47,-32,-49],
      [-47,-39,-50,-26],[-52,-42,-49,-55],[-59,-49,-68,-31]);
    path(c,gleam,0,23,-79,[42,-78,62,-69,70,-48],[57,-64,48,-61,44,-60],
      [50,-55,54,-49],[36,-56,27,-64,23,-79]);
    path(c,'#d3a887',0,15,-83,[23,-72,19,-56],[20,-75,15,-83]);
  } else if (short) {
    path(c,hair,2,-68,6,[-76,-10,-80,-17],[-82,-4,-86,-2],[-80,-25,-89,-54,-48,-77],
      [-60,-81,-64,-77],[-45,-93,-19,-89,-13,-89],[-8,-97,3,-99,8,-97],[3,-95,-3,-87],
      [38,-93,72,-76,79,-51],[71,-57,68,-56],[82,-42,79,-17,70,-7],
      [61,-27,53,-35,45,-48],[40,-33,29,-30,18,-29],[26,-39,25,-44],
      [12,-30,-8,-36,-21,-20],[-19,-30,-14,-36],[-31,-23,-38,-15,-39,8],[-45,6,-47,18],[-52,14,-68,6]);
    c.save();
    c.rotate(.035*sway);
    path(c,hair,0,-57,-21,[-57,-8,-65,7,-78,13],[-67,11,-60,7,-53,3],[-54,19,-47,31],[-44,4,-25,-15]);
    if(id==='boy') {
      path(c,hair,0,-76,-27,[-88,-23,-94,-28],[-85,-24,-76,-43,-62,-49]);
      path(c,hair,0,20,-47,[15,-32,1,-26,-9,-27],[2,-31,4,-33,7,-42]);
    }
    c.restore();
    path(c,gleam,0,-69,-42,[-59,-64,-17,-84,7,-79],[-13,-76,-22,-64],[-18,-69,21,-75,27,-72],
      [4,-70,-28,-44,-38,-43],[-32,-51,-27,-54],[-46,-45,-54,-32],[-51,-46,-48,-51],[-61,-50,-69,-42]);
    path(c,gleam,0,31,-77,[47,-77,64,-69,70,-55],[56,-65,45,-61,31,-77]);
  } else if (bangs) {
    path(c,hair,2,-70,3,[-88,-19,-75,-69,-33,-85],[10,-106,68,-84,75,-46],[80,-33,77,-14,69,-10],
      [61,-17,57,-29,54,-46],[54,-35,56,-26,60,-20],[46,-23,41,-32,35,-49],
      [34,-38,36,-31,40,-22],[26,-24,18,-37,17,-47],[16,-36,14,-29,6,-22],
      [7,-26,8,-36,5,-44],[-4,-29,-12,-20,-24,-19],[-18,-32,-18,-34],
      [-28,-23,-35,-22,-41,8],[-53,-9,-70,3]);
    path(c,gleam,0,-69,-43,[-57,-67,-18,-80,14,-75],[-5,-67,-9,-56],[-7,-60,9,-70,28,-68],
      [14,-65,9,-62,4,-52],[3,-57,2,-58],[-3,-53,-22,-44],[-18,-55,-12,-60],[-43,-53,-56,-27],[-50,-48,-45,-54]);
    path(c,gleam,0,33,-71,[54,-68,62,-56,68,-37],[57,-51,47,-58,41,-59],[42,-54,43,-47],[40,-54,34,-61,33,-71]);
    c.save();
    c.translate(-45,-19);
    c.rotate(.06*sway);
    path(c,hair,0,0,4,[8,27,11,39,-4,59],[15,47,14,28,12,23],[18,36,16,46],[22,30,14,13,22,-10]);
    c.restore();
    if (id !== 'bok' && style !== 'tail' && style !== 'plait') {
      c.save();
      c.translate(-52,-42);
      c.rotate(.36);
      ribbon(c,id==='baby' ? .81 : .66);
      c.restore();
    }
  } else {
    const peak = id==='sunju' ? 39 : id==='okbun' || id==='granny' ? 21 : 32;
    path(c,hair,2.1,-71,4,[-90,-11,-78,-86,-12,-91],[7,-94,20,-91,peak,-84],
      [64,-86,84,-44,69,-8],[68,-35,peak+10,-43,peak,-65],
      [peak-7,-45,15,-41,-17,-31],[-39,-24,-40,-4,-43,12],[-49,2,-58,-3,-71,4]);
    path(c,gleam,0,-71,-36,[-59,-73,-17,-91,22,-82],[-8,-84,-24,-72,-30,-66],[-14,-73,-1,-75,17,-75],
      [0,-72,-8,-64,-15,-59],[0,-65,12,-67],[-15,-58,-42,-36,-55,-13],[-55,-28,-49,-36],[-61,-22,-62,-16],[-58,-41,-47,-55],[-58,-45,-71,-36]);
    path(c,gleam,0,peak+4,-80,[55,-77,68,-63,70,-40],[61,-57,56,-61,47,-64],[57,-51,57,-46],[45,-58,38,-65,peak+4,-80]);
    if(id==='eun' || id==='eun12' || id==='eun16' || id==='boram') {
      c.save();
      c.translate(peak,-61);
      c.rotate(.04*sway);
      path(c,hair,0,-3,-10,[-9,10,-51,10,-46,39],[-50,12,-31,8,-23,-2]);
      path(c,hair,0,-7,-2,[-13,12,-35,13,-36,26],[-36,11,-14,9,-17,-4]);
      c.restore();
    }
    if(aged || id==='mak' || id==='eun') {
      for(let i=0; i<(aged ? 7 : 2); i++) {
        const shift = 2.3*i;
        path(c,aged ? '#fff1c3ab' : '#d4b79996',0,-70+shift,2,
          [-64+shift,-30,4+shift,-36-shift,peak,-70],
          [3+shift,-33-shift,-64+shift,-25,-70+shift,2]);
      }
    }
    path(c,hair,0,-51,-16,[-34,8,-45,24,-38,35],[-42,26,-30,-5,-33,-24]);
  }
  path(c,strand,0,-61,-48,[-47,-72,-6,-88,17,-82],[-19,-83,-41,-66,-61,-48]);
  path(c,'#ffd995d9',0,-65,-56,[-44,-84,-15,-92,9,-89],[-17,-87,-45,-76,-65,-56]);
  path(c,strand,0,-43,-63,[-24,-78,-9,-80],[-36,-64,-43,-63]);
  path(c,strand,0,34,-78,[52,-76,65,-65,69,-53],[61,-67,49,-68,34,-78]);
}

function features(c,person) {
  const { id, male, aged, child, mood, talk } = person;
  const chin = 75+talk*3.5, edge = id === 'father' ? 8 : 0;
  const slope = child*4 + edge;
  const skin = shade(c,-48,-30,54,36,'#e8a479','#ffd6a3','#ffe1b4');
  path(c,skin,2.45,-60,13,[-63,-35,-35,-76,11,-76],[48,-76,68,-57,69,-23],
    [71,-5,65,2,69,16],[74,34,62+slope*.36,48,53+slope*.38,57],
    [46,64,34+edge,chin,23,chin],[7,chin,-33-slope,55+edge,-45,37],[-54,31,-60,13]);
  c.save();
  c.clip();
  path(c,'#c5644469',0,-60,11,[-54,-52,-6,-89,16,-77],[55,-66,68,-32,70,-7],
    [62,-17,47,-36,37,-42],[-8,-26,-38,-26,-35,19],[-30,40,-13,62,32,chin],[-4,chin,-41,67,-60,11]);
  path(c,'#fff1cdb3',0,64,-44,[72,-25,64,0,68,17],[72,35,59,51,41,63],[56,42,66,39,64,19],[59,1,66,-19,64,-44]);
  path(c,'#d0775660',0,50,57,[25,chin+1,-19,56,-26,47],[25,90,46,71,50,57]);
  const flush = mood==='smile' ? '#f36552a0' : '#ec715d82';
  wash(c,-12,23+child,29,15,flush);
  wash(c,62,21+child,18,14,flush);
  if (child || mood==='smile') {
    for (let i=0;i<3;i++) {
      oval(c,-24+5*i,23+Math.sin(i),.8,2.4,'#d05d4286',.54);
      oval(c,56+4*i,21+Math.sin(i),.7,2.1,'#d05d4270',.54);
    }
  }
  if (id==='boy' || id==='bok' || id==='young') {
    for(let i=0;i<7;i++) oval(c,-17+i*3,19+Math.sin(i*4)*3,.93,.82,'#995435ac');
    for(let i=0;i<3;i++) oval(c,53+i*3,17+Math.sin(i*4)*2,.87,.75,'#995435ac');
  }
  if (id==='mak'||aged) {
    path(c,null,1,21,26,[12,30,8,41]);
    path(c,null,1,48,27,[53,31,54,35]);
    oval(c,-23,18,1.5,1.4,ink);
  }
  if (aged) {
    path(c,'#b0614870',0,-17,38,[-15,50,1,58],[-7,56,-21,45,-17,38]);
    path(c,null,.9,9,36,[5,43,5,50]);
    path(c,null,.9,-13,42,[-7,52,1,52]);
    path(c,null,.9,47,51,[48,52,43,57]);
    path(c,null,.9,37,-32,[44,-33,49,-31]);
    path(c,null,.9,14,-31,[27,-33,32,-31]);
  }
  if (id==='father') {
    path(c,'#4d302b',0,11,39,[15,31,29,31,34,34],[38,29,47,32,52,37],[43,39,37,36,33,37],[25,36,20,40,11,39]);
    path(c,'#8c64433d',0,-26,39,[16,65,41,65,55,45],[44,73,35,82,11,78],[-12,65,-22,58,-26,39]);
  }
  eye(c,true,person);
  eye(c,false,person);
  c.save();
  c.translate(34,20);
  c.scale(1-.23*child,1-.25*child);
  path(c,'#e7976a',0,-2,-17,[3,-8,9,-3,12,0],[10,2,8,6,3,7],[-4,5,-7,2,-8,0],[-1,2,0,-5,-2,-17]);
  path(c,'#874232',0,3,-12,[7,-3,14,-3,13,0],[12,2,9,3,6,4],[8,1,10,1,10,0],[10,-2,4,-6,3,-12]);
  oval(c,-1,3,1.9,.88,'#b46141',.51);
  oval(c,5,-1,2.7,1.6,'#fff0cd');
  c.restore();
  lips(c,person);
  c.restore();
  // Ear behind the loose hairline.
  path(c,'#f9bd90',1.9,-45,10,[-58,-9,-77,6,-62,26],[-53,37,-46,34,-42,29]);
  path(c,'#d47f5e',0,-47,24,[-54,21,-52,12,-59,14],[-62,16,-56,23,-55,25],[-69,13,-59,4,-52,12],[-46,16,-47,24,-47,24]);
  path(c,'#ffdfa5',0,-64,15,[-67,4,-52,3,-49,11],[-56,7,-61,7,-64,15]);
}

export function drawFace(c,id,{talk=0,blink=0,look=0,mood='calm',sway=0}={}) {
  const [style,child,base] = profiles[id] || profiles.eun;
  const aged = id === 'granny', male = id === 'boy' || id === 'father';
  c.save();
  c.lineJoin = 'round';
  c.lineCap = 'round';
  const person = {id,style,child,aged,male,mood,talk,look,sway,blink:Math.max(0,Math.min(1,blink)),
    hair:shade(c,-42,-89,3,57,base,aged?'#746d68':'#302027',aged?'#493e42':'#22161f'),
    gleam:aged ? '#b4aa99' : '#8d635579'};
  hairBack(c,person);
  features(c,person);
  hairFront(c,person);
  c.restore();
}
