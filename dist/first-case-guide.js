const firstCaseId = 'march-door';
const firstCard = 'paper';
const secondCard = 'bolt';
const imageAlts = {
  paper: '파란 소매의 손이 문 안으로 젖은 종이 묶음을 미는 모습',
  bolt: '나무 문짝에 끼운 빗장과 옆에 붙은 수리 쪽지',
};

const prompts = {
  paper: { step: '첫 번째 카드', title: '그 집은 처음부터 문을 걸었다면서?', lead: '문밖에서 들려온 말에 은서가 걸음을 멈췄다. 인쇄소가 언제 문을 걸었는지, 그날 문턱에 있던 두 사람에게 물어보자.' },
  'paper-line': { step: '첫 번째 카드', title: '막례 아주머니의 말', lead: '종이를 들여놓기 바로 전에 무슨 일이 있었을까? 그 순간을 알려 주는 문장을 눌러 수첩에 담아 봐.' },
  bolt: { step: '두 번째 카드', title: '그다음, 빗장 소리는 언제 났을까?', lead: '막례 아주머니가 종이를 들인 때는 알아냈다. 문을 잠그는 나무 막대, 빗장 옆에 아버지의 수리 쪽지가 붙어 있다.' },
  'bolt-line': { step: '두 번째 카드', title: '아버지의 수리 쪽지', lead: '빗장을 건 때를 알려 주는 문장은 어느 쪽일까? 첫 단서와 이어질 한 줄을 눌러 봐.' },
  order: { step: '마지막 추리', title: '문턱에서 일어난 일을 되짚어 봐.', lead: '젖은 종이가 두 사람의 기억을 잇는다. 은서의 수첩에 남길 순서를 골라 보자.' },
};

const corrections = {
  'wrong-paper': '파란 물은 소맷자락이 남긴 흔적이야. 은서가 알고 싶은 건 종이를 밀기 전에 무슨 소리가 났느냐는 거야.',
  'wrong-bolt': '문을 열 때 나는 소리만으로는 빗장을 건 때를 알기 어려워. 아버지가 그날 한 일이 적힌 줄을 살펴봐.',
  'wrong-before': '빗장을 먼저 걸었다면 종이를 어떻게 안으로 밀어 넣었을까? 아버지 쪽지에서 종이와 빗장 중 어느 쪽이 먼저였는지 읽어 봐.',
  'wrong-paperfirst': '막례 아주머니는 종이를 언제 밀었다고 했지? 첫 만세가 들린 때와 종이를 민 때를 바꾸어 놓고 읽어 봐.',
};

