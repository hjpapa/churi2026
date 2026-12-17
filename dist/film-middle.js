// A toddler follows the seeds; later it is her mother following the child's words.
// Each cut uses the same actors and objects, with gestures timed to the dialogue.
const { sin, cos, PI } = Math;
const mix = (a,b,t) => a+(b-a)*t;
function ease(t, from=0, to=1) {
  const u = Math.max(0,Math.min(1,(t-from)/(to-from)));
  return u*u*(3-2*u);
}
const arc = (t,a=0,b=1) => sin(PI*ease(t,a,b));
function oval(c,x,y,rx,ry,color,tilt=0) {
  c.fillStyle=color;
  c.beginPath();
  c.ellipse(x,y,rx,ry,tilt,0,PI*2);
  c.fill();
}
function ink(c,text,x,y,size=18) {
  c.fillStyle='#463127';
  c.font='bold '+size+'px "StorySerif","Noto Serif CJK KR",serif';
  c.textAlign='center';
  c.fillText(text,x,y);
}
function seed(c,x,y,roll) {
  c.save();
  c.translate(x,y);
  c.rotate(roll);
  c.beginPath();
  c.moveTo(0,-17);
  c.bezierCurveTo(10,-6,13,14,0,15);
  c.bezierCurveTo(-12,14,-11,-6,0,-17);
  c.fillStyle='#fff2c4';
  c.fill();
  c.strokeStyle='#96623d';
  c.lineWidth=1.8;
  c.stroke();
  oval(c,-.5,2,4,10,'#e4c176');
  oval(c,-2,1,2,8,'#fff4c5');
  c.restore();
}
function greeting(s,x,y,width,angle) {
  s.prop('sheet',x,y,width,angle);
  const c=s.c;
  c.save();
  c.translate(x,y);
  c.rotate(angle);
  c.scale(width/160,width/160);
  c.fillStyle='#ffedbe';
  c.fillRect(-69,-84,138,37);
  ink(c,'선생님께',0,-55,26);
  c.restore();
}
function delivery(s,t) {
  const pass=ease(t,.14,.77), lift=arc(t,.05,.74);
  const x=557+149*pass, y=317-40*lift;
  s.actor('young',430,580,455,1,{
    mood:'smile',lean:.06+.17*lift,nod:.07*sin(PI*2*t),
    left:[mix(x-48,491,ease(t,.44,.95)),mix(y+25,421,ease(t,.44,.95))],
    right:[mix(x-74,448,ease(t,.31,.89)),mix(y+4,437,ease(t,.31,.89))]
  });
  s.actor('eun',843,580,500,-1,{
    mood:'smile',lean:.18*lift,nod:.14*pass,look:pass,
    left:[mix(764,x+13,ease(t,.09,.38)),mix(392,y+21,ease(t,.12,.38))],
    right:[mix(830,x+76,ease(t,.1,.37)),mix(420,y,ease(t,.13,.42))]
  });
  s.prop('envelope',x,y,156,.13-.27*pass);
}
function spill(s,t) {
  const shake=sin(t*33)*(1-ease(t,.5,.73));
  const x=581+17*shake,y=242+7*shake;
  s.actor('eun',735,580,500,-1,{
    lean:.23,look:1,nod:.22,mood:'surprise',
    right:[x+63,y-21],left:[x-34,y-23]
  });
  s.table(636,420,810);
  for(let i=0;i<2;i++) {
    const u=ease(t,.03+.12*i,.52+.1*i);
    if(!u) continue;
    const px=mix(576,493+i*155,u),py=mix(251,434,u);
    oval(s.c,px,450,70*u,14*u,'#3b1b1354');
    const w=122*u;
    s.c.save();
    s.c.translate(px,py);
    s.c.scale(1,1-.65*u);
    s.prop('sheet',0,0,w,(i?1:-1)*.25*u);
    s.c.restore();
  }
  for(let i=0;i<3;i++) {
    const delay=.16+i*.075;
    if(t<delay) continue;
    const u=ease(t,delay,delay+.55),drop=ease(t,delay,delay+.27);
    const bounce=arc(t,delay+.27,delay+.46)*48+arc(t,delay+.46,delay+.55)*14;
    const px=mix(580,554+92*i,u),py=248+207*drop*drop-bounce;
    oval(s.c,px+2,466,10,3,'#2c191a61');
    seed(s.c,px,py,10*u+i);
  }
  s.prop('envelope',x,y,168,-.22+.11*shake);
}

