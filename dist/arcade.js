const activeGames = new WeakMap();
const FACE_ANGLE = 360;
const TRACE_TARGET = 5;
const LOCK_TARGET = 3;
const TRACE_ATTEMPTS = 9;
const LOCK_ATTEMPTS = 8;

const copy = {
  trace: {
    title: '비늘 자국 추적',
    description: '빛나는 비늘을 따라가! 다섯 개를 잡으면 알이 지나간 길이 보여.',
    controls: '빛나는 칸을 누르거나 숫자 1~6',
    goal: TRACE_TARGET,
    attempts: TRACE_ATTEMPTS,
    ready: '첫 비늘이 곧 빛날 거야.',
    opening: '추적 시작',
    won: '비늘 길 발견!',
    assisted: '발자국을 이어 붙였어.',
    finished: '흩어진 비늘이 무대 뒤편으로 이어져!',
    miss: '빛이 옮겨갔어!',
  },
  lock: {
    title: '황동 잠금장치',
    description: '바늘이 금빛 틈에 닿을 때 걸쇠를 눌러. 세 번 맞추면 상자가 열려!',
    controls: '걸쇠 누르기 또는 스페이스바',
    goal: LOCK_TARGET,
    attempts: LOCK_ATTEMPTS,
    ready: '금빛 틈에 바늘을 맞춰.',
    opening: '잠금 해제 시작',
    won: '철컥, 잠금 해제!',
    assisted: '동료가 마지막 걸쇠를 풀었어.',
    finished: '상자 안쪽에서 유리 구르는 소리가 들려.',
    miss: '살짝 빗나갔어!',
  },
};

function makeTraceField() {
  return '<div class="ar-field ar-trace-field" aria-label="비늘 추적판">' +
    Array.from({length: 6}, (_, index) =>
      '<button class="ar-tile" type="button" data-cell="' + index + '" aria-label="' + (index + 1) + '번 칸">' +
      '<span class="ar-tile-decor" aria-hidden="true"><i></i><b></b></span>' +
      '<span class="ar-scale" aria-hidden="true"></span><span class="ar-key">' + (index + 1) + '</span></button>'
    ).join('') + '</div>';
}

function makeLockField() {
  return '<div class="ar-field ar-lock-field">' +
    '<div class="ar-dial" role="img" aria-label="회전 바늘과 금빛 목표 구역">' +
    '<div class="ar-rim"></div><div class="ar-zone"></div><div class="ar-notches"></div>' +
    '<div class="ar-core"><span>✦</span></div><div class="ar-hand"><i></i></div><div class="ar-pin"></div></div>' +
    '<button class="ar-strike" type="button" data-act="strike">걸쇠 누르기 <kbd>SPACE</kbd></button></div>';
}

function makePanel(type) {
  const game = copy[type];
  const stars = '<span aria-hidden="true">✦</span>';
  return '<section role="dialog" aria-modal="true" class="ar-game ar-' + type + '" aria-label="' + game.title + '">' +
    '<div class="ar-case">' +
    '<header class="ar-header"><div class="ar-title"><div class="ar-mark" aria-hidden="true">' +
    (type === 'trace' ? '<i class="ar-mark-scale"></i>' : '<i class="ar-mark-lock"></i>') +
    '</div><h2>' + game.title + '</h2></div><div class="ar-counter">' +
    stars + ' <span data-score>0</span><span class="ar-unit">점</span></div></header>' +
    '<div class="ar-content"><p class="ar-description">' + game.description + '</p>' +
    '<div class="ar-board-wrap">' + (type === 'trace' ? makeTraceField() : makeLockField()) +
    '<div class="ar-curtain" data-curtain><div><p data-caption></p><div class="ar-curtain-actions" data-main-actions></div></div></div></div>' +
    '<div class="ar-readout"><div class="ar-pips" role="img" aria-label="진행도">' +
    Array.from({length: game.goal}, () => '<i></i>').join('') + '</div><div class="ar-message" role="status" aria-live="polite" data-message></div></div>' +
    '<div class="ar-meter" aria-hidden="true"><i></i></div>' +
    '<footer class="ar-footer"><small>' + game.controls + '</small><div>' +
    '<button type="button" data-act="assist" class="ar-util">동료에게 맡기기</button>' +
    '<button type="button" data-act="slow" class="ar-util" aria-pressed="false">느리게</button>' +
    '<button type="button" data-act="pause" class="ar-util" hidden>잠깐 멈춤</button></div></footer>' +
    '</div></div></section>';
}

