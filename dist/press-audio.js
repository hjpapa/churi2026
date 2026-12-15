// Original five-note phrases for the printing-room story. Rests carry the rhythm.
const phrases = {
  title:   [[1, 62], [5, 65], [8, 67], [14, 60], [21, 57]],
  treaty:  [[1, 62], [3, 65], [8, 60], [13, 57], [19, 62]],
  annex:   [[1, 62], [3, 65], [9, 60], [17, 55]],
  print:   [[2, 57], [5, 62], [9, 60], [12, 55], [18, 57], [21, 62]],
  children:[[1, 65], [3, 67], [5, 69], [10, 72], [14, 69], [17, 65], [21, 62]],
  june:    [[1, 57], [4, 62], [7, 65], [10, 67], [15, 62], [19, 60]],
  village: [[1, 62], [6, 69], [9, 67], [12, 69], [18, 65], [22, 62]],
  spelling:[[0, 60], [3, 62], [8, 65], [10, 62], [16, 57], [20, 60]],
  runner:  [[1, 62], [4, 65], [6, 67], [9, 69], [12, 67], [16, 69], [21, 72]],
  chongqing:[[1, 55], [6, 60], [9, 62], [14, 65], [18, 62]],
  school:  [[1, 65], [4, 67], [8, 69], [15, 67], [20, 62]],
  archive: [[2, 60], [8, 57], [16, 55], [20, 60]],
  dawn:    [[1, 62], [4, 67], [7, 69], [13, 72], [18, 69], [22, 67]],
  today:   [[1, 62], [5, 65], [8, 67], [14, 69], [21, 62]]
};
const secondsPerStep = {
  title: 0.54, treaty: 0.52, annex: 0.64, print: 0.47, school: 0.52, archive: 0.63, dawn: 0.6, today: 0.65,
  children: 0.44, june: 0.47, village: 0.54, spelling: 0.55, runner: 0.42, chongqing: 0.59
};
const interludeMusic = {
  'interlude-1905': 'treaty',
  'interlude-1919': 'print',
  'interlude-1923': 'children',
  'interlude-1931': 'village',
  'interlude-1936': 'runner',
  'interlude-1929': 'school',
  'interlude-1942': 'archive',
  'interlude-1945': 'dawn'
};
const preference = 'press-room-sound-v1';
const hz = midi => 440 * 2 ** ((midi - 69) / 12);

