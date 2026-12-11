import { volumes, endings, alternateFiles, modernEpilogues } from './river-story.js';
import * as historySources from './river-sources.js';
import { interludes } from './between-chapters.js';
import { earlyAlt } from './card-alt-early.js';
import { lateAlt } from './card-alt-late.js';
import { pathEchoes } from './river-echoes.js';

const SAVE = 'river-run-v2';
const LAST = 'river-edition-v2';
const BOOKS = 'river-books-v3';
const COLLECTION = 'river-collection-v2';
const EDITION = 'independence-1919-1945';
const scenes = ['print', 'school', 'archive', 'dawn'];
const phases = ['mode', 'opening', 'puzzle', 'stop', 'aftermath', 'interlude', 'closing', 'choice', 'ending', 'epilogue'];
const total = volumes.reduce((n, volume) => n + volume.puzzles.length, 0);
const alternatePackets = new Map(volumes.flatMap(volume => volume.puzzles
  .filter(puzzle => Object.hasOwn(alternateFiles, puzzle.id))
  .map(puzzle => [puzzle.id, { ...puzzle, ...alternateFiles[puzzle.id] }])));
function packet(base, variant = 0) {
  return variant === 1 && base ? alternatePackets.get(base.id) || base : base;
}
const perspective = {
  type: { title: '조판공의 눈', verb: '먹점 찍기', text: '첫 기록 묶음을 조판공의 시선으로 연다. 이 장에서 한 번, 연결에 쓰이는 기록에 먹점을 찍는다.' },
  voice: { title: '기록자의 귀', verb: '다른 목소리 듣기', text: '다른 목격자가 남긴 첫 기록 묶음을 연다. 이 장에서 한 번, 기록과 어긋나는 해석에 표시한다.' }
};
const memory = new Map();
const unsaved = new Set();

function stored(key) {
  if (unsaved.has(key)) return memory.get(key) || null;
  try {
    return JSON.parse(localStorage.getItem(key) || 'null');
  } catch {
    return memory.get(key) || null;
  }
}

function write(key, value) {
  if (value === null) memory.delete(key);
  else memory.set(key, value);
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
    unsaved.delete(key);
  } catch { unsaved.add(key); }
}

function randomSeed() {
  return Math.floor(Math.random() * 0x7fffffff);
}

function newRun() {
  return {
    edition: EDITION, seed: randomSeed(), phase: 'mode', mode: null, ink: 3, chapter: 0, puzzle: 0, step: 'sources',
    card: null, pins: [], theory: null, tries: 0, lastFailed: '', hint: false, perspectives: [], files: [], powers: [], paths: [], page: -1, history: [], ending: null
  };
}

function chapterCountBefore(index) {
  return volumes.slice(0, index).reduce((n, volume) => n + volume.puzzles.length, 0);
}