function actionButton(action, label, secondary = false) {
  return '<button type="button" data-act="' + action + '" class="' + (secondary ? 'ar-secondary' : 'ar-primary') + '">' + label + '</button>';
}

function angleDistance(a, b) {
  return Math.abs(((a - b + 540) % FACE_ANGLE) - 180);
}

export function runArcade(panel, type, sfx = () => {}) {
  if (!(type in copy)) throw new Error('Unknown arcade type');
  activeGames.get(panel)?.();
  const game = copy[type];
  const isTrace = type === 'trace';
  const motionPreference = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  panel.innerHTML = makePanel(type);
  const root = panel.firstElementChild;
  const find = selector => root.querySelector(selector);
  const field = find('.ar-field');
  const curtain = find('[data-curtain]');
  const message = find('[data-message]');
  const pips = find('.ar-pips');
  const scoreText = find('[data-score]');
  const pauseButton = find('[data-act="pause"]');
  const slowButton = find('[data-act="slow"]');
  const assistButton = find('[data-act="assist"]');
  const tiles = Array.from(root.querySelectorAll('[data-cell]'));
  const hand = find('.ar-hand');
  const dial = find('.ar-dial');
  const meter = find('.ar-meter i');
  let phase = 'ready';
  let hits = 0, attempts = 0, combo = 0, score = 0;
  let activeCell = -1, elapsed = 0, duration = 0;
  let angle = 0, targetAngle = 0, direction = 1, targetWidth = 48;
  let cooldown = 0, lastFrame = 0, frame = 0;
  let slow = Boolean(motionPreference);
  let disposed = false, assistedRun = false;
  let settle;
  const done = new Promise(resolve => { settle = resolve; });

  function sound(name) {
    try { sfx(name); } catch { /* Audio may be unavailable on this device. */ }
  }
  function setCurtain(caption, actions) {
    curtain.hidden = !actions;
    field.inert = Boolean(actions);
    if (!actions) return;
    find('[data-caption]').textContent = caption;
    find('[data-main-actions]').innerHTML = actions;
    find('[data-main-actions] button').focus({preventScroll:true});
  }
  function status(text, kind = '') {
    message.textContent = text;
    field.dataset.feedback = kind;
  }
  function drawScore() {
    scoreText.textContent = String(score);
    pips.setAttribute('aria-label', hits + ' / ' + game.goal);
    Array.from(pips.children).forEach((pip, index) => { pip.classList.toggle('ar-filled', index < hits); });
  }
  function drawSpeed() {
    slowButton.setAttribute('aria-pressed', String(slow));
    root.classList.toggle('ar-gentle', slow);
  }
  function setCell(index) {
    if (activeCell >= 0) {
      tiles[activeCell].classList.remove('ar-lit');
      tiles[activeCell].setAttribute('aria-label', (activeCell + 1) + '번 칸');
    }
    activeCell = index;
    if (index < 0) return;
    tiles[index].classList.add('ar-lit');
    tiles[index].setAttribute('aria-label', (index + 1) + '번 칸, 비늘 발견');
  }
  function nextTrace() {
    const offset = 1 + Math.floor(Math.random() * (tiles.length - 1));
    const next = activeCell < 0 ? Math.floor(Math.random() * tiles.length) : (activeCell + offset) % tiles.length;
    setCell(next);
    elapsed = 0;
    duration = (slow ? 3000 : 1800) - hits * (slow ? 130 : 120);
    meter.style.transform = 'scaleX(1)';
  }
  function nextPin() {
    direction = hits % 2 ? -1 : 1;
    angle = (Math.random() * 330 + 15) % FACE_ANGLE;
    targetAngle = (angle + direction * (95 + Math.random() * 135) + FACE_ANGLE) % FACE_ANGLE;
    updateTargetWidth();
    hand.style.transform = 'rotate(' + angle + 'deg)';
    meter.style.transform = 'scaleX(' + ((game.attempts - attempts) / game.attempts) + ')';
  }
  function updateTargetWidth() {
    targetWidth = (slow ? 102 : 74) - hits * (slow ? 8 : 9);
    dial.style.setProperty('--ar-zone-width', targetWidth + 'deg');
    dial.style.setProperty('--ar-zone-start', (targetAngle - targetWidth / 2) + 'deg');
  }
  function start() {
    phase = 'playing';
    hits = attempts = combo = score = 0;
    assistedRun = false;
    cooldown = 0;
    drawScore();
    root.dataset.phase = phase;
    pauseButton.hidden = false;
    slowButton.hidden = assistButton.hidden = false;
    setCurtain('', '');
    status(isTrace ? '빛이 켜진 칸을 잡아!' : '금빛 틈을 노려!');
    if (isTrace) {
      nextTrace();
      tiles[activeCell].focus({preventScroll:true});
    } else {
      nextPin();
      find('[data-act="strike"]').focus({preventScroll:true});
    }
    lastFrame = 0;
    schedule();
    sound('tap');
  }
  function finishRound(assisted = false) {
    phase = 'result';
    assistedRun = assisted;
    root.dataset.phase = phase;
    pauseButton.hidden = slowButton.hidden = assistButton.hidden = true;
    cancelAnimationFrame(frame);
    if (isTrace) setCell(-1);
    setCurtain(assisted ? game.assisted : game.won,
      actionButton('continue', isTrace ? '흔적 따라가기' : '상자 열기') + actionButton('retry', '다시 도전', true));
    status(game.finished, 'won');
    sound('win');
  }
  function missRound() {
    phase = 'retry';
    root.dataset.phase = phase;
    cancelAnimationFrame(frame);
    pauseButton.hidden = slowButton.hidden = true;
    assistButton.hidden = true;
    if (isTrace) setCell(-1);
    setCurtain(isTrace ? '흔적이 잠깐 희미해졌어.' : '마지막 걸쇠가 걸렸어.',
      actionButton('retry', '한 번 더!') + actionButton('assist', '동료에게 맡기기', true));
    status('다시 도전하거나 동료와 함께 수사를 이어 가자.');
  }
  function judge(good, precision) {
    attempts++;
    if (good) {
      hits++;
      combo++;
      const bonus = Math.min(precision, 1) >= 0.68 ? 35 : 10;
      const add = 70 + bonus + Math.min(combo - 1, 4) * 15;
      score += add;
      status((combo > 1 ? combo + '연속! ' : '잡았다! ') + '+' + add, 'good');
      sound('clue');
    } else {
      combo = 0;
      status(game.miss + ' 남은 기회 ' + (game.attempts - attempts) + '번', 'miss');
      sound('miss');
    }
    drawScore();
    if (hits >= game.goal) return finishRound();
    if (attempts >= game.attempts) return missRound();
    cooldown = 345;
    if (isTrace && activeCell >= 0) tiles[activeCell].classList.add('ar-reveal');
    root.classList.add('ar-between');
  }
  function traceGuess(index) {
    if (phase !== 'playing' || cooldown || !isTrace) return;
    judge(index === activeCell, 1 - elapsed / duration);
  }
  function strike() {
    if (phase !== 'playing' || cooldown || isTrace) return;
    const offset = angleDistance(angle, targetAngle);
    judge(offset <= targetWidth / 2, 1 - (offset / (targetWidth / 2)));
  }
  function tick(timestamp) {
    frame = 0;
    if (phase !== 'playing' || disposed) return;
    const dt = lastFrame ? Math.min(timestamp - lastFrame, 100) : 0;
    lastFrame = timestamp;
    if (cooldown > 0) {
      cooldown = Math.max(0, cooldown - dt);
      if (!cooldown) {
        root.classList.remove('ar-between');
        if (isTrace) {
          tiles[activeCell]?.classList.remove('ar-reveal');
          nextTrace();
        } else {
          nextPin();
        }
        field.dataset.feedback = '';
      }
    } else if (isTrace) {
      elapsed += dt;
      meter.style.transform = 'scaleX(' + Math.max(0, 1 - elapsed / duration).toFixed(3) + ')';
      if (elapsed >= duration) judge(false, 0);
    } else {
      const speed = (slow ? 0.056 : 0.115) + hits * (slow ? 0.011 : 0.02);
      angle = (angle + dt * speed * direction + FACE_ANGLE) % FACE_ANGLE;
      hand.style.transform = 'rotate(' + angle + 'deg)';
    }
    schedule();
  }
  function schedule() {
    if (!frame && phase === 'playing') frame = requestAnimationFrame(tick);
  }
  function pause() {
    if (phase !== 'playing') return;
    phase = 'paused';
    root.dataset.phase = phase;
    cancelAnimationFrame(frame);
    frame = 0;
    pauseButton.hidden = true;
    setCurtain('수사 잠깐 멈춤', actionButton('resume', '이어서 하기'));
  }
  function resume() {
    if (phase !== 'paused') return;
    phase = 'playing';
    root.dataset.phase = phase;
    pauseButton.hidden = false;
    setCurtain('', '');
    (isTrace ? tiles[Math.max(0, activeCell)] : find('[data-act="strike"]')).focus({preventScroll:true});
    lastFrame = 0;
    schedule();
  }
  function visibility() { if (document.hidden) pause(); }
  function click(event) {
    const button = event.target.closest('button');
    if (!button || !root.contains(button)) return;
    if (button.hasAttribute('data-cell')) return traceGuess(Number(button.dataset.cell));
    switch (button.dataset.act) {
      case 'start':
      case 'retry': root.classList.remove('ar-between'); tiles.forEach(tile => tile.classList.remove('ar-reveal')); frame = 0; start(); break;
      case 'strike': strike(); break;
      case 'slow':
        slow = !slow;
        drawSpeed();
        if (phase === 'playing' && !isTrace) updateTargetWidth();
        if (phase === 'playing' && isTrace) {
          const ratio = elapsed / duration;
          duration = (slow ? 3000 : 1800) - hits * (slow ? 130 : 120);
          elapsed = ratio * duration;
        }
        sound('tap');
        break;
      case 'assist': finishRound(true); break;
      case 'pause': pause(); break;
      case 'resume': resume(); break;
      case 'continue': cleanUp(score); break;
    }
  }
  function keydown(event) {
    if (event.key === 'Tab') {
      const controls = Array.from(root.querySelectorAll('button')).filter(button => !button.disabled && !button.closest('[hidden], [inert]'));
      const first = controls[0], last = controls[controls.length - 1];
      if (first && ((event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last))) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus({preventScroll:true});
      }
      return;
    }
    if (phase !== 'playing' || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      pause();
      return;
    }
    const index = /^[1-6]$/.test(event.key) ? Number(event.key) - 1 : -1;
    const activeControl = document.activeElement?.closest('button')?.dataset.act;
    const spaceStrike = !isTrace && event.code === 'Space' && (!activeControl || activeControl === 'strike');
    if ((isTrace && index >= 0) || spaceStrike) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (event.repeat) return;
      if (isTrace) traceGuess(index);
      else strike();
    }
  }
  function cleanUp(points = 0) {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    document.removeEventListener('visibilitychange', visibility);
    document.removeEventListener('keydown', keydown, true);
    root.removeEventListener('click', click);
    activeGames.delete(panel);
    root.remove();
    settle({ score: points, assisted: assistedRun });
  }
  activeGames.set(panel, cleanUp);
  root.addEventListener('click', click);
  document.addEventListener('keydown', keydown, true);
  document.addEventListener('visibilitychange', visibility);
  drawScore();
  drawSpeed();
  root.dataset.phase = 'ready';
  if (!isTrace) {
    targetAngle = 52;
    updateTargetWidth();
    hand.style.transform = 'rotate(-25deg)';
  } else {
    tiles[1].classList.add('ar-example');
  }
  setCurtain(game.ready, actionButton('start', game.opening));
  status(isTrace ? '비늘 5개 찾기' : '걸쇠 3개 풀기');
  return done;
}
