// In a case, the two clues can be found in either order.
// Each question belongs to the matching witness, including alternate witnesses.
import { entriesFor } from './new-threads.js';

const cases = {
  ...entriesFor('missions'),
  'treaty-rumor': {
    title: '황제와 대신들은 모두 을사늑약에 찬성했을까?',
    voice: '아이가 신문을 꼭 쥐고 물었어. “우리 황제도 찬성하셨다고 할머니께 말씀드려도 돼요?” 소문이 맞는지 같이 알아보자.',
    clues: {
      palace: '황제께서 뭐라고 대답하셨는지 찾아봐.',
      ministers: '‘대신’은 나라의 중요한 일을 맡은 사람이야. 조약에 찬성한 대신은 몇 명일까?',
      messenger: '신문을 돌리던 형은 황제가 뭐라고 답하셨다고 들었을까?',
      visitors: '손님의 말에 따르면 조약에 찬성한 대신은 몇 명일까?'
    }
  },
  'annex-dates': {
    title: '8월 22일과 29일에는 각각 무슨 일이 있었을까?',
    voice: '일본이 우리나라를 빼앗은 일을 공책에 적었어. 남편은 8월 22일, 나는 8월 29일이라고 썼지. 둘 중 하루는 지워야 할까?',
    clues: {
      desk: '서명은 문서에 자기 이름을 쓰는 일이야. 두 사람은 언제 서명했을까?',
      street: '사람들이 거리에서 병합 소식을 들은 날은 며칠일까?'
    }
  },
  'march-door': {
    title: '인쇄소는 언제 문을 잠갔을까?',
    voice: '우리 인쇄소가 처음부터 문을 잠갔다는 소문이 돌아. 만세 소리가 났을 때 문이 열려 있었는지 알아보자.',
    clues: {
      paper: '막례 아주머니가 종이를 밀기 전에 무슨 소리가 났을까?',
      bolt: '빗장은 문을 잠그는 나무 막대야. 아버지는 언제 빗장을 걸었을까?',
      loader: '처음 만세 소리가 들렸을 때 종이 묶음은 어디에 있었을까?',
      dust: '빗장에서 가루가 떨어질 때 종이 묶음은 문 안에 있었을까, 밖에 있었을까?'
    }
  },
  'march-name': {
    title: '막례 아주머니는 어느 부분을 빼 달라고 하셨을까?',
    voice: '신발 이야기를 인쇄하려고 했더니 아주머니가 원고에 빨간 줄을 그으셨어. 글을 다 지워야 할까?',
    clues: {
      mark: '빨간 표시가 가리키는 줄을 찾아봐.',
      type: '원고의 둘째 줄에 어떤 글자가 놓였을까?'
    }
  },
  'gwangju-scope': {
    title: '보람이는 언제, 어디서 편지를 썼을까?',
    voice: '광주에서 학생들이 독립을 외쳤대. 그런데 보람이가 보낸 편지엔 ‘여긴 온종일 조용해’라고 쓰여 있어. 두 이야기가 모두 사실일 수 있을까?',
    clues: {
      date: '편지를 쓴 날을 알려 주는 문장을 찾아봐.',
      room: '보람이가 편지를 쓰던 곳은 어디였을까?',
      tomorrow: '편지 속 ‘내일’을 보면 쓴 날을 알 수 있어.',
      floor: '보람이가 ‘여기’라며 짚은 곳은 어디였을까?'
    }
  },
  'gwangju-voice': {
    title: '모퉁이 너머에서 벌어진 일을 누가 직접 봤을까?',
    voice: '보람이와 순주가 시위 이야기를 들려줬어. 두 사람이 직접 본 일과 전해 들은 일을 구별해서 쓰고 싶어.',
    clues: {
      corner: '보람이는 학생들을 어디까지 봤을까?',
      friend: '모퉁이 너머 이야기는 누가 들려줬을까?'
    }
  },
  'language-meaning': {
    title: '할머니가 말한 ‘칸볕’은 뭘까?',
    voice: '우리 집에서만 쓰는 말을 모으고 있어. ‘칸볕’을 그림으로 그리려면 어디에, 얼마나 크게 그려야 할까?',
    clues: {
      shape: '햇빛 한 조각의 크기를 알려 주는 말을 찾아봐.',
      where: '햇빛이 어디에 비칠 때 ‘칸볕’이라고 불렀을까?',
      palm: '무엇으로 햇빛을 다 가릴 수 있었을까?',
      slide: '서랍을 닫으면 햇빛이 어디로 옮겨 갈까? 그때도 ‘칸볕’이라고 할까?'
    }
  },
  'language-permission': {
    title: '할머니의 말을 어디까지 전해도 될까?',
    voice: '내가 막례 할머니의 말씀을 쪽지 두 장에 받아 적었어. 할머니가 허락하신 일은 뭐고, 다시 여쭤봐야 할 일은 뭘까?',
    clues: {
      read: '누구와 함께 읽어도 좋다고 하셨을까?',
      print: '무엇을 하기 전에 다시 물어야 할까?'
    }
  },
  'freedom-wait': {
    title: '광복 날, 할머니는 왜 조용하셨을까?',
    voice: '가게 앞에서 몇 사람이 만세를 외칠 때, 막례 할머니는 내 손을 꼭 잡고 문만 바라보셨어. 그때 할머니는 무슨 생각을 하셨을까?',
    clues: {
      joy: '내 손을 꼭 잡으셨을 때 어떤 마음이셨을까?',
      chair: '할머니가 문 쪽에 귀를 기울이신 이유를 찾아봐.',
      sing: '할머니는 어떤 마음으로 내 손을 잡았다고 하셨을까?',
      steps: '할머니가 기다리시던 소리는 무엇일까?'
    }
  },
  'freedom-thread': {
    title: '이제 원고의 빈칸에 막례 할머니의 이름을 써도 될까?',
    voice: '엄마가 열두 살 때부터 간직해 온 원고야. 그때 우리 가족이 한 약속을 읽고 오늘 할머니가 하신 말씀과 비교해 보자.',
    clues: {
      past: '1919년에 왜 이름 자리를 비워 두었을까?',
      now: '1945년 막례 할머니가 직접 정하신 일은 뭘까?'
    }
  }
};