const village = [
  {who:'',line:'들말에 한글을 가르치러 갔던 영희가 돌아왔다.',sound:'wood',draw(s,t) {
    const u=ease(t,0,.91), x=mix(147,590,u);
    const duck=arc(t,.18,.66);
    s.camera(490+162*u,311,1.19);
    s.set('shop');
    s.actor('young',x,580,455,1,{
      stride:1-ease(t,.62,.91),lean:.05+.21*duck,mood:duck>.4?'worry':'smile',nod:.14*duck,
      right:[x+53+70*duck,336-171*duck],left:[x+113,351-19*u]
    });
    s.prop('envelope',x+131,347-18*u,132,.22*duck-.08);
    s.actor('eun',910,580,500,-1,{mood:'smile',lean:.11*ease(t,.3,.8),left:[788,292+25*sin(15*t)]});
    s.actor('baby',864,600,235,-1,{mood:'surprise',look:-1,nod:-.2});
  }},
  {who:'young',line:'길순 아주머니 편지랑 제 답장을 나란히 찍어 주세요.',sound:'paper',draw(s,t) {
    s.camera(601+67*ease(t),245,1.66+.2*t);
    s.set('shop');
    delivery(s,t);
  }},
  {who:'eun',line:'달그락, 달그락. 편지에서 무슨 소리가 나지?',sound:'roll',draw(s,t) {
    const swing=sin(4*PI*t), copy=sin(4*PI*t-.69);
    const x=687+77*swing, y=302+10*cos(4*PI*t);
    s.camera(640,333,1.135+.017*t);
    s.set('shop');
    s.actor('young',395,580,455,1,{mood:'smile',look:.84,nod:.15+.06*swing});
    s.actor('eun',800,580,500,-1,{lean:.15-.21*swing,nod:.23+.13*swing,look:1,
      left:[x-50,y-22*swing],right:[x+60,y+27*swing],mood:'focus'});
    s.prop('envelope',x,y,153,.43*swing);
    s.actor('baby',624,602,235,1,{
      lean:.39*copy,look:-1,nod:-.29,mood:'smile',
      left:[682+20*copy,459+21*copy],right:[561+19*copy,455-17*copy]});
  }},
  {who:'',line:'톡, 토도독! 편지 두 장과 호박씨 세 알이 쏟아졌다.',sound:'roll',draw(s,t) {
    s.camera(619,315+51*ease(t),1.98+.28*ease(t));
    s.set('shop'); spill(s,t);
  }},
  {who:'eun',line:'첫 줄이… 두 장 다 ‘선생님께’네?',sound:'paper',draw(s,t) {
    const u=ease(t,.1,.68);
    s.camera(566+76*u,367,2.56);
    s.set('shop');
    s.actor('eun',711,583,500,-1,{lean:.26,look:.9,nod:.25,mood:'surprise',
      left:[496,346],right:[675+114*u,350]});
    s.table(640,439,890);
    greeting(s,558,348,137,-.12);
    greeting(s,602+122*u,359-14*u,137,.23-.14*u);
    for(let i=0;i<3;i++) seed(s.c,628+i*36,469+4*sin(i*4),i*1.33);
  }},
  {who:'eun',line:'영희야, 길순 아주머니도 네 선생님이셨어?',draw(s,t) {
    const u=ease(t,.3,.78);
    s.camera(663-95*u,210,1.6+.19*u);
    s.set('shop');
    s.actor('eun',824,580,500,-1,{mood:'surprise',nod:.23-.35*u,look:1-1.2*u,
      left:[638,321],right:[760,331]});
    greeting(s,683,334,111,-.12);
    s.actor('young',438,580,455,1,{mood:'smile',lean:.12*u,nod:.18*arc(t,.12,.61),look:.3*u,
      right:[471+84*u,395-156*u],pose:'point'});
    oval(s.c,471+84*u,395-156*u,4,3,'#aa602b');
  }}
];

