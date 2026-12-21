import { volumes as allVolumes, endings, modernEpilogues } from './river-story.js';
import { alternatePackets, recordFailure, triedBefore, chapterCountBefore, chapterTitle, currentYear, inkRule, loadRun, newRun,
  packet, perspective, randomSeed, seriesFor, stored, write, SAVE, LAST, LARGE_TEXT, EDITION } from './river-state.js';
import { cardArt, chapterArt, chapterOpening, collect, epilogueArt, foreword, keepBook, modernBody, notebook, preserveLetters, rememberedProof } from './river-books.js';
import { elem, paragraphs } from './elements.js';
import * as historySources from './river-sources.js';
import { mission, portraits, soughtClue, clueTask, wrongLine, evidenceHint, checkDeduction } from './case-missions.js';
import { conversations, conversationLines } from './river-voices.js';
import { renderProofPrint, renderMemory } from './proof-print.js';
import { renderCaseReader, storyIllustration, readingPosition, restorePosition } from './case-reader.js';
import { letterFor, runLetters } from './letter-model.js';
import { letterReward, letterPicker } from './letter-ui.js';

export { riverActive } from './river-state.js';
export { riverBook, riverBooks, riverCollection, riverLetters, riverNotes } from './river-books.js';

export function riverReset() {
  preserveLetters(loadRun()?.history ?? []);
  write(SAVE, null);
}

function isReading(run) {
  return run.phase === 'opening' || (run.phase === 'puzzle' && run.story?.open === true);
}

function returnLabel(run) {
  if (run.step === 'theories') return '추리로 돌아가기';
  if (run.card) return '펼친 카드로';
  return run.story?.revisit ? '카드로 돌아가기' : '단서 찾기';
}

function nextMove(run) {
  const { volumes } = seriesFor(run);
  if (run.phase !== 'puzzle') {
    const actions = {
      mode: '첫 사건을 시작할 방법을 골라.',
      opening: '첫 장면을 읽고 이번 장에서 받을 도움을 하나 골라 봐.',
      stop: '마지막 추리를 살펴보고 이번 장에 다시 도전해 봐.',
      aftermath: '밝혀낸 이야기를 읽고 다음 장면을 열어 봐.',
      interlude: run.page < 0 ? '누구의 이야기를 따라갈지 골라.' : '선택한 이야기를 이어서 읽어 봐.',
      closing: run.chapter === volumes.length - 1 ? '마지막 원고를 펼쳐 봐.' : '다음 시대로 넘어가자.',
      choice: '마지막에 어떤 이야기를 남길지 골라.',
      ending: '오늘날의 이야기를 펼쳐 봐.',
      epilogue: '2026년의 이야기를 읽고 ‘이 이야기로 책 완성하기’를 눌러.'
    };
    return actions[run.phase];
  }
  const puzzle = packet(volumes[run.chapter].puzzles[run.puzzle], run.files[run.chapter]);
  if (isReading(run)) {
    if (run.puzzle === 0 && run.story.page === 0) return '첫 장면을 다 읽으면 ‘다음 쪽’을 눌러 봐.';
    return '이야기를 읽고 ‘' + returnLabel(run) + '’를 눌러 봐.';
  }
  if (run.step === 'theories') {
    if (triedBefore(run)) {
      const last = checkDeduction(puzzle, run);
      return last?.kind === 'evidence' ? '‘다시 찾기’ 표시가 있는 단서만 바꿔 봐. 맞힌 추리는 그대로 둘게.' : '두 단서를 다시 읽고 다른 추리를 골라 봐.';
    }
    if (run.theory && run.theory === run.confirmedTheory) return '맞힌 추리는 그대로 골라 뒀어. 바꾼 단서와 함께 확인해 봐.';
    return run.theory ? '고른 내용이 두 단서와 맞으면 ‘내 추리 확인하기’를 눌러.' : '두 단서를 모두 설명할 수 있는 추리를 하나 골라 봐.';
  }
  if (run.pins.length === 2) {
    if (run.card && run.pins.some(pin => pin.card === run.card)) return '이 카드에서 고른 문장을 바꾸려면 다른 한 줄을 눌러 봐.';
    if (run.card) return '새 카드를 쓰려면 아래 단서 중 바꾸고 싶은 것을 먼저 눌러 봐.';
    return '아래에서 ‘두 단서로 추리하기’를 누르거나 바꾸고 싶은 단서를 눌러 봐.';
  }
  if (run.card) {
    if (run.pins.some(pin => pin.card === run.card)) return '이미 이 카드에서 단서를 골랐어. 다른 문장을 고르거나 ‘다른 카드 보기’를 눌러 봐.';
    return '단서가 될 문장 한 줄을 눌러 봐.';
  }
  if (!run.history.length && run.assisted) {
    const wanted = soughtClue(puzzle, run.pins);
    const card = puzzle.cards.find(item => item.id === wanted?.card);
    if (card) return (run.pins.length ? '한 줄을 찾았어! 이제 ' : '먼저 ') + '〈' + card.title + '〉 카드를 눌러 봐.';
  }
  return run.pins.length ? '다른 카드에서 단서 한 줄을 더 찾아봐.' : '그림 카드를 한 장 열고 단서가 될 문장을 골라 봐.';
}