// The album and the speaker at the card table share one portrait per life stage.
// A chapter can span two years. Use the date of the case, even in older saves.
export const portraitAlbum = [
  {
    file: 'okbun', name: '옥분', years: [1905, 1910], label: '1905년과 1910년',
    bio: '은서의 어머니. 인쇄소에 찾아온 아이의 질문에 답하려고 신문과 쪽지를 모은다. 그렇게 이 가족의 첫 공책이 탄생한다.'
  },
  {
    file: 'eunseo', name: '은서', years: [1919], label: '1919년, 열두 살',
    bio: '모란인쇄소에서 자랐다. 글자가 거꾸로 새겨진 활자도 척척 읽는다. 인쇄소 문 앞에서 들은 만세 소리를 공책에 적는다.'
  },
  {
    file: 'eunseo-1923', name: '은서', years: [1923, 1926], label: '1923년, 열여섯 살',
    bio: '빨간 댕기를 맨 은서가 노란 저고리를 입은 복이와 나란히 선다. 오늘은 둘이서 골목 아이들에게 토끼 이야기를 읽어 주는 날이다.'
  },
  {
    file: 'eunseo-1929', name: '은서', years: [1929, 1931, 1933], label: '1929년, 스물두 살',
    bio: '머리를 틀어 올려 비녀를 꽂은 은서. 사촌 보람이 보낸 편지의 한마디가 마음에 걸려 광주로 향한다.'
  },
  {
    file: 'eunseo-1936', name: '은서', years: [1936, 1940], label: '1936년, 스물아홉 살',
    bio: '이제는 여섯 살 다정의 엄마가 되었다. 어제보다 더 빨리 달리고 싶다는 딸과 함께 신문에 실린 마라톤 선수의 사진을 들여다본다.'
  },
  {
    file: 'dajeong', name: '다정', years: [1942], label: '1942년, 열두 살',
    bio: '은서의 딸. 엄마가 공책 가장자리에 적어 둔 글을 읽고, 책에 실린 적 없는 이웃들의 이야기를 모은다.'
  },
  {
    file: 'dajeong-1945', name: '다정', years: [1945], label: '1945년, 열다섯 살',
    bio: '광복을 맞은 날, 막례 할머니와 함께 의자를 문 앞으로 옮긴다.'
  },
  {
    file: 'makrye-1945', name: '한막례', years: [], label: '1945년',
    bio: '열두 살 은서가 만났던 종이 장수 막례 아주머니다. 세월이 흘러 머리가 하얗게 센 지금은 은서의 딸 다정과 공책을 펼친다.'
  }
];
export const portraits = Object.fromEntries(portraitAlbum.flatMap(person =>
  person.years.map(year => [year, person])
));
export const mission = puzzle => cases[puzzle.id];

