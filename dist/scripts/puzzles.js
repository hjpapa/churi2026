// The same deductions as in the notebook, played out on the workbench.
// Each step has one matching piece. An unmatched one explains what to look at again.
function row(label,prompt,match,wrong,other){
  return {label,prompt,pieces:[match,wrong,other].map(([name,icon,hint],id)=>({name,icon,id,hint}))};
}
export const puzzles={
  1:{title:'옥분의 공책에 날짜 맞추기',icon:17,steps:[
   row('8월 22일','22일 옆에 붙일 기록을 골라 줘.',
     ['조약에 서명했다',32],['사람들에게 알렸다',8,'거리에서 소식을 들은 날은 옥분이 적었어. 그게 22일이었을까?'],['외교권을 빼앗겼다',1,'그건 5년 전인 1905년에 벌어진 일이야.']),
   row('8월 29일','일주일 뒤, 사람들은 어떤 일을 겪었지?',
     ['강제 병합 소식을 들었다',8],['조약에 처음 서명했다',32,'서명은 벌써 끝났어. 거리의 사람들은 언제 알았지?'],['병합 조약이 사라졌다',27,'종이를 없앴다는 얘기는 없어. 두 번째 날짜를 다시 봐.'])
  ]},
  2:{title:'인쇄소 앞의 세 소리',icon:41,timeline:true,steps:[
   row('맨 먼저','문밖에서 처음 들린 소리를 눌러 봐.',
     ['만세!',31],['바스락, 종이',26,'종이가 아직 문밖에 있을 때 먼저 무슨 소리가 났지?'],['우두둑, 빗장',41,'빗장을 걸기 전에 이미 안으로 들어온 물건이 있어.']),
   row('그다음','외침이 들린 바로 뒤, 문턱에서 무슨 일이 있었지?',
     ['바스락, 종이',26],['우두둑, 빗장',41,'빗장을 닫으려면 먼저 문밖에 있는 종이를 어떻게 했을까?'],['만세!',31,'첫 만세 소리는 이미 놓았어. 젖은 종이가 언제 들어왔지?']),
   row('맨 끝','종이가 안쪽에 놓였어. 마지막 소리를 찾아 줘.',
     ['우두둑, 빗장',41],['만세!',31,'만세 소리가 맨 먼저 났지. 은서가 들었던 나무 소리를 떠올려 봐.'],['바스락, 종이',26,'이미 종이를 들였어. 그 뒤에 문을 어떻게 했지?'])
  ]},
  4:{title:'골목 낭독회 준비',icon:11,steps:[
   row('바람개비','첫 줄을 읽기 직전, 누구에게 바람개비를 쥐여 줄까?',
     ['은서',11],['복이',11,'복이가 누구 손에 바람개비를 건넸을까?'],['둘이 함께',11,'둘 중 한 사람만 손잡이를 잡고 있어.']),
   row('첫 줄 낭독','이제 토끼 이야기의 첫 줄을 읽을 사람은?',
     ['복이',29],['은서',29,'바람개비를 들고 있을 땐 읽는 차례일까, 듣는 차례일까?'],['둘이 함께',29,'두 사람이 번갈아 읽기로 했어. 지금은 누가 빈손이지?'])
  ]},
  7:{title:'두 목격자의 기록 잇기',icon:12,steps:[
   row('보람','보람의 이름 아래, 직접 본 마지막 장면을 넣어 줘.',
     ['모퉁이를 도는 학생들',12],['모퉁이 너머 맞잡은 손',40,'보람은 모퉁이에서 어디로 돌아갔지?'],['아무것도 못 봄',38,'학교 앞에서 학생들이 움직이는 모습을 누가 봤어?']),
   row('맞잡은 손','모퉁이 너머 장면을 직접 본 사람의 이름을 붙여 줘.',
     ['순주',17],['보람',17,'본 일과 친구에게 들은 일을 구별해 봐.'],['두 사람 모두',17,'한 사람은 그 전에 재봉방으로 돌아갔어.'])
  ]},
  8:{title:'두 선생님께 답장 쓰기',icon:21,steps:[
   row('영희 선생님께','길순이 영희에게 배운 일을 골라 편지에 넣자.',
     ['내 이름 쓰기',17],['씨앗 고르기',21,'그건 영희가 길순에게 배웠어. 길순이 직접 쓴 두 글자는 뭐였지?'],['수레 고치기',26,'수레 얘기는 다른 기록이야. 길순은 연필로 뭘 했지?']),
   row('길순 선생님께','이번에는 영희의 답장이야. 길순에게 무엇을 배웠을까?',
     ['씨앗 고르기',21],['이름 쓰기',17,'‘길’과 ‘순’을 따라 쓴 사람은 누구였지?'],['셈하기',1,'편지에 함께 넣어 보낸 물건을 떠올려 봐.'])
  ]},
  9:{title:'두 책의 첫 문장 찍기',icon:27,steps:[
   row('다정의 말수첩','커서도 다정의 목소리를 떠올릴 수 있게 적어 줘.',
     ['바테 가자!',17],['밭에 가자!',17,'이 수첩에는 들린 소리 그대로 쓰기로 했어.'],['호박밭에 가자!',20,'다정이 실제로 한 말에 ‘호박’이 있었나?']),
   row('이웃의 씨앗책','‘밭’의 모양을 살려 인쇄할 문장을 골라 줘.',
     ['밭에 가자!',1],['바테 가자!',1,'‘밭’ 뒤에 ‘에’가 붙어도 ‘밭’의 모양을 남기기로 했지.'],['바태 가자!',1,'책에서 ‘밭’을 찾을 수 있도록 적어 봐.'])
  ]},
  11:{title:'지도 위 빨간 단추',icon:23,steps:[
   row('세운 곳','한국광복군이 처음 생긴 곳에 빨간 단추를 놓아 줘.',
     ['충칭',23],['경성',23,'경성은 다정의 집이 있는 곳이야. 거기엔 파란 단추를 놓았어.'],['광주',23,'광주는 보람이 사는 곳이야. 손님은 어느 나라의 도시에 별을 그렸어?']),
   row('세운 사람들','빨간 단추 옆에 붙일 쪽지는 어느 거지?',
     ['대한민국 임시정부',32],['신문사',8,'군대를 세운 곳과 소식을 알린 곳은 달라. 공책의 쪽지를 봐.'],['모란인쇄소',27,'인쇄소는 소식을 전해 들은 곳이야. 손님의 말에서 정부 이름을 찾아봐.'])
  ]},
  13:{title:'할머니와의 약속 지키기',icon:5,steps:[
   row('집에서 읽기','다정이 집에서 가족과 읽고 싶어 해. 어느 도장을 찍을까?',
     ['읽어도 좋아',25],['다시 물어봐',5,'집 안 식구들끼리 읽을 땐 뭐라고 하셨어?'],['지워야 해',17,'할머니는 당신의 말이 사라질까 봐 찾아오셨어.']),
   row('이웃에게 나눠 주기','다른 집에도 책을 보낼 수 있을까?',
     ['다시 물어봐',5],['그대로 보내',25,'허락받은 곳이 집 안이었는지 다른 집이었는지 살펴봐.'],['영영 못 보내',17,'다시 물어봐 달라는 말은 영영 안 된다는 뜻일까?'])
  ]}
};

export function puzzleFor(s){
  const puzzle=puzzles[s.i];
  // Older saves issued from the original three-choice quiz retain their choices.
  if(!puzzle||s.d.wrong.length||s.d.excluded!==null)return null;
  return puzzle;
}
export function activeRow(s){
  return puzzleFor(s)?.steps[s.d.part||0];
}
export function availablePieces(s){
  const row=activeRow(s);
  return row?row.pieces.filter(p=>!(s.d.missed||[]).includes(p.id)):[];
}
export function checkBoard(s){
  if(s.d.part===undefined&&s.d.missed===undefined)return true;
  const {part,missed}=s.d;
  const count=puzzles[s.i]?.steps.length||0;
  if(!Number.isInteger(part)||part<0||part>count||!Array.isArray(missed)||
    !missed.every(id=>id===1||id===2)||missed.length!==new Set(missed).size)return false;
  if(part===0&&!missed.length)return true;
  if(!puzzleFor(s)||part===count&&s.phase==='search')return false;
  return (s.d.pins.length===2||part===0&&s.d.tool)&&(part<count||missed.length===0);
}