export function createPressSound() {
  const browser = globalThis.window;
  const doc = browser?.document;
  const Audio = browser?.AudioContext || browser?.webkitAudioContext;
  let enabled = true;
  try { enabled = browser.localStorage.getItem(preference) !== 'off'; } catch {}
  let context, master, noise, resuming;
  let timer = null;
  let disposed = false;
  let unlocked = false;
  let focused = true;
  let scene = 'title';
  let nextNote = 0;
  let beat = 0;
  const cleanups = [];

  function allowed() {
    return Boolean(Audio && enabled && unlocked && focused && !doc?.hidden && !disposed);
  }

  function initialize() {
    context = new Audio();
    master = context.createGain();
    master.gain.value = 0.50;
    master.connect(context.destination);

    noise = context.createBuffer(1, Math.ceil(context.sampleRate * 0.55), context.sampleRate);
    const pcm = noise.getChannelData(0);
    let seed = 1921;
    for (let i = 0; i < pcm.length; i++) {
      seed = Math.imul(seed, 1664525) + 1013904223 | 0;
      pcm[i] = seed / 2147483648;
    }
  }

  function envelope(when, duration, strength, attack = 0.006) {
    const amp = context.createGain();
    amp.gain.setValueAtTime(0.0001, when);
    amp.gain.exponentialRampToValueAtTime(strength, when + attack);
    amp.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    amp.connect(master);
    return amp;
  }

  function tone(frequency, at, duration, strength, wave = 'sine', bend = 0, attack = 0.006) {
    const amp = envelope(at, duration, strength, attack);
    const osc = context.createOscillator();
    osc.type = wave;
    osc.frequency.setValueAtTime(frequency, at);
    if (bend) osc.frequency.exponentialRampToValueAtTime(frequency * 2 ** (bend / 12), at + duration);
    osc.connect(amp);
    osc.onended = () => { osc.disconnect(); amp.disconnect(); };
    osc.start(at);
    osc.stop(at + duration + 0.007);
  }

  function string(midi, at, duration, strength) {
    const f = hz(midi);
    tone(f, at, duration, strength, 'triangle', -0.07);
    tone(f * 2.006, at, duration * 0.34, strength * 0.24);
    tone(f * 3.012, at, duration * 0.15, strength * 0.08);
  }

  function rustle(at, duration, strength, startHz, endHz, attack = 0.015) {
    const source = context.createBufferSource();
    source.buffer = noise;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.75;
    filter.frequency.setValueAtTime(startHz, at);
    filter.frequency.exponentialRampToValueAtTime(endHz, at + duration);
    const amp = envelope(at, duration, strength, attack);
    source.connect(filter).connect(amp);
    source.onended = () => { source.disconnect(); filter.disconnect(); amp.disconnect(); };
    source.start(at, 0, duration);
  }

  function schedule() {
    if (!allowed() || context.state !== 'running') return;
    const now = context.currentTime;
    if (nextNote < now) nextNote = now + 0.035;
    if (nextNote > now + 0.12) return;
    const position = beat % 24;
    const secondPhrase = beat >= 24;
    const melodicNote = phrases[scene].find(([step]) => step === position);
    if (melodicNote) {
      const midi = melodicNote[1];
      string(midi, nextNote, scene === 'archive' ? 1.22 : 1.06, 0.055);
      if (scene === 'dawn' && position === 13) {
        tone(hz(67), nextNote + 0.13, 1.45, 0.019, 'sine', 0.06, 0.17);
      }
    }
    if (position === 0 || (position === 13 && scene !== 'archive')) {
      string(secondPhrase ? 43 : 50, nextNote + 0.02, 1.34, 0.041);
    }
    beat = (beat + 1) % 48;
    nextNote += secondsPerStep[scene];
  }

  function sleep() {
    if (timer !== null) browser.clearInterval(timer);
    timer = null;
    if (context?.state === 'running') context.suspend().catch(() => {});
  }

  function wake() {
    if (!allowed()) return;
    try {
      if (!context) initialize();
      if (context.state !== 'running' && !resuming) {
        resuming = context.resume().catch(() => {}).finally(() => {
          resuming = null;
          if (!allowed()) sleep();
        });
      }
      if (timer === null) {
        nextNote = context.currentTime + 0.16;
        timer = browser.setInterval(schedule, 80);
      }
    } catch { sleep(); }
  }

  function gesture(event) {
    if (!event.isTrusted) return;
    unlocked = true;
    focused = true;
    wake();
  }

  function listen(target, event, fn, options) {
    if (!target?.addEventListener) return;
    target.addEventListener(event, fn, options);
    cleanups.push(() => target.removeEventListener(event, fn, options));
  }

  listen(browser, 'pointerdown', gesture, { capture: true, passive: true });
  listen(browser, 'keydown', gesture, true);
  listen(browser, 'blur', () => { focused = false; sleep(); });
  listen(browser, 'focus', () => { focused = true; wake(); });
  listen(browser, 'pagehide', sleep);
  listen(browser, 'pageshow', wake);
  listen(doc, 'visibilitychange', () => doc.hidden ? sleep() : wake());

  function sfx(name) {
    if (!allowed()) return;
    wake();
    if (!master || !noise) return;
    const at = context.currentTime + 0.01;
    if (name === 'press') {
      // A low platen, the brass latch and a soft wooden return.
      tone(124, at, 0.105, 0.20, 'triangle', -9);
      rustle(at, 0.06, 0.12, 1900, 480, 0.003);
      tone(402, at + 0.032, 0.06, 0.043, 'sine', -2);
      tone(151, at + 0.125, 0.072, 0.062, 'triangle', -6);
    } else if (name === 'roll' || name === 'wood') {
      const taps = name === 'wood' ? [0, .13] : [0, .105, .185, .244, .282];
      taps.forEach((offset, i) => {
        tone(178 + (i % 2) * 48, at + offset, .13, .115 / (i + 1), 'triangle', -3);
        rustle(at + offset, .06, .07 / (i + 1), 1470, 490, .003);
      });
    } else if (name === 'thread') {
      rustle(at, .32, .064, 900, 3350, .06);
      string(72, at + .25, .47, .052);
    } else if (name === 'wind') {
      rustle(at, .52, .12, 620, 1720, .16);
      rustle(at + .31, .51, .075, 1320, 410, .11);
    } else if (name === 'chime') {
      tone(880, at, .59, .046);
      tone(1320, at + .04, .41, .022);
    } else if (name === 'paper') {
      rustle(at, 0.19, 0.11, 820, 3160, 0.035);
      rustle(at + 0.115, 0.15, 0.073, 2440, 770, 0.014);
    } else if (name === 'match') {
      string(69, at, 0.56, 0.12);
      string(74, at + 0.085, 0.65, 0.055);
    } else if (name === 'invalid') {
      tone(178, at, 0.084, 0.082, 'triangle', -3);
      rustle(at, 0.075, 0.043, 680, 380);
    } else {
      tone(314, at, 0.05, 0.075, 'triangle', -1);
    }
  }

  function setEnabled(value) {
    enabled = Boolean(value);
    try { browser.localStorage.setItem(preference, enabled ? 'on' : 'off'); } catch {}
    if (enabled) wake(); else sleep();
  }

  function setScene(key) {
    const melody = interludeMusic[key] || key;
    if (!Object.hasOwn(phrases, melody) || scene === melody) return;
    scene = melody;
    beat = 0;
    if (context) nextNote = context.currentTime + 0.16;
  }

  function suspend() {
    unlocked = false;
    sleep();
  }

  function destroy() {
    disposed = true;
    suspend();
    cleanups.splice(0).forEach(remove => remove());
    if (context && context.state !== 'closed') context.close().catch(() => {});
  }

  return { sfx, setEnabled, getEnabled: () => enabled, setScene, suspend, destroy };
}
