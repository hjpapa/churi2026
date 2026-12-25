// Each optional station belongs to the incident the player has just read.
// A rotating thread, a word catcher and a moving platen use different skills.
export const stations={
  0:{type:'catch',seal:0,title:'소문을 잡아라',badge:'신문 한 장',from:'신문 배달 아이',ask:'글자를 찍는 작은 도장, 활자가 쏟아졌어요! 할머니께 읽어 드릴 말을 받아 주세요.',
    rounds:[
      ['여기저기서 들려오는 말. 먼저 ‘소문’을 받아 줘!','소문','편지','공책','사람들 입에서 입으로 전해지는 말이야.'],
      ['한 사람도 빠짐없이 그렇다는 말은?','모두','몇몇','한 명','한 명이라도 다르다면 쓸 수 없는 말이야.'],
      ['그 말이 맞는지 알려면 어떤 걸 찾아야 할까?','근거','짐작','기분','무엇을 보고 그렇게 말했는지 보여 줄 수 있는 것을 찾아.']
    ],note:'“모두 그랬대”라는 말. 한 사람만 다른 대답을 했어도 그 문장은 다시 써야 해.'},
  2:{type:'print',seal:1,title:'빗소리 속 인쇄기',badge:'열린 문',from:'막례',ask:'젖은 종이를 겨우 말렸단다. 세 장의 그림이 번지지 않게 찍어 주렴.',
    plates:[[6,'불을 켜고'],[26,'짐을 옮겨'],[1,'기록을 지켜']],
    note:'닫힌 문만 보면 그 전에 누가 안으로 들어왔는지는 알 수 없어. 소리가 난 순서를 살펴보자.'},
  3:{type:'thread',seal:2,title:'꽃신을 기워 줘',badge:'한 짝의 꽃신',from:'막례',ask:'저 작은 꽃신을 한 번 더 신을 수 있게, 끊긴 실을 이어 주겠니?',
    ends:[4,12],labels:['시작','꽃신'],route:[0,1,4,5,8],offset:[0,3,1,0,3],decor:[10,17,40,1],
    note:'한 땀씩 기우면 신발이 다시 이어져. 고칠 원고에도 꼭 필요한 만큼만 손을 대자.'},
  5:{type:'catch',seal:3,title:'종이를 지나온 소리',badge:'찢어진 종이',from:'복이',ask:'길에서 날아온 말이 뒤섞였어요. 어디서 얻은 말인지 찾아보실래요?',
    rounds:[
      ['종이에 남아 있는 글자를 소리 내면?','읽었다','들었다','지웠다','종이에 남은 글자를 눈으로 따라가 봐.'],
      ['창밖에서 들려오는 목소리에 귀를 기울이면?','들었다','찍었다','적었다','눈을 감아도 알 수 있는 일이야.'],
      ['“나도 그 자리에 있었다.” 이 말을 쓸 수 있는 사람은?','간 사람','전해 들은 이','짐작한 이','누군가에게 전해 듣기만 한 사람도 거기에 있었을까?']
    ],note:'같은 말을 알더라도, 글에서 읽었는지 길에서 들었는지는 다를 수 있어.'},
  7:{type:'thread',seal:4,title:'모퉁이 너머로',badge:'맞잡은 손',from:'순주',ask:'보람이한테 내 이야기를 보내고 싶어요. 모퉁이를 돌아가는 길을 이어 주세요.',
    ends:[5,18],labels:['편지','재봉방'],route:[6,3,0,1,4,7,8],offset:[0,1,3,2,0,3,3],decor:[8,31],
    note:'편지는 먼 곳까지 갈 수 있어. 하지만 편지를 받은 사람이 그 장면을 직접 본 건 아니야.'},
  10:{type:'print',seal:5,title:'사진을 겹치는 밤',badge:'월계관',from:'다정',ask:'두 장이 조금만 어긋나도 달라 보여요. 나란히 놓고 같은 자리를 맞춰 봐요!',
    plates:[[22,'월계관'],[3,'돋보기'],[8,'신문']],
    note:'사진의 같은 자리를 비교하면 무엇이 다른지 보여. 언제, 누가 바꿨는지는 다른 기록으로 확인해야 해.'},
  12:{type:'catch',seal:6,title:'우리말 서랍',badge:'햇빛 한 조각',from:'막례',ask:'입으로만 전하던 말을 서랍에 모으자. 그림이 떠오르는 말을 받아 주겠니?',
    rounds:[
      ['해가 비치면 바닥에 따스하게 내려앉는 것은?','햇볕','발소리','노랫말','눈으로 볼 수 있고, 손을 대면 따뜻해.'],
      ['“동전만 하다”를 읽으면 무엇을 알 수 있니?','크기','냄새','소리','동전과 나란히 놓고 비교할 수 있는 건 뭘까?'],
      ['“책상 밑에 있다”라는 말이 알려 주는 것은?','자리','색깔','길이','“어디에?”라고 물으면 돌아오는 대답이야.']
    ],note:'말의 뜻이 잘 떠오르지 않을 때는 크기와 자리를 함께 살펴봐. 이제 할머니가 본 볕을 그려 보자.'},
  14:{type:'print',seal:7,title:'광복의 하루',badge:'곁의 빈 의자',from:'다정',ask:'이날을 세 장의 그림으로 남기고 싶어. 큰길에서도, 조용한 문턱에서도 보이게.',
    plates:[[38,'활짝 열린 창'],[19,'곁에 놓인 의자'],[1,'남겨 둔 한 줄']],
    note:'같은 날, 같은 곳에 있어도 기억에 남는 장면은 저마다 달라. 그 사람의 말로 들어 보자.'},
  15:{type:'thread',seal:8,title:'26년을 잇는 실',badge:'돌아온 이름',from:'막례',ask:'처음과 끝을 찾아 보렴. 열두 살 은서가 남긴 자리에 이제 다시 닿을 수 있겠니?',
    ends:[12,1],labels:['1919년','1945년'],route:[0,3,6,7,4,1,2,5,8],offset:[0,1,3,1,0,2,3,1,3],decor:[],
    note:'실을 자르지 않고 남겨 두었기에 26년 뒤의 대답을 이을 수 있었어.'}
};
export const modes={catch:'활자 받기',thread:'붉은 실 잇기',print:'인쇄판 맞추기'};
export const stationIds=Object.keys(stations).map(Number);
export function earnSeal(s,i){
 if(!stationIds.includes(i)||i>s.i||s.seals?.includes(i))return false;
 (s.seals??=[]).push(i);
 return true;
}

