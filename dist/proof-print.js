import { elem as piece } from './elements.js';
// The printed page uses the same witnesses and lines that the player connected.

function thumbnail(puzzleId, cardId) {
  const picture = piece('img', 'proof-picture');
  picture.src = './assets/cards/' + puzzleId + '--' + cardId + '.webp';
  picture.alt = '';
  return picture;
}

export function renderMemory(memory) {
  const wrap = piece('section', 'proof-memory');
  wrap.setAttribute('aria-label', '다정이 나란히 펼쳐 본 두 기록');
  const pair = piece('div', 'memory-pair');
  for (const { year, id, card, line } of memory.cards) {
    const quote = piece('figure', 'memory-card');
    quote.append(thumbnail(id, card.id), piece('figcaption', '', year + '년 · ' + card.title),
      piece('p', '', line));
    pair.append(quote);
  }
  wrap.append(piece('p', '', memory.lines[0]), pair, piece('p', 'memory-voice', memory.lines[1]));
  return wrap;
}

function doorSequence() {
  const strip = piece('ol', 'proof-sequence');
  strip.setAttribute('aria-label', '인쇄소 앞에서 일어난 순서');
  const events = [
    ['sound', '처음', '만세가 들렸다'],
    ['paper', '그다음', '종이가 들어왔다'],
    ['bolt', '마지막', '빗장을 걸었다']
  ];
  for (const [cardId, time, event] of events) {
    const frame = piece('li', 'proof-frame');
    frame.append(thumbnail('march-door', cardId), piece('span', 'proof-time', time), piece('strong', '', event));
    strip.append(frame);
  }
  return strip;
}

export function renderProofPrint(puzzle) {
  const sheet = piece('section', 'proof-print');
  sheet.setAttribute('aria-label', '내가 밝혀낸 일');
  const answer = puzzle.options.find(item => item.id === puzzle.solution.option);
  if (puzzle.id === 'march-door') sheet.append(doorSequence());
  else sheet.append(piece('p', 'proof-answer', answer.text));
  sheet.append(piece('p', 'proof-link', answer.feedback));
  const sources = piece('details', 'proof-sources');
  sources.append(piece('summary', '', '내가 고른 두 문장 다시 보기'));
  for (const ref of puzzle.solution.proof) {
    const card = puzzle.cards.find(item => item.id === ref.card);
    const entry = piece('div', 'proof-quote');
    const copy = piece('div', '');
    copy.append(piece('strong', '', card.title), piece('p', '', card.lines[ref.line]));
    entry.append(thumbnail(puzzle.id, card.id), copy);
    sources.append(entry);
  }
  sheet.append(sources);
  return sheet;
}
