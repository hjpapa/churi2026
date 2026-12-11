const SAVE_KEY = 'egg-run-v1';
const phases = ['curtain', 'script', 'fork', 'glass', 'glass-found', 'trace', 'trail', 'paper', 'paper-found', 'link', 'boxes', 'lock', 'ending'];
const chapter = { curtain: 1, script: 1, fork: 2, glass: 2, 'glass-found': 2, trace: 2, trail: 3, paper: 3, 'paper-found': 3, link: 4, boxes: 4, lock: 5, ending: 5 };

const rooms = {
  props: {
    label: '소품실', title: '누군가 급히 비운 작업대',
    prose: '천장에 매단 별들이 살짝 흔들린다. 공구함은 닫혀 있고, 알을 만들 때 쓴 작업표가 맨 아래 깔려 있다.',
    target: '구겨진 작업표 펴기', extra: '공구함 살피기',
    extraLine: '작은 톱, 송곳, 가위. 그을린 자국도 하나 없이 제자리에 있다. 대신 작업표 귀퉁이에 알 모양 그림이 보인다.',
    source: '다온의 작업표', quote: '“껍데기는 얇은 유리. 살짝만 부딪혀도 금이 간다.”',
    variants: ['작업표 틈에서 붉은 실밥이 떨어진다. 커튼 뒤에서 누가 바쁘게 움직였다.', '작업표 아래에 동그란 먼지 자국이 났다. 조금 전까지 여기에도 알을 올려 두었던 모양이다.']
  },
  costume: {
    label: '의상실', title: '용의 탈이 말을 건다',
    prose: '의상걸이 사이에서 초록색 용 머리가 불쑥 나온다. “나도 놀랐어. 빈 둥지 앞에서 대사를 지어냈다니까!”',
    target: '배우의 장갑 살피기', extra: '용의 꼬리 들춰보기',
    extraLine: '꼬리 안쪽은 솜으로 꽉 찼다. 배우가 장갑을 벗어 보여 준다. 손바닥에 두툼한 천이 덧대어져 있다.',
    source: '용 배우의 증언', quote: '“알이 유리라서 장갑에 솜을 댔어. 탁자에 톡 부딪히기만 해도 깨지거든.”',
    variants: ['배우는 빈 둥지를 가리키며 속삭인다. “그때 커튼 뒤에서 바퀴 소리가 났어.”', '옆방에서 덜컹 소리가 난다. 배우가 낮게 말한다. “아까도 저 소리가 났어.”']
  }
};

const trails = {
  log: {
    label: '당번 일지', scene: 'archive', title: '번진 잉크 자국',
    prose: '보관실 문턱에 당번 일지가 떨어져 있다. 잉크가 번진 쪽에 비늘처럼 작은 은종이가 달라붙었다.',
    target: '젖은 쪽 펼치기', extra: '책갈피 뒤집기',
    extraLine: '책갈피에는 오늘 날짜가 찍혀 있다. 젖은 잉크도 아직 반짝인다. 펼쳐진 쪽은 오늘 기록이다.',
    source: '무대 당번의 일지', quote: '“빗물이 샌다. 종이로 붙인 알의 비늘이 한 방울에 풀렸다.”'
  },
  witness: {
    label: '커튼 뒤 목소리', scene: 'costume', title: '손바닥 위의 은빛 조각',
    prose: '커튼 뒤에서 의상 당번이 손짓한다. 손바닥 위에 젖은 은빛 조각이 한 장 놓여 있다.',
    target: '은빛 조각 살펴보기', extra: '커튼 매듭 확인하기',
    extraLine: '천을 묶은 매듭은 바싹 말랐다. 빗물에 젖은 건 친구가 손에 든 작은 조각뿐이다.',
    source: '의상 당번의 증언', quote: '“이거 알에서 떨어진 종이비늘이야. 물에 닿으니까 풀처럼 흐물어지더라.”'
  }
};

const crates = [
  { id: 'red', title: '빨간 상자', detail: '깨짐 주의', feedback: '안쪽에 솜이 있지만 뚜껑 틈으로 빗물이 스민다. 젖으면 풀리는 비늘은 어떻게 지켰을까?' },
  { id: 'yellow', title: '노란 상자', detail: '물기 주의', feedback: '물은 새지 않지만 딱딱한 나무 벽이 드러난다. 다온이라면 유리 껍데기까지 지킬 곳을 골랐을 거야.' },
  { id: 'blue', title: '파란 상자', detail: '깨짐 주의 · 물기 주의' }
];

