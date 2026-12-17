import { volumes as allVolumes, classicVolumes, endings, alternateFiles, modernEpilogues } from './river-story.js';
import { entriesFor } from './new-threads.js';
import * as historySources from './river-sources.js';
import { interludes as allInterludes, classicInterludes } from './between-chapters.js';
import { earlyAlt } from './card-alt-early.js';
import { lateAlt } from './card-alt-late.js';
import { pathEchoes, legacyPathEchoes } from './river-echoes.js';
import { mission, portraits, soughtClue, clueTask, wrongLine } from './case-missions.js';
import { conversations, conversationLines } from './river-voices.js';
import { renderProofPrint } from './proof-print.js';
import { renderCaseReader, storyIllustration } from './case-reader.js';
import { playFilm } from './film.js';
import { sceneAction } from './scene-actions.js';

const SAVE = 'river-run-v2';
const LAST = 'river-edition-v2';
const BOOKS = 'river-books-v3';
const COLLECTION = 'river-collection-v2';
const LARGE_TEXT = 'yeobaek-case-large-text';
const EDITION = 'independence-1919-1945';
// A saved run uses the same chapter positions as the edition in which it started.
// Existing books also keep their page numbers, including saved bookmarks.
function series(volumes, interludes) {
  return { volumes, interludes, total: volumes.reduce((n, vol) => n + vol.puzzles.length, 0) };
}
const expanded = series(allVolumes, allInterludes);
const classic = series(classicVolumes, classicInterludes);
const original = series(classicVolumes.slice(1), classicInterludes.slice(1));
const seriesFor = item => item.expanded === true ? expanded : item.prologue ? classic : original;
const caseYear = (volume, puzzle) => puzzle.year ?? volume.year;
function chapterTitle(volumes, volume) {
  const chapters = volumes === allVolumes ? allVolumes : classicVolumes;
  return volume === chapters[0] ? '서장' : '제' + chapters.indexOf(volume) + '장';
}
function currentYear(run) {
  const volume = seriesFor(run).volumes[run.chapter];
  return run.phase === 'epilogue' ? Number.parseInt(modernEpilogues[run.ending].year, 10)
    : caseYear(volume, volume.puzzles[run.puzzle]);
}
const phases = ['mode', 'opening', 'puzzle', 'stop', 'aftermath', 'interlude', 'closing', 'choice', 'ending', 'epilogue'];
const guideSteps = ['paper', 'paper-line', 'bolt', 'bolt-line', 'order'];
const alternatePackets = new Map(allVolumes.flatMap(volume => volume.puzzles
  .filter(puzzle => Object.hasOwn(alternateFiles, puzzle.id))
  .map(puzzle => [puzzle.id, { ...puzzle, ...alternateFiles[puzzle.id] }])));
