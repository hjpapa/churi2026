// 1905–1919. The folded paper passes from the shopkeeper's hands to the
// child's. Later the same shop counter separates the two conflicting dates.
const { sin, cos, PI } = Math;
function ease(t, a=0, b=1) {
  const p = Math.max(0,Math.min(1,(t-a)/(b-a)));
  return p*p*(3-2*p);
}
function leaf(c, t, i) {
  const u = (t + i*.187) % 1;
  c.save();
  c.translate(415*i%1170 - 170*u + 64*sin(i+9*u), 720*u-60);
  c.rotate(8*u+i);
  c.scale(1,.32+.68*Math.abs(cos(u*13)));
  c.fillStyle = ['#cc542a','#f19c26','#b83410'][i%3];
  c.beginPath(); c.moveTo(0,0);
  c.quadraticCurveTo(-20,-2,-28,-19);
  c.quadraticCurveTo(-10,-23,0,0);
  c.fill(); c.restore();
}
function breeze(c,t) { for(let i=1;i<=8;i++) leaf(c,t,i); }
function tray(s) {
  s.table(640,425,1030);
  s.prop('thread',970,415,72);
  s.prop('ink',314,421,64);
  s.prop('note',397,443,77,1.43);
}

// The cart follows the boy's arm over the cobbles, then comes to rest.
function delivery(s,t) {
  const u = Math.min(1,t/.85);
  const x = 130 + 699 * (1.58*u-.58*u*u);
  const run = 1-ease(t,.59,.86);
  const jolt = run*4*sin(t*48);
  const hand = [x-101,414+jolt];
  s.camera(535+190*ease(t),321,1.09+.13*ease(t));
  s.set('alley');
  s.prop('cart',hand[0]-180,hand[1]+60,390,-.28+jolt*.002,x/67);
  s.actor('boy',x,570,377,1,{right:hand,lean:.16*run+.09,mood:'worry',stride:run,look:-.72,nod:-.17});
  for (let i=0;i<5;i++) {
    const p=(i*.21+t*4)%1;
    s.c.fillStyle='rgba(255,227,166,'+.55*run*(1-p)+')';
    s.c.beginPath();s.c.ellipse(x-35-156*p,567-19*p-i*3,9+p*24,4+p*8,0,0,2*PI);s.c.fill();
  }
  breeze(s.c,t);
}
function doorway(s,t,ask) {
  const u=ask?1:ease(t,.03,.6), h=ask?ease(t,.18,.63):0;
  s.camera(ask?524:721,249,ask?1.78+.31*t:1.26+.14*t);
  s.set('alley');
  s.prop('cart',163,476,390,-.28);
  s.actor('okbun',1025-246*u,570,485,-1,{stride:1-u,lean:.13*u,
    left:[902-276*u,311+14*sin(8*t)], mood:ask?'worry':'surprise',look:.68,nod:.13+u*.05});
  s.actor('boy',434,567,384,1,{right:[441+105*h,345-34*h],left:[343,416],
    lean:.18-.14*u+.023*sin(12*t),nod:-.19+h*.1,mood:'worry',look:-.75});
  breeze(s.c,t*.74);
}
function passing(s, t, question=false) {
  const pass=question?1:ease(t,.13,.72), turn=question?ease(t,.1,.56):0;
  const x=724-122*pass+12*turn, y=371-37*sin(PI*pass)+7*turn;
  s.camera(question?532:658,question?235:282,question?1.78+.18*turn:1.36+.18*t);
  s.set('shop');
  s.actor('boy',408,579,397,1,{mood:question?'worry':'smile',lean:.15-.09*turn,
    nod:.19-.39*turn,look:.95-turn*1.9,left:[x+9-125*(1-pass),y-17],right:[x-105-145*(1-pass),y+9]});
  s.actor('okbun',843,579,502,-1,{mood:question?'surprise':'smile',lean:.06+.19*sin(PI*pass),look:.95-.67*turn,
    nod:.13-.11*turn,right:[x+110+112*turn,y-24+44*turn],left:[x+47+108*turn,y+5]});
  tray(s);
  s.prop('paper',x,y,223,.09-.19*pass+.12*turn);
}
function heldBreath(s,t) {
  const u=ease(t,0,.36),pause=ease(t,.33,.69);
  const x=640+94*u,y=406-119*u;
  s.camera(680,319-117*pause,2.19-.47*pause);
  s.set('shop');
  s.actor('father',577,574,491,1,{mood:t<.31?'focus':'surprise',lean:.21-.19*pause,
    nod:.33-.42*pause,look:1-1.38*pause,right:[x,y]});
  tray(s);
  for(let i=0;i<13;i++) s.prop('type',429+i*30,442+(i%2)*4,24);
  s.prop('type',x+11,y-5,31,-.38*u);
}
function rumor(s,t,reply=false) {
  const u=reply?1:ease(t,.22,.64), v=reply?ease(t,.02,.56):0;
  s.camera(reply?686:513,258,reply?1.6-.3*v:1.85+.08*t);
  s.set('shop');
  s.actor('boy',407+23*v,579,397,1,{mood:'worry',lean:.05+.1*u,nod:-.16+.2*v,
    look:-.64+v*1.5,right:[512+13*v,384],left:[530,329]});
  s.actor('okbun',833,579,502,-1,{mood:reply?'focus':'worry',lean:.07+.26*v,look:.42+.47*v,
    nod:.12+.14*v,right:[838-214*v,349+9*v],pose:reply?'point':undefined});
  tray(s);
  s.prop('paper',584,380,206,.09);
}