// A three-year-old's pronunciation, caught on paper. Keep both possibilities open.
function squash(s,t) {
  const u=ease(t,.1,.47), struggle=arc(t,.45,.87);
  const x=511+39*u, y=428-8*struggle;
  s.actor('baby',408+34*u,580,300,1,{mood:struggle>.34?'focus':'smile',
    lean:.02+.23*u-.12*struggle,nod:.19-.12*struggle,
    left:[485+64*u,448-10*u],right:[435+54*u,480-56*u-10*struggle]});
  oval(s.c,x,486,75,12,'#45242070');
  s.prop('pumpkin',x,y,174,.15*struggle*sin(39*t));
}
function pencil(s,x,y,a) {
  s.prop('pencil',x-14*cos(a),y-14*sin(a),119,a);
}
function bookPair(s,t) {
  // Printed copy on the right, the little girl's journal on the left.
  const u=ease(t,.03,.61);
  const c=s.c;
  for(let i=0;i<2;i++) {
    const x=i?550+235*u:499, y=i?390-73*u:311;
    const a=i ? .17-.12*u : -.08;
    s.prop('book',x,y,266,a);
    c.save();
    c.translate(x,y);
    c.rotate(a);
    c.fillStyle='#fff0c9';
    c.fillRect(-118,-57,105,114);
    c.fillRect(12,-56,104,113);
    ink(c,i?'씨앗책':'말수첩',-68,-15,21);
    ink(c,'바테',61,-3,29);
    ink(c,'가자',61,31,26);
    if(i) {
      for(let j=0;j<6;j++)oval(c,-66+10*cos(j*PI/3),20+10*sin(j*PI/3),12,6,'#df992e',j*PI/3);
      oval(c,-66,20,6,6,'#915325');
    } else {
      c.fillStyle='#9c3328';c.fillRect(-5,-82,5,182);
    }
    c.restore();
  }
}
const spelling = [
  {who:'baby',line:'엄마, 엄마! 우리 바테 가자!',sound:'wood',draw(s,t) {
    const u=ease(t,0,.55), point=ease(t,.44,.73);
    s.camera(509+106*u,321,1.2+.03*u);
    s.set('room');
    s.actor('eun',847,580,500,-1,{mood:'smile',look:.9,nod:.15+.1*point,
      right:[803,380+20*sin(8*t)]});
    const x=211+251*u;
    s.actor('baby',x,580,300,1,{stride:1-point,nod:-.37,mood:'smile',look:-1,pose:'point',
      right:[x+37+51*point,451-156*point+10*sin(15*t)]});
    s.table(679,476,518);
    s.prop('pumpkin',577,432,174);
    s.prop('note',822,480,73,-1.18);
  }},
  {who:'',line:'다정이 두 팔로 안아 봐도 호박은 꼼짝하지 않았다.',sound:'roll',draw(s,t) {
    s.camera(491,390,2.42+.43*ease(t));
    s.set('room');s.table(679,476,518);squash(s,t);
  }},
  {who:'eun',line:'그렇게 무거워? 잠깐만, 엄마가 적어 둘게.',sound:'thread',draw(s,t) {
    const u=ease(t,.17,.59);
    const x=725+17*u+16*sin(22*t)*u, y=313+39*u+6*sin(43*t);
    s.camera(728,241,1.57+.18*ease(t));
    s.set('room');
    s.actor('eun',812,580,500,-1,{mood:'smile',nod:.07+.22*u,lean:.02+.21*u,look:1,
      left:[620,360],right:[x,y]});
    s.table(679,476,518);
    squash(s,1);
    s.prop('book',662,379,138,-.15);
    pencil(s,x,y,2.55+.12*sin(27*t));
  }},
  {who:'',line:'조선어학회가 한글 맞춤법 통일안을 발표했다.',sound:'paper',draw(s,t) {
    const u=ease(t,.1,.74);
    s.camera(697,235,1.63+.18*u);
    s.set('shop','dusk');
    s.actor('eun',825,580,500,-1,{look:1,mood:u>.5?'surprise':'focus',right:[745,419-110*u],left:[597,440-111*u],lean:.17-.13*u,nod:.34-.15*u});
    s.prop('paper',654,422-95*u,219,-.13+.12*u);
    s.table(640,448);s.prop('book',692,467,143,.07);
    s.prop('lamp',408,353,105);
  }},
  {who:'',line:'딸의 말수첩에도, 씨앗책에도 ‘바테 가자’.',sound:'press',draw(s,t) {
    s.camera(596+43*ease(t),317,1.94+.12*ease(t));
    s.set('shop','dusk'); s.table(640,130,1130);
    bookPair(s,t);
  }},
  {who:'eun',line:'‘바테’를 ‘밭에’로… 잠깐, 두 권 다 고쳐도 될까?',draw(s,t) {
    const u=ease(t,.29,.67), p=arc(t,.6,.99);
    const x=704+14*sin(23*t)*(1-u),y=374-118*u;
    s.camera(722,241-44*u,1.8+.27*u);
    s.set('shop','dusk');
    s.actor('eun',789,580,500,-1,{mood:u>.24?'worry':'focus',look:1-.88*u,
      nod:.24-.36*u+.08*p,lean:.19-.23*u,right:[x,y],left:[624,408]});
    s.table(640,432);
    s.prop('lamp',397,350,101);
    s.prop('note',582,413,113,.16);s.prop('book',776,420,158,.08);
    pencil(s,x,y,mix(2.51,4.39,u)+.07*p);
  }}
];

