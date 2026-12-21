import { volumes as allVolumes, classicVolumes, endings, modernEpilogues } from './river-story.js';
import { alternatePackets, caseYear, chapterTitle, loadRun, original, packet, perspective,
  seriesFor, stored, write, BOOKS, COLLECTION, EDITION, LAST } from './river-state.js';
import { conversationLines } from './river-voices.js';
import { storyIllustration } from './case-reader.js';
import { sceneAction } from './scene-actions.js';
import { entriesFor } from './new-threads.js';
import { earlyAlt } from './card-alt-early.js';
import { lateAlt } from './card-alt-late.js';
import { pathEchoes, legacyPathEchoes } from './river-echoes.js';
import { collectedLetters, letterFor, letterKey, runLetters } from './letter-model.js';

const additionalAlt = entriesFor('alt');
export function cardArt(puzzleId, card) {
  const key = puzzleId + '--' + card.id;
  return { image: './assets/cards/' + key + '.webp', alt: earlyAlt[key] || lateAlt[key] || additionalAlt[key] || card.title };
}

function conclusion(puzzle) {
  return puzzle.options.find(option => option.id === puzzle.solution.option).text;
}

function proofEntries(puzzle) {
  return puzzle.solution.proof.map(pin => {
    const card = puzzle.cards.find(item => item.id === pin.card);
    const line = card.lines[pin.line];
    return { card, line, text: '〈' + card.title + '〉 ' + line };
  });
}

function caseNote(volume, puzzle) {
  const evidence = proofEntries(puzzle).map(entry => entry.text);
  return {
    title: caseYear(volume, puzzle) + ' · ' + puzzle.title,
    text: [conclusion(puzzle), ...evidence].join('\n')
  };
}

function collectionData() {
  const cache = stored(COLLECTION);
  if (cache?.edition !== EDITION || !Array.isArray(cache.ids)) return { ids: [], variants: {}, letters: [] };
  return { ids: cache.ids, variants: cache.variants || {}, letters: Array.isArray(cache.letters) ? cache.letters : [] };
}

export function collect({ id, variant, moment }) {
  const { ids, variants, letters } = collectionData();
  const letter = letterFor(id, moment);
  if (letter && !letters.includes(letterKey(letter))) letters.push(letterKey(letter));
  if (!ids.includes(id)) ids.push(id);
  write(COLLECTION, { edition: EDITION, ids, variants: { ...variants, [id]: variant }, letters });
}

// A pre-album save may be the only copy of a choice when a player restarts.
export function preserveLetters(history) {
  const collection = collectionData();
  const keys = new Set(collection.letters);
  const before = keys.size;
  for (const letter of runLetters(history)) keys.add(letterKey(letter));
  if (keys.size > before) write(COLLECTION, { edition: EDITION, ...collection, letters: [...keys] });
}

export function riverLetters() {
  const keys = new Set(collectionData().letters);
  // Older runs recorded the action before the album existed.
  for (const letter of runLetters(loadRun()?.history ?? [])) keys.add(letterKey(letter));
  for (const book of bookShelf()) {
    for (const [id, moment] of Object.entries(book.moments ?? {})) {
      const letter = letterFor(id, moment);
      if (letter) keys.add(letterKey(letter));
    }
  }
  return collectedLetters(keys);
}

export function riverCollection() {
  const { ids, variants } = collectionData();
  return allVolumes.flatMap(vol => vol.puzzles
    .filter(p => ids.includes(p.id))
    .map(p => caseNote(vol, packet(p, variants[p.id]))));
}

export function notebook(run) {
  const { volumes } = seriesFor(run);
  return run.history.map(item => {
    const vol = volumes[item.c];
    const puzzle = packet(vol.puzzles[item.i], item.variant);
    const note = caseNote(vol, puzzle);
    const chosen = perspective[run.perspectives[item.c]].title;
    const action = sceneAction(item.id, item.moment);
    if (action) note.text += '\n그림 속 내 선택 · ' + action.label;
    note.text += '\n이번 장에서 고른 도움 · ' + chosen;
    return note;
  });
}

export function riverNotes() {
  const run = loadRun();
  if (run) return notebook(run);
  const last = stored(LAST);
  return last?.edition === EDITION && Array.isArray(last.notes)
    ? last.notes.filter(note => typeof note?.title === 'string' && typeof note?.text === 'string') : [];
}