function validate(run) {
  if (!run || run.edition !== EDITION || !Number.isInteger(run.seed) || !phases.includes(run.phase)) return false;
  if (run.phase === 'mode' ? run.mode !== null : !['story', 'challenge'].includes(run.mode)) return false;
  if (!Number.isInteger(run.ink) || run.ink < 0 || run.ink > 3) return false;
  if ((run.phase === 'stop') !== (run.ink === 0) || (run.phase === 'stop' && run.mode !== 'challenge')) return false;
  if (!Number.isInteger(run.chapter) || !Number.isInteger(run.puzzle)) return false;
  const volume = volumes[run.chapter];
  if (!Array.isArray(run.files) || run.files.length > volumes.length || !run.files.every(i => i === 0 || i === 1)) return false;
  const puzzle = packet(volume?.puzzles[run.puzzle], run.files[run.chapter]);
  if (!puzzle || !Array.isArray(run.history) || !Array.isArray(run.perspectives) || !Array.isArray(run.powers)) return false;
  if (!Array.isArray(run.pins) || run.pins.length > 2 || !['sources', 'theories'].includes(run.step)) return false;
  if (!Number.isInteger(run.tries) || run.tries < 0 || typeof run.hint !== 'boolean') return false;
  if (run.card !== null && !puzzle.cards.some(card => card.id === run.card)) return false;
  if (run.theory !== null && !puzzle.options.some(option => option.id === run.theory)) return false;
  if (run.pins.some(pin => !pin || ![0, 1].includes(pin.line) || !puzzle.cards.some(card => card.id === pin.card))) return false;
  if (new Set(run.pins.map(pin => pin.card)).size !== run.pins.length) return false;
  const before = chapterCountBefore(run.chapter);
  const expected = ['opening', 'mode'].includes(run.phase) ? before : ['puzzle', 'stop'].includes(run.phase) ? before + run.puzzle :
    ['aftermath', 'interlude'].includes(run.phase) ? before + run.puzzle + 1 : before + volume.puzzles.length;
  if (expected !== run.history.length) return false;
  if (['choice', 'ending', 'epilogue'].includes(run.phase) && run.history.length !== total) return false;
  if (['ending', 'epilogue'].includes(run.phase) && !endings.some(ending => ending.id === run.ending)) return false;
  if (!Array.isArray(run.paths) || run.paths.length > volumes.length || !Number.isInteger(run.page)) return false;
  if (!run.paths.every((id, c) => id == null || interludes[c]?.paths.some(path => path.id === id))) return false;
  if (run.phase === 'interlude') {
    const path = interludes[run.chapter]?.paths.find(item => item.id === run.paths[run.chapter]);
    if (run.puzzle !== 0 || run.page < -1 || (run.page >= 0 && !path?.pages[run.page])) return false;
  }
  if (run.perspectives.length > volumes.length || run.powers.length > volumes.length) return false;
  for (let c = 0; c < run.chapter + Number(!['opening', 'mode'].includes(run.phase)); c++) {
    if (!Object.hasOwn(perspective, run.perspectives[c])) return false;
  }
  if (!run.powers.every((power, c) => {
    if (power === null) return true;
    const p = packet(volumes[c]?.puzzles[power?.puzzle], run.files[c]);
    return p && (run.perspectives[c] === 'type' ? p.solution.proof.some(ref => ref.card === power.card)
      : p.options.some(opt => opt.id === power.option && opt.id !== p.solution.option));
  })) return false;
  const expectedPuzzles = volumes.flatMap((v, c) => v.puzzles.map((p, i) => ({ c, i, p })));
  if (!run.history.every((item, i) => item && item.c === expectedPuzzles[i].c && item.i === expectedPuzzles[i].i &&
      item.id === expectedPuzzles[i].p.id && Number.isInteger(item.points) && item.points >= 0 &&
      Number.isInteger(item.streak) && item.streak >= 0 &&
      (item.variant ?? 0) === Number(run.files[item.c] === 1 && alternatePackets.has(item.id)))) return false;
  return true;
}

function loadRun() {
  const run = stored(SAVE);
  if (run?.edition === EDITION && run.files === undefined && Array.isArray(run.perspectives)) {
    // Earlier editions had only one available packet, regardless of perspective.
    run.files = run.perspectives.map(() => 0);
  }
  if (run?.edition === EDITION && run.paths === undefined) {
    run.paths = [];
    run.page = -1;
  }
  return validate(run) ? run : null;
}

export function riverActive() { return Boolean(loadRun()); }
export function riverReset() { write(SAVE, null); }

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

function conclusion(puzzle) {
  return puzzle.options.find(option => option.id === puzzle.solution.option).text;
}

function quote(puzzle, pin) {
  const card = puzzle.cards.find(item => item.id === pin.card);
  return { title: card.title, line: card.lines[pin.line] };
}

function collectionData() {
  const cache = stored(COLLECTION);
  return cache?.edition === EDITION && Array.isArray(cache.ids)
    ? { ids: cache.ids, variants: cache.variants || {} } : { ids: [], variants: {} };
}

function collect(puzzle, variant) {
  const { ids, variants } = collectionData();
  const nextIds = ids.includes(puzzle.id) ? ids : [...ids, puzzle.id];
  write(COLLECTION, { edition: EDITION, ids: nextIds, variants: { ...variants, [puzzle.id]: variant } });
}

export function riverCollection() {
  const { ids, variants } = collectionData();
  return volumes.flatMap(vol => vol.puzzles.filter(p => ids.includes(p.id)).map(base => packet(base, variants[base.id])).map(p => ({
    title: vol.year + ' · ' + p.title,
    text: conclusion(p) + '\n' + p.solution.proof.map(pin => {
      const q = quote(p, pin);
      return '〈' + q.title + '〉 ' + q.line;
    }).join('\n')
  })));
}

function notebook(run) {
  return run.history.map(item => {
    const vol = volumes[item.c];
    const puzzle = packet(vol.puzzles[item.i], item.variant);
    const quotes = puzzle.solution.proof.map(pin => {
      const note = quote(puzzle, pin);
      return '〈' + note.title + '〉 ' + note.line;
    });
    const chosen = perspective[run.perspectives[item.c]].title;
    return { title: vol.year + ' · ' + puzzle.title, text: conclusion(puzzle) + '\n' + quotes.join('\n') + '\n기록 경로 · ' + chosen };
  });
}

