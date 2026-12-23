import { volumes, alternateFiles, endings, modernEpilogues } from '../story/river-story.js';
import { interludes } from '../story/between-chapters.js';
import { mission, portraits } from '../story/case-missions.js';
import { scenes } from '../story/scene-actions.js';
import { conversations } from '../story/river-voices.js';
import { highlights, sources, outsideHistory } from '../story/river-sources.js';
import { pathEchoes } from '../story/river-echoes.js';
import { marginLetters } from '../story/margin-letters.js';
import { wordsFor } from '../story/story-words.js';

export { endings, modernEpilogues, interludes };
export const placeNames = {
  press:'모란인쇄소 앞', spring:'모란인쇄소 앞', studio:'활자방', march:'인쇄소 문턱', night:'등잔불 아래',
  lane:'학교 앞길', sewing:'재봉방', garden:'뒤뜰 호박밭', library:'동네 도서관',
  street:'종로 거리', liberation:'인쇄소 앞마당', home:'인쇄소 안채'
};
// Each pair of maps has a door. The first two leads are the two witnesses,
// the other two give context without supplying the answer.
const routes = [
 ['press','studio',0,'신문 배달 아이','아주머니, 잠깐만요!', '할머니께 신문을 읽어 드려야 하는데, 이 말도 전해도 될까요?', '황제의 대답과 대신들의 대답을 따로 알아보자.',8,5,9,8],
 ['studio','spring',1,'옥분의 남편','날짜가 왜 다르지?', '당신은 29일이라고 썼구려. 내 공책엔 22일인데…… 어느 쪽을 지워야 할까?', '두 날짜에 일어난 일을 하나씩 짚어 보자.',1,9,9,15],
 ['march','studio',2,'종이 장수 막례','문 좀 열어 다오!', '우리한테 문을 안 열어 줬다는 소문이 돈다지? 문턱에 남은 자국 좀 봐.', '만세 소리와 종이 묶음, 빗장 소리의 순서를 기억해 내자.',10,1,12,8],
 ['night','march',2,'막례 아주머니','이 줄은 빼 주렴.', '이 신발 주인이 돌아오면 읽어 주고 싶구나. 그런데 이대로 찍으면 안 돼.', '빨간 표시와 원고를 나란히 놓고 어느 줄을 뺄지 찾자.',4,8,10,12],
 ['spring','studio',4,'복이','제가 먼저예요?', '언니, 아이들이 벌써 다 모였어요. 어제 뭐라고 약속했더라?', '바람개비가 누구 손에 있었는지, 어떤 약속을 했는지 확인하자.',1,11,10,9],
 ['studio','street',5,'복이','종이가 찢어졌어요!', '찢어진 뒤쪽도 읽을 수 있었어요. 눈을 감고서요!', '종이에 남은 말과 길에서 들려온 말을 이어 보자.',8,11,6,9],
 ['sewing','lane',5,'보람','언니, 편지 봤어?', '내가 거짓말을 했다고? 잘 봐. 여기, 바로 이 말을 할 때 말이야.', '편지를 쓴 날과 보람이가 말한 장소를 확인하자.',5,4,9,8],
 ['lane','sewing',6,'순주','내가 본 건 달라.', '그 모퉁이에서 보람이와 헤어졌어요. 그 뒤 이야기도 들으실래요?', '두 사람이 직접 본 장면을 나눠 적어 보자.',12,5,8,4],
 ['studio','garden',7,'영희','편지가 두 통이에요.', '여기, 호박씨 세 알도 왔어요. 선생님이 보내신 거예요. 아, 저도 선생님이긴 해요!', '두 편지에서 각자 새로 배운 것을 찾아보자.',5,5,1,10],
 ['garden','studio',8,'세 살 다정','엄마, 바테 가자!', '내가 말한 거 적어 줘. 나중에 나한테 읽어 줘!', '어느 책에 소리 그대로 적고, 어느 책에 맞춤법을 지킬지 정하자.',10,1,11,9],
 ['spring','studio',8,'여섯 살 다정','제가 안 지웠어요!', '운동복에 있던 게 없어졌어요. 엄마, 진짜 제가 그런 게 아니에요.', '두 사진에서 달라진 부분과 언제 달라졌는지 알아보자.',3,8,11,13],
 ['studio','press',5,'열 살 다정','단추가 굴러갔어요!', '지도에 놓을 빨간 단추 하나만 남았어요. 별을 그려 둔 도시가 어디였지?', '한국광복군이 처음 생긴 도시와 군대를 세운 곳을 찾자.',2,5,4,5],
 ['home','studio',3,'막례 할머니','칸볕이 왔구나.', '아이고, 한눈파는 새에 없어졌네. 다정아, 그 볕 한 조각을 그려 줄 테냐?', '우리 집에서 칸볕이라고 부르는 햇빛의 크기와 자리를 찾자.',9,1,10,4],
 ['night','home',3,'막례 할머니','내 말을 적었니?', '네가 적어 놓은 내 말 말이다. 어디까지 옮겨도 좋을지 우리 의논해 보자.', '지금 해도 되는 일과 다시 허락받아야 하는 일을 가려 보자.',5,5,9,6],
 ['liberation','home',3,'막례 할머니','잠깐, 발소리가……', '지금 누가 골목으로 들어오지 않았니? 저기 문 쪽 좀 봐 다오.', '광복을 맞은 할머니의 손과 귀가 들려주는 이야기를 모으자.',4,5,11,10],
 ['night','home',3,'막례 할머니','실을 당겨 보렴.', '이 매듭이 아직도 풀리겠니? 오늘은 내 손으로 이 빈칸을 채우고 싶구나.', '옛날의 약속과 오늘의 허락을 이어서 빈칸을 채우자.',10,5,4,9]
];
const streetYears = [1905,1910,1919,1919,1923,1926,1929,1929,1931,1933,1936,1940,1942,1942,1945,1945];
const stamp = [
 ['황성신문','오늘 목 놓아 크게 운다는 글이 실렸어.','성신','이 신문을 읽고 누군가는 다시 이웃에게 소식을 전했지.'],
 ['외교권','다른 나라와 직접 의논하고 약속을 맺을 권리야.','교권','외교권은 이미 1905년에 빼앗겼어. 1910년에는 나라를 스스로 다스릴 국권마저 빼앗겼지.'],
 ['대한독립만세','1919년 3월 1일, 거리에서 울려 퍼진 외침이야.','립만','열두 살 은서도 이 소리를 들었을 거야.'],
 ['꽃신','막례 아주머니가 문턱에서 받아 기운 신발이야.','신','주인이 돌아올 때까지 신발 한 짝을 보관해 뒀어.'],
 ['어린이날','1923년 5월 1일은 무슨 날이었을까?','린이','이날은 어린이를 존중하는 마음을 나누는 날이었어.'],
 ['독립만세','1926년 6월 10일, 학생들이 거리에서 외친 말이야.','립만','한 사람이 외치자 다른 사람들이 뒤따랐어.'],
 ['광주','1929년 11월 3일, 학생들이 거리로 나선 도시야.','주','여기에서 시작한 학생들의 시위가 다른 지역으로 퍼졌어.'],
 ['모퉁이','길이 꺾여서 그 너머가 보이지 않는 곳이야.','퉁이','길이 꺾인 다음의 일은 그곳에 간 사람에게 물어야겠지.'],
 ['브나로드','농촌에 찾아가 글과 셈을 가르친 운동이야.','나로','러시아어로 민중 속으로 들어간다는 뜻이야.'],
 ['맞춤법','같은 말을 같은 방식으로 쓰려고 정한 약속이야.','춤법','1933년 조선어학회가 한글 맞춤법 통일안을 발표했어.'],
 ['마라톤','손기정 선수가 1936년 베를린 올림픽에서 우승한 종목이야.','라톤','손기정과 함께 뛴 남승룡 선수도 동메달을 땄어.'],
 ['한국광복군','1940년에 세워진 대한민국 임시정부의 군대야.','광복','나라를 되찾으려는 마음을 모아 조직한 군대였어.'],
 ['조선어학회','우리말을 모아 사전을 만들던 사람들의 모임이야.','어학','일제의 탄압 속에서도 우리말을 지키기 위해 힘썼어.'],
 ['우리말','할머니와 다정이 지키고 싶은 말이야.','리말','다정이처럼 이웃의 말을 귀 기울여 듣는 게 첫걸음이야.'],
 ['광복','빼앗겼던 나라를 되찾은 일을 뜻해.','복','1945년 8월 15일을 기억해 줘.'],
 ['모란인쇄소','옥분, 은서, 다정의 이야기가 이어진 곳이야.','인쇄','우리 이야기 속 상상의 가게야. 네가 이곳의 마지막 활자를 찾아냈어.']
];
export const chapters=volumes.flatMap((v,ch)=>v.puzzles.map((base,n)=>{
  const i=ch*2+n;
  const [first,second,actor,npc,greeting,quote,task,...objects]=routes[i];
  const year=base.year||v.year;
  const source=(base.sourceIds||v.sourceIds)[0];
  const hero=portraits[year];
  const city=i<2?'한성':i===6||i===7?'광주':i>=14?'서울':'경성';
  return {i,ch,n,v,base,year,source,hero,city,actor,npc,greeting,quote,task,objects,maps:[first,second],
    portrait:hero.file, sprite:['okbun','young','young','eun','eun','eun','da','da'][ch],
    title:base.title, scene:scenes[base.id], letter:marginLetters[base.id], chat:conversations[base.id],
    art:'art/story-'+base.id+'.webp', star:stamp[i], fact:highlights[source], history:sources[source], external:outsideHistory[source],
    words:[...new Map([...wordsFor(base.id,true),...wordsFor(base.id,false)])],
    alt:alternateFiles[base.id], mission:mission(base), extra:interludes[ch]
  };
}));
export function chapter(i,variant=0){
  const data=chapters[i];
  const p=variant&&data.alt?{...data.base,...data.alt}:data.base;
  return {...data,p};
}
export function opening(c,paths){
  const echo=c.n===0&&paths[c.ch-1]!=null ? pathEchoes[interludes[c.ch-1].paths[paths[c.ch-1]].id] : null;
  return [...(c.n===0?c.v.opening:[]),echo,...c.p.lead].filter(Boolean);
}
export function afterword(id,records,paths){
  const page=modernEpilogues[id];
  const first=paths[0]===0?'지우가 책 맨 앞장에 붙은 봉투 그림을 가리켰다. “이 매듭, 당기면 풀리겠다.” 실 끝에 옥분이 간직해 둔 두 글자가 보였다. ‘우리’.':'지우가 책 첫머리의 군밤 봉투 그림을 보고 윤슬의 손바닥에 손가락으로 글씨를 썼다. “우…… 리!” 윤슬이 웃으며 지우의 손을 꼭 잡았다.';
  const touch=records[0].memory===0?'“잠깐, 이건 뭐야?” 신문 양쪽의 까만 쉼표에 손끝을 대자 둘은 동시에 알았다. “누가 같이 잡아 줬구나!”':'바람에 책장이 넘어가려 하자 지우가 빨간 실이 감긴 나무통을 올렸다. “어, 여기 그림 속의 아이도 이렇게 했어!”';
  return [page.body[0],first,touch,pathEchoes[interludes.at(-1).paths[paths.at(-1)].id],...page.body.slice(1),page.lastLine].filter(Boolean);
}
export const modernChoices = {
  signed: {question:'지우가 친구들에게 전하고 싶은 이야기를 어떻게 찍을까?',answers:['아빠가 운동화를 모두 기웠다.','마지막 한 땀은 신발 주인이 기웠다. 이름은 싣지 않는다.','지우가 마지막 한 땀을 기웠다고 이름까지 제목에 쓴다.'],right:1,why:['지우가 마지막 한 땀을 직접 꿰맸대.','','지우가 실어 달라고 한 것과 빼 달라고 한 걸 구분해 봐.']},
  voices: {question:'친구들과 만든 소리책에 어떤 이야기를 남길까?',answers:['아빠가 꿰맨 네 땀만 남기고 실 이야기는 지운다.','녹음한 이야기 전부를 소리책에 담는다.','강아지 목줄 이야기에 친구의 이름도 붙인다.'],right:0,why:['','실 이야기는 여기 있는 친구들에게만 들려주고 싶댔어.','녹음기를 끄고 들려준 이야기도 녹음해도 될까?']}
};
export const guardianWords=['견습 기록자','골목 탐정','편지 수집가','기억의 파수꾼','이야기지기','여백의 기록자'];
export const taleArt=c=>'art/interlude-'+c.v.year+'.webp';
export const cardImg=(c,card)=>'art/cards/'+c.p.id+'--'+card.id+'.webp';
export const gearNames=[['붉은 실','군밤 봉지'],['누룽지','조약돌'],['종이 토끼','토끼 발자국'],['헝겊 날개','나무 실패'],['씨앗 봉투','그림자 등잔'],['바람개비','실고리'],['공깃돌','공기판'],['맑은 등잔','물수건']];

