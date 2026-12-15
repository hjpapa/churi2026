// In a case, the two clues can be found in either order.
// Each question belongs to the matching witness, including alternate witnesses.
const cases = {
  'march-door': {
    title: '인쇄소는 언제 문을 잠갔을까?',
    voice: '우리 인쇄소가 처음부터 문을 잠갔다는 소문이 돌아. 만세 소리가 났을 때 문이 열려 있었는지 알아보자.',
    clues: {
      paper: '막례 아주머니가 종이를 밀기 전에 무슨 소리가 났을까?',
      bolt: '빗장은 문을 잠그는 나무 막대야. 아버지는 언제 빗장을 걸었을까?',
      loader: '첫 만세가 들릴 때 종이는 어디에 있었을까?',
      dust: '빗장의 가루가 떨어질 때 종이는 어디에 있었을까?'
    }
  },
  'march-name': {
    title: '막례 아주머니는 무엇을 빼 달랬을까?',
    voice: '신발 이야기를 책에 찍으려는데 아주머니가 빨간 줄을 그으셨어. 글을 다 지워야 할까?',
    clues: {
      mark: '빨간 표시가 가리키는 줄을 찾아봐.',
      type: '원고의 둘째 줄에 어떤 글자가 놓였을까?'
    }
  },
  'gwangju-scope': {
    title: '보람이는 언제, 어디서 편지를 썼을까?',
    voice: '광주 학생들이 독립을 외쳤다는데, 보람이는 조용했다는 편지를 보냈어. 언제, 어디 이야기일까?',
    clues: {
      date: '편지를 쓴 날을 알려 주는 문장을 찾아봐.',
      room: '보람이가 편지를 쓰던 곳은 어디였을까?',
      tomorrow: '편지 속 ‘내일’을 보면 쓴 날을 알 수 있어.',
      floor: '보람이가 ‘여기’라며 짚은 곳은 어디였을까?'
    }
  },
  'gwangju-voice': {
    title: '모퉁이 너머를 본 사람은 누구일까?',
    voice: '보람이와 순주가 시위 이야기를 들려줬어. 둘이 각자 직접 본 장면을 찾고 싶어.',
    clues: {
      corner: '보람이는 학생들을 어디까지 봤을까?',
      friend: '모퉁이 너머 이야기는 누가 들려줬을까?'
    }
  },
  'language-meaning': {
    title: '할머니가 말한 ‘칸볕’은 뭘까?',
    voice: '우리 집에서 쓰는 말을 모으고 있어. 칸볕이 얼마나 크고 어디에 드는지 그려 보고 싶어.',
    clues: {
      shape: '햇빛 한 조각의 크기를 알려 주는 말을 찾아봐.',
      where: '어디에 들어야 칸볕이라고 불렀을까?',
      palm: '무엇으로 햇빛을 다 가릴 수 있었을까?',
      slide: '빛이 어느 자리에서 사라지자 이름도 사라졌을까?'
    }
  },
  'language-permission': {
    title: '할머니의 말을 어디까지 전해도 될까?',
    voice: '할머니가 쪽지를 두 장 주셨어. 허락하신 일과 다시 여쭤봐야 할 일을 가려 보자.',
    clues: {
      read: '누구와 함께 읽어도 좋다고 하셨을까?',
      print: '무엇을 하기 전에 다시 물어야 할까?'
    }
  },
  'freedom-wait': {
    title: '광복 날, 할머니는 왜 조용하셨을까?',
    voice: '다들 해방 만세를 외치던 날, 할머니는 문을 바라보셨어. 그날 마음을 한쪽도 놓치고 싶지 않아.',
    clues: {
      joy: '내 손을 꼭 잡으셨을 때 어떤 마음이셨을까?',
      chair: '할머니가 문 쪽에 귀를 기울이신 이유를 찾아봐.',
      sing: '할머니는 어떤 마음으로 내 손을 잡았다고 하셨을까?',
      steps: '할머니가 기다리시던 소리는 무엇일까?'
    }
  },
  'freedom-thread': {
    title: '붉은 실로 묶인 빈칸에 이름을 넣어도 될까?',
    voice: '엄마가 간직해 온 원고야. 예전에 남긴 약속과 오늘 받은 대답을 맞춰 볼 때가 왔어.',
    clues: {
      past: '1919년에 왜 이름 자리를 비워 두었을까?',
      now: '1945년 막례 할머니가 직접 정하신 일은 뭘까?'
    }
  }
};

export const portraits = ['eunseo', 'eunseo-1929', 'dajeong', 'dajeong-1945'];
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
  return '이 기록으로는 알기 어려워. 다른 카드를 열어 보자. ' + clueTask(puzzle, pins);
}