export const chapterArt = {
  ...Object.fromEntries(allVolumes.filter(v => !classicVolumes.some(old => old.year === v.year)).flatMap(v => v.puzzles
    .map(p => [caseYear(v, p), storyIllustration(p.id)]))),
  1905: { image: './assets/press-1905.webp', alt: '늦가을 한성, 성문이 보이는 모란인쇄소에서 옥분이 빨간 실이 감긴 나무통 옆에서 신문을 읽는다.' },
  1910: { image: './assets/press-1910.webp', alt: '벽보 앞에 사람들이 모인 늦여름, 옥분이 어린 은서와 마주 보고 붉은 실이 감긴 나무통을 함께 쥔다.' },
  1919: { image: './assets/print.webp', alt: '1919년 모란인쇄소, 만세 행렬이 지나는 문가에서 은서가 손끝에 집은 활자를 들여다본다.' },
  1929: { image: './assets/school.webp', alt: '1929년 광주 재봉방의 재봉틀과 봉투 뒤로, 담장을 따라 걷는 여학생들이 창밖에 보인다.' },
  1942: { image: './assets/archive-historical.webp', alt: '1942년 오후, 활자판에 햇살이 비치고 다정이 창가에서 붉은 실로 묶은 공책에 글을 쓴다.' },
  1945: { image: './assets/dawn.webp', alt: '1945년 해방을 맞아 골목에서 사람들이 만세를 부르는 저녁, 막례가 문가에 앉아 먼 길을 바라본다.' }
};
export function epilogueArt(endingId) {
  return endingId === 'signed'
    ? { image: './assets/today-signed.webp', alt: '도서관 창가에 펼친 공책과 흰 운동화. 신발 코에 빨간 실로 꿰맨 다섯 땀 중 마지막 한 땀이 비스듬하다.' }
    : { image: './assets/today.webp', alt: '서울 시내가 보이는 도서관 창가, 빨간 실로 기운 흰 운동화 곁에 옛 신발 그림이 있는 공책과 작은 녹음기가 놓여 있다.' };
}

export function chapterOpening(volumes, c, paths) {
  const opening = volumes[c].opening;
  const echoes = volumes === allVolumes ? pathEchoes : legacyPathEchoes;
  const echo = c > 0 && echoes[paths[c - 1]];
  return echo ? [...opening, echo] : opening;
}

export const foreword = {
  place: '2026년 · 동네 도서관',
  text: '“여긴 이름이 들어갈 자리 같은데. 왜 비었지?” 윤슬이가 빨간 실을 따라 책장을 거슬러 넘기자, 신문 한 장을 맞잡은 두 사람이 보였다.'
};

// Only show witnesses actually met in this playthrough. The oldest books start in 1919.
export function rememberedProof(firstPuzzle, variant, current) {
  if (current.id !== 'freedom-wait' || firstPuzzle.id !== 'treaty-rumor' || ![0, 1].includes(variant)) return null;
  const then = packet(firstPuzzle, variant);
  const past = proofEntries(then)[0];
  const today = proofEntries(current)[0];
  return {
    cards: [
      { year: 1905, id: then.id, ...past },
      { year: 1945, id: current.id, ...today }
    ],
    lines: [
      '다정은 외할머니 옥분의 공책을 펼쳤다. ‘모두 찬성했대.’ 그 옛날 소문에도 똑같은 두 글자가 있었다.',
      '“나도 ‘모두’라고 써 버렸네. 할머니 손을 꼭 잡고 있었는데.”'
    ]
  };
}

export function modernBody(page, paths, firstAction) {
  const beginning = {
    'red-knot': '지우가 맨 앞장에 붙은 봉투 그림을 가리켰다. “이 매듭, 당기면 풀리겠다.” 윤슬이 손가락으로 빨간 실을 따라가 보았다. 실 끝에 옥분이 간직해 둔 두 글자가 보였다. ‘우리’.',
    'warm-bag': '지우가 책 첫머리의 군밤 봉투 그림을 보더니 윤슬에게 눈을 감으라고 했다. “무슨 글자인지 맞혀 봐.” 지우가 윤슬의 손바닥에 손가락으로 글씨를 썼다. “우…… 리!” 윤슬이 웃으며 지우의 손을 꼭 잡았다.'
  }[paths[0]];
  const handprint = [
    '“잠깐, 이건 뭐야?” 지우가 그림 속 신문 양쪽의 까만 쉼표를 가리켰다. 윤슬이 한쪽에 손끝을 댔다. 지우가 맞은편에 손끝을 대자 둘은 동시에 알았다. “누가 같이 잡아 줬구나!”',
    '바람에 책장이 넘어가려 하자 지우가 작업대에서 빨간 실이 감긴 나무통을 집어 책 위에 올렸다. “이제 손으로 안 눌러도 돼.” 윤슬이 그림 속 신문을 가리켰다. “이 아이도 누가 그렇게 도와줬대!”'
  ][firstAction];
  const echoes = [beginning, handprint, pathEchoes[paths.at(-1)]].filter(Boolean);
  return [page.body[0], ...echoes, ...page.body.slice(1)];
}

