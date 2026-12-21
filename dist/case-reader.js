import { elem as part } from './elements.js';
import { scenes, sceneAction } from './scene-actions.js';
import { wordsFor } from './story-words.js';

export function storyIllustration(id) {
  return { image: './assets/story-' + id + '.webp', alt: scenes[id].alt, portrait: id };
}

// Mobile pages scroll with the picture. Wide pages scroll inside the text column.
export function readingPosition(panel) {
  const spread = panel.querySelector('.story-spread');
  const leaf = panel.querySelector('.story-leaf');
  const area = spread.clientHeight || spread.scrollTop ? spread : leaf;
  const top = Math.max(0, Math.round(area.scrollTop));
  return { top, range: Math.max(0, area.scrollHeight - area.clientHeight) || 0 };
}

export function restorePosition(board, position) {
  if (!Number.isFinite(position?.top) || position.top <= 0) return;
  const spread = board.querySelector('.story-spread');
  const leaf = board.querySelector('.story-leaf');
  const area = spread.clientHeight ? spread : leaf;
  const range = area.scrollHeight - area.clientHeight;
  const changed = range > 0 && position.range > 0 && Math.abs(range - position.range) > 24;
  const top = changed ? Math.round(range * position.top / position.range) : position.top;
  // The inactive scrollport has no scrollable content.
  spread.scrollTop = top;
  leaf.scrollTop = top;
}

function openWord(board, trigger, meaning, sfx) {
  const note = part('dialog', 'word-note');
  const title = part('h3', '', trigger.textContent);
  title.id = 'word-note-title';
  const body = part('p', '', meaning);
  body.id = 'word-note-meaning';
  note.setAttribute('aria-labelledby', title.id);
  note.setAttribute('aria-describedby', body.id);
  const close = part('button', '', '이어서 읽기');
  close.type = 'button';
  close.addEventListener('click', () => note.close());
  note.append(part('span', '', '모란인쇄소 · 말수첩'), title, body, close);
  board.append(note);
  note.addEventListener('click', event => {
    if (event.target !== note) return;
    const box = note.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) note.close();
  });
  note.addEventListener('close', () => {
    note.remove();
    trigger.focus({ preventScroll: true });
  });
  note.showModal();
  close.focus({ preventScroll: true });
  sfx('paper');
}

// Mark only the first occurrence in this passage. Never change the actual prose.
function storyProse(board, lines, words, sfx) {
  const prose = part('div', 'story-prose');
  const unread = new Map(words);
  for (const line of lines) {
    const p = part('p');
    let start = 0;
    const matches = [...unread.keys()].map(word => ({ word, at: line.indexOf(word) }))
      .filter(hit => hit.at >= 0).sort((a, b) => a.at - b.at);
    for (const { word, at } of matches) {
      if (at < start) continue;
      const meaning = unread.get(word);
      const trigger = part('button', 'story-word', word);
      trigger.type = 'button';
      trigger.setAttribute('aria-haspopup', 'dialog');
      trigger.setAttribute('aria-label', word + ' 뜻 보기');
      trigger.addEventListener('click', () => openWord(board, trigger, meaning, sfx));
      p.append(line.slice(start, at), trigger);
      start = at + word.length;
      unread.delete(word);
    }
    p.append(line.slice(start));
    prose.append(p);
  }
  return prose;
}

