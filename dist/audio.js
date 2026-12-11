// Motifs use chord-tone indexes; the same clue motif returns over different harmonies.
const chords = [
  [50, 53, 57, 64], [46, 50, 53, 57], [43, 46, 50, 57], [45, 49, 52, 55],
  [50, 53, 57, 60], [48, 52, 55, 62], [46, 50, 53, 57], [45, 49, 52, 58]
];
const finale = [[50, 54, 57, 61], [47, 50, 54, 57], [43, 47, 50, 54], [45, 49, 52, 59]];
const motifs = {
  title:   [[2, 1], [5, 2], [9, 3], [13, 2]],
  stage:   [[3, 2], [6, 1], [10, 3]],
  props:   [[1, 1], [4, 2], [7, 1], [12, 3]],
  costume: [[2, 3], [6, 2], [11, 1], [14, 2]],
  archive: [[3, 2], [10, 1], [13, 3]],
  trace:   [[2, 1], [5, 2], [9, 1], [13, 2]],
  lock:    [[5, 1], [13, 2]],
  ending:  [[1, 1], [3, 2], [7, 3], [11, 2], [14, 1]]
};
const voices = {
  pizz:    { wave: 'triangle', decay: 0.13, partial: 2,  color: 0.16 },
  celesta: { wave: 'sine',     decay: 0.51, partial: 3,  color: 0.29 },
  chime:   { wave: 'sine',     decay: 0.65, partial: 2.01, color: 0.27 },
  click:   { wave: 'triangle', decay: 0.06, partial: 2.7, color: 0.11 }
};
const soundKey = 'ybdt-dragon-sound-v1';
const frequency = midi => 440 * 2 ** ((midi - 69) / 12);

