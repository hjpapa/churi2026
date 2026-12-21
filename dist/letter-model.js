import { volumes } from './river-story.js';
import { sceneAction } from './scene-actions.js';
import { marginLetters } from './margin-letters.js';

// Fixed positions in letter-stamps.webp, independent of chapter order or edition.
// Each drawing brings one small gesture into the school library in 2026.
const keepsakes = {
  'treaty-rumor': [0, '손자국 난 신문', '윤슬이 낡은 신문 그림을 보며 한 줄을 소리 내어 읽었다. 숨이 모자랄 즈음, 옆에서 지우가 다음 줄을 받아 읽었다.'],
  'annex-dates': [1, '빨간 연필', '윤슬이 연필을 눕혀 지우의 새끼손가락을 따라 그렸다. “이렇게 작았어?” “그거 내 손톱인데.” 둘은 소리 없이 웃느라 책상을 꽉 잡았다.'],
  'march-door': [2, '파란 물이 든 종이', '파란 얼룩이 섬처럼 보였다. 지우가 손끝으로 물살을 갈랐다. 윤슬도 손가락 두 개로 첨벙첨벙, 반대쪽에서 헤엄쳐 왔다.'],
  'march-name': [3, '기운 꽃신', '지우가 운동화 코를 꽃신 그림 옆에 대 보았다. “이 아이도 나처럼 돌멩이를 차고 다녔을까?” 윤슬이 신발 밑창에서 조그만 돌 하나를 빼냈다.'],
  children: [4, '종이 바람개비', '윤슬이 종이 한 장으로 바람개비를 접었다. “지우 씨, 불어 보시죠.” 정중하게 내민 손에 지우도 두 손으로 공손히 바람을 모았다.'],
  june: [5, '날아온 종이', '창에서 들어온 바람이 쪽지 끝을 들었다 놓았다. 지우는 슬쩍 손을 흔들었다. 들킨 줄도 모르고. 윤슬도 책상 밑에서 손을 흔들었다.'],
  'gwangju-scope': [6, '단풍잎 봉투', '윤슬은 방학 때 쓰다 만 편지를 떠올렸다. 오늘은 봉투가 필요 없었다. “지우야, 나 방학 때 너 진짜 보고 싶었어.”'],
  'gwangju-voice': [7, '빨간 실패', '윤슬이 책상에 실로 골목을 만들었다. 두 집 사이가 너무 멀어서 길을 한 번 접었더니, 지우네 집이 바로 옆집이 됐다.'],
  village: [8, '호박씨 세 알', '쪽지에 그린 호박씨 하나가 싹을 틔우고 있었다. 지우는 투명한 종이를 위에 대고 연필로 줄기를 길게 길렀다. 어느새 책상 끝이었다.'],
  spelling: [9, '늙은 호박', '지우가 호박 그림을 똑똑 두드렸다. 책상 밑에서 똑똑 답이 왔다. 윤슬은 모르는 척하며 재빨리 주먹을 폈다.'],
  runner: [10, '돋보기', '윤슬과 지우가 검지와 중지로 책상 끝까지 달렸다. 거의 다 왔을 때 지우가 멈췄다. “잠깐, 신발 끈이 풀렸어요.” 손가락에 신발도 없으면서.'],
  chongqing: [11, '실로 이은 단추', '지우가 옷소매의 단추를 톡 눌렀다. 윤슬도 제 단추를 누르며 받았다. “여보세요? 잘 들립니다.”'],
  'language-meaning': [12, '칸볕', '책등 사이로 가느다란 볕이 들었다. “책볕?” 지우가 손을 내밀었다. “지금은 손볕.” 윤슬이 그 위에 손을 포갰다. “그럼 지금은?”'],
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
