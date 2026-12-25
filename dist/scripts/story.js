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
 ['press','studio',0,'신문 배달 아이','아주머니, 잠깐만요!', '할머니께 읽어 드릴 신문을 그만 다 팔아 버렸어요.', '황제의 대답과 대신들의 대답을 따로 알아보자.',32,5,16,8],
 ['studio','spring',1,'옥분의 남편','날짜가 왜 다르지?', '당신은 29일이라고 썼구려. 내 공책엔 22일인데…… 둘 다 맞을 수도 있지 않을까?', '두 날짜에 일어난 일을 하나씩 짚어 보자.',32,8,17,15],
 ['march','studio',2,'종이 장수 막례','문 좀 열어 다오!', '우리한테 문을 안 열어 줬다는 소문이 돈다지? 문턱에 남은 자국 좀 봐.', '만세 소리와 종이 묶음, 빗장 소리의 순서를 기억해 내자.',26,41,12,31],
 ['night','march',2,'막례 아주머니','이 줄은 빼 주렴.', '이 신발 주인이 돌아오면 읽어 주고 싶구나. 그런데 이대로 찍으면 안 돼.', '빨간 표시와 원고를 나란히 놓고 어느 줄을 뺄지 찾자.',17,8,10,40],
 ['spring','studio',4,'복이','제가 먼저예요?', '언니, 아이들이 벌써 다 모였어요. 어제 뭐라고 약속했더라?', '바람개비가 누구 손에 있었는지, 어떤 약속을 했는지 확인하자.',1,11,24,25],
 ['studio','street',5,'복이','종이가 찢어졌어요!', '종이는 여기서 찢겼는데, 그다음 말까지 떠올랐어요. 어떻게 알았을까요?', '종이에 남은 말과 길에서 들려온 말을 이어 보자.',8,31,16,9],
 ['sewing','lane',5,'보람','언니, 편지 봤어?', '언니, 내 편지에서 ‘여기’가 어디라고 생각했어? 혹시 광주 전체를 말한 줄 알았어?', '편지를 쓴 날과 보람이가 말한 장소를 확인하자.',5,18,5,2],
 ['lane','sewing',6,'순주','내가 본 건 달라.', '그 모퉁이에서 보람이와 헤어졌어요. 그 뒤 이야기도 들으실래요?', '두 사람이 직접 본 장면을 나눠 적어 보자.',12,5,4,16],
 ['studio','garden',7,'영희','편지가 두 통이에요.', '여기, 호박씨 세 알도 왔어요. 선생님이 보내신 거예요. 아, 저도 선생님이긴 해요!', '영희와 길순 아주머니가 서로에게 배운 일을 하나씩 찾아보자.',5,21,1,26],
 ['garden','studio',8,'세 살 다정','엄마, 바테 가자!', '내가 말한 거 적어 줘. 나중에 나한테 읽어 줘!', '어느 책에 소리 그대로 적고, 어느 책에 맞춤법을 지킬지 정하자.',1,10,20,9],
 ['spring','studio',8,'여섯 살 다정','제가 안 지웠어요!', '운동복에 있던 게 없어졌어요. 엄마, 진짜 제가 그런 게 아니에요.', '두 사진에서 달라진 부분과 언제 달라졌는지 알아보자.',3,8,22,13],
 ['studio','press',5,'열 살 다정','단추가 굴러갔어요!', '지도에 놓을 빨간 단추 하나만 남았어요. 별을 그려 둔 도시가 어디였지?', '어느 도시에서 누가 한국광복군을 세웠는지 알아보자.',2,1,4,5],
 ['home','studio',3,'막례 할머니','칸볕이 왔구나.', '아이고, 한눈파는 새에 없어졌네. 다정아, 그 볕 한 조각을 그려 줄 테냐?', '우리 집에서 칸볕이라고 부르는 햇빛의 크기와 자리를 찾자.',1,27,38,27],
 ['night','home',3,'막례 할머니','내 말을 적었니?', '네가 적어 놓은 내 말 말이다. 어디까지 옮겨도 좋을지 우리 의논해 보자.', '지금 해도 되는 일과 다시 허락받아야 하는 일을 가려 보자.',5,8,17,19],
 ['liberation','home',3,'막례 할머니','잠깐, 발소리가……', '지금 누가 골목으로 들어오지 않았니? 저기 문 쪽 좀 봐 다오.', '광복을 맞은 할머니의 손과 귀가 들려주는 이야기를 모으자.',32,19,40,41],
 ['night','home',3,'막례 할머니','종이를 잡아 주렴.', '이 매듭이 아직도 풀리겠니? 오늘은 내 손으로 이 빈칸을 채우고 싶구나.', '옛날의 약속과 오늘의 허락을 이어서 빈칸을 채우자.',10,5,4,8]
];
const alternateObjects = {
  0:[8,38,33,28],2:[26,8,4,35],4:[11,4,34,39],6:[1,18,38,5],
  8:[34,20,37,36],10:[3,8,30,4],12:[47,27,43,19],14:[16,19,42,31]
};
const bios={
  1:'잠든 은서를 안고 강제 병합 소식을 들었다. 남편과 함께 공책의 두 날짜를 확인하려 한다.',
  5:'열아홉 살 은서. 창살에 걸린 찢어진 종이를 펴서 복이가 읽은 글자를 찾는다.',
  7:'광주에 도착한 은서. 보람과 순주가 직접 본 일을 나눠 적고 있다.',
  8:'어린 딸 다정을 돌보며 인쇄소를 지키고 있다. 가을이 되어 영희의 편지를 받았다.',
  9:'세 살 다정이가 하는 말을 작은 수첩에 적는다. 언젠가 자란 딸한테 읽어 주고 싶어서다.',
  11:'열 살 다정과 함께 지도를 펼쳤다. 빨간 단추로 표시할 곳을 찾아야 한다.',
  15:'옥분의 손녀이자 은서의 딸. 할머니가 남긴 매듭 앞에서 마지막 원고를 펼친다.'
};
export const gearIcons=[[4,28],[44,45],[29,46],[40,4],[21,6],[11,4],[47,24],[6,42]];
export const foreword={
  sub:'2026년 · 동네 도서관',title:'왜 이름만 비어 있을까?',by:'5학년 윤슬',art:'art/today-signed.webp',
  alt:'도서관 창가에 빨간 실로 기운 운동화가 놓여 있다. 옆에 펼친 낡은 책에는 신발 한 짝이 그려져 있다.',
  body:'“책 속 신발을 기워 준 사람은 누굴까?”\n책장을 넘기던 윤슬이 손을 멈췄다. 낡은 책에 끼워 둔 1919년 원고 사진. 이름이 있어야 할 자리에 빨간 실이 한 땀 꿰어져 있었다. 실을 따라 맨 앞장을 펼치자, 신문 한 장을 꼭 붙잡은 아이가 보였다.'
};
const stamp = [
 ['황성신문','오늘 목 놓아 크게 운다는 글이 실렸어.','성신','이 신문을 읽고 누군가는 다시 이웃에게 소식을 전했지.'],
 ['외교권','다른 나라와 직접 의논하고 약속을 맺을 권리야.','교권','외교권은 이미 1905년에 빼앗겼어. 1910년에는 나라를 스스로 다스릴 국권마저 빼앗겼지.'],
 ['대한독립만세','1919년 3월 1일, 거리에서 울려 퍼진 외침이야.','립만','우리 이야기에서는 열두 살 은서도 이 소리를 들었어.'],
 ['꽃신','막례 아주머니가 문턱에서 받아 기운 신발이야.','신','주인이 돌아올 때까지 신발 한 짝을 보관해 뒀어.'],
 ['어린이날','1923년 5월 1일은 무슨 날이었을까?','린이','이날은 어린이를 존중하는 마음을 나누는 날이었어.'],
 ['독립만세','1926년 6월 10일, 학생들이 거리에서 외친 말이야.','립만','그날 학생들이 앞장서서 독립을 외쳤어. 그 외침이 여러 사람에게 번졌지.'],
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
  const hero=bios[i]?{...portraits[year],bio:bios[i]}:portraits[year];
  const city=i<2?'한성':i===6||i===7?'광주':i>=14?'서울':'경성';
  return {i,ch,n,v,base,year,source,hero,city,actor,npc,greeting,quote,task,objects,maps:[first,second],
    portrait:hero.file, sprite:['okbun','young','young','eun','eun','eun','rose','grown'][ch],
    title:base.title, scene:scenes[base.id], letter:marginLetters[base.id], chat:conversations[base.id],
    art:'art/story-'+base.id+'.webp', star:stamp[i], fact:highlights[source], history:sources[source], external:outsideHistory[source],
    words:[...new Map([...wordsFor(base.id,true),...wordsFor(base.id,false)])],
    alt:alternateFiles[base.id], mission:mission(base), extra:interludes[ch]
  };
}));
export function chapter(i,variant=0){
  const data=chapters[i];
  const p=variant&&data.alt?{...data.base,...data.alt}:data.base;
  return {...data,p,objects:variant&&data.alt?alternateObjects[i]:data.objects};
}
export function opening(c,paths){
  const echo=c.n===0&&paths[c.ch-1]!=null ? pathEchoes[interludes[c.ch-1].paths[paths[c.ch-1]].id] : null;
  return [...(c.n===0?c.v.opening:[]),echo,...c.p.lead].filter(Boolean);
}
export function afterword(id,records,paths){
  const page=modernEpilogues[id];
  const first=paths[0]===0?'지우가 책 맨 앞장에 붙은 봉투 그림을 가리켰다. “이 매듭, 당기면 풀리겠다.” 실 끝에 옥분이 간직해 둔 두 글자가 보였다. ‘우리’.':'지우가 책 첫머리의 군밤 봉투 그림을 보고 윤슬의 손바닥에 손가락으로 글씨를 썼다. “우…… 리!” 윤슬이 웃으며 지우의 손을 꼭 잡았다.';
  const touch=records[0].memory===0?'“잠깐, 이건 뭐야?” 신문 양쪽의 까만 쉼표에 손끝을 대자 둘은 동시에 알았다. “누가 같이 잡아 줬구나!”':'바람에 책장이 넘어가려 하자 지우가 빨간 실이 감긴 나무통을 올렸다. “어, 여기 그림 속의 아이도 이렇게 했어!”';
  return [page.body[0],first,touch,pathEchoes[interludes.at(-1).paths[paths.at(-1)].id],page.body[1]].filter(Boolean);
}
export const modernChoices = {
  signed: {question:'지우가 친구들에게 전하고 싶은 이야기를 어떻게 찍을까?',answers:['아빠가 운동화를 모두 기웠다.','마지막 한 땀은 신발 주인이 기웠다. 이름은 싣지 않는다.','지우가 마지막 한 땀을 기웠다고 이름까지 제목에 쓴다.'],right:1,why:['지우가 마지막 한 땀을 직접 꿰맸대.','','지우가 실어 달라고 한 것과 빼 달라고 한 걸 구분해 봐.']},
  voices: {question:'친구들과 만든 소리책에 어떤 이야기를 남길까?',answers:['아빠가 꿰맨 네 땀만 남기고 실 이야기는 지운다.','녹음한 이야기 전부를 소리책에 담는다.','지우의 이름만 빼고 실 이야기도 함께 남긴다.'],right:0,why:['','실 이야기는 여기 있는 친구들에게만 들려주고 싶댔어.','지우가 다른 사람에게 전하지 말아 달라고 한 건 이름일까, 실 이야기일까?']}
};
export const guardianWords=['견습 기록자','골목 탐정','편지 수집가','기억의 파수꾼','이야기지기','여백의 기록자'];
export const taleArt=c=>'art/interlude-'+c.v.year+'.webp';
export const cardImg=(c,card)=>'art/cards/'+c.p.id+'--'+card.id+'.webp';
export const gearNames=[['붉은 실','군밤 봉지'],['누룽지','조약돌'],['종이 토끼','토끼 발자국'],['헝겊 날개','나무 실패'],['씨앗 봉투','그림자 등잔'],['바람개비','실고리'],['공깃돌','공기판'],['맑은 등잔','물수건']];

// Key phrases common to both versions of each testimony. Quoted verbatim.
const underlines=[
 ['황제께서는','다섯 명'],['8월 22일','8월 29일'],
 ['만세','젖은 종이'],['둘째 줄','이름만'],
 ['듣고|듣는 차례','은서 언니'],['조선 독립','학생들'],
 ['11월','재봉방'],['거기까지','내가 보고'],
 ['이름|‘길’과 ‘순’','속이 꽉 찬 씨|씨를 어떻게 골라내는지'],['소리 그대로','‘밭’의 모양'],
 ['일장기','신문사에서|인쇄'],['충칭','대한민국 임시정부'],
 ['손바닥','서랍'],['집에서','다시 물어'],
 ['손을','아들'],['다시 정하도록','써도 좋다']
];
export function markedPhrase(c,id,text){
 const index=c.p.solution.proof.findIndex(row=>row.card===id);
 const alternatives=underlines[c.i][index]?.split('|')||[];
 return alternatives.find(term=>text.includes(term))||'';
}
