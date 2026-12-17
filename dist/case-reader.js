import { scenes, sceneAction } from './scene-actions.js';
import { storyMotion } from './story-motion.js';

export function storyIllustration(id) {
  return { image: './assets/story-' + id + '.webp', alt: scenes[id].alt, portrait: id };
}

function part(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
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
  const watch = button('case-film', 'story-replay', options.onFilm, '애니메이션');
  watch.setAttribute('aria-haspopup', 'dialog');
  watch.setAttribute('aria-label', '사건 애니메이션 보기');
  plate.append(watch);
  const closeScene = addSceneInteraction(board, plate, options);
  plate.append(caption);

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
    size.textContent = large ? '기본 크기' : '글자 크게';
  }
  setSize(options.large);
  top.append(label, size);

  const title = part('h2', 'river-heading', current.title);
  title.id = 'case-page-title';
  title.tabIndex = -1;
  title.setAttribute('aria-describedby', 'case-page-number');
  leaf.setAttribute('aria-labelledby', title.id);
  const prose = part('div', 'story-prose');
  for (const line of current.body) prose.append(part('p', '', line));
  leaf.append(top, title, prose);
  if (current.question) {
    const question = part('div', 'story-question');
    question.append(part('span', '', '이번 사건'), part('strong', '', current.question));
    leaf.append(question);
  } else if (number === 1) {
    leaf.append(part('p', 'story-credit', '실제 역사를 바탕으로 인쇄소 가족과 이웃의 이야기를 지었어.'));
  }

  const turns = part('nav', 'story-turns');
  turns.setAttribute('aria-label', '사건 이야기 쪽 넘기기');
  const count = part('span', 'story-count', (page + 1) + ' / ' + pages.length + '쪽');
  count.id = 'case-page-number';
  const more = part('span', 'story-more', '더 읽기 ↓');
  const progress = button('story-scroll', 'story-position', () => {
    // On phones the picture scrolls with the page. On wider screens only the text scrolls.
    const area = spread.clientHeight ? spread : leaf;
    area.scrollBy({ top: Math.max(60, area.clientHeight - 56),
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  progress.disabled = true;
  progress.append(count, more);
  const leave = button('story-close', last ? 'story-forward' : 'story-skip', onLeave,
    !last && returnLabel === '단서 찾기' ? '바로 단서 찾기' : returnLabel);
  if (page > 0) turns.append(button('story-prev', 'story-back', () => onTurn(-1), '이전 쪽'));
  if (!last) turns.append(leave);
  const forward = last ? leave : button('story-next', 'story-forward', () => onTurn(1), '다음 쪽');
  turns.append(progress, forward);

  spread.append(plate, leaf);
  board.append(spread, turns);

  let observer;
  function dispose() {
    observer?.disconnect();
    closeScene();
  }
  if (typeof IntersectionObserver === 'undefined') return dispose;
  const bottom = part('div', 'story-bottom');
  leaf.append(bottom);
  observer = new IntersectionObserver(entries => {
    const atEnd = entries.at(-1).isIntersecting;
    if (atEnd && document.activeElement === progress) forward.focus({ preventScroll: true });
    progress.disabled = atEnd;
  });
  observer.observe(bottom);
  return dispose;
}

// A player can visit the full painting without losing the page or any pinned evidence.
function addSceneInteraction(board, plate, { art, button, moment, date, place, sfx, onMoment }) {
  let roomMotion;
  const { actions, prompt } = scenes[art.portrait];
  const visit = button('scene-open', 'scene-visit', open);
  const badge = part('span', 'scene-badge');
  const title = part('span', 'scene-badge-text');
  const star = part('span', 'scene-star', '✦');
  star.setAttribute('aria-hidden', 'true');
  badge.append(star, title);
  visit.append(badge);
  visit.setAttribute('aria-haspopup', 'dialog');
  function badgeText() {
    const saved = sceneAction(art.portrait, moment);
    title.textContent = saved ? '내 선택 · ' + saved.label : '그림 속에서 돕기';
    visit.dataset.kept = String(Boolean(saved));
  }
  badgeText();
  plate.append(visit);
  return () => roomMotion?.dispose();

  function open() {
    const room = part('dialog', 'scene-room');
    room.setAttribute('aria-labelledby', 'scene-invitation');
    const stage = part('div', 'scene-stage');
    const frame = part('div', 'scene-frame');
    const illustration = part('img', 'scene-art');
    illustration.src = art.image;
    illustration.alt = art.alt;
    frame.append(illustration);
    const scene = storyMotion(frame, illustration, art.portrait, { full: true, autoplay: false });
    roomMotion = scene;
    const desk = part('div', 'scene-desk');
    const head = part('h3', 'scene-invitation', prompt);
    head.tabIndex = -1;
    head.id = 'scene-invitation';
    const hint = part('p', 'scene-hint', '그림의 번호나 아래 행동을 눌러 봐.');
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
          moment = i;
          onMoment(i);
          badgeText();
          sfx(action.sound);
          update();
          scene?.play(i);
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
        hint.textContent = '마지막에 고른 행동이 네 책에 남아.';
        const mark = part('span', 'scene-mark', '기록');
        mark.setAttribute('aria-hidden', 'true');
        exchange.replaceChildren(mark, part('p', '', kept.memory));
      } else {
        exchange.append(part('small', '', '어느 쪽을 해도 좋아. 고른 장면은 네 책에 남아.'));
      }
    }
    update();
    desk.append(part('p', 'scene-time', date + ' · ' + place), head, hint, controls, exchange, close);
    stage.append(frame, desk, leave);
    room.append(stage);
    board.append(room);
    room.addEventListener('close', () => {
      scene?.dispose();
      roomMotion = undefined;
      room.remove();
      visit.focus({ preventScroll: true });
    });
    room.showModal();
    head.focus({ preventScroll: true });
    sfx('paper');
  }
}