export function renderCaseReader(board, options) {
  const { button, pages, page, number, chapter, date, place, art, onSize, onTurn, onLeave, returnLabel } = options;
  const current = pages[page];
  const last = page === pages.length - 1;
  const spread = part('div', 'story-spread');
  const plate = part('figure', 'story-plate');
  const image = part('img', 'story-picture');
  plate.dataset.portrait = art.portrait;
  image.src = art.image;
  image.alt = art.alt;
  const caption = part('figcaption', 'story-location');
  caption.append(part('span', 'story-date', date), part('span', 'story-place', place));
  plate.append(image);

  const leaf = part('article', 'story-leaf');
  const top = part('header', 'story-top');
  const label = part('div', 'story-label', chapter + ' · 사건 ' + number);
  const size = button('story-size', 'story-size', () => {
    const large = board.dataset.large !== 'true';
    setSize(large);
    onSize(large);
  });
  function setSize(large) {
    board.dataset.large = String(large);
    size.setAttribute('aria-pressed', String(large));
    size.textContent = large ? '기본 크기' : '글자 크게';
  }
  setSize(options.large);
  top.append(label, size);

  const title = part('h2', 'river-heading', current.title);
  title.id = 'case-page-title';
  title.tabIndex = -1;
  title.setAttribute('aria-describedby', 'case-page-number');
  leaf.setAttribute('aria-labelledby', title.id);
  const words = wordsFor(art.portrait, !last);
  leaf.append(top, title);
  if (current.foreword) {
    const prologue = part('aside', 'story-prologue');
    prologue.append(part('strong', '', current.foreword.place), part('p', '', current.foreword.text));
    leaf.append(prologue, part('div', 'story-then', date + ' · ' + place.split(' · ').at(-1)));
  }
  if (number === 1 && words.length) leaf.append(part('p', 'word-guide', '점선이 있는 낱말을 누르면 뜻을 볼 수 있어.'));
  leaf.append(storyProse(board, current.body, words, options.sfx));
  if (current.question) {
    const question = part('div', 'story-question');
    question.append(part('span', '', '이번 사건'), part('strong', '', current.question));
    leaf.append(question);
  }
  addSceneInteraction(board, plate, leaf, options);
  plate.append(caption);
  if (!current.question && number === 1) {
    leaf.append(part('p', 'story-credit', '실제 역사를 바탕으로 인쇄소 가족과 이웃의 이야기를 지었어.'));
  }

  const turns = part('nav', 'story-turns');
  turns.setAttribute('aria-label', '사건 이야기 쪽 넘기기');
  const count = part('span', 'story-count', (page + 1) + ' / ' + pages.length + '쪽');
  count.id = 'case-page-number';
  const helpers = options.helpers;
  if (helpers) leaf.append(helpers);
  const more = button('story-scroll', 'story-forward story-more', () => {
    const area = spread.clientHeight ? spread : leaf;
    area.scrollBy({ top: Math.max(60, area.clientHeight - 56), behavior: 'auto' });
  }, '아래 더 읽기');
  let forward;
  if (helpers) {
    forward = part('span', 'story-pick', '위에서 도움을 하나 골라 봐.');
  } else {
    const leave = button('story-close', last ? 'story-forward' : 'story-skip', onLeave,
      !last && returnLabel === '단서 찾기' ? '바로 단서 찾기' : returnLabel);
    if (page > 0) turns.append(button('story-prev', 'story-back', () => onTurn(-1), '이전 쪽'));
    if (!last) turns.append(leave);
    forward = last ? leave : button('story-next', 'story-forward', () => onTurn(1), '다음 쪽');
  }
  turns.append(count, more, forward);
  spread.append(plate, leaf);
  board.append(spread, turns);

  // In the primary action slot, finish the current page before offering a turn.
  // The secondary skip and the header remain available for a deliberate shortcut.
  function showContinuation(atEnd) {
    const moveFocus = document.activeElement === more && atEnd;
    const backToMore = document.activeElement === forward && !atEnd;
    more.hidden = more.disabled = atEnd;
    forward.hidden = !atEnd;
    if (moveFocus) (helpers?.querySelector('button') || forward).focus({ preventScroll: true });
    if (backToMore) more.focus({ preventScroll: true });
  }
  showContinuation(true);
  if (typeof IntersectionObserver === 'undefined') return;
  const bottom = part('div', 'story-bottom');
  leaf.append(bottom);
  const observer = new IntersectionObserver(entries => showContinuation(entries.at(-1).isIntersecting));
  observer.observe(bottom);
  return () => observer.disconnect();
}