// The children compare two close details of fabric. Keep the figures out of
// the frame and leave the missing detail for the cards to identify.
function photograph(s,x,y,angle,news) {
  const c=s.c;
  if(news) s.prop('paper',x,y,195,angle);
  c.save();c.translate(x,y);c.rotate(angle);
  if(news) { c.translate(-17,8); c.scale(.74,.74); }
  c.fillStyle='#452e23';c.fillRect(-76,-62,152,124);
  c.fillStyle='#fff1d4';c.fillRect(-74,-60,148,120);
  c.fillStyle='#4b4b49';c.fillRect(-68,-54,136,108);
  c.fillStyle='#dedbcb';c.beginPath();
  c.moveTo(-68,54);c.lineTo(-68,-34);c.lineTo(-23,-54);
  c.quadraticCurveTo(-8,-12,14,-11);
  c.lineTo(30,-54);c.lineTo(50,-54);
  c.quadraticCurveTo(34,-17,68,9);c.lineTo(68,54);c.fill();
  c.strokeStyle='#6f6a61';c.lineWidth=4;c.beginPath();
  c.moveTo(-33,-49);c.quadraticCurveTo(-24,-7,14,-3);
  c.quadraticCurveTo(26,-5,37,-49);c.stroke();
  c.strokeStyle='#988c79';c.lineWidth=1;c.beginPath();
  c.moveTo(-60,50);c.lineTo(-39,18);c.lineTo(-52,48);
  c.moveTo(46,51);c.lineTo(40,33);c.stroke();
  if(!news) oval(c,10,24,13,12,'#565654');
  for(let i=0;i<640;i++) {
    c.fillStyle=i%3?'#483d3424':'#fff6df36';
    c.fillRect(66*cos(i*375.5),52*sin(i*57.7),1,1);
  }
  c.restore();
}
function papers(s) {
  s.table(640,441,935);
  photograph(s,571,413,-.12,true);
  photograph(s,781,411,.14,false);
  s.prop('ink',935,433,54);
  s.prop('lamp',314,370,98);
}
function inspect(s,t) {
  const down=ease(t,.08,.69);
  const x=505+38*down, y=341+109*down;
  s.actor('eun',846,580,500,-1,{mood:'focus',nod:.26,look:1,lean:.32,left:[668,402]});
  s.actor('da6',459,580,384,1,{lean:.13+.19*down,look:1,nod:.09+.18*down,
    mood:down>.83?'surprise':'focus',right:[x-43,y+40],left:[601,419]});
  papers(s);
  s.prop('glass',x,y,114);
}
const runner = [
  {who:'',line:'손기정 선수가 올림픽 마라톤에서 우승한 뒤였다.',sound:'wind',draw(s,t) {
    const x=145+920*t;
    s.camera(x+146,356,1.58);
    s.set('alley','summer');
    s.actor('da6',x,575,384,1,{stride:1,lean:.19,mood:'smile',walk:t*PI*11});
  }},
  {who:'da6',line:'엄마! 나 오늘은… 내가 이겼어?',sound:'wood',draw(s,t) {
    const u=1-(1-Math.min(t/.77,1))**2, hug=ease(t,.48,.79),x=102+592*u;
    s.camera(484+189*u,323-29*u,1.09+.32*u);
    s.set('shop');
    s.actor('da6',x,579,384,1,{mood:'smile',stride:1-hug,nod:-.31*hug,look:-hug,
      lean:.15-.22*hug,left:[x+80+33*hug,384-64*hug],right:[x+42+54*hug,399-62*hug]});
    s.actor('eun',812,580,500,-1,{lean:.13+.17*hug,mood:'smile',look:.85,nod:.21,
      right:[733-53*hug,342+32*hug],left:[634+51*hug,357+15*hug]});
  }},
  {who:'eun',line:'아이고, 숨부터 돌려. 누구랑 달렸는데?',draw(s,t) {
    const u=arc(t,.08,.83);
    s.camera(725,221,1.96+.05*t);s.set('shop');
    s.actor('eun',846,580,500,-1,{lean:.32-.08*u,mood:'smile',look:.82,nod:.24+.08*u,
      left:[656,337],right:[715-25*u,336-18*u]});
    s.actor('da6',631,579,384,1,{lean:.09+.06*sin(18*t),mood:'focus',nod:.13-.33*t,look:-.7});
  }},
  {who:'da6',line:'아까의 나! 엄마, 선수는 무슨 신발을 신었을까?',draw(s,t) {
    const u=arc(t,0,.5);
    s.camera(537+111*t,269-58*t,2.48-.85*t);s.set('shop');
    s.actor('eun',891,580,500,-1,{lean:.05+.17*t,mood:'smile',look:.75,nod:.2});
    s.actor('da6',593,579-17*u,384,1,{mood:'smile',look:-1,lean:.06*u,nod:-.24-.14*u,
      right:[633+52*u,361-53*u],pose:'point'});
  }},
  {who:'',line:'저녁에 둘은 사진관 사진과 신문 사진을 나란히 놓았다.',sound:'paper',draw(s,t) {
    const u=ease(t,.08,.68);
    s.camera(641,281+6*u,1.33+.11*u);s.set('shop','night');
    s.actor('da6',455,580,384,1,{look:1,mood:'focus',lean:.14*u,right:[487,396]});
    s.actor('eun',846,580,500,-1,{look:1,nod:.28,lean:.1+.14*u,
      right:[814,298+96*u],left:[682,304+81*u]});
    s.table(640,441,935);
    photograph(s,571,413,-.12,true);
    photograph(s,769+12*u,306+105*u,.02+.12*u,false);
    s.prop('ink',935,433,54);s.prop('lamp',314,370,98);s.prop('glass',522,357,114);
  }},
  {who:'da6',line:'신발은 안 보이고… 어? 여기 뭐가 있었는데.',sound:'thread',draw(s,t) {
    s.camera(617-14*t,283+9*t,1.44+.07*ease(t));s.set('shop','night');inspect(s,t);
  }},
  {who:'da6',line:'엄마, 내 손에 묻은 잉크 좀 봐. 내가 지웠나 봐!',draw(s,t) {
    const u=ease(t,.04,.54), v=ease(t,.42,.88);
    s.camera(539,325-54*u,2.5+.04*u);s.set('shop','night');
    const x=550+34*u-8*v,y=430-140*u;
    s.actor('da6',459,580,384,1,{mood:'worry',nod:.21-.36*u,lean:.23-.25*u,look:1-.81*u,
      pose:'point',right:[x,y],left:[600,423]});
    papers(s);
    s.prop('glass',609,441,114,.23);
    oval(s.c,x-4,y,6,4,'#183458',-.39);
    oval(s.c,x-11,y+1,2,3,'#193c68');
  }}
];

