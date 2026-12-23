// Optional conversations with fictional characters. The player can keep one on the solved page.
import { entriesFor } from './new-threads.js';

export const conversations = {
  ...entriesFor('conversations'),
  'treaty-rumor': {
    person: '신문을 나르는 아이', ask: '할머니는 신문에서 어느 부분을 두 번 읽어 달라고 하셔?',
    reply: '날짜요. “오늘이 며칠이냐?” 하셔서 대답하면 꼭 한 번 더 물으세요. 제가 신문을 술술 읽게 된 날을 기억해 두신대요.'
  },
  'annex-dates': {
    person: '옥분', ask: '두 날짜 사이에 남은 빈칸에는 뭘 적을 거예요?',
    reply: '은서 손가락 하나가 쏙 들어가는 데 말이지? 거기다 신발 두 짝을 거꾸로 그려 둘까 봐. 나중에 은서가 보면 “엄마, 왼발이랑 오른발이 바뀌었잖아!” 하고 웃겠지.'
  },
  'march-door': {
    person: '은서', ask: '그날 너도 만세를 불렀어?',
    reply: '입은 이렇게 크게 벌렸어. 근데 내 목소리가 들리지 않는 거야. 이따 밤에 이불 안에서 한 번 더 해 볼래. 그땐 들리겠지?'
  },
  'march-name': {
    person: '막례', ask: '아주머니, 그 신발 주인은 누굴까요?',
    reply: '모르지. 그래도 발끝으로 돌을 톡톡 차는 아이라는 건 알아. 여기 봐. 다른 데는 말짱한데 신발 앞코만 이렇게 닳았잖니.'
  },
  'gwangju-scope': {
    person: '보람', ask: '편지 맨 끝은 왜 구겨졌어?',
    reply: '한 줄만 더 쓰고 싶어서 편지 끝을 자꾸 꼭 쥐었거든. “언니, 광주에 좀 와.” 딱 일곱 글자인데, 그걸 못 썼네.'
  },
  'gwangju-voice': {
    person: '순주', ask: '그때 손을 잡은 친구 이름은 기억나?',
    reply: '이름은 못 물었어. 내 손이 차갑다고 자기 소매 속으로 쏙 넣어 준 건 기억나. 다음에 만나면 내가 먼저 손을 내밀 거야.'
  },
  'language-meaning': {
    person: '다정', ask: '네가 새로 이름 붙이고 싶은 것도 있어?',
    reply: '엄마가 책 읽다 졸면 턱이 조금씩 내려오거든. 그러다 책장에 코가 톡 닿는 소리. 그걸 뭐라고 부르면 좋을까?'
  },
  'language-permission': {
    person: '막례 할머니', ask: '할머니가 제일 좋아하는 말은 뭐예요?',
    reply: '“한 술 더.” 밥 다 먹었다는 사람한테도 한 술만 더 뜨라고 붙잡을 수 있잖니. 조금 더 같이 앉아 있고 싶을 때 쓰는 말이란다.'
  },
  'freedom-wait': {
    person: '다정', ask: '할머니 옆에 앉아서 무슨 말을 했어?',
    reply: '할머니랑 발을 나란히 놓고 누구 발이 더 큰지 재 봤어. 내 발이 벌써 더 크더라. 그 얘길 하느라 할머니랑 한참 발을 붙이고 있었어.'
  },
  'freedom-thread': {
    person: '막례 할머니', ask: '할머니 이름이 찍힌 첫 장은 누구한테 먼저 보여 드릴까요?',
    reply: '나부터 보여 다오. 손끝에 먹이 좀 묻어도 괜찮지? 내가 내 이름 석 자를 한 자씩 짚어 보고 싶어서 그래.'
  }
};

export function conversationLines(id) {
  const {person, ask, reply} = conversations[id];
  return ['내가 물었다. “' + ask + '”', person + '의 대답. “' + reply + '”'];
}