// A player can visit the full painting without losing the page or any pinned evidence.
function addSceneInteraction(board, plate, leaf, { art, button, moment, date, place, sfx, onMoment, page, pages, number }) {
  const { actions, prompt } = scenes[art.portrait];
  const visit = button('scene-open', 'scene-visit', open);
  const badge = part('span', 'scene-badge');
  const title = part('span', 'scene-badge-text');
  const star = part('span', 'scene-star', '✦');
  star.setAttribute('aria-hidden', 'true');
  badge.append(star, title);
  visit.append(badge);
  visit.setAttribute('aria-haspopup', 'dialog');
  // The text and the enlarged illustration share the same choice, sound and save.
  const direct = part('section', 'story-invite');
  const choices = part('div', 'story-acts');
  const answer = part('div', 'story-effect');
  answer.setAttribute('role', 'status');
  direct.setAttribute('aria-label', '그림 속에서 돕기');
  const buttons = actions.map((action, i) => {
    const pick = part('button', 'story-act', action.label);
    pick.type = 'button';
    pick.addEventListener('click', () => {
      select(i);
      direct.scrollIntoView?.({ block: 'nearest' });
    });
    return pick;
  });
  choices.append(...buttons);
  direct.append(part('strong', '', prompt), choices, answer);
  const recap = part('summary');
  if (number === 1 && page > 0 && sceneAction(art.portrait, moment)) {
    const record = part('details', 'story-recap');
    record.append(recap, direct);
    leaf.append(record);
  } else if (number === 1 || page === pages.length - 1) leaf.append(direct);

  function select(index) {
    moment = index;
    onMoment(index);
    sfx(actions[index].sound);
    showChoice();
  }
  function showChoice() {
    const saved = sceneAction(art.portrait, moment);
    if (saved) recap.textContent = '내가 한 일 · ' + saved.label + '  (바꾸기)';
    title.textContent = saved ? '내 선택 · ' + saved.label :
      art.portrait === 'treaty-rumor' ? '신문이 날아가! 붙잡아 줄래?' : '그림 속에서 돕기';
    visit.dataset.kept = String(Boolean(saved));
    buttons.forEach((pick, i) => pick.setAttribute('aria-pressed', String(i === moment)));
    const hint = saved ? '사건을 풀면 네가 도와준 사람이 그림 쪽지를 보내 줄 거야.' : '도와주면 그림 쪽지를 받을 수 있어. 그냥 읽어도 좋아.';
    answer.replaceChildren(part('small', '', hint));
    if (saved) answer.prepend(part('p', '', saved.memory));
  }
  showChoice();
  plate.append(visit);

  function open() {
    const room = part('dialog', 'scene-room');
    room.setAttribute('aria-labelledby', 'scene-invitation');
    const stage = part('div', 'scene-stage');
    const frame = part('div', 'scene-frame');
    const illustration = part('img', 'scene-art');
    illustration.src = art.image;
    illustration.alt = art.alt;
    frame.append(illustration);
    const desk = part('div', 'scene-desk');
    const head = part('h3', 'scene-invitation', prompt);
    head.tabIndex = -1;
    head.id = 'scene-invitation';
    const hint = part('p', 'scene-hint', '그림에 표시된 번호를 누르거나 아래에서 행동을 골라 봐.');
    const controls = part('div', 'scene-options');
    const exchange = part('div', 'scene-response');
    exchange.setAttribute('role', 'status');
    exchange.setAttribute('aria-live', 'polite');
    const close = part('button', 'scene-return', '이야기로 돌아가기');
    close.type = 'button';
    close.addEventListener('click', () => room.close());
    const leave = part('button', 'scene-dismiss', '×');
    leave.type = 'button';
    leave.setAttribute('aria-label', '그림 닫기');
    leave.addEventListener('click', () => room.close());
    const pairs = actions.map((action, i) => {
      const n = String(i + 1);
      const pin = part('button', 'scene-pin', n);
      pin.style.left = action.x + '%';
      pin.style.top = action.y + '%';
      const choice = part('button', 'scene-option');
      choice.append(part('span', 'scene-digit', n), part('span', '', action.label));
      for (const target of [pin, choice]) {
        target.type = 'button';
        target.dataset.choice = String(i);
        target.setAttribute('aria-label', n + ' · ' + action.label);
        target.addEventListener('click', () => {
          select(i);
          update();
          exchange.scrollIntoView?.({ block: 'nearest' });
        });
      }
      frame.append(pin);
      controls.append(choice);
      return [pin, choice];
    });
    function update() {
      const kept = sceneAction(art.portrait, moment);
      pairs.forEach((pair, i) => pair.forEach(b => b.setAttribute('aria-pressed', String(i === moment))));
      if (kept) {
        hint.textContent = '사건을 풀면 마지막에 고른 행동에 맞춰 그림 쪽지가 와.';
        const mark = part('span', 'scene-mark', '기록');
        mark.setAttribute('aria-hidden', 'true');
        exchange.replaceChildren(mark, part('p', '', kept.memory));
      } else {
        exchange.append(part('small', '', '어느 쪽을 골라도 좋아. 도와준 사람에게서 그림 쪽지가 올 거야.'));
      }
    }
    update();
    desk.append(part('p', 'scene-time', date + ' · ' + place), head, hint, controls, exchange, close);
    stage.append(frame, desk, leave);
    room.append(stage);
    board.append(room);
    room.addEventListener('close', () => {
      room.remove();
      visit.focus({ preventScroll: true });
    });
    room.showModal();
    head.focus({ preventScroll: true });
    sfx('paper');
  }
}