export function riverNotes() {
  const run = loadRun();
  if (run) return notebook(run);
  const last = stored(LAST);
  return last?.edition === EDITION && Array.isArray(last.notes)
    ? last.notes.filter(note => typeof note?.title === 'string' && typeof note?.text === 'string') : [];
}

const chapterArt = [
  { image: './assets/print.webp', alt: '1919년 모란인쇄소의 작업 풍경' },
  { image: './assets/school.webp', alt: '1929년 광주의 학교 풍경' },
  { image: './assets/archive-historical.webp', alt: '1942년의 종이와 말을 모으는 방' },
  { image: './assets/dawn.webp', alt: '1945년 8월의 아침 풍경' }
];
const todayArt = { image: './assets/today.webp', alt: '도서관 작업대 위에 펼친 책과 빨간 실로 기운 흰 운동화, 작은 녹음기' };

function chapterOpening(c, paths) {
  const opening = volumes[c].opening;
  const echo = c > 0 && pathEchoes[paths[c - 1]];
  return echo ? [...opening, echo] : opening;
}

function modernBody(page, paths) {
  const echo = pathEchoes[paths[volumes.length - 1]];
  return echo ? [page.body[0], echo, ...page.body.slice(1)] : page.body;
}

function legacyBook(endingId, notes = []) {
  let index = 0;
  const variants = volumes.flatMap(vol => vol.puzzles.map(base => {
    const note = notes[index++]?.text || '';
    return [0, 1].find(variant => {
      if (variant && !alternatePackets.has(base.id)) return false;
      const p = packet(base, variant);
      return p.solution.proof.every(ref => note.includes(quote(p, ref).line));
    }) ?? null;
  }));
  return { id: 'legacy-' + endingId, endingId, variants, paths: [], legacy: true, notes };
}

function bookShelf() {
  const saved = stored(BOOKS);
  const books = saved?.edition === EDITION && Array.isArray(saved.books)
    ? saved.books.filter(item => item && typeof item.id === 'string' && Array.isArray(item.variants) &&
      Array.isArray(item.paths) && endings.some(end => end.id === item.endingId)) : [];
  const last = stored(LAST);
  const oldEndingIds = stored('yeobaek-people-endings-v1');
  const ids = Array.isArray(oldEndingIds) ? [...oldEndingIds] : [];
  if (last?.edition === EDITION && last.result?.endingId) ids.unshift(last.result.endingId);
  for (const id of ids) {
    if (!endings.some(end => end.id === id) || books.some(book => book.endingId === id)) continue;
    const notes = last?.result?.endingId === id && Array.isArray(last.notes) ? last.notes : [];
    books.push(legacyBook(id, notes));
  }
  return books;
}

function keepBook(run) {
  const paths = volumes.map((_, i) => run.paths[i] || null);
  const variants = run.history.map(item => item.variant || 0);
  const pathKey = paths.map((id, c) => interludes[c].paths.findIndex(branch => branch.id === id) + 1).join('');
  const id = [run.seed.toString(36), run.ending, variants.join(''), pathKey].join('-');
  const entry = { id, endingId: run.ending, paths, variants, legacy: paths.includes(null) };
  write(BOOKS, { edition: EDITION, books: [entry, ...bookShelf().filter(book => book.id !== id)] });
  return id;
}

function bookInfo(entry) {
  const end = endings.find(item => item.id === entry.endingId);
  return { id: entry.id, title: '여백의 사람들', endingId: end.id, endingTitle: end.title, legacy: Boolean(entry.legacy) };
}

export function riverBooks() {
  return bookShelf().map(bookInfo);
}