function freshRun() {
  return { v: 1, phase: 'curtain', room: null, trail: null, variant: Math.floor(Math.random() * 2), notes: [], selected: [], extras: [], score: 0, mistakes: 0, assists: 0 };
}

let transientRun;
function readRun() {
  let stored;
  try {
    stored = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
  } catch {
    stored = transientRun;
  }
  if (!stored || stored.v !== 1 || !phases.includes(stored.phase)) return null;
  if (!Array.isArray(stored.notes) || !Array.isArray(stored.extras) || !Array.isArray(stored.selected)) return null;
  if (stored.room && !Object.hasOwn(rooms, stored.room)) return null;
  if (stored.trail && !Object.hasOwn(trails, stored.trail)) return null;
  if (phases.indexOf(stored.phase) >= phases.indexOf('glass') && !stored.room) return null;
  if (phases.indexOf(stored.phase) >= phases.indexOf('paper') && !stored.trail) return null;
  if (![stored.score, stored.mistakes, stored.assists].every(n => Number.isFinite(n) && n >= 0)) return null;
  return stored;
}

function save(run) {
  transientRun = run;
  try {
    if (run) localStorage.setItem(SAVE_KEY, JSON.stringify(run));
    else localStorage.removeItem(SAVE_KEY);
  } catch { /* Storage may be unavailable in a private tab. */ }
}

function evidence(run) {
  const room = rooms[run.room];
  const trail = trails[run.trail];
  return {
    script: { title: '무대 대본', text: '“용은 둥지에서 알을 꺼내 든다.” 배우가 외친 말은 대본에 없었다.' },
    glass: { title: room?.source || '알의 껍데기', text: room?.quote || '' },
    rain: { title: '무대 바닥', text: '커튼 안쪽에 빗방울이 떨어지고, 바퀴 자국이 보관실로 이어졌다.' },
    paper: { title: trail?.source || '은빛 비늘', text: trail?.quote || '' }
  };
}

export function hasActiveRun() {
  return Boolean(readRun());
}

