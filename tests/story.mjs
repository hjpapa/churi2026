// Run with Node.js 22.18 or newer. No web server or packages needed.
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { volumes, classicVolumes, alternateFiles } from '../dist/river-story.js';
import { interludes } from '../dist/between-chapters.js';
import { pathEchoes } from '../dist/river-echoes.js';
import { sources } from '../dist/river-sources.js';
import { mission, portraitAlbum, portraits } from '../dist/case-missions.js';
import { conversations } from '../dist/river-voices.js';
import { storyIllustration } from '../dist/case-reader.js';
import { sceneAction, scenes } from '../dist/scene-actions.js';
import { earlyAlt } from '../dist/card-alt-early.js';
import { lateAlt } from '../dist/card-alt-late.js';
import { entriesFor } from '../dist/new-threads.js';

const years = [1905, 1910, 1919, 1919, 1923, 1926, 1929, 1929, 1931, 1933, 1936, 1940, 1942, 1942, 1945, 1945];
assert.deepEqual(volumes.flatMap(v => v.puzzles.map(p => p.year ?? v.year)), years);
assert.deepEqual(portraitAlbum.flatMap(person => person.years), [...new Set(years)]);
assert.deepEqual(years.map(year => portraits[year].file), [
  'okbun', 'okbun', 'eunseo', 'eunseo', 'eunseo-1923', 'eunseo-1923',
  'eunseo-1929', 'eunseo-1929', 'eunseo-1929', 'eunseo-1929',
  'eunseo-1936', 'eunseo-1936', 'dajeong', 'dajeong', 'dajeong-1945', 'dajeong-1945'
]);
for (const person of portraitAlbum) {
  assert(person.name && person.label && person.bio);
  assert(statSync(new URL('../dist/assets/' + person.file + '.webp', import.meta.url)).size > 0);
}
assert.deepEqual(classicVolumes.map(v => v.year), [1905, 1919, 1929, 1942, 1945]);
assert.deepEqual(volumes.map(v => v.year), interludes.map(i => i.year));
const alt = { ...earlyAlt, ...lateAlt, ...entriesFor('alt') };
const cards = new Set();
const cases = new Set();

function checkImage({ image, alt }) {
  assert(alt?.length > 5, 'Missing description for ' + image);
  assert(statSync(new URL('../dist/' + image, import.meta.url)).size > 0);
}
for (const [index, v] of volumes.entries()) {
  const interlude = interludes[index];
  checkImage(interlude);
  assert.equal(interlude.paths.length, 2);
  for (const path of interlude.paths) {
    assert.equal(path.pages.length, 2);
    assert(pathEchoes[path.id], path.id);
  }
  assert.equal(v.puzzles.length, 2);
  for (const [n, base] of v.puzzles.entries()) {
    const { id } = base;
    assert(v.person.includes(portraits[base.year ?? v.year].name), id);
    assert(!cases.has(id), id);
    cases.add(id);
    checkImage(storyIllustration(id));
    assert(conversations[id]?.reply);
    assert.equal(scenes[id].actions.length, 2);
    for (const i of [0, 1]) {
      const a = sceneAction(id, i);
      assert(a.label && a.memory && a.x > 0 && a.y > 0 && a.x < 100 && a.y < 100, id);
    }
    const references = base.sourceIds || v.sourceIds;
    assert(references.length && references.every(key => sources[key]?.url.startsWith('https://')), id);
    assert.equal(Boolean(alternateFiles[id]), n === 0);
    const packets = n === 0 ? [base, { ...base, ...alternateFiles[id] }] : [base];
    for (const p of packets) {
      assert.equal(p.cards.length, 4, id);
      assert.equal(p.options.filter(o => o.id === p.solution.option).length, 1);
      assert.equal(p.solution.proof.length, 2);
      assert.equal(new Set(p.solution.proof.map(ref => ref.card)).size, 2);
      for (const ref of p.solution.proof) {
        assert(p.cards.find(c => c.id === ref.card)?.lines[ref.line], id);
        assert(mission(p).clues[ref.card], id + ' / ' + ref.card);
      }
      for (const card of p.cards) {
        const key = id + '--' + card.id;
        assert(!cards.has(key), key);
        cards.add(key);
        checkImage({ image: './assets/cards/' + key + '.webp', alt: alt[key] });
      }
    }
  }
}
assert.equal(cases.size, 16);
assert.equal(cards.size, 96);
console.log('사건 16개, 그림 속 행동 32가지, 카드 96장과 막간 이야기 8편의 연결을 확인했습니다.');