function counter(s,t,press=false) {
  const u=press?1:ease(t,.15,.74),tug=press?ease(t,.11,.52):0;
  s.camera(651,298,press?1.54+.23*t:1.24+.16*t);s.set('room','night');
  s.actor('father',857-55*u,582,492,-1,{mood:'worry',look:.76,nod:.14,lean:.18+.07*tug,
    right:[753-104*u-21*tug,345+42*u-69*tug],left:[748,403]});
  s.actor('okbun',455,581,472,1,{mood:press?'surprise':'focus',lean:.24,nod:.24-.28*tug,
    look:.88-1.16*tug,right:[602,348-17*tug],left:[562,390]});
  s.table(640,421,985);
  s.prop('lamp',299,371,86);
  s.prop('book',624,431,210);
  s.prop('pencil',615,339-19*tug,134,-1.11+1.32*u-.23*tug);
}
function dates(s,t,erase) {
  const c=s.c;
  s.camera(640,342,1.63+.19*ease(t));s.set('room','night');
  s.table(640,232,1310);
  c.fillStyle='#7e462b';c.fillRect(0,309,1280,340);
  s.prop('blankBook',640,344,571);
  for (const [i,date] of ['8월 22일','8월 29일'].entries()) {
    c.save();c.translate(502+i*274,327);c.rotate(i?.041:-.04);
    c.fillStyle='#492821';c.font='700 39px "Noto Serif CJK KR","Noto Serif CJK JP",serif';c.textAlign='center';
    c.fillText(date,0,0,206);c.restore();
  }
  const u=ease(t,.15,.87);
  s.prop('pencil',erase?766-164*u:426+246*u,429-48*u,232,erase?PI-.49:-.44);
}

function rain(s,t) {
  const c=s.c;
  for(let i=0;i<76;i++) {
    const y=(i*97+1460*t)%700-40;
    const x=i*311%1460-y*.28;
    c.beginPath(); c.moveTo(x,y);c.lineTo(x-6,y+23);
    c.strokeStyle='#e7f7ff68';c.lineWidth=1.7;c.stroke();
  }
}
function cries(s,t) {
  s.camera(622,320,1.12+.16*t);s.set('street','rain');
  for(const [i,id] of ['young','father','boram','mak','sunju'].entries()){
    const a=ease(t,i*.07,.5+i*.07);
    const x=82+i*223+115*t;
    const y=513+56*(i%2);
    s.actor(id,x,y,386+32*(i%2),1,{stride:.46,talk:a*(.68+.25*cos(25*t)),mood:'focus',nod:-.17,
      right:[x+80,y-220-a*167],left:[x+136,y-284-113*a]});
  }
  rain(s,t);
}
function doorstep(s,t,second=false) {
  const u=second?1:ease(t,.01,.8);
  s.camera(second?743:605,second?277:337,second?1.54:1.14+.16*t);
  s.set('shop','rain');
  s.actor('eun12',465,581,403,1,{mood:'worry',look:.18+.82*(1-u),lean:.14-.09*u,nod:.14-.21*u,
    right:[510,365-48*u]});
  s.actor('mak',1130-301*u,580,471,-1,{stride:second?0:1-ease(t,.5,.86),mood:'focus',
    left:[991-308*u,345],right:[1060-301*u,384],lean:.16,nod:.21-.09*u,look:.6});
  s.table(640,426,930);
  s.prop('basket',981-274*u,377,184,.02*sin(t*16));
  s.prop('shoe',584,425,131);
}
function proof(s,t,scene) {
  const u=ease(t,.15,.68),show=scene>=2?1:u;
  const paperX=564+61*show;
  s.camera(scene===0?770:620,scene===0?307:277,scene===3?1.88:1.39+.16*t);s.set('shop','dusk');
  s.actor('mak',839,580,484,-1,{mood:scene===2?'worry':'calm',lean:.18,look:.89,nod:.19,
    right:scene===0?[733,367-114*u]:[765-87*show,351-21*show],left:[715,379]});
  s.actor('eun12',421,576,412,1,{mood:scene>=2?'sad':'smile',lean:.16,look:.97,nod:.27-(scene===3?.37*u:0),
    right:[498+43*show,401-38*show],left:[559,352]});
  s.table(640,424,956);
  s.prop('thread',327,409,78);
  s.prop('shoe',scene===0?684:792,scene===0?356:412,139,.03);
  if(scene===0) {
    const c=s.c;c.beginPath();c.moveTo(680,335);
    c.quadraticCurveTo(607+136*u,285+105*(1-u),730,362-115*u);
    c.strokeStyle='#a22f21';c.lineWidth=3;c.stroke();
  } else {
    s.prop('sheet',paperX,375-48*show,163,.2-.29*show);
    if(scene>=2) {
      const c=s.c;c.save();c.translate(paperX,327);c.rotate(-.09);
      c.fillStyle='#f6e2b3';c.fillRect(-79,-82,156,38);
      c.fillStyle='#8f2d22';c.font='bold 17px "Noto Serif CJK KR","Noto Serif CJK JP",serif';c.textAlign='center';c.fillText('찍지 말아 주렴',0,-55);
      c.strokeStyle='#b02e20';c.lineWidth=3;c.beginPath();c.moveTo(-56,-47);c.lineTo(-56+114*ease(t,0,.45),-47);c.stroke();c.restore();
    }
  }
}

