import assert from 'node:assert/strict';
import { volumes, classicVolumes, alternateFiles } from '../dist/river-story.js';
import { wordsFor } from '../dist/story-words.js';
import { evidenceHint, checkDeduction, mission } from '../dist/case-missions.js';
import { readingPosition, restorePosition } from '../dist/case-reader.js';
import { packet } from '../dist/river-state.js';
import { rememberedProof } from '../dist/river-books.js';
import { highlights, sources } from '../dist/river-sources.js';

const unique = new Set();
let locations = 0;
function checkWords(id, opening, body) {
  const words = wordsFor(id, opening);
  assert.ok(words.length && words.length <= 3, id);
  for (const [term, meaning] of words) {
    assert.ok(body.some(line => line.includes(term)), id + ': ' + term);
    assert.ok(meaning.trim().length > 0);
    assert.notEqual(term, '칸볕', 'The meaning of this word is itself a mystery');
    unique.add(term);
    locations++;
  }
}

let cards = 0;
for (const volume of volumes) {
  checkWords(volume.puzzles[0].id, true, volume.opening);
  for (const base of volume.puzzles) {
    checkWords(base.id, false, base.lead);
    const other = alternateFiles[base.id];
    for (const puzzle of other ? [base, { ...base, ...other }] : [base]) {
      const { option: theory, proof } = puzzle.solution;
      const unrelated = puzzle.cards.filter(c => !proof.some(p => p.card === c.id));
      for (const { id: card } of puzzle.cards) {
        const hints = mission(puzzle).clues;
        for (const assisted of [true, false]) {
          const hint = evidenceHint(puzzle, { card, pins: [], assisted, step: 'sources' });
          if (hints[card]) assert.equal(hint, hints[card]);
          else assert.match(hint, /다른 카드 보기/);
        }
        cards++;
      }
      for (const pins of [proof, [...proof].reverse()]) {
        const held = pins[0];
        assert.match(evidenceHint(puzzle, { pins: [held], card: held.card }), /이미 단서/);
        assert.equal(checkDeduction(puzzle, { theory, pins }).kind, 'solved');
        assert.equal(checkDeduction(puzzle, { theory, pins: [held] }), null);
        for (const i of [0, 1]) {
          const swapped = [...pins];
          swapped[i] = { ...pins[i], line: 1 - pins[i].line };
          const feedback = checkDeduction(puzzle, { theory, pins: swapped });
          assert.deepEqual(feedback.missed, [i]);
          assert(feedback.reason.includes(puzzle.cards.find(c => c.id === swapped[i].card).title));
        }
        const wrong = puzzle.options.find(o => o.id !== theory);
        assert.equal(checkDeduction(puzzle, { theory: wrong.id, pins }).reason, wrong.feedback);
      }
      const both = unrelated.map(card => ({ card: card.id, line: 0 }));
      assert.deepEqual(checkDeduction(puzzle, { theory, pins: both }).missed, [0, 1]);
    }
  }
}
assert.equal(cards, 96);
assert.equal(unique.size, 41);
assert.equal(locations, 45);
assert.deepEqual(Object.keys(highlights).sort(), Object.keys(sources).sort());
const first = volumes[0].puzzles[0];
const liberation = volumes.at(-1).puzzles[0];
assert(!mission(first).voice.includes('고종'));
assert(sources.treaty.summary.includes('고종'));
assert(sources.runner.summary.includes('29일'));
assert(sources.language.summary.includes('1944년 12월'));
for (const earlier of [0, 1]) {
  for (const later of [0, 1]) {
    const current = packet(liberation, later);
    const memory = rememberedProof(first, earlier, current);
    assert.deepEqual(memory.cards.map(item => item.card.id),
      [earlier ? 'messenger' : 'palace', later ? 'sing' : 'joy']);
    assert(memory.cards[0].line.includes('황제') && !memory.cards[0].line.includes('고종'));
    assert(current.aftermath.join('').includes('모두'));
    for (const [index, p] of [packet(first, earlier), current].entries()) {
      const chosen = memory.cards[index];
      assert(p.solution.proof.some(ref => ref.card === chosen.card.id && chosen.card.lines[ref.line] === chosen.line));
    }
  }
}
assert.equal(rememberedProof(volumes[1].puzzles[0], 0, liberation), null);
assert.equal(rememberedProof(first, 0, first), null);
for (const volume of classicVolumes) {
  checkWords(volume.puzzles[0].id, true, volume.opening);
  for (const puzzle of volume.puzzles) checkWords(puzzle.id, false, puzzle.lead);
}

// A portrait phone scrolls the spread. A wide screen only scrolls the prose.
const spread = { scrollTop: 275, clientHeight: 400, scrollHeight: 950 };
const leaf = { scrollTop: 0, clientHeight: 500, scrollHeight: 900 };
const panel = { querySelector: selector => selector === '.story-spread' ? spread : leaf };
const saved = readingPosition(panel);
assert.deepEqual(saved, { top: 275, range: 550 });
spread.clientHeight = spread.scrollTop = 0;
restorePosition(panel, saved);
assert.equal(leaf.scrollTop, 200);
restorePosition(panel, { top: 'invalid' });
assert.equal(leaf.scrollTop, 200);
console.log('PASS 41 terms across 24 pages, 96 card hints, evidence in both orders and reader position.');