function packet(base, variant = 0) {
  return variant === 1 && base ? alternatePackets.get(base.id) || base : base;
}
const perspective = {
  type: { title: '조판공의 눈', verb: '단서 카드 한 장 찾기', text: '조판공이 단서가 숨은 그림 카드 한 장을 열어 줘.' },
  voice: { title: '기록자의 귀', verb: '맞지 않는 추리 짚기', text: '다른 목격자들의 카드를 받아. 기록자가 틀린 추리 하나를 지워 줘.' }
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

function newRun(entry) {
  const guided = !['free', 'story', 'challenge'].includes(entry);
  return {
    edition: EDITION, expanded: true, prologue: true, seed: randomSeed(), phase: guided ? 'puzzle' : 'opening', mode: entry === 'challenge' ? 'challenge' : 'story',
    assisted: guided, story: guided ? { open: true, page: 0 } : null,
    ink: 3, chapter: 0, puzzle: 0, step: 'sources', card: null, pins: [], theory: null, tries: 0, lastFailed: '', hint: false,
    perspectives: guided ? ['type'] : [], files: guided ? [0] : [], powers: guided ? [null] : [], paths: [], page: -1, history: [], ending: null
  };
}

function chapterCountBefore(volumes, index) {
  return volumes.slice(0, index).reduce((n, volume) => n + volume.puzzles.length, 0);
}

function syncGuideDraft(run) {
  const stage = guideSteps.indexOf(run.guide.step);
  const count = stage === 4 ? 2 : Number(stage >= 2);
  run.pins = original.volumes[0].puzzles[0].solution.proof.slice(0, count);
  run.card = run.guide.step === 'paper-line' ? 'paper' : run.guide.step === 'bolt-line' ? 'bolt' : null;
  run.step = run.guide.step === 'order' ? 'theories' : 'sources';
}

function validate(run) {
  if (!run || run.edition !== EDITION || !Number.isInteger(run.seed) || !phases.includes(run.phase)) return false;
  const { volumes, interludes, total } = seriesFor(run);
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
  const before = chapterCountBefore(volumes, run.chapter);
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
  if (run?.edition === EDITION) {
    // A missing bookmark means the player was already investigating in an older edition.
    if (run.story && (typeof run.story.open !== 'boolean' || !Number.isInteger(run.story.page) ||
        run.story.page < 0 || run.story.page > (run.puzzle === 0 ? 1 : 0))) delete run.story;
    if (run.step === 'theories') run.card = null;
    // Recover the exact clue and page reached in the original first-case tutorial.
    if (!run.prologue && run.guided && guideSteps.includes(run.guide?.step) && run.phase === 'puzzle' &&
        !run.chapter && !run.puzzle && run.mode === 'story' && run.files?.[0] === 0) {
      syncGuideDraft(run);
    }
    delete run.guide;
    delete run.guided;
    run.assisted = run.mode === 'story' && run.assisted !== false;
    // Earlier editions allowed the theory screen before collecting two distinct lines.
    if (run.phase === 'puzzle' && run.step === 'theories' && run.pins?.length < 2) run.step = 'sources';
  }
  return validate(run) ? run : null;
}

export function riverActive() { return Boolean(loadRun()); }
export function riverReset() { write(SAVE, null); }

function attemptKey(run) {
  return JSON.stringify([run.theory, ...run.pins.map(pin => pin.card + '/' + pin.line).sort()]);
}

function isReading(run) {
  return run.phase === 'puzzle' && run.story?.open === true;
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
      opening: '이번 장에서 쓸 도움을 하나 골라.',
      stop: '다시 도전하거나 이야기 모드로 이어 가자.',
      aftermath: '밝혀낸 이야기를 읽고 다음 장면을 열어 봐.',
      interlude: run.page < 0 ? '누구의 이야기를 따라갈지 골라.' : '선택한 이야기를 이어서 읽어 봐.',
      closing: run.chapter === volumes.length - 1 ? '마지막 원고를 펼쳐 봐.' : '다음 시대로 넘어가자.',
      choice: '마지막에 어떤 이야기를 남길지 골라.',
      ending: '오늘날의 이야기를 펼쳐 봐.',
      epilogue: '마지막 장을 읽고 네 책을 완성해.'
    };
    return actions[run.phase];
  }
  const puzzle = packet(volumes[run.chapter].puzzles[run.puzzle], run.files[run.chapter]);
  if (isReading(run)) {
    if (run.puzzle === 0 && run.story.page === 0) return '첫 장면을 읽고 ‘다음 쪽’을 눌러 봐.';
    return '이야기를 읽고 ‘' + returnLabel(run) + '’를 눌러 봐.';
  }
  if (run.step === 'theories') {
    if (run.lastFailed === attemptKey(run)) {
      return run.theory === puzzle.solution.option
        ? '추리는 맞아. ‘바꾸기’를 눌러 다른 단서를 찾아봐.'
        : '두 단서를 다시 읽고 다른 추리를 골라 봐.';
    }
    return run.theory ? '고른 내용이 두 단서와 맞으면 ‘내 추리 확인하기’를 눌러.' : '두 단서에 모두 맞는 추리 하나를 골라.';
  }
  if (run.pins.length === 2) return '아래에서 ‘두 단서로 추리하기’를 누르거나 ‘바꾸기’로 단서를 바꿔 봐.';
  if (run.card) {
    if (run.pins.some(pin => pin.card === run.card)) return '이미 담은 카드야. 문장을 바꾸거나 ‘다른 카드 보기’를 눌러 봐.';
    return '단서가 될 문장 한 줄을 눌러 봐.';
  }
  if (!run.history.length && run.assisted) {
    const wanted = soughtClue(puzzle, run.pins);
    const card = puzzle.cards.find(item => item.id === wanted?.card);
    if (card) return (run.pins.length ? '한 줄을 찾았어! 이제 ' : '먼저 ') + '〈' + card.title + '〉 카드를 눌러 봐.';
  }
  return run.pins.length ? '다른 카드에서 단서 한 줄을 더 찾아봐.' : '서로 다른 카드 두 장에서 한 줄씩 찾아. 먼저 그림 카드를 눌러 봐.';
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
  return allVolumes.flatMap(vol => vol.puzzles.filter(p => ids.includes(p.id)).map(base => packet(base, variants[base.id])).map(p => ({
    title: caseYear(vol, p) + ' · ' + p.title,
    text: conclusion(p) + '\n' + p.solution.proof.map(pin => {
      const q = quote(p, pin);
      return '〈' + q.title + '〉 ' + q.line;
    }).join('\n')
  })));
}

