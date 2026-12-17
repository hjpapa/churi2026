// From Children's Day through the two letters from Gwangju.
const { sin, cos, PI } = Math;
function ease(t, a=0, b=1) {
  const u = Math.max(0,Math.min(1,(t-a)/(b-a)));
  return u*u*(3-2*u);
}
function ellipse(c,x,y,w,h,fill,angle=0,stroke=false) {
  c.beginPath();c.ellipse(x,y,w,h,angle,0,2*PI);
  c.fillStyle=fill;c.fill();
  if(stroke){c.lineWidth=3;c.strokeStyle='#442a25';c.stroke();}
}
function segment(c,x,y,u,v,color,width) {
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=width;c.strokeStyle=color;c.stroke();
}
function pup(c,t) {
  c.save();c.translate(235,536);
  const up=ease(t,.05,.4),turn=sin(t*22)*up;
  ellipse(c,1,18,115,12,'#42251244');
  c.beginPath();c.moveTo(-57,-10);c.quadraticCurveTo(-109,-18,-104+12*turn,-52-17*turn);
  c.strokeStyle='#6a422a';c.lineWidth=19;c.stroke();
  ellipse(c,-5,-11,78,35,'#ce8441',0,true);
  ellipse(c,14,9,58,15,'#fff0c6');
  ellipse(c,58,19,38,10,'#f9d498',0,true);
  c.translate(55, -24-31*up);
  c.rotate(.26-.43*up);
  ellipse(c,0,0,46,42,'#edaf56',0,true);
  ellipse(c,28,13,29,19,'#ffe7b9',0,true);
  ellipse(c,47,5,9,6,'#40211b');
  ellipse(c,-29,-19,16,30,'#ab5d36',.46*up,true);
  ellipse(c,16,-7,5,1+6*up,'#34201c');
  if(up>.8)ellipse(c,18,-10,1.6,1.6,'white');
  c.restore();
}
function spinner(s,x,y,angle) {
  segment(s.c,x,y+84,x,y,'#553121',7);
  segment(s.c,x-1,y+84,x-1,y,'#d39e57',3);
  s.prop('pinwheel',x,y,117,angle);
}
function plinth(c,x,u) {
  c.save();c.translate(x,575-u);
  c.fillStyle='#754021';c.strokeStyle='#44201c';c.lineWidth=3;
  for(const l of [-74,51]) {c.fillRect(l,14,23,u-14);c.strokeRect(l,14,23,u-14);}
  c.fillStyle='#b97440';c.fillRect(-89,0,178,27);c.strokeRect(-89,0,178,27);
  c.fillStyle='#ffcc7e';c.fillRect(-88,2,176,6);c.restore();
}
function friends(s,t,beat) {
  const bow=beat===0?sin(PI*ease(t,0,.95)):0;
  const raised=beat>=3?1:beat===2?ease(t,.2,.77):0;
  const x=beat===0?260+265*ease(t,0,.75):beat===2?525+105*raised:beat>2?630:525;
  const y=573-123*raised-(beat===2?60*sin(PI*raised):0);
  const shy=beat===1?ease(t,.56,.94):0;
  const ask=beat===1 && t<.56;
  const pole=x+(ask?-98:109)-shy*48;
  const top=y-239-40*shy;
  const offering=beat===4?ease(t,.07,.54):0;
  if(beat===1)s.camera(424,366,1.42+.4*ease(t));
  else if(beat===3)s.camera(763,208,1.89+.17*t);
  else if(beat===4)s.camera(539,266,1.46);
  else s.camera(627+94*t,320,beat===0?1.11:1.17);
  s.set('street');
  if(beat<=1)pup(s.c,t);
  if(beat>=2)plinth(s.c,631,123);
  if(beat===4) {
    const a=ease(t,0,.41);
    s.actor('father',156+174*a,580,482,1,{stride:1-a,mood:'smile',lean:.12,
      right:[261+156*a+46*offering,350-39*offering]});
    s.prop('book',280+155*a+58*offering,362-36*offering,146,.1);
  }
  s.actor('eun16',924,574,471,-1,{mood:'smile',lean:.05+bow*.46,nod:.12+bow*.18,look:.85-raised,
    right:[831-71*bow,371+19*bow]});
  s.actor('bok',x,y,328,ask?-1:1,{mood:ask?'surprise':beat===4?'focus':'smile',
    stride:beat===0?1-ease(t,0,.75):beat===2?sin(raised*PI):0,
    lean:.06,nod:ask?.26:-.13,look:ask?1:-.57,
    right:[pole,top+73]});
  spinner(s,pole,top,(beat===3?ease(t,.05,.95)*4:beat===0?ease(t)*3:t*.25)*PI);
}
function windowFrame(c,u) {
  const left=216-151*u;
  c.save();
  for(const i of [0,1,2,3,4,5,6,7,8,9]){
    const x=left-637+i*68;
    segment(c,x,-12,x,512,'#653723',13);
    segment(c,x+2,0,x+2,512,'#ba6d39',4);
  }
  for(let i=0;i<8;i++)segment(c,left-642,20+64*i,left,20+64*i,'#794028',10);
  segment(c,left,0,left,524,'#3a221d',31);
  segment(c,left+6,0,left+6,524,'#9b5428',9);
  segment(c,0,514,1280,514,'#44241d',49);
  segment(c,0,498,1280,498,'#ce8446',14);
  c.fillStyle='#744226';c.fillRect(0,539,1280,138);c.restore();
}
function marchers(s,t) {
  for(let i=0;i<6;i++) {
    const x=1370-((i*251+652*t)%1601);
    s.actor(['young','boy','sunju'][i%3],x,446+i%2*32,198+16*(i%2),-1,{stride:.82,mood:'focus'});
  }
}
function windowScene(s,t,n) {
  const f=n===0?ease(t,.06,.56):1;
  const take=n===2?ease(t,.09,.59):n>2?1:0;
  const pass=n===3?ease(t,.29,.78):n>3?1:0;
  s.camera(n===1?622:n===2?756:622,286,n===1?1.29+.37*t:n===2?1.62:1.13+.21*t);
  s.set('street');marchers(s,t);
  windowFrame(s.c,f);
  for (const z of [665,694]) segment(s.c,z,0,z,508,'#774125',13);
  for (const h of [54,142,230,318,406,494]) segment(s.c,666,h,1258,h,'#69412f',8);
  const a=n===1?ease(t,.03,.85):1;
  const x=598+102*a+30*sin(16*t)*(1-a)-38*take-115*pass;
  const y=84+338*a-95*take+17*pass-118*sin(PI*a);
  s.actor('eun16',422,584,503,1,{mood:n===0?'calm':'worry',look:n===3?1:.55,nod:.15,
    lean:n===0?-.15:.15*pass,
    right:n===0?[319-131*f,291]:[457+89*pass,406-72*pass]});
  s.actor('bok',842,584,406,-1,{mood:n===2?'focus':'surprise',nod:.28-.32*take+.15*pass,
    look:1-.84*take,lean:.23-.19*take,right:[739-47*take,439-132*take+57*pass]});
  if(n>0)s.prop('scrap',x,y,127,7*(1-a)-.14+.18*sin(PI*t));
}
function letter(s,t,n) {
  const u=ease(t,.15,.7);
  const arrival=n===3?u:1;
  const home=n<=1;
  s.camera(home?601:647,287,n===3?1.18+.25*t:1.41+.16*t);
  s.set(home?'shop':'sewing',home?'dusk':'day');
  const x=home?505:257+185*arrival;
  const px=x+130+45*u;
  const py=397-78*u;
  s.actor('eun',x,583,491,1,{mood:home?'worry':n===3?'smile':'focus',stride:n===3?1-arrival:0,
    nod:.28-.33*u,look:1-1.06*u,lean:.15,right:[px-32,py+22],left:[px,py]});
  if(n===1)s.actor('father',1042-202*u,578,497,-1,{mood:'calm',lean:.14,stride:1-u,
    right:[827-113*u,390-91*u],pose:'point'});
  if(!home)s.actor('boram',850,582,439,-1,{mood:n===3?'smile':'worry',lean:.19,look:.63,
    right:[766-59*u,395-42*u]});
  s.table(640,422,982);
  s.prop('envelope',777,437,139,.08);s.prop('thread',294,412,67);
  s.prop('sheet',px,py,127,-.29+.43*u);
}
function dates(s,t) {
  s.camera(635,283,1.49+.37*t);s.set('sewing');
  s.table(640,232,1210);
  s.c.fillStyle='#794329';s.c.fillRect(0,307,1280,333);
  const u=ease(t,.06,.72);
  s.prop('envelope',639-172*u,338,335,-.07-.11*u);
  s.prop('sheet',682+105*u,297,275,.07+.08*u);
  ellipse(s.c,793,183,48+7*sin(8*t),18,'#efae394a',.16);
  ellipse(s.c,570,301,39+7*sin(8*t+PI),35,'#efae394a',.06);
}
function testimony(s,t,n) {
  const c=s.c;
  const u=ease(t,.1,.72),v=n>2?1:n===2?u:0;
  s.camera(n===1?597:n===3?754:635,263,n===3?1.76+.22*t:1.26+.23*t);s.set('sewing','dusk');
  const x=n===1?195+250*u:448;
  s.actor(n===1?'sunju':'eun',x,583,483,1,{mood:n===1?'worry':'focus',nod:.13,lean:.12,
    stride:n===1?1-u:0,right:[x+128+v*17,380+8*sin(t*28)]});
  s.actor('boram',848,579,440,-1,{mood:n===1?'surprise':'worry',lean:n===3?.16+.14*u:.08,look:n===1?0:.83,
    nod:n===3?.21:.05,pose:'point',right:[773-88*v,374+14*v*cos(22*t)]});
  s.table(640,418,952);
  s.prop('book',632,429,217);
  if(n===2)s.prop('pencil',592+48*u,377+8*sin(t*28),121,.78);
  if(n>=3) {
    c.beginPath(); c.moveTo(810,416);c.bezierCurveTo(762,434,715,366,699,400);
    c.bezierCurveTo(680,436,657,410,602,401);c.strokeStyle='#a11e1c';c.lineWidth=4;c.stroke();
    s.prop('thread',810,404,61);
  }
}