export function riverBook(id) {
  const shelf = bookShelf();
  const entry = id ? shelf.find(item => item.id === id) : shelf[0];
  if (!entry) return null;
  const pages = [];
  let index = 0;
  function add(year, label, title, body, art) {
    pages.push({ year, label, title, body: [...body], ...art });
  }
  volumes.forEach((vol, c) => {
    const art = chapterArt[c];
    const label = '제' + (c + 1) + '장 · ' + vol.person;
    add(vol.year, label, vol.title, chapterOpening(c, entry.paths), art);
    vol.puzzles.forEach((base, i) => {
      const variant = entry.variants[index];
      const savedNote = entry.notes?.[index];
      index++;
      if (variant === 0 || variant === 1) {
        const p = packet(base, variant);
        const [first, second] = p.solution.proof.map(ref => {
          const card = p.cards.find(item => item.id === ref.card);
          return { card, text: '〈' + card.title + '〉 ' + card.lines[ref.line], art: cardArt(p.id, card) };
        });
        add(vol.year, label + ' · 첫 단서', p.title, [...p.lead, first.text], first.art);
        add(vol.year, label + ' · 이어진 기록', second.card.title, [second.text, conclusion(p), ...p.aftermath], second.art);
      } else if (savedNote?.text) {
        add(vol.year, label + ' · 이전 판에 남긴 쪽지', base.title, savedNote.text.split('\n'), art);
      } else {
        add(vol.year, label + ' · 기록 앞에서', base.title, base.lead, art);
      }
      if (i === 0) {
        const story = interludes[c];
        const path = story.paths.find(item => item.id === entry.paths[c]);
        if (path) path.pages.forEach((page, n) => {
          const body = n === 0 ? [...story.opening, ...page.body] : [...page.body];
          if (n === path.pages.length - 1) body.push(story.parting);
          const illustration = story.image && story.alt ? { image: story.image, alt: story.alt } : art;
          add(vol.year, '기록 사이 · ' + path.person, page.title, body, illustration);
        });
      }
    });
    add(vol.year, label + ' · 장 마침', vol.title, vol.closing, art);
  });
  const end = endings.find(item => item.id === entry.endingId);
  const modern = modernEpilogues[end.id];
  add(volumes.at(-1).year, '선택한 마지막 쪽', end.title, end.body, chapterArt.at(-1));
  add(Number.parseInt(modern.year, 10), '에필로그', modern.title, [...modernBody(modern, entry.paths), modern.lastLine], todayArt);
  return { ...bookInfo(entry), pages };
}