// Directions N E S W are bits in a connector mask. The first cell is fed
// from the west. Any valid continuous route to the east exit is accepted.
export const turnMask=m=>((m<<1)&15)|(m>>3);
export const directions=[[-1,0],[0,1],[1,0],[0,-1]];
export function threads(stage){
 const cells=Array.from({length:9},()=>({mask:0,goal:0}));
 for(const [n,index] of stage.route.entries()){
   const side=neighbor=>[ -3,1,3,-1 ].indexOf(neighbor-index);
   const enter=n?side(stage.route[n-1]):3;
   const exit=n+1<stage.route.length?side(stage.route[n+1]):1;
   const goal=(1<<enter)|(1<<exit);
   let mask=goal;
   for(let i=0;i<stage.offset[n];i++)mask=turnMask(mask);
   cells[index]={mask,goal};
 }
 return cells;
}
export function followThread(stage,cells){
 let at=stage.route[0],from=3;
 const path=[];
 while(!path.includes(at)&&cells[at]?.mask&(1<<from)){
    path.push(at);
    const dir=directions.findIndex((_,d)=>d!==from&&(cells[at].mask&(1<<d)));
    if(at===stage.route.at(-1)&&dir===1)return {path,complete:true,joined:stage.route.length};
    const [dy,dx]=directions[dir];
    const x=at%3+dx,y=Math.floor(at/3)+dy;
    if(x<0||x>2||y<0||y>2)break;
    at=x+3*y;from=(dir+2)%4;
 }
 // The red line can enter the last tile while its other end still points
 // away from the shoe. Count finished joins, including the final outlet.
 const firstLoose=looseEnd(stage,cells);
 return {path,complete:false,joined:Math.min(path.length,stage.route.indexOf(firstLoose))};
}
export const looseEnd=(stage,cells)=>stage.route.find(i=>cells[i].mask!==cells[i].goal);
export const centerFor=[.5,.34,.66];
export const windowSize=misses=>Math.min(.22,.114+misses*.035);
export const aligned=(x,n,misses)=>Math.abs(centerFor[n]-x)<=windowSize(misses)+1e-7;
export const course=(t,n,misses)=>.5-.42*Math.cos(t*(1.82+n*.25)/(1+Math.min(4,misses)*.26));