function node(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function action(id, className, label, onClick) {
  const b = node('button', className, label);
  b.type = 'button';
  b.dataset.guideAction = id;
  b.addEventListener('click', onClick);
  return b;
}

function shuffle(items) {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function picture(card, api) {
  const image = node('img', 'fg-art');
  image.src = api.cardImage?.(card) || './assets/cards/' + firstCaseId + '--' + card.id + '.webp';
  image.alt = imageAlts[card.id];
  image.width = 480;
  image.height = 320;
  return image;
}

function cardFront(card, api, selectable, openCard) {
  const front = selectable ? action('open-' + card.id, 'fg-card fg-face', undefined, openCard) : node('figure', 'fg-card fg-face fg-read-face');
  const art = node('span', 'fg-card-window');
  art.append(picture(card, api));
  const tag = node('span', 'fg-card-caption');
  const byline = node('span', 'fg-byline', card.source);
  const title = node('strong', 'fg-card-title', card.title);
  tag.append(byline, title);
  if (selectable) {
    const open = node('span', 'fg-open', '카드 열기');
    open.setAttribute('aria-hidden','true');
    front.setAttribute('aria-label', card.title + ' 카드 열기');
    tag.append(open);
  }
  front.append(art, tag);
  return front;
}

function titleBlock(kicker, title, lead) {
  const header = node('header','fg-header');
  const eyebrow = node('p','fg-step',kicker);
  const heading = node('h2','fg-title river-heading',title);
  heading.tabIndex = -1;
  header.append(eyebrow, heading);
  if (lead) header.append(node('p','fg-lead',lead));
  return header;
}

function quotePair(cards, proof) {
  const quotes = node('div','fg-quotes');
  for (const pin of proof) {
    const card = cards.get(pin.card);
    const block = node('blockquote','fg-quote');
    block.append(node('cite','fg-quote-source',card.title), node('p','',card.lines[pin.line]));
    quotes.append(block);
  }
  return quotes;
}

// The engine owns the real run. This view only expresses choices and emits patches.
export function renderFirstCaseGuide(board, api) {
  const { puzzle, guide } = api;
  const step = Object.hasOwn(prompts, guide.step) ? guide.step : 'paper';
  const cards = new Map(puzzle.cards.map(card => [card.id, card]));
  const wrap = node('section','first-guide');
  wrap.dataset.guideStep = step;
  wrap.setAttribute('aria-label','첫 수사');
  board.append(wrap);

  // The engine renders synchronously after a patch. Put keyboard focus on the
  // newly available action, or the specific feedback if a choice needs another look.
  function change(patch, focusSelector) {
    api.update(patch);
    if (!focusSelector) return;
    queueMicrotask(() => {
      const target = document.querySelector?.('#river-panel .first-guide ' + focusSelector);
      target?.focus({preventScroll:true});
      if (focusSelector === '.fg-feedback') target?.scrollIntoView?.({block:'nearest',behavior:'auto'});
    });
  }
  function utilities(reading) {
    const nav = node('nav','fg-utils');
    nav.setAttribute('aria-label','조사 방식');
    if (reading) {
      nav.append(action('close-opening','fg-primary','수사로 돌아가기',() => change({reading:false}, '.fg-title')));
    } else {
      nav.append(action('read-opening','fg-quiet','이야기 첫 장 읽기',() => change({reading:true}, '.fg-title')),
        action('skip','fg-quiet','혼자 조사하기',api.skip));
    }
    return nav;
  }

  if (guide.reading) {
    wrap.className = 'first-guide fg-opening';
    wrap.append(titleBlock('1919년 · 모란인쇄소', '빗장이 내린 뒤'));
    const prose = node('article','fg-story');
    for (const line of api.opening || []) prose.append(node('p','',line));
    wrap.append(prose, utilities(true));
    return;
  }

  const meta = prompts[step];
  function feedbackNote(key) {
    const note = node('p','fg-feedback',corrections[key]);
    note.tabIndex = -1;
    note.setAttribute('role','status');
    return note;
  }
  const isOrder = step === 'order';
  const isLines = step.endsWith('-line');
  const card = cards.get(step.startsWith('bolt') ? secondCard : firstCard);
  const spread = node('div','fg-spread');
  const body = node('div','fg-copy');
  const header = titleBlock(meta.step, meta.title, meta.lead);
  body.append(header);
  if (isOrder) {
    body.append(quotePair(cards,puzzle.solution.proof));
    const draft = node('div','fg-order-choices');
    const ids = puzzle.options.map(o => o.id);
    const savedOrder = guide.order;
    const ordered = Array.isArray(savedOrder) && savedOrder.length === ids.length && new Set(savedOrder).size === ids.length && savedOrder.every(id => ids.includes(id))
      ? savedOrder : ['before','after','paperfirst'];
    for (const id of ordered) {
      const option = puzzle.options.find(item => item.id === id);
      const choose = action('order-' + id,'fg-choice fg-order',undefined,() => {
        if (id === puzzle.solution.option) api.finish();
        else change({feedback:'wrong-' + id},'.fg-feedback');
      });
      choose.append(node('span','fg-order-icon',''), node('span','fg-choice-text',option.text));
      draft.append(choose);
      if (guide.feedback === 'wrong-' + id && corrections[guide.feedback]) draft.append(feedbackNote(guide.feedback));
    }
    body.append(draft);
    spread.append(body);
  } else if (isLines) {
    const list = node('div','fg-choices');
    card.lines.forEach((line, i) => {
      const choose = action('pin-' + card.id + '-' + i, 'fg-choice',undefined, () => {
        const proof = puzzle.solution.proof.find(pin => pin.card === card.id);
        if (i !== proof.line) {
          change({feedback:'wrong-' + card.id},'.fg-feedback');
          return;
        }
        const nextStep = card.id === firstCard ? 'bolt' : 'order';
        const patch = {step:nextStep, feedback:''};
        if (nextStep === 'order') patch.order = shuffle(puzzle.options.map(o=>o.id));
        change(patch,'.fg-title');
      });
      const mark = node('span','fg-pin-shape');
      mark.setAttribute('aria-hidden','true');
      choose.append(mark, node('span','fg-choice-text',line));
      list.append(choose);
      const rightLine = puzzle.solution.proof.find(pin => pin.card === card.id).line;
      if (i !== rightLine && guide.feedback === 'wrong-' + card.id) list.append(feedbackNote(guide.feedback));
    });
    body.append(list);
    spread.append(cardFront(card,api,false),body);
  } else {
    const front = cardFront(card,api,true, () => change({step:card.id+'-line', feedback:''},'.fg-title'));
    spread.append(body,front);
  }
  wrap.append(spread, utilities(false));
}