function elem(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

function cardArt(puzzleId, card) {
  const key = puzzleId + '--' + card.id;
  return { image: './assets/cards/' + key + '.webp', alt: earlyAlt[key] || lateAlt[key] || card.title };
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

function paragraphs(cls, lines) {
  const wrap = elem('div', cls);
  for (const line of Array.isArray(lines) ? lines : [lines]) if (line) wrap.append(elem('p', '', line));
  return wrap;
}

function sourceBlock(vol) {
  const block = elem('aside', 'river-fact');
  block.append(elem('h3', '', '역사적 사실'), paragraphs('river-fact-copy', vol.fact));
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
  block.append(links);
  for (const id of vol.sourceIds || []) {
    const outside = historySources.outsideHistory?.[id];
    if (!outside) continue;
    const detail = elem('details', 'river-outside');
    detail.append(elem('summary', '', '그 뒤, 인쇄소 밖에서는 · ' + outside.date),
      elem('h4', '', outside.title), elem('p', '', outside.summary));
    const link = elem('a', '', outside.institution + ' · 자료 열기');
    link.href = outside.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    detail.append(link);
    block.append(detail);
  }
  return block;
}

export function startRiver(api) {
  const panel = api.panel;
  const run = loadRun() || newRun();
  let alive = true;
  let message = '';
  let messageType = 'feedback';
  let actions = new Map();
  let focusKey = '';
  let moveHead = true;
  let previousScene = '';
  let turning = false;
  let revealReader = false;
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
  const isProof = (pin) => puzzle().solution.proof.some(ref => ref.card === pin.card && ref.line === pin.line);

  function save() { write(SAVE, run); }
  function resetDraft() {
    Object.assign(run, { step: 'sources', card: null, pins: [], theory: null, tries: 0, lastFailed: '', hint: false });
  }
  function transition(phase, sound = 'tap') {
    run.phase = phase;
    message = '';
    focusKey = '';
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
    return '제' + (run.chapter + 1) + '장 · ' + vol().year + ' · ' + vol().place;
  }
  function choiceCard(key, cls, mark, title, detail, callback) {
    const b = button(key, cls, callback);
    b.append(elem('span', 'river-theory-mark', mark), elem('strong', 'river-theory-text', title));
    if (detail) b.append(elem('small', 'river-theory-detail', detail));
    return b;
  }

  function mode(board) {
    heading(board, '첫 장을 열기 전에', '어느 판으로 엮을까');
    board.append(paragraphs('river-prose', ['두 판 모두 같은 네 시대를 지나간다. 한 번 엮은 기록은 다음 판에도 보관함에 남는다. 인물의 말과 쪽지는 창작 기록이며, 각 장이 끝나면 실제 역사 자료를 펼쳐 볼 수 있다.']));
    const rack = elem('div', 'river-theories river-perspectives');
    function choose(id) { run.mode = id; transition('opening'); }
    rack.append(choiceCard('mode-story', 'river-theory', 'Ⅰ', '이야기 모드', '기록과 해석을 몇 번이고 고쳐 엮는다. 읽는 데에는 시간 제한이 없다.', () => choose('story')),
      choiceCard('mode-challenge', 'river-theory', 'Ⅱ', '초판 도전', '잉크 세 방울로 초판을 엮는다. 연결이 어긋날 때마다 한 방울. 다 쓰면 그 장의 처음부터 다시 짤 수 있다.', () => choose('challenge')));
    board.append(rack);
  }

  function opening(board) {
    heading(board, chapterLabel(), vol().title);
    board.append(paragraphs('river-prose', chapterOpening(run.chapter, run.paths)));
    board.append(elem('p', 'river-prompt', '이번 장에서 빌릴 솜씨를 고르자. 기록을 대조할 때 한 번 쓸 수 있다.'));
    const picks = elem('div', 'river-theories river-perspectives');
    Object.entries(perspective).forEach(([id, item], i) => {
      picks.append(choiceCard('take-' + id, 'river-theory', ['印', '聲'][i], item.title, item.text, () => {
        run.perspectives[run.chapter] = id;
        run.files[run.chapter] = id === 'voice' ? 1 : 0;
        run.powers[run.chapter] = null;
        transition('puzzle');
      }));
    });
    board.append(picks);
  }

  function activeCard() {
    return puzzle().cards.find(card => card.id === run.card) || cards()[0];
  }
  function sourceRack() {
    const rack = elem('div', 'river-cardrack');
    rack.setAttribute('aria-label', '펼쳐 볼 창작 기록');
    const active = activeCard().id;
    cards().forEach((card, i) => {
      const marked = use()?.puzzle === run.puzzle && use()?.card === card.id;
      const b = button('source-' + card.id, 'river-source' + (active === card.id ? ' is-active' : '') + (marked ? ' is-marked' : ''), () => {
        turning = activeCard().id !== card.id;
        revealReader = true;
        run.card = card.id;
        refresh();
      });
      b.dataset.index = String(i);
      b.setAttribute('aria-pressed', String(active === card.id));
      b.append(cardPicture(puzzle().id, card, 'river-card-thumb', true), elem('span', 'river-source-meta', marked ? '● 먹점 · 창작 기록' : '창작 기록 ' + (i + 1)), elem('strong', '', card.title), elem('small', '', card.source));
      rack.append(b);
    });
    return rack;
  }
  function selectLine(card, index) {
    const pos = run.pins.findIndex(pin => pin.card === card.id);
    if (pos >= 0 && run.pins[pos].line === index) {
      run.pins.splice(pos, 1);
      refresh('쪽지를 증거 칸에서 빼냈다.');
    } else if (pos >= 0) {
      run.pins[pos] = { card: card.id, line: index };
      refresh('같은 기록에서 새로 짚은 문장으로 바꿨다.', 'clue');
    } else if (run.pins.length < 2) {
      run.pins.push({ card: card.id, line: index });
      refresh('증거 칸에 문장 한 줄을 끼웠다.', 'clue');
    } else {
      refresh('두 칸이 찼다. 증거 칸에서 바꿀 문장을 눌러 빼내자.');
    }
  }
  function reader() {
    const card = activeCard();
    const area = elem('article', 'river-reader' + (turning ? ' is-turning' : ''));
    area.tabIndex = -1;
    area.setAttribute('aria-label', card.title);
    area.append(elem('div', 'river-reader-kicker', '기록 펼치기 · ' + card.source), elem('h3', '', card.title));
    area.append(cardPicture(puzzle().id, card, 'river-card-art', false));
    const lines = elem('div', 'river-lines');
    lines.setAttribute('aria-label', card.title + '에서 증거로 끼울 문장');
    card.lines.forEach((line, i) => {
      const pinned = run.pins.some(pin => pin.card === card.id && pin.line === i);
      const b = button('line-' + i, 'river-line' + (pinned ? ' is-selected' : ''), () => selectLine(card, i));
      b.setAttribute('aria-pressed', String(pinned));
      b.setAttribute('aria-label', (pinned ? '증거에서 빼기' : '증거로 끼우기') + ' · ' + line);
      b.append(elem('span', 'river-line-mark', pinned ? '✓' : '+'), elem('span', 'river-line-text', line));
      lines.append(b);
    });
    area.append(lines, control('back-to-cards', '다른 카드 고르기', () => {
      const source = panel.querySelector('.river-source.is-active');
      source?.focus({ preventScroll: true });
      source?.scrollIntoView?.({ block: 'center', behavior: 'auto' });
    }, 'is-subtle river-card-back'));
    return area;
  }
  function pinBoard() {
    const wrap = elem('div', 'river-pins');
    wrap.setAttribute('aria-label', '선택한 두 기록의 증거 칸');
    for (let i = 0; i < 2; i++) {
      const pin = run.pins[i];
      const q = pin && quote(puzzle(), pin);
      const slot = button('slot-' + i, 'river-slot ' + (pin ? 'is-filled' : 'is-empty'), () => {
        if (!pin) return;
        run.pins.splice(i, 1);
        focusKey = '';
        refresh('증거 칸을 한 칸 비웠다.');
      });
      slot.disabled = !pin;
      slot.setAttribute('aria-label', pin ? '증거에서 빼기 · ' + q.title + ' · ' + q.line : '비어 있는 증거 칸 ' + (i + 1));
      slot.append(elem('span', 'river-slot-label', pin ? q.title + ' · 빼기' : '증거 ' + (i + 1)), elem('span', 'river-slot-content', pin ? q.line : '다른 기록의 한 줄을 이곳에'));
      wrap.append(slot);
    }
    return wrap;
  }
  function usePower() {
    if (use()) return refresh('이 장의 솜씨를 이미 썼다. 다음 장에서 다시 하나를 고를 수 있다.');
    const p = puzzle();
    if (run.perspectives[run.chapter] === 'type') {
      const refs = shuffled(p.solution.proof, run.seed, salt() + 521);
      const ref = refs.find(item => !run.pins.some(pin => pin.card === item.card)) || refs[0];
      run.powers[run.chapter] = { puzzle: run.puzzle, card: ref.card };
      run.card = ref.card;
      run.step = 'sources';
      focusKey = 'source-' + ref.card;
      refresh('먹점이 찍힌 기록이 펼쳐졌다. 두 문장 중 어느 쪽이 연결될지 살펴보자.', 'clue', 'hint');
    } else {
      const other = shuffled(p.options.filter(item => item.id !== p.solution.option), run.seed, salt() + 307)[0];
      run.powers[run.chapter] = { puzzle: run.puzzle, option: other.id };
      run.step = 'theories';
      focusKey = 'theory-' + other.id;
      refresh('기록자의 귀에 어긋나는 대목이 들렸다. 표시한 해석은 다시 살펴보자. ' + other.feedback, 'clue', 'hint');
    }
  }
  function powerButton() {
    const used = Boolean(use());
    const b = control('power', perk().verb + (used ? ' · 사용함' : ' · 1회'), usePower, 'is-subtle');
    b.disabled = used;
    return b;
  }
  function changeStep(step) {
    run.step = step;
    transition('puzzle');
  }
  function failedConnection(text) {
    const signature = JSON.stringify([run.theory, ...run.pins.map(pin => pin.card + '/' + pin.line).sort()]);
    if (run.lastFailed === signature) return refresh('방금 맞춰 본 판과 같다. 해석이나 문장 하나를 바꿔 다시 이어 보자.');
    run.lastFailed = signature;
    run.tries++;
    if (run.mode === 'challenge') {
      run.ink--;
      if (!run.ink) return transition('stop', 'miss');
      text += ' 남은 잉크 ' + run.ink + '방울.';
    }
    refresh(text, 'miss');
  }
  function checkpoint(board) {
    heading(board, chapterLabel() + ' · 초판 도전', '한 판의 잉크를 다 썼다');
    board.append(paragraphs('river-prose', ['잉크병 바닥이 보인다. 이 장에서 이미 엮은 기록은 보관함에 남아 있다. 이전 장은 그대로 두고, 새 잉크로 이 장의 활자판을 다시 짤 수 있다.']));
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
      run.seed = seed;
      run.ink = 3;
      run.history.splice(chapterCountBefore(run.chapter));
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
      control('continue-story', '이야기 모드로 이 장 다시 열기', () => retry('story'), 'is-subtle')));
  }
  function synthesize() {
    if (run.pins.length !== 2) return refresh('서로 다른 기록에서 한 줄씩, 증거 두 장을 먼저 끼워 보자.');
    const opt = puzzle().options.find(item => item.id === run.theory);
    if (!opt) return refresh('두 기록을 잇는 해석을 하나 골라 보자.');
    if (run.theory !== puzzle().solution.option) {
      return failedConnection('이 해석에는 맞지 않는 대목이 있다. ' + opt.feedback);
    }
    if (!run.pins.every(isProof)) {
      const matched = run.pins.filter(isProof).length;
      return failedConnection(matched ? '해석은 말이 된다. 증거 한 줄은 이어지지만 다른 한 줄이 아직 뒷받침하지 못한다. 기록을 다시 펼쳐 바꿔 보자.'
        : '그렇게 읽을 수 있다. 다만 끼운 두 문장만으로는 그 해석까지 닿지 않는다. 기록을 다시 펼쳐 보자.');
    }
    const nextStreak = run.tries ? 0 : streak() + 1;
    const variant = Number(run.files[run.chapter] === 1 && alternatePackets.has(puzzle().id));
    run.history.push({ c: run.chapter, i: run.puzzle, id: puzzle().id, variant, streak: nextStreak, points: 100 + Math.max(0, nextStreak - 1) * 15 });
    collect(puzzle(), variant);
    transition('aftermath', 'clue');
  }
  function theoryRack() {
    const rack = elem('div', 'river-theories');
    rack.setAttribute('aria-label', '두 기록을 잇는 해석');
    theories().forEach((opt, i) => {
      const ruledOut = use()?.puzzle === run.puzzle && use()?.option === opt.id;
      const chosen = run.theory === opt.id;
      const b = choiceCard('theory-' + opt.id, 'river-theory' + (chosen ? ' is-active' : '') + (ruledOut ? ' is-muted' : ''),
        chosen ? '✓' : String(i + 1), opt.text, ruledOut ? '기록자의 귀 · 어긋난 대목이 있음' : '', () => { run.theory = opt.id; refresh(); });
      b.setAttribute('aria-pressed', String(chosen));
      rack.append(b);
    });
    return rack;
  }
  function deduction(board) {
    const p = puzzle();
    heading(board, chapterLabel() + ' · 기록 ' + (run.puzzle + 1) + '/' + vol().puzzles.length, p.title);
    if (run.step === 'sources') board.append(paragraphs('river-lead', p.lead));
    board.append(elem('p', 'river-prompt', p.question));
    const desk = elem('div', 'river-desk');
    if (run.step === 'sources') desk.append(sourceRack(), reader());
    else desk.append(theoryRack());
    desk.append(pinBoard());
    board.append(desk);
    if (message) board.append(status(message, messageType));
    if (run.hint) board.append(status(p.hint, 'hint'));
    const help = control('hint', run.hint ? '실마리 접기' : '실마리 보기', () => { run.hint = !run.hint; refresh(); }, 'is-subtle');
    help.setAttribute('aria-expanded', String(run.hint));
    if (run.step === 'sources') board.append(controls(control('to-theories', '해석 펼치기', () => changeStep('theories'), 'is-primary'), powerButton(), help));
    else board.append(controls(control('synthesize', '두 기록 연결하기', synthesize, 'is-primary'), control('to-sources', '기록 다시 펼치기', () => changeStep('sources')), powerButton(), help));
  }
  function aftermath(board) {
    const item = run.history.at(-1);
    heading(board, chapterLabel() + ' · 기록 연결', puzzle().title);
    board.append(elem('blockquote', 'river-resolution', conclusion(puzzle())), paragraphs('river-prose', puzzle().aftermath));
    board.append(elem('p', 'river-reward', '기록첩에 연결을 남겼다 · +' + item.points + (item.streak > 1 ? ' · ' + item.streak + '연속' : '')));
    const more = run.puzzle + 1 < vol().puzzles.length;
    board.append(controls(control('after-next', more ? '기록 사이의 이야기' : '이 장의 마지막 쪽', () => {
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
      board.append(scenePlate(story.image && story.alt ? story : chapterArt[run.chapter]));
      board.append(paragraphs('river-prose', story.opening));
      const choices = elem('div', 'river-theories river-interlude-paths');
      story.paths.forEach((item, i) => {
        choices.append(choiceCard('path-' + item.id, 'river-theory', String(i + 1), item.label, item.person, () => {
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
    const actions = [lastPage ? control('path-continue', '다음 기록 펼치기', () => {
      run.puzzle++;
      run.page = -1;
      resetDraft();
      transition('puzzle');
    }, 'is-primary') : control('path-next', '다음 쪽', () => turnTo(run.page + 1), 'is-primary')];
    if (run.page > 0) actions.push(control('path-prev', '앞쪽 다시 읽기', () => turnTo(run.page - 1), 'is-subtle'));
    actions.push(control('path-change', '다른 인물의 이야기', () => turnTo(-1), 'is-subtle'));
    board.append(controls(...actions));
  }
  function closing(board) {
    heading(board, chapterLabel() + ' · 장 마침', vol().title);
    board.append(paragraphs('river-prose', vol().closing), sourceBlock(vol()));
    const more = run.chapter + 1 < volumes.length;
    board.append(controls(control('chapter-next', more ? volumes[run.chapter + 1].year + '년의 기록으로' : '마지막 원고 펼치기', () => {
      if (more) { run.chapter++; run.puzzle = 0; resetDraft(); transition('opening'); }
      else transition('choice');
    }, 'is-primary')));
  }
  function choices(board) {
    heading(board, '마지막 원고', '무엇을 남길까');
    board.append(elem('p', 'river-prompt', '기록을 잇는 일은 끝났다. 이제 네가 남길 마지막 쪽을 고르자.'));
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
    board.append(paragraphs('river-prose', end.body), elem('p', 'river-reward', '나의 기록 경로 · ' + path));
    board.append(controls(control('read-epilogue', '오늘에 닿은 다음 쪽', () => transition('epilogue', 'paper'), 'is-primary'),
      control('revise-ending', '다른 마지막 쪽 살펴보기', () => transition('choice'), 'is-subtle')));
  }
  function epilogue(board) {
    const end = endings.find(item => item.id === run.ending);
    const page = modernEpilogues[end.id];
    heading(board, '에필로그 · ' + Number.parseInt(page.year, 10) + '년', page.title);
    board.append(scenePlate(todayArt), paragraphs('river-prose', modernBody(page, run.paths)), elem('p', 'river-epilogue-last', page.lastLine));
    board.append(controls(control('print-edition', '이 이야기로 책 완성하기', () => {
      const result = { endingId: end.id, endingTitle: end.title, score: score(), chapterCount: volumes.length, bookId: keepBook(run) };
      write(LAST, { edition: EDITION, notes: notebook(run), result });
      riverReset();
      dispose();
      api.sfx('win');
      api.finish(result);
    }, 'is-primary'), control('return-ending', '앞쪽 다시 읽기', () => transition('ending', 'paper'), 'is-subtle')));
  }
  function render() {
    if (!alive) return;
    actions = new Map();
    const board = elem('section', 'river-board');
    board.dataset.phase = run.phase;
    board.dataset.step = run.step;
    let scene = scenes.includes(puzzle().scene) ? puzzle().scene : scenes[run.chapter % scenes.length];
    if (run.phase === 'epilogue') scene = 'today';
    if (run.phase === 'interlude') scene = 'interlude-' + vol().year;
    if (scene !== previousScene) { api.setScene(scene); previousScene = scene; }
    api.status({ chapter: run.chapter + 1, puzzle: run.puzzle + 1, found: run.history.length, total, streak: streak(), mode: run.mode, ink: run.ink,
      phase: run.phase, year: run.phase === 'epilogue' ? Number.parseInt(modernEpilogues[run.ending].year, 10) : vol().year });
    const screens = { mode, opening, puzzle: deduction, stop: checkpoint, aftermath, interlude: between, closing, choice: choices, ending: edition, epilogue };
    screens[run.phase](board);
    const oldScroll = panel.scrollTop;
    panel.replaceChildren(board);
    turning = false;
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
    if (revealReader && globalThis.matchMedia?.('(max-width: 700px)').matches) {
      const reader = board.querySelector('.river-reader');
      const top = reader?.getBoundingClientRect?.().top;
      const bottom = Math.min(globalThis.innerHeight, panel.getBoundingClientRect?.().bottom ?? Infinity);
      if (top > bottom - 80) {
        reader.focus({ preventScroll: true });
        reader.scrollIntoView?.({ block: 'start', behavior: 'auto' });
      }
    }
    revealReader = false;
  }
  function click(event) {
    const target = event.target.closest?.('button[data-river-action]');
    if (!alive || !target || !panel.contains(target) || target.disabled) return;
    focusKey = target.dataset.riverAction;
    actions.get(focusKey)?.();
  }
  function dispose() {
    alive = false;
    panel.removeEventListener('click', click);
  }
  panel.addEventListener('click', click);
  render();
  return dispose;
}
