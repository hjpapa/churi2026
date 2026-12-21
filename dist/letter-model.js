import { volumes } from './river-story.js';
import { sceneAction } from './scene-actions.js';
import { marginLetters } from './margin-letters.js';

// Fixed positions in letter-stamps.webp, independent of chapter order or edition.
// Each drawing brings one small gesture into the neighborhood library in 2026.
const keepsakes = {
  'treaty-rumor': [0, '손자국 난 신문', '윤슬이 낡은 신문 그림을 보며 한 줄을 소리 내어 읽었다. 숨이 모자랄 즈음, 옆에서 지우가 다음 줄을 받아 읽었다.'],
  'annex-dates': [1, '빨간 연필', '지우가 손을 쫙 펴자 윤슬이 연필로 손 모양을 따라 그렸다. “네 새끼손가락이 왜 이렇게 짧지?” 지우가 슬쩍 접어 둔 새끼손가락을 폈다. 둘은 웃음을 참느라 입을 틀어막았다.'],
  'march-door': [2, '파란 얼룩이 진 종이', '파란 얼룩이 섬처럼 보였다. “누가 먼저 저 섬까지 가나 해 볼까?” 지우가 손가락 두 개로 헤엄치는 시늉을 했다. 반대쪽에서는 윤슬의 손가락이 첨벙첨벙 헤엄쳐 왔다.'],
  'march-name': [3, '꿰맨 꽃신', '지우가 운동화 코를 꽃신 그림 옆에 대 보았다. “이 아이도 나처럼 돌멩이를 차고 다녔을까?” 윤슬이 신발 밑창에서 조그만 돌 하나를 빼냈다.'],
  children: [4, '종이 바람개비', '윤슬이 종이 한 장으로 바람개비를 접었다. “지우 씨, 불어 보시죠.” 윤슬이 두 손으로 바람개비를 내밀자 지우도 꾸벅 인사하고는 볼이 빵빵해지도록 숨을 들이마셨다. “후우!”'],
  june: [5, '날아온 종이', '창문으로 바람이 들어오자 쪽지 끝이 팔랑팔랑 손을 흔들었다. 지우가 쪽지를 향해 살짝 손을 흔들었다. 그 모습을 본 윤슬도 책상 밑에서 몰래 손을 흔들었다.'],
  'gwangju-scope': [6, '단풍잎 봉투', '윤슬은 방학 때 쓰다 만 편지를 떠올렸다. 오늘은 봉투가 필요 없었다. “지우야, 나 방학 때 너 진짜 보고 싶었어.”'],
  'gwangju-voice': [7, '빨간 실이 감긴 실패', '윤슬이 책상에 빨간 실을 길게 늘어놓았다. “이 끝은 우리 집, 저 끝은 너희 집.” 지우가 두 끝을 맞댔다. “이제 우리 바로 옆집에 산다!”'],
  village: [8, '호박씨 세 알', '쪽지에 그려진 호박씨 한 알에서 싹이 돋고 있었다. 지우가 그 위에 투명한 종이를 대고 줄기를 길게 그렸다. “어, 벌써 종이 끝이야!” 윤슬이 옆에 종이를 한 장 더 붙여 주었다.'],
  spelling: [9, '늙은 호박', '지우가 호박 그림을 똑똑 두드렸다. 책상 밑에서 똑똑 답이 왔다. 윤슬은 모르는 척하며 재빨리 주먹을 폈다.'],
  runner: [10, '돋보기', '윤슬과 지우가 책상 위에서 손가락 달리기 시합을 했다. 거의 다 왔을 때 지우가 멈췄다. “잠깐, 신발 끈이 풀렸어요.” 손가락에 신발도 없으면서.'],
  chongqing: [11, '실로 이은 단추', '지우가 옷소매의 단추를 톡 눌렀다. “따르릉!” 윤슬도 제 단추를 누르고는 전화를 받는 시늉을 했다. “여보세요? 잘 들립니다.”'],
  'language-meaning': [12, '칸볕', '책 위에 가느다란 햇볕이 들었다. “책에 비치니까 책볕인가?” 윤슬이 묻자 지우가 볕 아래 손을 내밀었다. “지금은 손볕!” 윤슬이 그 위에 손을 포갰다. “그럼 지금은?”'],
  'language-permission': [13, '공책 속 쪽지', '지우가 쪽지를 소리 내어 읽으려다 윤슬 쪽으로 바짝 붙었다. “여백의 친구한테 온 거니까, 우리 둘만 들리게 읽자.”'],
  'freedom-wait': [14, '빈 의자', '옆자리 의자가 비어 있었다. 윤슬이 가방을 올려놓으려다, 복도에서 안을 기웃대는 아이를 보고 의자를 슬며시 빼 주었다.'],
  'freedom-thread': [15, '붉은 실로 묶은 원고', '쪽지 끝에 작은 실 고리가 달려 있었다. 윤슬의 새끼손가락이 쏙 들어갔다. 누군가 오래전에 윤슬의 손가락 굵기를 재 놓은 것 같았다.']
};

const years = new Map(volumes.flatMap(volume =>
  volume.puzzles.map(puzzle => [puzzle.id, puzzle.year ?? volume.year])
));

export function letterFor(id, moment) {
  if (!years.has(id)) return null;
  const action = sceneAction(id, moment);
  if (!action) return null;
  const { from, lines } = marginLetters[id];
  const [stamp, object, echo] = keepsakes[id];
  return { id, moment, year: years.get(id), from, message: lines[moment], stamp, object, echo, action };
}

export function runLetters(history) {
  return history.map(item => letterFor(item.id, item.moment)).filter(Boolean);
}

// Only keep the action IDs in the save. A second playthrough may earn the other reply.
export function letterKey(letter) {
  return letter.id + '/' + letter.moment;
}

export function collectedLetters(keys) {
  const earned = new Set(keys);
  const result = [];
  for (const id of years.keys()) {
    for (const moment of [0, 1]) {
      const letter = letterFor(id, moment);
      if (earned.has(letterKey(letter))) result.push(letter);
    }
  }
  return result;
}
