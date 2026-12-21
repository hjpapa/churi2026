import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { volumes, endings } from '../dist/river-story.js';
import { interludes } from '../dist/between-chapters.js';
import { scenes } from '../dist/scene-actions.js';
import { collectedLetters, letterFor, letterKey, runLetters } from '../dist/letter-model.js';
import { collect, keepBook, riverBook, riverLetters } from '../dist/river-books.js';
import { riverReset } from '../dist/river-engine.js';
import { BOOKS, COLLECTION, EDITION, LAST, SAVE, newRun, loadRun, recordFailure, stored, triedBefore, write } from '../dist/river-state.js';

// Exercise real save serialization without requiring a browser or writing user data.
const storage = new Map();
Object.defineProperty(globalThis, 'localStorage', { value: {
  getItem: key => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: key => storage.delete(key)
}});

const cases = volumes.flatMap((volume, c) => volume.puzzles.map((puzzle, i) =>
  ({ c, i, id: puzzle.id, variant: 0, points: 1, streak: 1 })));
const first = cases[0];
const replies = [];
for (const item of cases) {
  const volume = volumes[item.c];
  const puzzle = volume.puzzles[item.i];
  assert.equal(letterFor(item.id, undefined), null);
  for (const [moment, action] of scenes[item.id].actions.entries()) {
    const letter = letterFor(item.id, moment);
    assert.equal(letter.action, action);
    assert.equal(letter.year, puzzle.year ?? volume.year);
    assert.ok(letter.from && letter.message && letter.echo && letter.object);
    replies.push(letter);
  }
}
assert.equal(new Set(replies.map(reply => reply.message)).size, 32);
assert.deepEqual(new Set(replies.map(reply => reply.stamp)), new Set(cases.keys()));
assert.ok(statSync(new URL('../dist/assets/letter-stamps.webp', import.meta.url)).size > 0);
assert.deepEqual(runLetters(cases), []);
assert.deepEqual(collectedLetters(['unknown/0', 'toString/1', first.id + '/2']), []);

// A player may restart immediately after opening a save from before the album existed.
const old = newRun('guided');
old.phase = 'aftermath';
old.history = [{ ...first, moment: 0 }];
write(SAVE, old);
riverReset();
assert.equal(loadRun(), null);
assert.deepEqual(riverLetters(), [replies[0]]);

for (const [moment, ending] of endings.entries()) {
  const run = newRun('guided');
  run.ending = ending.id;
  run.paths = interludes.map(chapter => chapter.paths[moment].id);
  run.history = cases.map(item => ({ ...item, moment }));
  run.keptLetter = run.history.at(moment ? -1 : 0).id;
  run.history.forEach(collect);
  const book = riverBook(keepBook(run));
  assert.equal(book.pages.length, 66);
  assert.match(book.pages[0].body.join(''), /2026년 · 동네 도서관/);
  assert.equal(book.pages.filter(page => page.body.join('').includes('나도 ‘모두’라고')).length, 1);
  assert.deepEqual(book.pages.slice(0, -1).filter(page => page.letter).map(page => page.letter), runLetters(run.history));
  assert.deepEqual(book.pages.at(-1).letter, letterFor(run.keptLetter, moment));
  assert.equal(book.pages.at(-1).year, 2026);
}
assert.deepEqual(riverLetters().map(letterKey), replies.map(letterKey));
assert.equal(stored(COLLECTION).letters.length, 32);

// Old books retain their original prose even when the album can recover their choices.
const shelf = stored(BOOKS);
for (const entry of shelf.books) {
  delete entry.keptLetter;
  delete entry.hasFrame;
}
write(BOOKS, shelf);
write(COLLECTION, null);
assert.ok(riverBook().pages.every(page => !page.letter));
assert.deepEqual(riverBook().pages[0].body, volumes[0].opening);
assert.ok(riverBook().pages.every(page => !page.body.join('').includes('나도 ‘모두’라고')));
assert.equal(riverLetters().length, 32);
write(BOOKS, null);
write(LAST, { edition: EDITION, result: { endingId: endings[0].id }, notes: [{ text: 9 }] });
assert.doesNotThrow(() => riverBook());

// A, B, save, resume, A with the clues reversed must cost exactly two drops.
const puzzle = volumes[0].puzzles[0];
const misses = puzzle.options.filter(option => option.id !== puzzle.solution.option);
const challenge = newRun('guided');
Object.assign(challenge, { mode: 'challenge', step: 'theories', pins: puzzle.solution.proof, theory: misses[0].id });
assert.ok(recordFailure(challenge));
const legacy = { ...challenge, failedAttempts: undefined };
assert.ok(triedBefore(legacy));
challenge.theory = misses[1].id;
assert.ok(recordFailure(challenge));
write(SAVE, challenge);
const resumed = loadRun();
resumed.theory = misses[0].id;
resumed.pins.reverse();
assert.equal(recordFailure(resumed), false);
assert.equal(resumed.ink, 1);
assert.equal(resumed.tries, 2);
resumed.pins[0].line = 1 - resumed.pins[0].line;
assert.equal(triedBefore(resumed), false);
console.log('PASS 32 replies, 16 drawings, both epilogues, album, older saves and ink accounting.');
