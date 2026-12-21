import assert from 'node:assert/strict';
import { volumes, classicVolumes, alternateFiles } from '../dist/river-story.js';
import { wordsFor } from '../dist/story-words.js';
import { evidenceHint, checkDeduction, mission } from '../dist/case-missions.js';
import { readingPosition, restorePosition } from '../dist/case-reader.js';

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
          assert.deepEqual(checkDeduction(puzzle, { theory, pins: swapped }).missed, [i]);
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