function notebook(run) {
  const { volumes } = seriesFor(run);
  return run.history.map(item => {
    const vol = volumes[item.c];
    const puzzle = packet(vol.puzzles[item.i], item.variant);
    const quotes = puzzle.solution.proof.map(pin => {
      const note = quote(puzzle, pin);
      return '〈' + note.title + '〉 ' + note.line;
    });
    const chosen = perspective[run.perspectives[item.c]].title;
    const action = sceneAction(item.id, item.moment);
    return { title: caseYear(vol, puzzle) + ' · ' + puzzle.title, text: conclusion(puzzle) + '\n' + quotes.join('\n') +
      (action ? '\n그림 속 내 선택 · ' + action.label : '') + '\n기록 경로 · ' + chosen };
  });
}

export function riverNotes() {
  const run = loadRun();
  if (run) return notebook(run);
  const last = stored(LAST);
  return last?.edition === EDITION && Array.isArray(last.notes)
    ? last.notes.filter(note => typeof note?.title === 'string' && typeof note?.text === 'string') : [];
}

const chapterArt = {
  ...Object.fromEntries(allVolumes.filter(v => !classicVolumes.some(old => old.year === v.year)).flatMap(v => v.puzzles
    .map(p => [caseYear(v, p), storyIllustration(p.id)]))),
  1905: { image: './assets/press-1905.webp', alt: '늦가을 한성, 성문이 보이는 모란인쇄소에서 옥분이 붉은 실패 곁에 앉아 신문을 읽는다.' },
  1910: { image: './assets/press-1910.webp', alt: '벽보 앞에 사람들이 모인 늦여름, 옥분이 어린 은서와 마주 보고 붉은 실이 감긴 실패를 함께 쥔다.' },
  1919: { image: './assets/print.webp', alt: '1919년 모란인쇄소, 만세 행렬이 지나는 문가에서 은서가 손끝에 집은 활자를 들여다본다.' },
  1929: { image: './assets/school.webp', alt: '1929년 광주 재봉방의 재봉틀과 봉투 뒤로, 담장을 따라 걷는 여학생들이 창밖에 보인다.' },
  1942: { image: './assets/archive-historical.webp', alt: '1942년 오후, 활자판에 햇살이 비치고 다정이 창가에서 붉은 실로 묶은 공책에 글을 쓴다.' },
  1945: { image: './assets/dawn.webp', alt: '1945년 해방을 맞아 골목에서 사람들이 만세를 부르는 저녁, 막례가 문가에 앉아 먼 길을 바라본다.' }
};
function epilogueArt(endingId) {
  return endingId === 'signed'
    ? { image: './assets/today-signed.webp', alt: '도서관 창가에 펼친 공책과 흰 운동화. 신발 코에 빨간 실로 꿰맨 다섯 땀 중 마지막 한 땀이 비스듬하다.' }
    : { image: './assets/today.webp', alt: '서울 시내가 보이는 도서관 창가, 빨간 실로 기운 흰 운동화 곁에 옛 신발 그림이 있는 공책과 작은 녹음기가 놓여 있다.' };
}

function chapterOpening(volumes, c, paths) {
  const opening = volumes[c].opening;
  const echoes = volumes === allVolumes ? pathEchoes : legacyPathEchoes;
  const echo = c > 0 && echoes[paths[c - 1]];
  return echo ? [...opening, echo] : opening;
}