export function createSound() {
  let enabled = true;
  try { enabled = localStorage.getItem(soundKey) !== 'off'; } catch {}
  let context, master, interval, resuming;
  let unlocked = false;
  let foreground = true;
  let scene = 'title';
  let step = 0;
  let nextBeat = 0;
  const Audio = window.AudioContext || window.webkitAudioContext;

  function canPlay() {
    return enabled && unlocked && foreground && !document.hidden && Boolean(Audio);
  }

  function setup() {
    context = new Audio();
    master = context.createGain();
    master.gain.value = 0.52;
    master.connect(context.destination);
    // A single soft reflection places the instruments in a small wooden theatre.
    const reflection = context.createDelay(0.25);
    const wet = context.createGain();
    reflection.delayTime.value = 0.116;
    wet.gain.value = 0.12;
    master.connect(reflection).connect(wet).connect(context.destination);
  }

  function note(instrument, midi, when, level, pan = 0, timeScale = 1) {
    const voice = voices[instrument];
    const decay = voice.decay * timeScale;
    const end = when + decay + 0.025;
    const env = context.createGain();
    env.gain.setValueAtTime(0.0001, when);
    env.gain.exponentialRampToValueAtTime(level, when + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, end);
    const stereo = context.createStereoPanner?.();
    if (stereo) {
      stereo.pan.value = pan;
      env.connect(stereo).connect(master);
    } else {
      env.connect(master);
    }
    const base = context.createOscillator();
    const overtone = context.createOscillator();
    const color = context.createGain();
    base.type = voice.wave;
    base.frequency.value = frequency(midi);
    overtone.frequency.value = base.frequency.value * voice.partial;
    color.gain.setValueAtTime(voice.color, when);
    color.gain.exponentialRampToValueAtTime(0.001, when + decay * 0.56);
    base.connect(env);
    overtone.connect(color).connect(env);
    base.start(when);
    overtone.start(when);
    base.stop(end + 0.01);
    overtone.stop(end);
    base.onended = () => {
      base.disconnect();
      overtone.disconnect();
      color.disconnect();
      env.disconnect();
      stereo?.disconnect();
    };
  }

  function playStep(when) {
    const beat = step % 16;
    const bar = Math.floor(step / 16);
    const harmony = scene === 'ending' ? finale : chords;
    const chord = harmony[bar % harmony.length];
    const urgent = scene === 'trace' || scene === 'lock';
    if (beat === 0 || beat === 8) {
      note('pizz', beat === 0 ? chord[0] : chord[2] - 12, when, urgent ? 0.08 : 0.06, -0.22, 1.4);
    }
    if (beat === 6 || (beat === 14 && bar % 2 === 0)) {
      note('pizz', chord[1] + 12, when, 0.033, 0.25, 0.82);
    }
    const melody = motifs[scene].find(([at]) => at === beat);
    if (melody && (bar % 4 !== 3 || beat < 9)) {
      const lift = bar % 4 === 2 && beat >= 8 ? 12 : 0;
      note('celesta', chord[melody[1]] + 12 + lift, when, urgent ? 0.028 : 0.044, 0.14);
    }
    if (urgent && beat % 4 === 0) note('click', 61, when, 0.038, -0.1, 0.65);
    step = (step + 1) % 128;
  }

  function schedule() {
    if (!canPlay() || context.state !== 'running') return;
    const now = context.currentTime;
    if (nextBeat < now) nextBeat = now + 0.035;
    const bpm = scene === 'trace' ? 108 : scene === 'lock' ? 94 : scene === 'ending' ? 84 : 76;
    while (nextBeat < now + 0.115) {
      playStep(nextBeat);
      nextBeat += 60 / bpm / 4;
    }
  }

  function wake() {
    if (!canPlay()) return;
    try {
      if (!context) setup();
      if (context.state !== 'running' && !resuming) {
        resuming = context.resume().catch(() => {}).finally(() => {
          resuming = null;
          if (!canPlay()) sleep();
        });
      }
      if (interval === undefined) {
        nextBeat = context.currentTime + 0.06;
        interval = window.setInterval(schedule, 55);
      }
    } catch { /* A browser without audio can still play the complete case. */ }
  }

  function sleep() {
    if (interval !== undefined) window.clearInterval(interval);
    interval = undefined;
    if (context?.state === 'running') context.suspend().catch(() => {});
  }

  function gesture(event) {
    if (!event.isTrusted) return;
    unlocked = true;
    foreground = true;
    wake();
  }
  window.addEventListener('pointerdown', gesture, { capture: true, passive: true });
  window.addEventListener('keydown', gesture, true);
  document.addEventListener('visibilitychange', () => document.hidden ? sleep() : wake());
  window.addEventListener('blur', () => { foreground = false; sleep(); });
  window.addEventListener('focus', () => { foreground = true; wake(); });
  window.addEventListener('pagehide', sleep);
  window.addEventListener('pageshow', wake);

  function sfx(name) {
    if (!canPlay()) return;
    wake();
    if (!master) return;
    const at = context.currentTime + 0.012;
    if (name === 'win') {
      [62, 69, 74, 78, 81].forEach((n, i) => note('chime', n, at + i * 0.09, 0.13 - i * 0.012, (i - 2) * 0.13));
    } else if (name === 'clue') {
      note('pizz', 65, at, 0.12, -0.12);
      note('chime', 76, at + 0.055, 0.10, 0.13);
      note('chime', 81, at + 0.135, 0.074, 0.22);
    } else if (name === 'miss') {
      note('pizz', 59, at, 0.13, -0.12);
      note('pizz', 55, at + 0.12, 0.1, 0.09, 1.35);
    } else if (name === 'pulse') {
      note('click', 77, at, 0.10, 0.06);
      note('pizz', 62, at + 0.012, 0.063, -0.06, 0.7);
    } else {
      note('click', 74, at, 0.09);
    }
  }

  function setEnabled(value) {
    enabled = Boolean(value);
    try { localStorage.setItem(soundKey, enabled ? 'on' : 'off'); } catch {}
    if (enabled) wake(); else sleep();
  }

  function setScene(value) {
    const next = Object.hasOwn(motifs, value) ? value : 'stage';
    if (next === scene) return;
    scene = next;
    step = 0;
    if (context) nextBeat = context.currentTime + 0.12;
  }

  return {
    sfx, setEnabled, setScene, getEnabled: () => enabled,
    suspend() { unlocked = false; sleep(); }
  };
}