export const letterFilms = {
  children:[
    {who:'eun16',line:'복이 씨, 이리로 오시지요.',sound:'wind',draw:(s,t)=>friends(s,t,0)},
    {who:'bok',line:'언니, 저 개도 이름이 복이야?',draw:(s,t)=>friends(s,t,1)},
    {who:'',line:'어린이날, 은서는 복이에게 처음으로 높임말을 썼다.',draw:(s,t)=>friends(s,t,2)},
    {who:'bok',line:'은서 씨! 우리, 토끼 이야기를 한 줄씩 읽어요.',sound:'wind',draw:(s,t)=>friends(s,t,3)},
    {who:'father',line:'그래서 이 책은 누구한테 먼저 주면 되니?',sound:'paper',draw:(s,t)=>friends(s,t,4)},
    {who:'bok',line:'아까 정했잖아요. 이 바람개비를 보세요!',draw:(s,t)=>friends(s,t,3)}
  ],
  june:[
    {who:'',line:'순종의 장례 행렬을 보러 사람들이 종로에 모였다.',sound:'wood',draw:(s,t)=>windowScene(s,t,0)},
    {who:'',line:'그때 찢어진 종이가 창살에 걸렸다.',sound:'wind',draw:(s,t)=>windowScene(s,t,1)},
    {who:'bok',line:'조선 독립 만세!',sound:'paper',draw:(s,t)=>windowScene(s,t,2)},
    {who:'eun16',line:'복이야, 네가 방금 읽은 게 여기 다 있었니?',draw:(s,t)=>windowScene(s,t,3)},
    {who:'bok',line:'어디까지 읽었지? 창밖에서도 소리가 났는데…',sound:'wind',draw:(s,t)=>windowScene(s,t,4)}
  ],
  'gwangju-scope':[
    {who:'',label:'보람의 편지',line:'언니, 여긴 온종일 조용해.',sound:'paper',draw:(s,t)=>letter(s,t,0)},
    {who:'father',label:'인쇄소 손님',line:'광주가 조용했다잖나. 학생들이 만세를 불렀다더니?',draw:(s,t)=>letter(s,t,1)},
    {who:'',line:'은서는 편지를 들고 보람을 만나러 광주로 갔다.',sound:'wind',draw(s,t){
      s.camera(568+198*t,328,1.12);s.set('street','dusk');
      const x=228+719*t;
      s.actor('eun',x,574,458,1,{stride:.77,mood:'focus',right:[x+73,349]});
      s.prop('envelope',x+91,343,123,-.35+.11*sin(t*17));
    }},
    {who:'boram',line:'언니, 그 편지가 아직도 다니고 있었어?',draw:(s,t)=>letter(s,t,3)},
    {who:'eun',line:'여기, 봉투에 찍힌 날짜랑 편지에 쓴 날짜가 다르네.',sound:'paper',draw:(s,t)=>letter(s,t,4)},
    {who:'',line:'보람이가 쓴 ‘여기’는 언제, 어디였을까?',draw:dates}
  ],
  'gwangju-voice':[
    {who:'',line:'11월 3일, 보람은 학교에서 나오는 학생들을 봤다.',sound:'wind',draw(s,t){
      s.camera(635,312,1.11+.13*t);s.set('street');
      for(let i=0;i<3;i++)s.actor(['young','boy','sunju'][i],86+328*i+323*t,482,282,1,{stride:.79,mood:'focus'});
      s.actor('boram',476+119*ease(t),634,492,1,{mood:'surprise',lean:.12,nod:-.07,look:-.25,stride:.5*(1-ease(t))});
    }},
    {who:'sunju',line:'보람아! 내가 저 모퉁이 너머에서 뭘 봤는지 알아?',sound:'wood',draw:(s,t)=>testimony(s,t,1)},
    {who:'eun',line:'제목은 이렇게 쓰자. ‘보람이 본 하루’.',sound:'paper',draw:(s,t)=>testimony(s,t,2)},
    {who:'boram',line:'언니, 여기 좀 봐. 이건 내 발이 아닌데?',sound:'thread',draw:(s,t)=>testimony(s,t,3)},
    {who:'boram',line:'내가 안 간 데까지 내 발이 가 있어.',draw:(s,t)=>testimony(s,t,4)}
  ]
};
