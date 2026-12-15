// Second cases set in the same year have their own illustrations.
const plates = {
  'march-name': '은서가 붉은 실로 작은 꽃신을 꿰매는 막례 아주머니를 지켜본다. 탁자 위 교정지에는 붉은 꺾쇠가 그려져 있다.',
  'gwangju-voice': '재봉틀 옆에서 보람이 원고 위의 붉은 실을 짚고 순주와 함께 그 자리를 들여다본다.',
  'language-permission': '막례 할머니가 펼친 공책에 손을 얹고, 다정은 두 손에 든 쪽지 두 장을 살펴본다.',
  'freedom-thread': '등잔불 아래서 막례 할머니가 낡은 원고를 꿰맨 붉은 실의 한쪽 끝을 당기자 다정이 눈을 크게 뜬다.'
};

export function storyIllustration(id, fallback) {
  if (plates[id]) return { image: './assets/story-' + id + '.webp', alt: plates[id], portrait: id };
  return { ...fallback, wide: id };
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
  if (art.portrait) plate.dataset.portrait = art.portrait;
  else plate.dataset.wide = art.wide;
  image.src = art.image;
  image.alt = art.alt;
  const caption = part('figcaption', 'story-location');
  caption.append(part('span', 'story-date', date), part('span', 'story-place', place));
  plate.append(image, caption);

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

  if (typeof IntersectionObserver === 'undefined') return;
  const bottom = part('div', 'story-bottom');
  leaf.append(bottom);
  const observer = new IntersectionObserver(entries => {
    const atEnd = entries.at(-1).isIntersecting;
    if (atEnd && document.activeElement === progress) forward.focus({ preventScroll: true });
    progress.disabled = atEnd;
  });
  observer.observe(bottom);
  return () => observer.disconnect();
}
