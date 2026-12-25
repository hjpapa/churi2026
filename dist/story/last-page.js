import {modernEpilogues} from './river-story.js';

// No secrets, names or free text from the child. Each answer foregrounds
// another pair of clues. Only the index of the bookmark stays on this device.
export const promises=[
 {year:'1905 · 1945',title:'작은 목소리까지 듣기',icon:19,
  answer:'‘모두’라고 쓰기 전에, 조용히 있던 사람한테도 물어볼래.',
  echo:'1905년에는 황제의 대답이, 1945년에는 막례 할머니의 침묵이 ‘모두’라는 말에 가려질 뻔했어.',
  today:'다음 날, 학급 신문에 ‘우리 반은 모두 운동회를 좋아한다’고 쓰던 윤슬이 뒷자리 친구에게 물었다. “넌 어땠어?”\n“난 달리기가 무서웠어. 그래도 꼴찌로 들어올 때 너희가 내 이름을 불러 준 건 좋았어.”\n윤슬은 ‘모두’를 지우고, 친구 쪽으로 공책을 돌렸다. “이 말, 같이 써 볼까?”'},
 {year:'1929',title:'본 것과 들은 것 구별하기',icon:5,
  answer:'다른 사람에게 전할 때는 내가 어디까지 봤는지 먼저 말할래.',
  echo:'보람은 모퉁이까지 봤어. 그 너머에서 잡은 손은 순주가 들려준 이야기였지.',
  today:'다음 날, 지우가 넘어졌다는 말이 복도에 퍼졌다. “내가 본 건 지우가 쪼그려 앉는 데까지야.”\n윤슬은 지우를 찾아갔다. “혹시 어디 다쳤어?”\n지우가 웃으며 손바닥을 폈다. 어제 운동화에서 빠진 빨간 실 한 올이 놓여 있었다.'},
 {year:'1919 · 1945',title:'다시 물을 자리 남기기',icon:4,
  answer:'친구가 자기 이야기를 다시 정할 수 있게, 바꿔 쓸 자리를 남길래.',
  echo:'1919년에 비워 둔 이름을 26년 뒤에야 밝힐 수 있었어. 막례 할머니가 직접 마음을 정하고 대답해 주신 덕분이야.',
  today:'다음 날, 윤슬은 지우에게 책 한 권을 건넸다. “나중에 마음이 바뀌면 말해 줘. 풀 수 있게 묶었어.”\n지우가 맨 끝에 달린 실을 만져 보았다. “이 매듭 묶는 법, 나한테도 가르쳐 줄래?”\n두 아이가 책상에 나란히 앉았다.'}
];
export const lastArt='art/final-window.webp';
export const lastAlt='도서관 유리창에 옛 인쇄소가 비친 듯하다. 책과 꽃신을 든 막례와 다정이 윤슬과 지우를 바라보며 웃는다.';
export const libraryAlt='노란 옷을 입은 윤슬과 초록 줄무늬 옷을 입은 지우가 운동화 앞코에 빨간 실로 기운 다섯 땀을 살펴본다.';
export function finalPages(id){
  const page=modernEpilogues[id];
  return [
    {title:page.title,body:page.body[2],art:'art/final-library.webp',alt:libraryAlt},
    {title:id==='signed'?'책을 품고':'함께 걷는 소리',body:page.lastLine,art:id==='signed'?'art/today-signed.webp':'art/today.webp',alt:'헌 운동화와 작은 녹음기가 놓인 도서관 창가.'},
    {title:'두 번 만난 말',art:'art/story-freedom-wait.webp',alt:'광복을 맞은 날, 막례 할머니와 다정이 손을 꼭 잡고 앉아 있다.',
     body:'“이상하다. 여기 똑같은 말이 또 나와.”\n1905년 옥분의 공책에는 ‘모두 찬성했대.’ 1945년 다정의 원고에는 ‘모두 목청껏 외쳤다.’\n지우가 두 번째 ‘모두’를 손가락으로 가렸다.'},
    {title:'그날 거기 있던 사람',art:lastArt,alt:lastAlt,
     body:'“이 한 줄만 남았으면, 우린 할머니가 거기 계신 줄도 몰랐겠다.”\n할머니가 기다린 발소리가 그날 들렸는지는 책에 없었다. 그래도 기뻐서 다정의 손을 꼭 잡았다는 말은 남아 있었다.\n윤슬도 책상 밑으로 손을 뻗었다. 지우가 그 손을 꼭 잡았다.'},
    {title:'오늘 같은 날',art:'art/story-language-meaning.webp',alt:'다정이 인쇄소의 활자 칸에 든 작은 햇빛 한 조각을 가리키고 은서가 지켜본다.',
     body:'창틀 사이로 햇빛이 들어와 도서관의 낡은 활자 서랍 한 칸을 채웠다. 꼭 손바닥만 했다. 지우가 먼저 알아봤다. “칸볕이다!”\n우리말 사전을 만들던 사람들이 일제에 붙잡혀 가던 1942년, 다정은 ‘칸볕’이라는 집안말을 적어 두었다. 둘이 볕에 손을 포갰다. 여든네 해를 건너온 말이 손등에 앉았다.'},
    {title:'우리가 쓰는 말',art:'art/final-library.webp',alt:libraryAlt,
     body:'거리에서 독립을 외친 학생들, 멀리 충칭에서 한국광복군을 세운 사람들. 윤슬은 첫 장부터 만난 얼굴들을 떠올렸다.\n“그 사람들이 기다리던 날이 이런 날이기도 했을까?”\n“어떤 날?”\n“너랑 내가 여기 앉아서, 우리말로 우리 이야기를 마음껏 쓰는 날.”'},
    {title:'다음 장은 누가 쓰지?',art:lastArt,alt:lastAlt,
     body:'“윤슬아, 백 년 뒤에 누가 우리 책을 읽으면 오늘 우리도 보일까?”\n윤슬은 책을 맨 뒤까지 펼쳤다. 다정이 남겨 둔 빈 종이 한 장. 모서리에는 잡아당길 수 있게 실 한 뼘이 남아 있었다.\n“그럼 우리도 한 줄 남겨 두자. 다음에 이 책을 펼칠 아이한테.”'}
  ];
}