// Derive the cover, route and live instruction from the same saved investigation.
export function riverJourney() {
  const run = loadRun();
  if (!run) return null;
  const { volumes, interludes, total } = seriesFor(run);
  const volume = volumes[run.chapter];
  const p = volume.puzzles[run.puzzle];
  let title = volume.title;
  if (run.phase === 'puzzle') {
    title = isReading(run) ? '사건 이야기 · ' + (run.puzzle === 0 && run.story.page === 0 ? volume.title : p.title) : mission(p).title;
  }
  if (run.phase === 'aftermath') title = p.title + ' · 해결';
  if (run.phase === 'interlude') title = interludes[run.chapter].title;
  if (run.phase === 'stop') title = '잉크를 다 썼어';
  if (run.phase === 'choice') title = '마지막 원고';
  if (run.phase === 'ending') title = endings.find(item => item.id === run.ending).title;
  if (run.phase === 'epilogue') title = modernEpilogues[run.ending].title;
  return {
    chapter: run.chapter, year: currentYear(run), phase: run.phase, volumes, total,
    found: run.history.length, title, next: nextMove(run), mode: run.mode,
    ink: run.ink, score: run.history.reduce((sum, item) => sum + item.points, 0)
  };
}

function shuffled(items, seed, salt) {
  const result = [...items];
  let n = (seed ^ salt) >>> 0;
  for (let i = result.length - 1; i > 0; i--) {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((n / 4294967296) * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function cardPicture(puzzleId, card, className, decorative) {
  const art = cardArt(puzzleId, card);
  const image = elem('img', className);
  image.src = art.image;
  image.alt = decorative ? '' : art.alt;
  image.decoding = 'async';
  return image;
}

function scenePlate(art) {
  const picture = elem('img', 'river-scene-plate');
  picture.src = art.image;
  picture.alt = art.alt;
  picture.decoding = 'async';
  return picture;
}

function sourceBlock(vol) {
  const block = elem('aside', 'river-fact');
  const key = vol.sourceIds[0];
  block.append(elem('h3', '', '실제로 있었던 일'), elem('p', '', historySources.highlights[key]));
  const more = elem('details', 'river-outside');
  more.append(elem('summary', '', '역사 이야기와 출처 보기'), paragraphs('river-fact-copy', historySources.sources[key]?.summary || vol.fact));
  const links = elem('nav', 'river-citations');
  links.setAttribute('aria-label', '역사적 사실의 출처');
  for (const id of vol.sourceIds || []) {
    const source = historySources.sources[id];
    if (!source) continue;
    const anchor = elem('a', '', source.institution + ' · ' + source.title);
    anchor.href = source.url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    links.append(anchor);
  }
  more.append(links);
  for (const id of vol.sourceIds || []) {
    const outside = historySources.outsideHistory?.[id];
    if (!outside) continue;
    const detail = elem('details', 'river-outside');
    detail.append(elem('summary', '', outside.date + ' · ' + outside.title),
      elem('p', '', outside.summary));
    const link = elem('a', '', outside.institution + ' · 자료 열기');
    link.href = outside.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    detail.append(link);
    more.append(detail);
  }
  block.append(more);
  return block;
}

export function startRiver(api, entry = 'guided') {
  const panel = api.panel;
  const run = loadRun() || newRun(entry);
  const { volumes, interludes, total } = seriesFor(run);
  let alive = true;
  let message = '';
  let messageType = 'feedback';
  let actions = new Map();
  let focusKey = '';
  let moveHead = true;
  let previousScene = '';
  let scrollTarget = '';
  let cardScroll = 0;
  let stopWatchingPage;
  write(SAVE, run);

  const vol = () => volumes[run.chapter];
  const puzzle = () => packet(vol().puzzles[run.puzzle], run.files[run.chapter]);
  const streak = () => run.history.at(-1)?.streak || 0;
  const score = () => run.history.reduce((sum, item) => sum + item.points, 0);
  const salt = () => run.chapter * 1049 + run.puzzle * 223;
  const cards = () => shuffled(puzzle().cards, run.seed, salt() + 67);
  const theories = () => shuffled(puzzle().options, run.seed, salt() + 83);
  const perk = () => perspective[run.perspectives[run.chapter]];
  const use = () => run.powers[run.chapter];
  // The choice made in 1905 grants one automatic benefit in the 1910 case.
  const keepsake = () => puzzle().id === 'annex-dates' ? run.paths[run.chapter] : null;
  function crossedOut() {
    if (keepsake() !== 'warm-bag') return null;
    const p = puzzle();
    return shuffled(p.options.filter(o => o.id !== p.solution.option), run.seed, salt() + 103)[0].id;
  }
  const isProof = (pin) => puzzle().solution.proof.some(ref => ref.card === pin.card && ref.line === pin.line);

  function save() { write(SAVE, run); }
  function resetDraft() {
    delete run.moment;
    delete run.failedAttempts;
    delete run.confirmedTheory;
    Object.assign(run, { step: 'sources', card: null, pins: [], theory: null, tries: 0, lastFailed: '', hint: false, story: null });
    cardScroll = 0;
  }
  function transition(phase, sound = 'tap') {
    run.phase = phase;
    message = '';
    focusKey = '';
    scrollTarget = '';
    moveHead = true;
    save();
    if (sound) api.sfx(sound);
    render();
  }
  function refresh(text = '', sound = 'tap', type = 'feedback') {
    message = text;
    messageType = type;
    save();
    if (sound) api.sfx(sound);
    render();
  }
  function button(key, cls, callback, label) {
    const b = elem('button', cls, label);
    b.type = 'button';
    b.dataset.riverAction = key;
    actions.set(key, callback);
    return b;
  }
  function control(key, label, callback, variant = '') {
    return button(key, 'river-button ' + variant, callback, label);
  }
  function controls(...buttons) {
    const row = elem('div', 'river-controls');
    row.append(...buttons);
    return row;
  }
  function status(text, type) {
    const node = elem('p', 'river-message is-' + type, text);
    node.setAttribute('role', 'status');
    return node;
  }
  function heading(board, eyebrow, title) {
    const head = elem('h2', 'river-heading', title);
    head.tabIndex = -1;
    board.append(elem('div', 'river-eyebrow', eyebrow), head);
  }
  function chapterLabel() {
    return chapterTitle(volumes, vol()) + ' · ' + currentYear(run) + '년 · ' + (puzzle().place || vol().place);
  }
  function choiceCard(key, cls, mark, title, detail, callback) {
    const b = button(key, cls, callback);
    b.append(elem('span', 'river-theory-mark', mark), elem('strong', 'river-theory-text', title));
    if (detail) b.append(elem('small', 'river-theory-detail', detail));
    return b;
  }

  function mode(board) {
    heading(board, '첫 장을 열기 전에', '어떻게 사건을 풀까?');
    board.append(paragraphs('river-prose', ['어떤 방법을 골라도 같은 이야기를 읽을 수 있어. 해결한 사건은 새로 시작해도 기록 보관함에 남아. 인물의 말과 쪽지는 지어낸 이야기야. 각 장이 끝나면 실제 역사 자료도 볼 수 있어.']));
    const rack = elem('div', 'river-theories river-perspectives');
    function choose(id) { run.mode = id; run.assisted = false; transition('opening'); }
    rack.append(choiceCard('mode-guided', 'river-theory', 'Ⅰ', '첫 사건 함께 풀기', '어떤 카드를 먼저 열면 좋을지 알려 줄게.', () => {
      const seed = run.seed;
      Object.assign(run, newRun('guided'), { seed, prologue: Boolean(run.prologue), expanded: Boolean(run.expanded) });
      transition('puzzle');
    }), choiceCard('mode-story', 'river-theory', 'Ⅱ', '혼자 추리하기', '두 단서와 추리를 함께 확인해 봐. 몇 번이든 다시 도전할 수 있어.', () => choose('story')),
      choiceCard('mode-challenge', 'river-theory', 'Ⅲ', '잉크 세 방울 도전', inkRule, () => choose('challenge')));
    board.append(rack);
  }

  function openingChoices() {
    const section = elem('section', 'story-helpers');
    section.append(elem('h3', '', '어떤 도움을 받을까?'),
      elem('p', '', '하나를 고르면 다음 쪽이 열려. 이번 장에는 사건이 두 개야. 도움이 필요할 때 딱 한 번 쓸 수 있어.'));
    const picks = elem('div', 'river-theories river-perspectives');
    Object.entries(perspective).forEach(([id, item], i) => {
      picks.append(choiceCard('take-' + id, 'river-theory', ['눈', '귀'][i], item.verb, item.text, () => {
        run.perspectives[run.chapter] = id;
        run.files[run.chapter] = id === 'voice' ? 1 : 0;
        run.powers[run.chapter] = null;
        run.story = { open: true, page: 1 };
        transition('puzzle');
      }));
    });
    section.append(picks);
    return section;
  }

  function activeCard() {
    return puzzle().cards.find(card => card.id === run.card);
  }

  function openCard(id) {
    run.card = id;
    run.step = 'sources';
    transition('puzzle', 'paper');
  }

  function gallery() {
    run.card = null;
    run.step = 'sources';
    transition('puzzle', 'paper');
  }

  function selectLine(card, line) {
    const choice = { card: card.id, line };
    const previous = run.pins.findIndex(pin => pin.card === card.id);
    if (previous < 0 && run.pins.length === 2) {
      scrollTarget = '.case-pins';
      return refresh('단서가 두 개 다 찼어. 아래에서 바꾸고 싶은 단서 옆의 ‘바꾸기’를 눌러 봐.', 'tap');
    }
    if (run.assisted && !isProof(choice)) {
      scrollTarget = '.case-lines .river-message';
      return refresh(wrongLine(puzzle(), card, run.pins), 'miss');
    }
    rememberConfirmedTheory();
    if (previous >= 0) run.pins[previous] = choice;
    else run.pins.push(choice);
    run.card = null;
    run.hint = false;
    run.step = run.pins.length === 2 ? 'theories' : 'sources';
    transition('puzzle', 'match');
  }

  function sourceRack() {
    const rack = elem('div', 'case-cards');
    const marked = use()?.puzzle === run.puzzle && use().card;
    const wanted = soughtClue(puzzle(), run.pins);
    const showWay = run.assisted && (!run.history.length || run.hint);
    const suggested = showWay ? wanted?.card : marked;
    const thread = keepsake() === 'red-knot' && puzzle().solution.proof[0].card;
    const deck = cards();
    if (run.assisted && !run.history.length) {
      // Keep these two cards side by side even when the child's next action changes.
      const order = puzzle().solution.proof.map(ref => ref.card);
      const rank = card => order.includes(card.id) ? order.indexOf(card.id) : order.length;
      deck.sort((a, b) => rank(a) - rank(b));
    }
    for (const card of deck) {
      const chosen = run.pins.some(pin => pin.card === card.id);
      const suggest = (suggested === card.id || thread === card.id) && !chosen;
      const b = button('source-' + card.id, 'case-card', () => openCard(card.id));
      b.dataset.state = chosen ? 'held' : suggest ? 'suggested' : 'available';
      const label = chosen ? '✓ 담은 카드' : thread === card.id ? '붉은 실 · 열기' : suggest ? '이 카드 열기' : '카드 열기';
      b.append(cardPicture(puzzle().id, card, 'case-art', true),
        elem('strong', 'case-title', card.title), elem('span', 'case-open', label));
      rack.append(b);
    }
    return rack;
  }

  function reader() {
    const card = activeCard();
    const wrap = elem('div', 'case-reader');
    const figure = elem('figure', 'case-figure');
    figure.append(cardPicture(puzzle().id, card, 'river-card-art', false), elem('figcaption', '', card.title));
    const text = elem('article', 'case-lines');
    text.append(elem('h3', '', card.source));
    card.lines.forEach((line, i) => {
      const picked = run.pins.some(pin => pin.card === card.id && pin.line === i);
      const lineButton = button('line-' + i, 'case-line', () => selectLine(card, i));
      lineButton.setAttribute('aria-pressed', String(picked));
      lineButton.append(elem('span', 'line-circle', picked ? '✓' : String(i + 1)), elem('span', '', line));
      text.append(lineButton);
    });
    if (message) text.append(status(message, messageType));
    text.append(control('back-to-cards', '다른 카드 보기', gallery, 'is-subtle'));
    wrap.append(figure, text);
    return wrap;
  }

  function rememberConfirmedTheory() {
    // Check the old pair before editing. A guess that was never submitted stays unconfirmed.
    if (run.theory === puzzle().solution.option && triedBefore(run)) run.confirmedTheory = run.theory;
    if (run.theory !== run.confirmedTheory) run.theory = null;
  }
  function replacePins(indices) {
    rememberConfirmedTheory();
    run.pins = run.pins.filter((_, index) => !indices.includes(index));
    run.hint = false;
    gallery();
  }
  function collected(missed = []) {
    const strip = elem('section', 'case-pins');
    strip.setAttribute('aria-label', '내가 고른 문장');
    run.pins.forEach((pin, index) => {
      const card = puzzle().cards.find(item => item.id === pin.card);
      const selected = button('slot-' + index, 'case-pin', () => replacePins([index]));
      if (missed.includes(index)) selected.classList.add('needs-review');
      selected.append(cardPicture(puzzle().id, card, 'pin-art', true));
      const text = elem('span', 'pin-copy');
      text.append(elem('strong', '', card.title), elem('span', '', card.lines[pin.line]));
      selected.append(text, elem('span', 'pin-change', missed.includes(index) ? '다시 찾기' : '바꾸기'));
      strip.append(selected);
    });
    return strip;
  }

  function usePower() {
    if (use()) return;
    const p = puzzle();
    if (run.perspectives[run.chapter] === 'type') {
      const ref = soughtClue(p, run.pins);
      if (!ref) return;
      if (run.card === ref.card) {
        scrollTarget = '.case-lines .river-message';
        return refresh('바로 이 카드에 단서가 있어! 두 문장 중 한 줄을 골라 봐. 조판공의 도움은 아직 한 번 남아 있어.', 'clue', 'hint');
      }
      run.powers[run.chapter] = { puzzle: run.puzzle, card: ref.card };
      run.card = ref.card;
      run.step = 'sources';
      moveHead = true;
      refresh('조판공이 단서가 있는 카드를 찾아줬어. 두 문장 중 하나를 골라 봐.', 'clue', 'hint');
    } else {
      const excluded = crossedOut();
      const other = shuffled(p.options.filter(item => item.id !== p.solution.option && item.id !== excluded), run.seed, salt() + 307)[0];
      run.powers[run.chapter] = { puzzle: run.puzzle, option: other.id };
      if (run.theory === other.id) run.theory = null;
      refresh('기록자가 틀린 추리 하나를 지웠어. ' + other.feedback, 'clue', 'hint');
    }
  }

  function powerButton() {
    const b = control('power', perk().verb + (use() ? ' · 사용함' : ' · 1회'), usePower, 'is-subtle');
    b.disabled = Boolean(use());
    return b;
  }

  function changeStep(step) {
    if (step === 'theories' && run.pins.length !== 2) return;
    run.card = null;
    run.step = step;
    transition('puzzle');
  }


  function failedConnection(text) {
    scrollTarget = '.river-message.is-feedback';
    if (!recordFailure(run)) {
      const reminder = run.mode === 'challenge' ? ' 잉크는 줄지 않았어.' : '';
      return refresh('같은 단서로 이미 해 본 추리야.' + reminder + ' 추리나 단서를 하나 바꿔 봐.');
    }
    if (run.mode === 'challenge') {
      if (!run.ink) return transition('stop', 'miss');
      text += ' 남은 잉크 ' + run.ink + '방울.';
    }
    refresh(text, 'miss');
  }
  function checkpoint(board) {
    heading(board, chapterLabel() + ' · 잉크 세 방울 도전', '잉크를 세 방울 다 썼어!');
    const last = checkDeduction(puzzle(), run);
    if (last?.reason) {
      const review = elem('section', 'last-deduction');
      const option = puzzle().options.find(item => item.id === run.theory);
      review.append(elem('strong', '', '마지막 추리 · ' + puzzle().title), elem('p', '', option.text));
      for (const i of last.missed ?? []) {
        const pin = run.pins[i];
        const card = puzzle().cards.find(item => item.id === pin.card);
        review.append(elem('p', 'missed-line', '단서 ' + (i + 1) + ' · ' + card.lines[pin.line]));
      }
      review.append(elem('p', 'last-reason', last.reason));
      board.append(review);
    }
    board.append(paragraphs('river-prose', ['이번 장의 첫 사건부터 다시 시작해 보자. 이번 장에서 얻은 점수만 사라져. 이전 장의 점수와 보관함에 모은 기록은 그대로 남아.']));
    function retry(mode) {
      const file = packet(vol().puzzles[0], run.files[run.chapter]);
      const oldOrder = shuffled(file.cards, run.seed, run.chapter * 1049 + 67).map(c => c.id).join('|');
      let seed = randomSeed();
      for (let i = 0; i < 10; i++) {
        const ids = shuffled(file.cards, seed, run.chapter * 1049 + 67).map(c => c.id).join('|');
        if (ids !== oldOrder) break;
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      }
      run.mode = mode;
      run.assisted = mode === 'story';
      run.seed = seed;
      run.ink = 3;
      const removed = run.history.splice(chapterCountBefore(volumes, run.chapter));
      preserveLetters(removed);
      if (!run.history.some(item => item.id === run.keptLetter)) delete run.keptLetter;
      run.perspectives.splice(run.chapter);
      run.files.splice(run.chapter);
      run.powers.splice(run.chapter);
      run.paths.splice(run.chapter);
      run.page = -1;
      run.puzzle = 0;
      resetDraft();
      transition('opening');
    }
    board.append(controls(control('retry-chapter', '새 잉크로 이 장 재도전', () => retry('challenge'), 'is-primary'),
      control('continue-story', '잉크 걱정 없이 다시 도전하기', () => retry('story'), 'is-subtle')));
  }
  function synthesize() {
    if (run.phase !== 'puzzle' || run.history.length !== chapterCountBefore(volumes, run.chapter) + run.puzzle) return;
    if (run.pins.length !== 2) return refresh('서로 다른 카드 두 장에서 단서를 한 줄씩 골라 봐.');
    const result = checkDeduction(puzzle(), run);
    if (!result) return refresh('두 단서에 모두 맞는 추리를 하나 골라 봐.');
    if (result.kind === 'theory') {
      focusKey = 'theory-' + run.theory;
      return failedConnection(result.reason + ' 고른 단서는 그대로야. 다른 추리를 골라 봐.');
    }
    if (result.kind === 'evidence') {
      focusKey = 'synthesize';
      return failedConnection(result.reason);
    }
    const nextStreak = run.tries ? 0 : streak() + 1;
    const variant = Number(run.files[run.chapter] === 1 && alternatePackets.has(puzzle().id));
    const item = { c: run.chapter, i: run.puzzle, id: puzzle().id, variant, streak: nextStreak, points: 100 + Math.max(0, nextStreak - 1) * 15 };
    if (letterFor(item.id, run.moment)) item.moment = run.moment;
    run.history.push(item);
    collect(item);
    transition('aftermath', 'press');
  }
  function theoryRack() {
    const rack = elem('div', 'river-theories');
    rack.setAttribute('aria-label', '두 단서로 밝혀낸 일');
    const excluded = crossedOut();
    theories().forEach((opt, i) => {
      const ruledOut = opt.id === excluded || (use()?.puzzle === run.puzzle && use()?.option === opt.id);
      const reason = opt.id === excluded ? '군밤 봉지 덕분에 지운 오답' : '기록자가 지운 오답';
      const chosen = run.theory === opt.id;
      const b = choiceCard('theory-' + opt.id, 'river-theory' + (ruledOut ? ' is-muted' : ''),
        chosen ? '✓' : String(i + 1), opt.text, ruledOut ? reason : '', () => {
          run.theory = opt.id;
          scrollTarget = '.confirm-deduction';
          refresh();
        });
      b.setAttribute('aria-pressed', String(chosen));
      b.disabled = ruledOut;
      rack.append(b);
    });
    return rack;
  }

  function caseHeading(board, missed) {
    const p = puzzle();
    const subject = mission(p);
    const head = elem('header', 'case-heading');
    const text = elem('div', 'case-name');
    const date = p.date ? ' · ' + p.date : '';
    heading(text, '사건 ' + (run.history.length + 1) + date + ' · ' + p.title, subject.title);
    const rail = elem('ol', 'case-steps');
    const ready = run.pins.length === 2 && !missed;
    const confirmed = missed || (!ready && run.theory && run.theory === run.confirmedTheory);
    const clues = elem('li', '', missed ? '단서 ' + missed.length + '개 다시 찾기' : '모은 단서 ' + run.pins.length + '/2');
    const guess = elem('li', confirmed ? 'complete' : '', confirmed ? '✓ 추리 성공' : '추리');
    (ready ? guess : clues).setAttribute('aria-current', 'step');
    rail.append(clues, guess);
    head.append(text, rail);
    board.append(head);
    const briefing = elem('div', 'case-speech');
    const avatar = elem('img', 'case-avatar');
    const { file, name } = portraits[currentYear(run)];
    avatar.src = './assets/' + file + '.webp';
    avatar.alt = '';
    const words = elem('div', 'case-words');
    const theory = run.step === 'theories';
    const card = activeCard();
    let voice = theory ? p.question : subject.voice;
    if (run.assisted && !theory) {
      if (card) voice = subject.clues[card.id] || p.question;
      else if (run.pins.length === 1) voice = clueTask(p, run.pins);
    }
    if (!card && !theory && !run.pins.length) {
      const art = chapterArt[currentYear(run)];
      const backdrop = elem('img', 'case-setting');
      backdrop.src = art.image;
      backdrop.alt = art.alt;
      briefing.classList.add('with-scene');
      briefing.append(backdrop);
    }
    words.append(elem('strong', '', name + ' · ' + (p.place || vol().place).split(' · ').at(-1)), elem('span', '', voice));
    briefing.append(avatar, words);
    board.append(briefing);
  }

  function storyPages() {
    const volume = vol();
    const p = puzzle();
    const pages = [];
    if (run.puzzle === 0) {
      pages.push({ title: volume.title, body: chapterOpening(volumes, run.chapter, run.paths),
        foreword: p.id === 'treaty-rumor' ? foreword : null });
    }
    pages.push({ title: p.title, body: p.lead, question: mission(p).title });
    return pages;
  }

  function storyView(board) {
    const p = puzzle();
    const opening = run.phase === 'opening';
    stopWatchingPage = renderCaseReader(board, {
      button, pages: storyPages(), page: opening ? 0 : run.story.page, number: run.history.length + 1,
      helpers: opening ? openingChoices() : null,
      chapter: chapterTitle(volumes, vol()), date: p.date || currentYear(run) + '년', place: p.place || vol().place,
      art: storyIllustration(p.id),
      moment: run.moment, sfx: api.sfx, onMoment: index => { run.moment = index; save(); },
      large: stored(LARGE_TEXT) === true, onSize: large => write(LARGE_TEXT, large),
      onTurn: turnStory, onLeave: toggleStory, returnLabel: returnLabel(run)
    });
  }

  function turnStory(offset) {
    const next = run.story.page + offset;
    if (next < 0 || next >= storyPages().length) return;
    run.story.page = next;
    delete run.story.position;
    moveHead = true;
    save();
    api.sfx('paper');
    render();
  }

  // Reading is a view of the same draft, never a new deduction or a hint.
  function toggleStory() {
    if (!alive || run.phase !== 'puzzle') return;
    const leaving = isReading(run);
    if (leaving) {
      run.story.position = readingPosition(panel);
      run.story.open = false;
    } else {
      cardScroll = panel.scrollTop;
      run.story = { page: 0, ...run.story, open: true, revisit: true };
    }
    moveHead = true;
    save();
    api.sfx('paper');
    render();
    if (leaving && cardScroll) {
      panel.scrollTop = cardScroll;
      api.storyButton?.focus({preventScroll: true});
    }
  }

  function readerKey(event) {
    if (event.target?.closest?.('dialog')) return;
    if (!isReading(run) || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (!['ArrowLeft', 'ArrowRight', 'Escape'].includes(event.key)) return;
    event.preventDefault();
    const scroll = panel.querySelector('.story-more');
    if (event.key === 'ArrowRight' && scroll && !scroll.disabled) scroll.click();
    else if (run.phase === 'puzzle') {
      if (event.key === 'Escape') toggleStory();
      else turnStory(event.key === 'ArrowLeft' ? -1 : 1);
    }
  }

  function deduction(board) {
    const theory = run.step === 'theories';
    const reading = !theory && Boolean(activeCard());
    board.dataset.reader = reading ? 'open' : 'closed';
    board.dataset.pins = String(run.pins.length);
    const last = triedBefore(run) ? checkDeduction(puzzle(), run) : null;
    const missed = last?.missed;
    caseHeading(board, missed);
    const instruction = elem('h3', 'case-instruction', nextMove(run));
    instruction.setAttribute('aria-live', 'polite');
    if (theory) {
      board.append(collected(missed), instruction, theoryRack());
      if (message) board.append(status(message, messageType));
      else if (last?.reason) board.append(status(last.reason, 'feedback'));
      let label = '내 추리 확인하기';
      if (missed?.length === 1) {
        const card = puzzle().cards.find(item => item.id === run.pins[missed[0]].card);
        label = '〈' + card.title + '〉 단서 바꾸기';
      } else if (missed) label = '두 단서 다시 찾기';
      const submit = control('synthesize', label, missed ? () => replacePins(missed) : synthesize, 'is-primary confirm-deduction');
      submit.disabled = !run.theory || run.pins.length !== 2;
      board.append(controls(submit, control('to-sources', '카드 다시 보기', () => changeStep('sources'), 'is-subtle')));
    } else {
      board.append(instruction, reading ? reader() : sourceRack());
      if (run.pins.length) board.append(collected(missed));
      if (!reading && message) board.append(status(message, messageType));
      if (run.pins.length === 2) {
        board.append(controls(control('to-theories', '두 단서로 추리하기', () => changeStep('theories'), 'is-primary')));
      }
    }
    const help = control('hint', run.hint ? '힌트 접기' : '힌트 보기', () => {
      run.hint = !run.hint;
      if (run.hint) scrollTarget = '.case-tip';
      refresh();
    }, 'is-subtle');
    help.setAttribute('aria-expanded', String(run.hint));
    const tools = controls(help);
    const helpful = run.perspectives[run.chapter] === 'type' ? !theory && run.pins.length < 2 : theory;
    if (helpful && (run.history.length || !run.assisted)) tools.append(powerButton());
    board.append(tools);
    if (run.hint) {
      const tip = status(evidenceHint(puzzle(), run), 'hint');
      tip.className += ' case-tip';
      board.append(tip);
    }
  }


  function conversation(item) {
    const { person, ask } = conversations[item.id];
    const aside = elem('aside', 'case-talk');
    aside.append(elem('strong', '', '소설 속 대화 · ' + person));
    if (item.asked) {
      const exchange = paragraphs('talk-lines', conversationLines(item.id));
      exchange.tabIndex = -1;
      exchange.setAttribute('role', 'status');
      aside.append(exchange, elem('small', '', '이 대화를 네 책에 담았어.'));
    } else {
      const askButton = control('ask-person', '“' + ask + '”', () => {
        item.asked = true;
        scrollTarget = '.case-talk';
        refresh('', 'paper');
        panel.querySelector('.talk-lines')?.focus({preventScroll: true});
      }, 'is-subtle');
      askButton.setAttribute('aria-label', person + '에게 묻기. ' + ask);
      aside.append(askButton, elem('small', '', '질문을 누르면 대화가 네 책에 남아.'));
    }
    return aside;
  }

  function keepLetter(id) {
    run.keptLetter = id;
    save();
    api.sfx('paper');
  }

  function aftermath(board) {
    const item = run.history.at(-1);
    heading(board, chapterLabel() + (run.history.length === 1 ? ' · 첫 사건 해결' : ' · 사건 해결'), puzzle().title);
    board.append(renderProofPrint(puzzle()), paragraphs('river-prose', puzzle().aftermath));
    const memory = rememberedProof(volumes[0].puzzles[0], run.history[0]?.variant ?? 0, puzzle());
    if (memory) board.append(renderMemory(memory));
    const letter = letterFor(item.id, item.moment);
    if (letter) board.append(letterReward(letter, run.keptLetter === item.id, button, keepLetter));
    board.append(conversation(item));
    board.append(elem('p', 'river-reward', '책에 담은 사건 ' + run.history.length + '/' + total + ' · +' + item.points + '점' + (item.streak > 1 ? ' · ' + item.streak + '개 연속 해결' : '')));
    if (puzzle().fact) board.append(sourceBlock(puzzle()));
    else if (vol() === allVolumes[0]) board.append(sourceBlock(vol()));
    const more = run.puzzle + 1 < vol().puzzles.length;
    board.append(controls(control('after-next', more ? '다음 장면 · ' + interludes[run.chapter].title : '이 장의 마지막 쪽 읽기', () => {
      if (more) { run.page = -1; transition('interlude'); }
      else transition('closing');
    }, 'is-primary')));
  }

  function between(board) {
    const story = interludes[run.chapter];
    const path = story.paths.find(item => item.id === run.paths[run.chapter]);
    function turnTo(index) {
      run.page = index;
      transition('interlude', 'paper');
    }
    if (run.page < 0) {
      heading(board, chapterLabel() + ' · 기록 사이', story.title);
      board.append(scenePlate(story.image && story.alt ? story : chapterArt[vol().year]));
      board.append(paragraphs('river-prose', story.opening));
      board.append(elem('p', 'river-prompt', '누구를 따라갈까? 두 이야기를 다 읽어 봐도 돼. 마지막에 고른 이야기만 네 책에 실려.'));
      const choices = elem('div', 'river-theories river-interlude-paths');
      story.paths.forEach((item, i) => {
        choices.append(choiceCard('path-' + item.id, 'river-theory', String(i + 1), item.label, item.reward || item.person, () => {
          run.paths[run.chapter] = item.id;
          turnTo(0);
        }));
      });
      board.append(choices);
      return;
    }
    const page = path.pages[run.page];
    const lastPage = run.page === path.pages.length - 1;
    heading(board, vol().year + '년 · ' + path.person + ' · ' + (run.page + 1) + '/' + path.pages.length, page.title);
    board.append(paragraphs('river-prose', page.body));
    if (lastPage) board.append(elem('p', 'river-parting', story.parting));
    if (lastPage && path.reward) board.append(elem('p', 'river-reward', path.reward));
    const next = vol() === allVolumes[0] ? '도움을 받고 1910년으로' : '이 이야기를 고르고 다음 사건으로';
    const actions = [lastPage ? control('path-continue', next, () => {
      run.puzzle++;
      run.page = -1;
      resetDraft();
      run.story = { open: true, page: 0 };
      transition('puzzle');
    }, 'is-primary') : control('path-next', '다음 쪽', () => turnTo(run.page + 1), 'is-primary')];
    if (run.page > 0) actions.push(control('path-prev', '이전 쪽', () => turnTo(run.page - 1), 'is-subtle'));
    actions.push(control('path-change', '다른 인물의 이야기', () => turnTo(-1), 'is-subtle'));
    board.append(controls(...actions));
  }
  function closing(board) {
    heading(board, chapterLabel() + ' · 장 마침', vol().title);
    if (vol() === allVolumes[0]) board.append(scenePlate(chapterArt[currentYear(run)]));
    board.append(paragraphs('river-prose', vol().closing));
    if (!puzzle().fact) board.append(sourceBlock(vol()));
    const more = run.chapter + 1 < volumes.length;
    board.append(controls(control('chapter-next', more ? volumes[run.chapter + 1].year + '년의 기록으로' : '마지막 원고 펼치기', () => {
      if (more) { run.chapter++; run.puzzle = 0; resetDraft(); transition('opening'); }
      else transition('choice');
    }, 'is-primary')));
  }
  function choices(board) {
    heading(board, '마지막 원고', '이 이야기를 어떻게 전할까?');
    board.append(elem('p', 'river-prompt', '사건을 모두 풀었어! 이제 다정이가 이웃들에게 이야기를 들려줄 방법을 골라 봐.'));
    const rack = elem('div', 'river-endings river-theories');
    endings.forEach((item, i) => {
      rack.append(choiceCard('end-' + item.id, 'river-theory', String(i + 1), item.title, item.choice, () => {
        run.ending = item.id;
        transition('ending', 'clue');
      }));
    });
    board.append(rack);
  }
  function edition(board) {
    const end = endings.find(item => item.id === run.ending);
    const path = run.perspectives.map((id, i) => volumes[i].year + ' · ' + perspective[id].title).join('  /  ');
    heading(board, '마지막 쪽 · 선택한 결말', end.title);
    board.append(paragraphs('river-prose', end.body), elem('p', 'river-reward', '장마다 고른 도움 · ' + path));
    board.append(controls(control('read-epilogue', '2026년의 윤슬이 만나기', () => transition('epilogue', 'paper'), 'is-primary'),
      control('revise-ending', '다른 결말 살펴보기', () => transition('choice'), 'is-subtle')));
  }
  function epilogue(board) {
    const end = endings.find(item => item.id === run.ending);
    const page = modernEpilogues[end.id];
    heading(board, '에필로그 · ' + Number.parseInt(page.year, 10) + '년', page.title);
    const firstAction = run.history.find(item => item.id === 'treaty-rumor')?.moment;
    const [opening, ...rest] = modernBody(page, run.paths, firstAction);
    board.append(scenePlate(epilogueArt(run.ending)), paragraphs('river-prose', opening));
    const letters = runLetters(run.history);
    if (letters.length) board.append(letterPicker(letters, run.keptLetter, keepLetter));
    board.append(paragraphs('river-prose', rest), elem('p', 'river-epilogue-last', page.lastLine));
    board.append(controls(control('print-edition', '이 이야기로 책 완성하기', () => {
      const result = { endingId: end.id, endingTitle: end.title, score: score(), total, chapterCount: volumes.length, bookId: keepBook(run) };
      write(LAST, { edition: EDITION, notes: notebook(run), result });
      riverReset();
      dispose();
      api.sfx('win');
      api.finish(result);
    }, 'is-primary'), control('return-ending', '1945년 결말 다시 읽기', () => transition('ending', 'paper'), 'is-subtle')));
  }
  function render() {
    if (!alive) return;
    stopWatchingPage?.();
    stopWatchingPage = undefined;
    actions = new Map();
    const board = elem('section', 'river-board');
    const reading = isReading(run);
    panel.dataset.story = String(reading);
    if (reading) board.classList.add('story-book');
    board.dataset.phase = run.phase;
    board.dataset.step = run.step;
    let scene = puzzle().scene;
    if (run.phase === 'epilogue') scene = run.ending === 'signed' ? 'today-signed' : 'today';
    if (run.phase === 'interlude') scene = 'interlude-' + vol().year;
    if (scene !== previousScene) { api.setScene(scene); previousScene = scene; }
    api.status({ chapter: run.chapter + 1, puzzle: run.puzzle + 1, found: run.history.length, total, streak: streak(), mode: run.mode, ink: run.ink,
      phase: run.phase, reading, score: score(),
      year: currentYear(run) });
    const screens = { mode, puzzle: deduction, stop: checkpoint, aftermath, interlude: between, closing, choice: choices, ending: edition, epilogue };
    if (reading) storyView(board);
    else screens[run.phase](board);
    const oldScroll = panel.scrollTop;
    panel.replaceChildren(board);
    if (moveHead) {
      panel.scrollTop = 0;
      board.querySelector('.river-heading')?.focus({ preventScroll: true });
      moveHead = false;
    } else {
      panel.scrollTop = oldScroll;
      if (focusKey) {
        const target = [...board.querySelectorAll('button[data-river-action]')].find(b => !b.disabled && b.dataset.riverAction === focusKey);
        target?.focus({ preventScroll: true });
      }
    }

    if (reading) restorePosition(board, run.story?.position);
    if (scrollTarget) board.querySelector(scrollTarget)?.scrollIntoView?.({ block: 'nearest', behavior: 'auto' });
    scrollTarget = '';
  }
  function click(event) {
    const target = event.target.closest?.('button[data-river-action]');
    if (!alive || !target || !panel.contains(target) || target.disabled) return;
    focusKey = target.dataset.riverAction;
    actions.get(focusKey)?.();
  }
  function savePosition() {
    if (!alive || !isReading(run)) return;
    const position = readingPosition(panel);
    if (position.top === (run.story?.position?.top ?? 0)) return;
    run.story ??= { open: true, page: 0 };
    run.story.position = position;
    save();
  }
  function onVisibility() {
    if (document.hidden) savePosition();
  }
  function dispose(rememberPage = false) {
    if (rememberPage) savePosition();
    alive = false;
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pagehide', savePosition);
    stopWatchingPage?.();
    panel.removeEventListener('click', click);
    panel.removeEventListener('keydown', readerKey);
    api.storyButton?.removeEventListener('click', toggleStory);
  }
  panel.addEventListener('click', click);
  panel.addEventListener('keydown', readerKey);
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('pagehide', savePosition);
  api.storyButton?.addEventListener('click', toggleStory);
  render();
  return dispose;
}