function modernBody(page, paths, firstAction) {
  const beginning = {
    'red-knot': '맨 앞장에 붙은 봉투 그림을 지우가 짚었다. “이 매듭, 당기면 풀리겠다.” 윤슬이 실끝을 따라 손가락을 움직였다. 옥분이 돌려주고 싶었던 두 글자, ‘우리’가 거기 있었다.',
    'warm-bag': '지우가 책 첫머리의 군밤 봉투 그림을 보더니 눈을 감고 검지로 윤슬의 손바닥에 글씨를 썼다. “우…… 리.” 두 글자를 다 맞힌 윤슬이 손을 꼭 쥐었다.'
  }[paths[0]];
  const handprint = [
    '“잠깐, 이건 뭐야?” 지우가 그림 속 신문 양쪽의 까만 쉼표를 가리켰다. 윤슬이 한쪽에 손끝을 댔다. 지우가 맞은편에 손끝을 대자 둘은 동시에 알았다. “누가 같이 잡아 줬구나!”',
    '지우가 작업대에서 빨간 실패를 집어 책 위에 올렸다. “이러면 두 손이 다 비어.” 윤슬은 웃었다. 신문이 날아가던 그림 속에서 누군가가 꼭 그렇게 해 주었다.'
  ][firstAction];
  const echoes = [beginning, handprint, pathEchoes[paths.at(-1)]].filter(Boolean);
  return [page.body[0], ...echoes, ...page.body.slice(1)];
}