export function soughtClue(puzzle, pins) {
  return puzzle.solution.proof.find(ref => !pins.some(pin => pin.card === ref.card && pin.line === ref.line));
}

export function clueTask(puzzle, pins, openId) {
  const clues = mission(puzzle).clues;
  const wanted = soughtClue(puzzle, pins);
  return clues[openId] || clues[wanted?.card] || puzzle.question;
}

export function wrongLine(puzzle, card, pins) {
  const clues = mission(puzzle).clues;
  if (clues[card.id]) return '이 카드에 단서가 있어. 다른 문장도 읽어 봐. ' + clues[card.id];
  return '이 카드에는 찾는 단서가 없어. ‘다른 카드 보기’를 눌러 봐. ' + clueTask(puzzle, pins);
}

// Explicit hints follow the open card, even when automatic guidance is off.
export function evidenceHint(puzzle, { pins, card, assisted, step }) {
  if (step === 'theories') return puzzle.hint;
  const wanted = soughtClue(puzzle, pins);
  if (card) {
    const ref = puzzle.solution.proof.find(item => item.card === card);
    if (!ref) return '이 카드에는 이번 사건을 풀 단서가 없어. ‘다른 카드 보기’를 눌러 봐.';
    if (pins.some(pin => pin.card === card && pin.line === ref.line)) {
      return wanted ? '이 카드에서는 이미 단서를 찾았어. ‘다른 카드 보기’를 눌러 봐.'
        : '이 카드의 단서는 잘 골랐어. 이제 ‘두 단서로 추리하기’를 눌러 봐.';
    }
    return clueTask(puzzle, pins, card);
  }
  if (!wanted || pins.length === 2) return puzzle.hint;
  const task = clueTask(puzzle, pins);
  const target = puzzle.cards.find(item => item.id === wanted.card);
  return assisted ? '〈' + target.title + '〉 카드를 열어 봐. ' + task : task;
}

// A conclusion and its supporting lines are checked separately.
export function checkDeduction(puzzle, { pins, theory }) {
  const option = puzzle.options.find(item => item.id === theory);
  if (pins.length !== 2 || !option) return null;
  if (option.id !== puzzle.solution.option) return { kind: 'theory', reason: option.feedback };
  const missed = pins.flatMap((pin, index) =>
    puzzle.solution.proof.some(ref => ref.card === pin.card && ref.line === pin.line) ? [] : [index]);
  if (!missed.length) return { kind: 'solved' };
  const reason = missed.length === 1
    ? '추리는 맞았어! 〈' + puzzle.cards.find(card => card.id === pins[missed[0]].card).title + '〉에서 고른 문장만 다시 살펴봐.'
    : '추리는 맞았어! 두 문장 모두 이 추리의 근거로 쓰기 어려워.';
  return { kind: 'evidence', missed, reason };
}