export function getRunNotebook() {
  const run = readRun();
  if (!run) return [];
  const entries = evidence(run);
  return run.notes.map(key => entries[key]).filter(Boolean);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

export function startGame(api) {
  const panel = api.panel;
  const run = readRun() || freshRun();
  let active = true;
  let busy = false;
  let actions = new Map();
  let hint = '';
  let focusAction = '';
  save(run);

  function remember(key, points = 0) {
    if (run.notes.includes(key)) return;
    run.notes.push(key);
    run.score += points;
  }

  function go(phase, sound = 'tap') {
    run.phase = phase;
    hint = '';
    focusAction = '';
    save(run);
    if (sound) api.sfx(sound);
    render();
  }

  function showHint(line, sound = 'tap') {
    hint = line;
    save(run);
    api.sfx(sound);
    render();
  }

  function choice(id, title, detail, act, style = '') {
    return { id, title, detail, act, style };
  }

  function next(id, title, phase, style = 'primary') {
    return choice(id, title, '', () => go(phase), style);
  }

  function scene(key, kicker, heading, prose, options, quote) {
    api.setScene(key);
    const head = el('h2', 'case-title', heading);
    head.setAttribute('tabindex', '-1');
    const content = [el('div', 'case-kicker', kicker), head, el('p', 'case-copy', prose)];
    if (quote) content.push(el('blockquote', 'case-evidence', quote));
    if (hint) {
      const message = el('p', 'case-feedback', hint);
      message.setAttribute('role', 'status');
      content.push(message);
    }
    const group = el('div', 'case-options');
    actions = new Map();
    for (const opt of options) {
      const button = el('button', ('case-action ' + (opt.style || '')).trim());
      button.type = 'button';
      button.dataset.action = opt.id;
      if (typeof opt.pressed === 'boolean') button.setAttribute('aria-pressed', String(opt.pressed));
      button.append(el('strong', '', opt.title));
      if (opt.detail) button.append(el('small', '', opt.detail));
      actions.set(opt.id, opt.act);
      group.append(button);
    }
    content.push(group);
    panel.replaceChildren(...content);
    const focus = focusAction && group.querySelector('[data-action="' + focusAction + '"]');
    (focus || head).focus({ preventScroll: true });
  }

  function investigate(type, entry, key, after, sceneKey) {
    const inspected = run.extras.includes(type);
    const options = [
      choice('inspect-piece', entry.target, '', () => {
        remember(key, 150);
        go(after, 'clue');
      }, 'primary')
    ];
    if (!inspected) options.push(choice('inspect-extra', entry.extra, '', () => {
      run.extras.push(type);
      run.score += 25;
      showHint(entry.extraLine);
    }));
    scene(sceneKey, entry.label, entry.title, entry.prose, options);
  }

  function wrong(line) {
    run.mistakes++;
    showHint(line, 'miss');
  }

  async function playArcade(type, assist = false) {
    if (busy || !active) return;
    busy = true;
    api.sfx('tap');
    panel.replaceChildren();
    actions.clear();
    try {
      if (assist) run.assists++;
      else {
        const result = await api.arcade(type);
        if (!active) return;
        if (result?.assisted) run.assists++;
        run.score += Math.max(0, Math.min(5000, Math.round(Number(result?.score) || 0)));
      }
      if (!active) return;
      busy = false;
      if (type === 'trace') {
        remember('rain', 80);
        go('trail', 'clue');
      } else {
        run.score += 240;
        go('ending', 'win');
      }
    } catch {
      if (!active) return;
      busy = false;
      showHint('장치가 잠깐 멈췄어. 다시 시도하거나 동료의 도움을 받자.', 'miss');
    }
  }

  function linkClues() {
    const entries = evidence(run);
    const opts = ['glass', 'script', 'paper', 'rain'].map(key => {
      const selected = run.selected.includes(key);
      const opt = choice('card-' + key, entries[key].title, entries[key].text, () => {
        if (run.selected.includes(key)) run.selected = run.selected.filter(id => id !== key);
        else if (run.selected.length < 2) run.selected.push(key);
        else {
          focusAction = 'card-' + key;
          showHint('이미 두 장을 골랐어. 한 장을 다시 눌러 바꿔 끼우자.');
          return;
        }
        focusAction = 'card-' + key;
        hint = '';
        save(run);
        api.sfx('tap');
        render();
      }, selected ? 'selected' : '');
      opt.pressed = selected;
      return opt;
    });
    if (run.selected.length === 2) {
      opts.push(choice('connect', '두 단서 연결', '', () => {
        if (run.selected.includes('glass') && run.selected.includes('paper')) {
          run.score += 180;
          go('boxes', 'clue');
        } else {
          const line = run.selected.includes('paper') ? '비늘은 물을 피해야 해. 이번엔 알의 껍데기에 대해 들은 말을 붙여 보자.'
            : run.selected.includes('glass') ? '껍데기는 깨지기 쉬워. 여기에 알의 겉을 장식한 재료 이야기를 붙이면 어떨까?'
            : '그 단서는 알이 없어진 때와 길을 알려 줘. 다온이가 지키려 한 알의 두 부분을 찾아보자.';
          run.selected = run.selected.filter(key => key === 'paper' || key === 'glass');
          focusAction = '';
          wrong(line);
        }
      }, 'primary'));
    }
    scene('archive', '보관실 · 증거 수첩', '알을 지킬 두 단서', '세 상자의 표시는 제각각이다. 알이 무사하려면 무엇을 지켜야 할까? 수첩에서 맞물리는 두 쪽을 고르자.', opts);
  }

  function finish() {
    const route = rooms[run.room].label + ' · ' + trails[run.trail].label;
    const rank = run.mistakes === 0 && run.assists === 0 ? 'S' : run.mistakes <= 2 && run.assists <= 1 ? 'A' : 'B';
    active = false;
    panel.removeEventListener('click', onClick);
    save(null);
    api.sfx('win');
    api.finish({ route, rank, score: run.score });
  }

  function render() {
    if (!active) return;
    const room = rooms[run.room];
    const trail = trails[run.trail];
    const variant = run.variant === 1 ? 1 : 0;
    api.setProgress(chapter[run.phase], Number(run.notes.includes('glass')) + Number(run.notes.includes('paper')), run.score);
    switch (run.phase) {
      case 'curtain':
        scene('stage', '축제 첫날 · 오후 3시 10분', '대본에 없는 대사', '“내 알은 어디 갔지?” 용 배우가 빈 둥지에 대고 외쳤다. 객석은 웃음바다. 그런데 무대 감독의 얼굴이 하얗게 질렸다.', [
          choice('open-script', '무대 대본 펼치기', '', () => { remember('script', 50); go('script', 'clue'); }, 'primary')
        ]);
        break;
      case 'script':
        scene('stage', '무대 감독의 대본', '용의 알이 사라졌다', '다음 장면에 꼭 필요한 소품이다. 커튼 뒤에서 조르륵, 작은 바퀴가 구르는 소리가 났다.', [
          next('follow', '커튼 뒤로 들어가기', 'fork')
        ], '“용은 둥지에서 알을 꺼내 든다.”');
        break;
      case 'fork':
        scene('stage', '무대 뒤 · 첫 갈림길', '어느 문으로 들어갈까?', '왼쪽 문에는 소품 제작표가 매달렸다. 오른쪽에서는 용 배우가 급히 탈을 벗는 소리가 난다.', [
          choice('props', '소품실', '작업대의 흔적', () => { run.room = 'props'; go('glass'); }),
          choice('costume', '의상실', '용 배우의 증언', () => { run.room = 'costume'; go('glass'); })
        ]);
        break;
      case 'glass':
        investigate('glass', room, 'glass', 'glass-found', run.room);
        break;
      case 'glass-found':
        scene(run.room, room.source + ' · 단서 확보', '금이 가는 껍데기', room.variants[variant], [
          next('track', '바퀴 소리 쫓기', 'trace')
        ], room.quote);
        break;
      case 'trace':
        scene(run.room, '무대 뒤 · 흔적 추적', '어둠 속의 은빛 자국', '조명이 깜빡일 때마다 바닥에 작은 비늘이 반짝인다. 비늘을 따라가면 어둠 속으로 사라진 운반차의 길을 찾을 수 있다.', [
          choice('play-trace', '흔적 추적 시작', '', () => playArcade('trace'), 'primary'),
          choice('assist-trace', '동료와 천천히 찾기', '', () => playArcade('trace', true))
        ]);
        break;
      case 'trail':
        scene('archive', '보관실 앞 · 두 번째 갈림길', '바퀴가 멈춘 곳', '빗물이 무대 바닥으로 샌다. 바퀴 자국 끝에 당번 일지가 놓여 있고, 건너편 커튼 뒤에서 누군가 나를 부른다.', [
          choice('log', '당번 일지 줍기', '젖은 기록', () => { run.trail = 'log'; go('paper'); }),
          choice('witness', '커튼 뒤로 가기', '목격자의 목소리', () => { run.trail = 'witness'; go('paper'); })
        ]);
        break;
      case 'paper':
        investigate('paper', trail, 'paper', 'paper-found', trail.scene);
        break;
      case 'paper-found':
        scene(trail.scene, trail.source + ' · 단서 확보', '빗물에 녹는 비늘', '빈 운반차 손잡이에 다온의 수건이 걸려 있다. 보관실 안에 알을 옮겨 두었다면, 어느 상자일까?', [
          next('open-notebook', '증거 수첩 펼치기', 'link')
        ], trail.quote);
        break;
      case 'link':
        linkClues();
        break;
      case 'boxes': {
        const ordered = variant ? [crates[2], crates[0], crates[1]] : crates;
        scene('archive', '보관실 · 소품 상자', '다온이 고른 은신처', '솜으로 충격을 막고, 빗물도 막아야 한다. 운반차에서 막 내린 세 상자 중 알이 숨은 상자를 짚자.', ordered.map(box =>
          choice('box-' + box.id, box.title, box.detail, () => {
            if (box.id !== 'blue') return wrong(box.feedback);
            run.score += 100;
            go('lock', 'clue');
          })
        ));
        break;
      }
      case 'lock':
        scene('archive', '파란 상자 · 마지막 잠금', '세 번째 종이 울리기 전에', '상자 안에서 유리가 가볍게 울렸다. 다이얼을 맞춰 잠금을 풀자. 곧 용 배우가 다시 무대에 오를 차례다.', [
          choice('play-lock', '잠금 다이얼 돌리기', '', () => playArcade('lock'), 'primary'),
          choice('assist-lock', '동료에게 예비 열쇠 받기', '', () => playArcade('lock', true))
        ]);
        break;
      case 'ending':
        scene('ending', '종막 · 사라진 용의 알', '용의 알, 무대로!', '수건 속에서 은비늘이 반짝인다. “비가 새서 얼른 옮겼어. 배우에게 말할 틈도 없었어!” 다온이 숨을 몰아쉰다. 무대로 달려가자 용이 두 팔로 알을 안았다. 이번 박수는 진짜다.', [
          choice('print', '호외 인쇄하기', '', finish, 'primary')
        ]);
        break;
    }
  }

  function onClick(event) {
    const button = event.target.closest?.('button[data-action]');
    if (!active || busy || !button || !panel.contains(button)) return;
    const action = actions.get(button.dataset.action);
    if (action) action();
  }

  panel.addEventListener('click', onClick);
  render();
  return () => {
    active = false;
    panel.removeEventListener('click', onClick);
  };
}