// An overhead cut changes scale. The buttons stay fixed in the map's space
// until the gust lifts its western edge and sends both rolling seawards.
function button(c,x,y,red,roll=0,size=1) {
  c.save();
  c.translate(x,y);c.rotate(roll);c.scale(size,size);
  oval(c,2,3,19,19,'#4b2621');
  oval(c,0,0,19,19,red?'#892c1d':'#174460');
  oval(c,-1,-1,17,17,red?'#e1603d':'#3895ac');
  oval(c,-1,-1,13,13,red?'#ae3328':'#226c8f');
  oval(c,-3,-15,6,1.5,'#ffe6a8',-.19);
  for(let n=0;n<4;n++) oval(c,n%2?4:-5,n<2?-5:4,2.3,2.3,'#261c21');
  c.restore();
}
function overhead(s,t) {
  const lift=arc(t,.03,.63), u=ease(t,.19,.82), v=ease(t,.27,.92);
  const c=s.c;
  s.table(640,84,1160);
  c.fillStyle='#71361f';c.fillRect(92,148,1096,420);
  for(let i=0;i<8;i++) {
    c.fillStyle=i%2?'#b46836':'#9a512c';c.fillRect(92,149+52*i,1096,49);
  }
  s.prop('note',288,292,109,.11);
  s.prop('pencil',323,405,113,-.54);
  c.save();
  c.translate(640,320-41*lift);
  c.rotate(.155*lift);
  c.scale(1-.03*lift,1-.12*lift);
  c.fillStyle='#311b1760';c.fillRect(-270, -174+35*lift,555,375);
  s.prop('map',0,0,560);
  const bounce=arc(t,.48,.67)*14;
  button(c,127+74*v, -13+134*v-bounce,false,12*v);
  button(c,-119+216*u,45+76*u-57*sin(PI*u)-bounce,true,14*u);
  c.restore();
  if(t<.57) {
    for(let i=0;i<4;i++) {
      const j=ease(t,i*.057,.37+i*.057);
      const x=56+1139*j, y=160+cos(j*9+i)*54+i*73;
      c.strokeStyle='#fff2cb87';c.lineWidth=3;
      c.beginPath();c.moveTo(x-157,y);
      c.quadraticCurveTo(x-85,y-38,x,y+19); c.stroke();
    }
  }
}
function search(s,t) {
  const reach=ease(t,0,.52),u=ease(t,.47,.94);
  s.actor('eun',896,580,500,-1,{mood:'focus',nod:.19,lean:.23,look:.95,left:[746,389]});
  s.actor('da10',437+22*reach,582,420,1,{mood:'focus',lean:.13+.21*reach-.23*u,
    nod:.22-.43*u,look:1-1.5*u,right:[529+82*reach-41*u,377+57*reach-137*u],left:[603,420]});
  s.table(640,434,936);
  s.c.save();
  s.c.translate(650,456);
  s.c.scale(1,.26);s.prop('map',0,0,499);s.c.restore();
  button(s.c,611-41*u,442-148*u,false,.33*u,.79);
  button(s.c,713,453,true,1.2,.78);
  s.prop('note',903,445,82,-1.24);
}
const chongqing = [
  {who:'',line:'오랜만에 인쇄소에 들른 손님이 목소리를 낮췄다.',sound:'wood',draw(s,t) {
    const u=ease(t,.06,.69);
    s.camera(672,274,1.12+.3*u);s.set('shop','dusk');
    s.actor('father',189+253*u,580,510,1,{stride:1-ease(t,.46,.69),lean:.14*u,mood:'focus',
      right:[254+253*u,403-156*u]});
    s.actor('eun',921,580,500,-1,{mood:'focus',lean:.12*u,nod:.04*u});
    s.actor('da10',753,586,420,-1,{mood:'surprise',lean:.11*u,nod:-.14*u,look:-.61,
      right:[706,392-27*u]});
    s.prop('note',685,396-31*u,93,.27);
  }},
  {who:'father',label:'손님',line:'지난 9월 17일에 한국광복군이 생겼단다.',draw(s,t) {
    const u=ease(t,.14,.66);
    s.camera(555+48*u,202,2.01+.14*u);s.set('shop','dusk');
    s.actor('father',442,580,510,1,{lean:.14+.16*u,mood:'focus',look:.48,nod:.1,
      right:[507+81*u,247-28*u],left:[560,366]});
    s.actor('da10',753,586,420,-1,{mood:'surprise',lean:.11+.09*u,nod:-.14-.12*u,look:-.77,
      right:[706,365]});s.prop('note',685,365,93,.27);
  }},
  {who:'',line:'다정은 손님의 말을 적고, 지도에 놓을 단추를 골랐다.',sound:'press',draw(s,t) {
    const u=ease(t,.45,.83), x=580+18*sin(24*t)*(1-u)+49*u;
    s.camera(569+57*u,302,1.66+.07*u);
    s.set('shop','dusk');
    s.actor('da10',448,582,420,1,{mood:'focus',nod:.22,lean:.28,look:1,
      left:[651,401],right:[x,386+7*sin(41*t)+32*u]});
    s.table(640,434,936);
    s.prop('book',635,431,164,-.07);
    pencil(s,x,386+7*sin(41*t)+32*u,.82+.32*u);
    button(s.c,758,459,false,.1,.86);button(s.c,811,450,true,.32,.86);
  }},
  {who:'da10',line:'우리 집은 파랑, 광복군이 처음 생긴 곳은 빨강!',sound:'paper',draw(s,t) {
    const u=ease(t,.04,.52),v=ease(t,.48,.92);
    s.camera(585+47*u,298,1.78+.13*u);s.set('shop','dusk');
    const x=549+17*u,y=396-102*u;
    s.actor('da10',498,582,420,1,{mood:'smile',look:-.13,nod:-.12,
      left:[627,391-108*v],right:[x,y]});
    s.table(640,430);
    s.c.save();s.c.translate(652,450);s.c.scale(1,.29);s.prop('map',0,0,498);s.c.restore();
    button(s.c,x+4,y-8,false,-.5*u,.94);
    button(s.c,633,380-108*v,true,.42*v,.95);
  }},
  {who:'',line:'덜컹! 창이 열리자 단추들이 바다로 굴러갔다.',sound:'wind',draw(s,t) {
    const u=ease(t,.25,.86);
    s.camera(639+127*u,312+74*u,1.37+.8*u);
    s.set('shop','dusk');overhead(s,t);
  }},
  {who:'da10',line:'파란 단추는 내가 놓을게. 엄마는 빨간 단추 맡아 줘!',sound:'roll',draw(s,t) {
    s.camera(611+45*t,289,1.39+.09*t);s.set('shop','dusk');search(s,t);
  }},
  {who:'eun',line:'어느 도시였지? 한국광복군을 누가 세웠더라?',draw(s,t) {
    const u=ease(t,.08,.55),v=ease(t,.51,.83);
    s.camera(738+45*u,251-60*u,1.59+.61*ease(t));
    s.set('shop','dusk');
    const x=714+99*u,y=442-185*u;
    s.actor('eun',896,580,500,-1,{mood:'focus',nod:.27-.17*u,lean:.29-.26*u,look:1-.5*v,
      right:[x,y],left:[729,403]});
    s.table(640,434,936);
    s.c.save();s.c.translate(650,456);s.c.scale(1,.26);s.prop('map',0,0,499);s.c.restore();
    button(s.c,x-4,y-10,true,.21-u,.94);
    s.prop('note',903,445,82,-1.24);
  }}
];

export const middleFilms = { village, spelling, runner, chongqing };