function legacyBook(endingId, notes = []) {
  let index = 0;
  const variants = original.volumes.flatMap(vol => vol.puzzles.map(base => {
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
  const { volumes, interludes } = seriesFor(run);
  const paths = volumes.map((_, i) => run.paths[i] || null);
  const variants = run.history.map(item => item.variant || 0);
  const pathKey = paths.map((id, c) => interludes[c].paths.findIndex(branch => branch.id === id) + 1).join('');
  const id = [run.seed.toString(36), run.ending, variants.join(''), pathKey].join('-');
  const asked = run.history.filter(item => item.asked).map(item => item.id);
  const moments = Object.fromEntries(run.history.filter(item => sceneAction(item.id, item.moment)).map(item => [item.id, item.moment]));
  const entry = { id, expanded: Boolean(run.expanded), prologue: Boolean(run.prologue), endingId: run.ending, paths, variants, asked, moments, legacy: paths.includes(null) };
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
  const { volumes, interludes } = seriesFor(entry);
  const pages = [];
  let index = 0;
  function add(year, label, title, body, art) {
    const page = { year, label, title, body: [...body], ...art };
    const memory = entry.moments?.[art.portrait];
    if (art.portrait && sceneAction(art.portrait, memory)) page.memory = memory;
    pages.push(page);
  }
  volumes.forEach((vol, c) => {
    const art = entry.expanded ? storyIllustration(vol.puzzles[0].id) : chapterArt[vol.year];
    const label = chapterTitle(volumes, vol) + ' · ' + vol.person;
    add(vol.year, label, vol.title, chapterOpening(volumes, c, entry.paths), art);
    vol.puzzles.forEach((base, i) => {
      const year = caseYear(vol, base);
      const variant = entry.variants[index];
      const savedNote = entry.notes?.[index];
      index++;
      if (variant === 0 || variant === 1) {
        const p = packet(base, variant);
        const [first, second] = p.solution.proof.map(ref => {
          const card = p.cards.find(item => item.id === ref.card);
          return { card, text: '〈' + card.title + '〉 ' + card.lines[ref.line], art: cardArt(p.id, card) };
        });
        add(year, label + ' · 첫 단서', p.title, [...p.lead, first.text], first.art);
        const lines = Array.isArray(entry.asked) && entry.asked.includes(p.id) ? conversationLines(p.id) : [];
        const moment = sceneAction(base.id, entry.moments?.[base.id]);
        if (moment) lines.unshift(moment.memory);
        add(year, label + ' · 이어진 기록', second.card.title, [second.text, conclusion(p), ...p.aftermath, ...lines], second.art);
      } else if (savedNote?.text) {
        add(year, label + ' · 이전 판에 남긴 쪽지', base.title, savedNote.text.split('\n'), art);
      } else {
        add(year, label + ' · 기록 앞에서', base.title, base.lead, art);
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
    const finalYear = caseYear(vol, vol.puzzles.at(-1));
    const closingArt = entry.expanded ? storyIllustration(vol.puzzles.at(-1).id) : chapterArt[finalYear];
    add(finalYear, label + ' · 장 마침', vol.title, vol.closing, closingArt);
  });
  const end = endings.find(item => item.id === entry.endingId);
  const modern = modernEpilogues[end.id];
  add(volumes.at(-1).year, '선택한 마지막 쪽', end.title, end.body, chapterArt[volumes.at(-1).year]);
  add(Number.parseInt(modern.year, 10), '에필로그', modern.title, [...modernBody(modern, entry.paths, entry.moments?.['treaty-rumor']), modern.lastLine], epilogueArt(end.id));
  return { ...bookInfo(entry), pages };
}

function elem(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

const additionalAlt = entriesFor('alt');
function cardArt(puzzleId, card) {
  const key = puzzleId + '--' + card.id;
  return { image: './assets/cards/' + key + '.webp', alt: earlyAlt[key] || lateAlt[key] || additionalAlt[key] || card.title };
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
  block.append(elem('h3', '', '실제로 있었던 일'), paragraphs('river-fact-copy', vol.fact));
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
    detail.append(elem('summary', '', outside.date + ' · ' + outside.title),
      elem('p', '', outside.summary));
    const link = elem('a', '', outside.institution + ' · 자료 열기');
    link.href = outside.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    detail.append(link);
    block.append(detail);
  }
  return block;
}

export function startRiver(api, entry = 'guided') {
  const panel = api.panel;
  const savedRun = loadRun();
  const run = savedRun || newRun(entry);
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
  let storyScroll = 0;
  let stopWatchingPage;
  let pendingFilm = !savedRun && isReading(run);
  let closeFilm;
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
    Object.assign(run, { step: 'sources', card: null, pins: [], theory: null, tries: 0, lastFailed: '', hint: false, story: null });
    storyScroll = cardScroll = 0;
  }
  function transition(phase, sound = 'tap') {
    pendingFilm = phase === 'puzzle' && run.phase !== 'puzzle' && run.story?.open;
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
    heading(board, '첫 장을 열기 전에', '어느 판으로 엮을까');
    board.append(paragraphs('river-prose', ['어떤 방법을 골라도 같은 이야기를 따라간다. 한 번 엮은 기록은 다음 판에도 보관함에 남는다. 인물의 말과 쪽지는 창작 기록이며, 각 장이 끝나면 실제 역사 자료를 펼쳐 볼 수 있다.']));
    const rack = elem('div', 'river-theories river-perspectives');
    function choose(id) { run.mode = id; run.assisted = false; transition('opening'); }
    rack.append(choiceCard('mode-guided', 'river-theory', 'Ⅰ', '첫 사건 함께 풀기', '카드를 펼쳐 첫 단서부터 함께 찾아본다.', () => {
      const seed = run.seed;
      Object.assign(run, newRun('guided'), { seed, prologue: Boolean(run.prologue), expanded: Boolean(run.expanded) });
      transition('puzzle');
    }), choiceCard('mode-story', 'river-theory', 'Ⅱ', '혼자 추리하기', '기록과 해석을 몇 번이고 고쳐 엮는다. 읽는 데에는 시간 제한이 없다.', () => choose('story')),
      choiceCard('mode-challenge', 'river-theory', 'Ⅲ', '초판 도전', '잉크 세 방울로 초판을 엮는다. 연결이 어긋날 때마다 한 방울. 다 쓰면 그 장의 처음부터 다시 짤 수 있다.', () => choose('challenge')));
    board.append(rack);
  }

  function opening(board) {
    heading(board, chapterLabel(), vol().title);
    board.append(scenePlate(chapterArt[vol().year]));
    board.append(paragraphs('river-prose', chapterOpening(volumes, run.chapter, run.paths)));
    board.append(elem('p', 'river-prompt', '이번 장에서 누구의 솜씨를 빌릴까? 두 사건을 통틀어 한 번 쓸 수 있어.'));
    const picks = elem('div', 'river-theories river-perspectives');
    Object.entries(perspective).forEach(([id, item], i) => {
      picks.append(choiceCard('take-' + id, 'river-theory', ['눈', '귀'][i], item.verb, item.text, () => {
        run.perspectives[run.chapter] = id;
        run.files[run.chapter] = id === 'voice' ? 1 : 0;
        run.powers[run.chapter] = null;
        // The chapter opener was already on the page with these two choices.
        run.story = { open: true, page: 1 };
        transition('puzzle');
      }));
    });
    board.append(picks);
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
      return refresh('두 문장을 다 골랐어. 아래에서 바꿀 단서를 먼저 눌러 봐.', 'tap');
    }
    if (run.assisted && !isProof(choice)) {
      scrollTarget = '.case-lines .river-message';
      return refresh(wrongLine(puzzle(), card, run.pins), 'miss');
    }
    if (previous >= 0) run.pins[previous] = choice;
    else run.pins.push(choice);
    run.card = null;
    run.theory = null;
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

  function collected() {
    const strip = elem('section', 'case-pins');
    strip.setAttribute('aria-label', '내가 고른 문장');
    run.pins.forEach((pin, index) => {
      const card = puzzle().cards.find(item => item.id === pin.card);
      const selected = button('slot-' + index, 'case-pin', () => {
        run.pins.splice(index, 1);
        run.theory = null;
        run.hint = false;
        gallery();
      });
      selected.append(cardPicture(puzzle().id, card, 'pin-art', true));
      const text = elem('span', 'pin-copy');
      text.append(elem('strong', '', '단서 ' + (index + 1) + ' · ' + card.title), elem('span', '', card.lines[pin.line]));
      selected.append(text, elem('span', 'pin-change', '바꾸기'));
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
      run.powers[run.chapter] = { puzzle: run.puzzle, card: ref.card };
      run.card = ref.card;
      run.step = 'sources';
      moveHead = true;
      refresh('조판공이 이 카드를 찾아냈어. 필요한 문장을 골라 봐.', 'clue', 'hint');
    } else {
      const excluded = crossedOut();
      const other = shuffled(p.options.filter(item => item.id !== p.solution.option && item.id !== excluded), run.seed, salt() + 307)[0];
      run.powers[run.chapter] = { puzzle: run.puzzle, option: other.id };
      if (run.theory === other.id) run.theory = null;
      refresh('기록자가 추리 하나를 지웠어. ' + other.feedback, 'clue', 'hint');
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
    const signature = attemptKey(run);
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
    board.append(paragraphs('river-prose', ['잉크병 바닥이 보인다. 다시 시작하면 이번 장의 점수와 추리 차례가 처음으로 돌아간다. 지난 장의 점수와 보관함에 모은 기록은 간직한다.']));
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
      run.history.splice(chapterCountBefore(volumes, run.chapter));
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
    if (run.phase !== 'puzzle' || run.history.length !== chapterCountBefore(volumes, run.chapter) + run.puzzle) return;
    if (run.pins.length !== 2) return refresh('서로 다른 기록에서 한 줄씩, 단서 두 개를 먼저 끼워 보자.');
    const opt = puzzle().options.find(item => item.id === run.theory);
    if (!opt) return refresh('두 기록을 잇는 해석을 하나 골라 보자.');
    if (run.theory !== puzzle().solution.option) {
      focusKey = 'theory-' + run.theory;
      return failedConnection(opt.feedback + ' 단서는 그대로 있어. 다른 추리를 골라 다시 연결해 봐.');
    }
    if (!run.pins.every(isProof)) {
      const matched = run.pins.filter(isProof).length;
      focusKey = 'to-sources';
      return failedConnection(matched ? '추리는 말이 돼. 단서 한 줄은 뒷받침하지만 다른 한 줄이 어긋나. 「카드 다시 보기」를 눌러 단서 한 줄을 바꿔 봐.'
        : '추리는 말이 돼. 다만 두 문장으로는 아직 설명하기 어려워. 「카드 다시 보기」에서 근거를 다시 찾아보자.');
    }
    const nextStreak = run.tries ? 0 : streak() + 1;
    const variant = Number(run.files[run.chapter] === 1 && alternatePackets.has(puzzle().id));
    run.history.push({ c: run.chapter, i: run.puzzle, id: puzzle().id, variant, streak: nextStreak, points: 100 + Math.max(0, nextStreak - 1) * 15 });
    if (sceneAction(puzzle().id, run.moment)) run.history.at(-1).moment = run.moment;
    collect(puzzle(), variant);
    transition('aftermath', 'press');
  }
  function theoryRack() {
    const rack = elem('div', 'river-theories');
    rack.setAttribute('aria-label', '두 단서로 밝혀낸 일');
    const excluded = crossedOut();
    theories().forEach((opt, i) => {
      const ruledOut = opt.id === excluded || (use()?.puzzle === run.puzzle && use()?.option === opt.id);
      const reason = opt.id === excluded ? '군밤 봉지로 지운 추리' : '기록자가 제외한 추리';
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

  function caseHeading(board) {
    const p = puzzle();
    const subject = mission(p);
    const head = elem('header', 'case-heading');
    const text = elem('div', 'case-name');
    const date = p.date ? ' · ' + p.date : '';
    heading(text, '사건 ' + (run.history.length + 1) + date + ' · ' + p.title, subject.title);
    const rail = elem('ol', 'case-steps');
    const stages = ['첫 단서', '둘째 단서', '추리'];
    stages.forEach((label, index) => {
      const done = index < run.pins.length;
      const step = elem('li', done ? 'complete' : '', (done ? '✓ ' : '') + label);
      if (index === run.pins.length) step.setAttribute('aria-current', 'step');
      rail.append(step);
    });
    head.append(text, rail);
    board.append(head);
    const briefing = elem('div', 'case-speech');
    const avatar = elem('img', 'case-avatar');
    const [portrait, name] = portraits[vol().year];
    avatar.src = './assets/' + portrait + '.webp';
    avatar.alt = '';
    const words = elem('div', 'case-words');
    const theory = run.step === 'theories';
    const card = activeCard();
    const voice = theory ? p.question : card ? clueTask(p, run.pins, card.id) :
      run.pins.length === 1 && run.assisted ? clueTask(p, run.pins) : subject.voice;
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
      pages.push({ title: volume.title, body: chapterOpening(volumes, run.chapter, run.paths) });
    }
    pages.push({ title: p.title, body: p.lead, question: mission(p).title });
    return pages;
  }

  function screenFilm(auto=false) {
    closeFilm=playFilm({ id:puzzle().id, auto, sfx:api.sfx, volume:api.volume,
      onClues:toggleStory, returnLabel:returnLabel(run) });
  }
  function storyView(board) {
    const p = puzzle();
    stopWatchingPage = renderCaseReader(board, {
      button, pages: storyPages(), page: run.story.page, number: run.history.length + 1,
      chapter: chapterTitle(volumes, vol()), date: p.date || currentYear(run) + '년', place: p.place || vol().place,
      art: storyIllustration(p.id), onFilm:() => screenFilm(),
      moment: run.moment, sfx: api.sfx, onMoment: index => { run.moment = index; save(); },
      large: stored(LARGE_TEXT) === true, onSize: large => write(LARGE_TEXT, large),
      onTurn: turnStory, onLeave: toggleStory, returnLabel: returnLabel(run)
    });
  }

  function turnStory(offset) {
    const next = run.story.page + offset;
    if (next < 0 || next >= storyPages().length) return;
    run.story.page = next;
    storyScroll = 0;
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
      const spread = panel.querySelector('.story-spread');
      const leaf = panel.querySelector('.story-leaf');
      storyScroll = spread.scrollTop || leaf.scrollTop;
      run.story.open = false;
    } else {
      cardScroll = panel.scrollTop;
      run.story = { open: true, page: run.story?.page ?? 0, revisit: true };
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
    if (event.target?.closest?.('.scene-room')) return;
    if (!isReading(run) || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (!['ArrowLeft', 'ArrowRight', 'Escape'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Escape') toggleStory();
    else turnStory(event.key === 'ArrowLeft' ? -1 : 1);
  }

  function deduction(board) {
    const theory = run.step === 'theories';
    const reading = !theory && Boolean(activeCard());
    board.dataset.reader = reading ? 'open' : 'closed';
    board.dataset.pins = String(run.pins.length);
    caseHeading(board);
    const instruction = elem('h3', 'case-instruction', nextMove(run));
    instruction.setAttribute('aria-live', 'polite');
    if (theory) {
      board.append(collected(), instruction, theoryRack());
      if (message) board.append(status(message, messageType));
      const submit = control('synthesize', '내 추리 확인하기', synthesize, 'is-primary confirm-deduction');
      submit.disabled = !run.theory || run.pins.length !== 2;
      board.append(controls(submit, control('to-sources', '카드 다시 보기', () => changeStep('sources'), 'is-subtle')));
    } else {
      board.append(instruction, reading ? reader() : sourceRack());
      if (run.pins.length) board.append(collected());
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
      const p = puzzle();
      const wanted = soughtClue(p, run.pins);
      let cue = p.hint;
      if (!theory && run.pins.length < 2 && wanted) {
        const currentIsClue = p.solution.proof.some(ref => ref.card === run.card && !run.pins.some(pin => pin.card === run.card && pin.line === ref.line));
        const target = p.cards.find(card => card.id === wanted.card);
        cue = currentIsClue ? clueTask(p, run.pins, run.card) : clueTask(p, run.pins);
        if (run.assisted && !currentIsClue) {
          cue = (reading ? '‘다른 카드 보기’를 눌러 ' : '') + '〈' + target.title + '〉 카드를 열어 봐. ' + cue;
        }
      }
      const tip = status(cue, 'hint');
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
      aside.append(exchange, elem('small', '', '이 대화를 내 책에 담았어.'));
    } else {
      const askButton = control('ask-person', '“' + ask + '”', () => {
        item.asked = true;
        scrollTarget = '.case-talk';
        refresh('', 'paper');
        panel.querySelector('.talk-lines')?.focus({preventScroll: true});
      }, 'is-subtle');
      askButton.setAttribute('aria-label', person + '에게 묻기. ' + ask);
      aside.append(askButton, elem('small', '', '질문을 누르면 대화가 내 책에 남아.'));
    }
    return aside;
  }

  function aftermath(board) {
    const item = run.history.at(-1);
    heading(board, chapterLabel() + (run.history.length === 1 ? ' · 첫 사건 해결' : ' · 사건 해결'), puzzle().title);
    board.append(renderProofPrint(puzzle()), paragraphs('river-prose', puzzle().aftermath));
    const moment = sceneAction(item.id, item.moment);
    if (moment) board.append(elem('p', 'scene-kept', '내가 남긴 한 줄 · ' + moment.memory));
    board.append(conversation(item));
    board.append(elem('p', 'river-reward', '책에 담은 사건 ' + run.history.length + '/' + total + ' · +' + item.points + '점' + (item.streak > 1 ? ' · ' + item.streak + '연속' : '')));
    const more = run.puzzle + 1 < vol().puzzles.length;
    board.append(controls(control('after-next', more ? '다음 장면 · ' + interludes[run.chapter].title : '이 장의 마지막 쪽 읽기', () => {
      if (more) { run.page = -1; transition('interlude'); }
      else transition('closing');
    }, 'is-primary')));
    if (puzzle().fact) board.append(sourceBlock(puzzle()));
    else if (vol() === allVolumes[0]) board.append(sourceBlock(vol()));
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
      board.append(elem('p', 'river-prompt', '누구를 따라갈까? 둘 다 읽어 봐도 돼. 마지막에 고른 이야기가 내 책에 남아.'));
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
    const next = vol() === allVolumes[0] ? '이 도움을 받고 1910년으로' : '이 이야기로 다음 사건 시작';
    const actions = [lastPage ? control('path-continue', next, () => {
      run.puzzle++;
      run.page = -1;
      resetDraft();
      run.story = { open: true, page: 0 };
      transition('puzzle');
    }, 'is-primary') : control('path-next', '다음 쪽', () => turnTo(run.page + 1), 'is-primary')];
    if (run.page > 0) actions.push(control('path-prev', '앞쪽 다시 읽기', () => turnTo(run.page - 1), 'is-subtle'));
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
    const firstAction = run.history.find(item => item.id === 'treaty-rumor')?.moment;
    board.append(scenePlate(epilogueArt(run.ending)), paragraphs('river-prose', modernBody(page, run.paths, firstAction)), elem('p', 'river-epilogue-last', page.lastLine));
    board.append(controls(control('print-edition', '이 이야기로 책 완성하기', () => {
      const result = { endingId: end.id, endingTitle: end.title, score: score(), total, chapterCount: volumes.length, bookId: keepBook(run) };
      write(LAST, { edition: EDITION, notes: notebook(run), result });
      riverReset();
      dispose();
      api.sfx('win');
      api.finish(result);
    }, 'is-primary'), control('return-ending', '앞쪽 다시 읽기', () => transition('ending', 'paper'), 'is-subtle')));
  }
  function render() {
    if (!alive) return;
    closeFilm?.();
    closeFilm = undefined;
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
    const screens = { mode, opening, puzzle: deduction, stop: checkpoint, aftermath, interlude: between, closing, choice: choices, ending: edition, epilogue };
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

    if (reading && storyScroll) {
      board.querySelector('.story-spread').scrollTop = storyScroll;
      board.querySelector('.story-leaf').scrollTop = storyScroll;
    }
    if (scrollTarget) board.querySelector(scrollTarget)?.scrollIntoView?.({ block: 'nearest', behavior: 'auto' });
    scrollTarget = '';
    if (reading && pendingFilm) screenFilm(true);
    pendingFilm=false;
  }
  function click(event) {
    const target = event.target.closest?.('button[data-river-action]');
    if (!alive || !target || !panel.contains(target) || target.disabled) return;
    focusKey = target.dataset.riverAction;
    actions.get(focusKey)?.();
  }
  function dispose() {
    alive = false;
    closeFilm?.();
    stopWatchingPage?.();
    panel.removeEventListener('click', click);
    panel.removeEventListener('keydown', readerKey);
    api.storyButton?.removeEventListener('click', toggleStory);
  }
  panel.addEventListener('click', click);
  panel.addEventListener('keydown', readerKey);
  api.storyButton?.addEventListener('click', toggleStory);
  render();
  return dispose;
}