export const earlyFilms = {
  'treaty-rumor': [
    {who:'boy',line:'아주머니! 신문 한 장만 빌려 주세요!', sound:'roll', draw:delivery},
    {who:'okbun',line:'너, 아침에 수레 가득 싣고 갔잖니?',sound:'wood',draw:(s,t)=>doorway(s,t,false)},
    {who:'boy',line:'다 팔았어요. 할머니께 읽어 드릴 한 장까지요.',draw:(s,t)=>doorway(s,t,true)},
    {who:'okbun',line:'자, 오늘 나온 황성신문이란다.',sound:'paper',draw:(s,t)=>passing(s,t)},
    {who:'',line:'사흘 전, 일본은 대한제국에 을사늑약을 강요했다.',draw(s,t){
      s.camera(635,315,1.71+.33*ease(t));s.set('shop');
      s.prop('paper',640,354,513,-.05);
      const c=s.c;c.translate(640,274);c.rotate(-.05);
      c.fillStyle='#f8e3b9';c.fillRect(-236,-60,470,65);
      c.fillStyle='#412925';c.font='bold 44px "Noto Serif CJK KR","Noto Serif CJK JP",serif';
      c.textAlign='center';c.fillText('皇 城 新 聞',0,-13);
      c.fillStyle='#7d311e';c.fillRect(93,19,57,202);
      c.fillStyle='#fff2d1';c.font='bold 22px "Noto Serif CJK KR","Noto Serif CJK JP",serif';
      Array.from('是日也放聲大哭').forEach((ch,i)=>c.fillText(ch,121,45+i*27));
    }},
    {who:'boy',line:'아주머니, 그럼 우리 황제도 좋다고 하셨대요?',draw:(s,t)=>passing(s,t,true)},
    {who:'',line:'뒷방에서 활자를 고르던 손이 뚝 멎었다.',sound:'press',draw:heldBreath},
    {who:'boy',line:'쌀가게 앞에선 다들 찬성했다고 하던데요.',draw:(s,t)=>rumor(s,t)},
    {who:'okbun',line:'다들? 그럼 우리, ‘모두’부터 살펴볼까?',sound:'paper',draw:(s,t)=>rumor(s,t,true)}
  ],
  'annex-dates': [
    {who:'',line:'다섯 해 뒤, 쌀가게 앞에 사람들이 모였다.',sound:'wind',draw(s,t){
      s.camera(658,277,1.1+.26*t);s.set('street');
      s.actor('father',680,547,465,-1,{look:.87,nod:.18,lean:.08,right:[561,319],mood:'sad'});
      s.prop('paper',554,324,184,.05);
      s.actor('mak',218+198*ease(t),594,434,1,{mood:'worry',stride:1-ease(t),look:.31});
      s.actor('okbun',1099-237*ease(t),601,481,-1,{mood:'surprise',stride:1-ease(t)});
    }},
    {who:'',line:'일본이 대한제국을 강제로 합쳤다는 소식이었다.',draw(s,t){
      s.camera(610,195,1.75+.25*t);s.set('street');
      s.actor('father',665,559,485,-1,{mood:'sad',nod:.14+.29*ease(t),right:[524,298+91*ease(t)]});
      s.prop('paper',529,336+91*ease(t),212,-.17*ease(t));
    }},
    {who:'okbun',line:'여보, 당신은 8월 22일이라고 적었네요?',sound:'paper',draw:(s,t)=>counter(s,t)},
    {who:'okbun',line:'난 29일에 들었는데… 하나를 지워야겠어요.',sound:'wood',draw:(s,t)=>dates(s,t,true)},
    {who:'father',line:'잠깐만. 둘 다 맞을지도 몰라.',draw:(s,t)=>counter(s,t,true)},
    {who:'',line:'같은 사건에 날짜가 둘이라니. 무엇이 달랐을까?',draw:(s,t)=>dates(s,t,false)}
  ],
  'march-door': [
    {who:'eun12',line:'손바닥에 꾹 누르면 거꾸로 된 글자가 바로 보여.',sound:'press',draw(s,t){
      const u=ease(t,.1,.49)-ease(t,.54,.89);
      s.camera(583,248,1.74+.26*t);s.set('shop');
      s.actor('eun12',509,560,440,1,{mood:'smile',look:1,lean:.14,nod:.25,right:[642,320],left:[652,215+78*u]});
      s.prop('type',650,239+68*u,42);tray(s);
    }},
    {who:'',label:'거리의 사람들',line:'대한 독립 만세! 대한 독립 만세!',sound:'wind',draw:cries},
    {who:'',line:'저녁이 되자 가게엔 젖은 종이와 작은 신발 한 짝이 남았다.',sound:'paper',draw:doorstep},
    {who:'',label:'문밖의 목소리',line:'그 집은 처음부터 문을 걸었다면서?',sound:'wood',draw(s,t){
      const u=ease(t,.09,.4);
      s.camera(554,273,1.69+.35*u);s.set('shop','rain');
      s.actor('eun12',493,573,413,1,{mood:'surprise',look:-u,nod:.34-.59*u,lean:.2-.29*u,right:[570,369-66*u]});
      s.table();s.prop('shoe',670,423,140);
    }},
    {who:'eun12',line:'아니에요! 전 그 문 바로 안에 있었어요.',draw(s,t){doorstep(s,t,true)}},
    {who:'mak',line:'그럼 잘 떠올려 봐. 언제 문을 닫았는지부터.',sound:'wind',draw(s,t){
      s.camera(730,233,1.84+.13*t);s.set('shop','rain');
      s.actor('eun12',481,581,407,1,{mood:'focus',look:-.62,nod:-.13});
      s.actor('mak',791,570,470,-1,{mood:'calm',lean:.12+.18*ease(t),nod:.21,look:.8,right:[652-104*ease(t),386-75*ease(t)]});
    }}
  ],
  'march-name': [
    {who:'mak',line:'나는 그날 문턱에서 신발 한 짝을 받았어.',sound:'thread',draw:(s,t)=>proof(s,t,0)},
    {who:'eun12',line:'아주머니 이야기를 우리 가족한테도 읽어 주고 싶어요.',sound:'paper',draw:(s,t)=>proof(s,t,1)},
    {who:'',line:'시험 삼아 찍은 종이 귀퉁이에 굵은 글씨가 생겼다.',sound:'press',draw:(s,t)=>proof(s,t,2)},
    {who:'mak',line:'은서야, 이건 찍지 말아 주렴.',draw(s,t){
      s.camera(632,287,2.89+.35*t);s.set('shop','dusk');
      s.prop('sheet',630,352,244,-.05);
      const c=s.c;c.translate(630,274);c.rotate(-.05);
      c.fillStyle='#f5dfb0';c.fillRect(-118,-47,236,79);
      c.fillStyle='#8a2e21';c.textAlign='center';c.font='bold 30px "Noto Serif CJK KR","Noto Serif CJK JP",serif';c.fillText('찍지 말아 주렴',0,0);
      c.beginPath();c.moveTo(-84,11);c.lineTo(-84+181*ease(t,.1,.83),11);c.strokeStyle='#a5301e';c.lineWidth=4;c.stroke();
    }},
    {who:'eun12',line:'신발 이야기를… 통째로 빼야 하는 걸까?',draw:(s,t)=>proof(s,t,3)}
  ]
};
