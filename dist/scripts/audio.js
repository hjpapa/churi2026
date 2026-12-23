// Keep the original game's paper, wood and printing-press effects.
const hz = midi => 440 * 2 ** ((midi - 69) / 12);
export function createSound(){
  const Audio=window.AudioContext||window.webkitAudioContext;
  let context,master,noise;
  let on=false,track='town',duck=false,active=false;
  const themes=new Map(),steps=[new window.Audio(),new window.Audio()];
  let music=null,foot=0;
  function play(){
    if(!on||document.hidden){music?.pause();steps.forEach(f=>f.pause());return}
    if(!active)return;
    if(!themes.has(track)){
      const song=new window.Audio();
      song.loop=true;song.preload='none';song.src='media/'+track+'.mp3';
      themes.set(track,song);
    }
    if(music!==themes.get(track)){music?.pause();music=themes.get(track)}
    music.volume=duck?.24:.4;
    if(music.paused)music.play().catch(()=>{});
  }
  function unlock(){
    active=true;
    if(!on)return;
    if(Audio)try{
      if(!context)initialize();
      if(context.state==='suspended')context.resume().catch(()=>{});
    }catch{}
    play();
  }
  document.addEventListener('pointerdown',unlock,true);
  document.addEventListener('keydown',unlock,true);
  document.addEventListener('visibilitychange',play);
  window.addEventListener('pagehide',()=>music?.pause());
  window.addEventListener('pageshow',play);
  function setSound(enabled){on=enabled;enabled?unlock():play()}
  function theme(next,isReading=false){track=next;duck=isReading;play()}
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
  function fx(name){
    if(!on||document.hidden||!active)return;
    if(name==='step'){
      const sound=steps[foot++%2];
      if(!sound.src)sound.src='media/step.wav';
      sound.currentTime=0;sound.playbackRate=foot%2?1.07:.93;sound.volume=.36;
      sound.play().catch(()=>{});return;
    }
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
  return {fx,setSound,theme};
}
