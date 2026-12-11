// The printed page uses the same witnesses and lines that the player connected.
function piece(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}

function thumbnail(puzzleId, cardId) {
  const picture = piece('img', 'proof-picture');
  picture.src = './assets/cards/' + puzzleId + '--' + cardId + '.webp';
  picture.alt = '';
  return picture;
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