function legacyBook(endingId, notes = []) {
  let index = 0;
  const variants = original.volumes.flatMap(vol => vol.puzzles.map(base => {
    const note = notes[index++]?.text;
    if (typeof note !== 'string') return null;
    return [0, 1].find(variant => {
      if (variant && !alternatePackets.has(base.id)) return false;
      const p = packet(base, variant);
      return proofEntries(p).every(entry => note.includes(entry.line));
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

export function keepBook(run) {
  const { volumes, interludes } = seriesFor(run);
  const paths = volumes.map((_, i) => run.paths[i] || null);
  const variants = run.history.map(item => item.variant || 0);
  const pathKey = paths.map((id, c) => interludes[c].paths.findIndex(branch => branch.id === id) + 1).join('');
  const id = [run.seed.toString(36), run.ending, variants.join(''), pathKey].join('-');
  const asked = run.history.filter(item => item.asked).map(item => item.id);
  const moments = Object.fromEntries(run.history.filter(item => sceneAction(item.id, item.moment)).map(item => [item.id, item.moment]));
  const entry = { id, expanded: Boolean(run.expanded), prologue: Boolean(run.prologue), endingId: run.ending, paths, variants, asked, moments, legacy: paths.includes(null) };
  // Keep the paragraph order of books completed before the two new scenes.
  entry.hasFrame = Boolean(run.expanded);
  entry.keptLetter = Object.hasOwn(moments, run.keptLetter) ? run.keptLetter : null;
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
  function add(year, label, title, body, art, letter) {
    const page = { year, label, title, body: [...body], ...art };
    if (letter) page.letter = letter;
    pages.push(page);
  }
  volumes.forEach((vol, c) => {
    const art = entry.expanded ? storyIllustration(vol.puzzles[0].id) : chapterArt[vol.year];
    const label = chapterTitle(volumes, vol) + ' · ' + vol.person;
    const opening = chapterOpening(volumes, c, entry.paths);
    add(vol.year, label, vol.title, entry.hasFrame && vol.year === 1905 ? [foreword.place, foreword.text, vol.puzzles[0].date + ' · ' + vol.place, ...opening] : opening, art);
    vol.puzzles.forEach((base, i) => {
      const year = caseYear(vol, base);
      const variant = entry.variants[index];
      const savedNote = entry.notes?.[index];
      index++;
      if (variant === 0 || variant === 1) {
        const p = packet(base, variant);
        const [first, second] = proofEntries(p);
        add(year, label + ' · 첫 단서', p.title, [...p.lead, first.text], cardArt(p.id, first.card));
        const lines = Array.isArray(entry.asked) && entry.asked.includes(p.id) ? conversationLines(p.id) : [];
        const moment = sceneAction(base.id, entry.moments?.[base.id]);
        if (moment) lines.unshift(moment.memory);
        // A missing field identifies books printed before letters were introduced.
        const letter = Object.hasOwn(entry, 'keptLetter') && letterFor(base.id, entry.moments?.[base.id]);
        const memory = entry.hasFrame && rememberedProof(volumes[0].puzzles[0], entry.variants[0], p);
        add(year, label + ' · 이어진 기록', second.card.title, [second.text, conclusion(p), ...p.aftermath, ...(memory?.lines || []), ...lines], cardArt(p.id, second.card), letter);
      } else if (typeof savedNote?.text === 'string' && savedNote.text) {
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
  const bookmark = letterFor(entry.keptLetter, entry.moments?.[entry.keptLetter]);
  add(Number.parseInt(modern.year, 10), '에필로그', modern.title,
    [...modernBody(modern, entry.paths, entry.moments?.['treaty-rumor']), modern.lastLine], epilogueArt(end.id), bookmark);
  return { ...bookInfo(entry), pages };
}
