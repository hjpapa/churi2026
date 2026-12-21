import { volumes as allVolumes, classicVolumes, endings, alternateFiles, modernEpilogues } from './river-story.js';
import { interludes as allInterludes, classicInterludes } from './between-chapters.js';

export const SAVE = 'river-run-v2';
export const LAST = 'river-edition-v2';
export const BOOKS = 'river-books-v3';
export const COLLECTION = 'river-collection-v2';
export const LARGE_TEXT = 'yeobaek-case-large-text';
export const inkRule = '단서나 추리가 틀리면 잉크가 한 방울 줄어. 같은 조합으로 다시 틀려도 더 줄지는 않아. 세 방울을 다 쓰면 이번 장을 처음부터 다시 시작해.';
export const EDITION = 'independence-1919-1945';
// A saved run uses the same chapter positions as the edition in which it started.
// Existing books also keep their page numbers, including saved bookmarks.
function series(volumes, interludes) {
  return { volumes, interludes, total: volumes.reduce((n, vol) => n + vol.puzzles.length, 0) };
}
const expanded = series(allVolumes, allInterludes);
const classic = series(classicVolumes, classicInterludes);
export const original = series(classicVolumes.slice(1), classicInterludes.slice(1));
export const seriesFor = item => item.expanded === true ? expanded : item.prologue ? classic : original;
export const caseYear = (volume, puzzle) => puzzle.year ?? volume.year;
export function chapterTitle(volumes, volume) {
  const chapters = volumes === allVolumes ? allVolumes : classicVolumes;
  return volume === chapters[0] ? '서장' : '제' + chapters.indexOf(volume) + '장';
}
export function currentYear(run) {
  const volume = seriesFor(run).volumes[run.chapter];
  return run.phase === 'epilogue' ? Number.parseInt(modernEpilogues[run.ending].year, 10)
    : caseYear(volume, volume.puzzles[run.puzzle]);
}
const phases = ['mode', 'opening', 'puzzle', 'stop', 'aftermath', 'interlude', 'closing', 'choice', 'ending', 'epilogue'];
const guideSteps = ['paper', 'paper-line', 'bolt', 'bolt-line', 'order'];
export const alternatePackets = new Map(allVolumes.flatMap(volume => volume.puzzles
  .filter(puzzle => Object.hasOwn(alternateFiles, puzzle.id))
  .map(puzzle => [puzzle.id, { ...puzzle, ...alternateFiles[puzzle.id] }])));
export function packet(base, variant = 0) {
  return variant === 1 && base ? alternatePackets.get(base.id) || base : base;
}
export const perspective = {
  type: { title: '조판공의 눈', verb: '단서 카드 한 장 찾기', text: '활자를 나란히 놓아 글을 만드는 조판공이 단서가 있는 카드 한 장을 열어 줘.' },
  voice: { title: '기록자의 귀', verb: '틀린 추리 하나 지우기', text: '사람들의 말을 받아 적는 기록자가 틀린 추리 하나를 지워 줘. 이번 장의 첫 사건에는 다른 카드가 나와.' }
};
const memory = new Map();
const unsaved = new Set();

export function stored(key) {
  if (unsaved.has(key)) return memory.get(key) || null;
  try {
    return JSON.parse(localStorage.getItem(key) || 'null');
  } catch {
    return memory.get(key) || null;
  }
}

export function write(key, value) {
  if (value === null) memory.delete(key);
  else memory.set(key, value);
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
    unsaved.delete(key);
  } catch { unsaved.add(key); }
}

export function randomSeed() {
  return Math.floor(Math.random() * 0x7fffffff);
}

export function newRun(entry) {
  const guided = !['free', 'story', 'challenge'].includes(entry);
  return {
    edition: EDITION, expanded: true, prologue: true, seed: randomSeed(), phase: guided ? 'puzzle' : 'opening', mode: entry === 'challenge' ? 'challenge' : 'story',
    assisted: guided, story: guided ? { open: true, page: 0 } : null,
    ink: 3, chapter: 0, puzzle: 0, step: 'sources', card: null, pins: [], theory: null, tries: 0, lastFailed: '', hint: false,
    perspectives: guided ? ['type'] : [], files: guided ? [0] : [], powers: guided ? [null] : [], paths: [], page: -1, history: [], ending: null
  };
}

export function chapterCountBefore(volumes, index) {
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

export function loadRun() {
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

function attemptKey(run) {
  return JSON.stringify([run.theory, ...run.pins.map(pin => pin.card + '/' + pin.line).sort()]);
}

// A different order for the two clues is still the same deduction.
export function triedBefore(run) {
  const key = attemptKey(run);
  return key === run.lastFailed || (Array.isArray(run.failedAttempts) && run.failedAttempts.includes(key));
}

export function recordFailure(run) {
  if (triedBefore(run)) return false;
  // Runs saved before the change only kept the most recent miss.
  if (!Array.isArray(run.failedAttempts)) run.failedAttempts = run.lastFailed ? [run.lastFailed] : [];
  run.lastFailed = attemptKey(run);
  run.failedAttempts.push(run.lastFailed);
  run.tries++;
  if (run.mode === 'challenge') run.ink--;
  return true;
}
