// The film uses a 1280 × 640 stage. Camera coordinates and actors' marks are
// in the same space, including the hands that need to meet another actor's prop.
import { drawActor } from './film-actors.js';
import { drawSet } from './film-sets.js';
import { drawProp } from './film-props.js';

const { PI, sin, cos } = Math;
const clamp = (n, a, b) => Math.max(a, Math.min(n, b));
const backgrounds = new Map();

function scenery(c, place, light) {
  const key = place + '/' + light;
  if (!backgrounds.has(key)) {
    const surface = typeof OffscreenCanvas !== 'undefined'
      ? new OffscreenCanvas(1920, 960) : globalThis.document?.createElement('canvas');
    if (!surface?.getContext) {
      drawSet(c, place, light);
      return;
    }
    surface.width = 1920;
    surface.height = 960;
    const ink = surface.getContext('2d');
    ink.scale(1.5, 1.5);
    ink.save();
    drawSet(ink, place, light);
    ink.restore();
    if (backgrounds.size >= 2) backgrounds.delete(backgrounds.keys().next().value);
    backgrounds.set(key, surface);
  }
  c.drawImage(backgrounds.get(key), 0, 0, 1280, 640);
}

export function clearSets() { backgrounds.clear(); }

function wood(c, x, y, w) {
  c.save();
  c.translate(x - w/2,y);
  const border = w * .035;
  c.strokeStyle = '#3a2117';
  c.lineJoin = 'round';
  c.lineWidth = 3;
  c.fillStyle = '#4e2a1c';
  for (const l of [15, w-64]) {
    c.fillRect(l, 72, 49, 260);
    c.fillStyle = '#764023';
    c.fillRect(l + 14, 85, 25, 240);
    c.fillStyle = '#4e2a1c';
  }
  const top = c.createLinearGradient(0,0,0,65);
  top.addColorStop(0, '#9d512c');
  top.addColorStop(.56, '#d38747');
  top.addColorStop(1, '#b46534');
  c.fillStyle = top;
  c.beginPath();
  c.moveTo(border,0); c.lineTo(w-border,0); c.lineTo(w,65); c.lineTo(0,65); c.closePath();
  c.fill(); c.stroke();
  for (let j = 1; j < 65; j++) {
    const xx = border + j * 155.5 % (w - border*2 - 104), yy = 5 + j * 13.3 % 58;
    c.strokeStyle = j%3 ? '#5d241242' : '#ffdf9260';
    c.lineWidth = 1.3;
    c.beginPath(); c.moveTo(xx,yy); c.quadraticCurveTo(xx+44,yy+sin(j)*4,xx+100,yy); c.stroke();
  }
  c.fillStyle = '#432119'; c.fillRect(0,65,w,45);
  c.fillStyle = '#9b4722'; c.fillRect(5,66,w-10,13);
  c.fillStyle = '#73341f'; c.fillRect(24,83,w-48,23);
  c.fillStyle = '#edac64'; c.fillRect(1,66,w-2,3);
  c.restore();
}

export function shotSeconds(shot) {
  return shot.seconds || clamp(1.5 + Array.from(shot.line).length / 8, 3.35, 6.2);
}

export function drawShot(c, shot, progress) {
  const t = clamp(progress,0,1);
  const seconds = shotSeconds(shot) * t;
  c.save();
  c.lineCap = c.lineJoin = 'round';
  c.beginPath(); c.rect(0,0,1280,640); c.clip();
  const s = {
    c,
    camera(x=640, y=320, z=1) {
      const half = 640/z;
      c.translate(640,320);
      c.scale(z,z);
      c.translate(-clamp(x,half,1280-half),-clamp(y,half/2,640-half/2));
    },
    set(place, light='day') {
      c.save();
      scenery(c,place,light);
      c.restore();
    },
    actor(id, x, y=580, height=500, dir=1, o={}) {
      const scale = height/500;
      const phase = id.charCodeAt(0) + id.length*13;
      const moving = o.stride || 0;
      const step = o.walk ?? seconds * (8 + moving*5) + phase;
      const breath = sin(seconds*3.1 + phase);
      const blink = Math.max(0,1-Math.abs(((seconds+phase*.33)%2.93)-1.45)*10);
      const voice = shot.who === id && t > .065 && t < .86 && !/[ …,.!?]/u.test(shot.line[Math.floor((t-.065)/.795*shot.line.length)]);
      const talk = voice ? .18 + .82 * Math.abs(sin(seconds*13.6) * cos(seconds*3.8)) : 0;
      const hand = p => p && [(p[0]-x)/scale*dir,(p[1]-y)/scale];
      c.save();
      c.translate(x,y);
      c.scale(dir*scale,scale);
      c.fillStyle = '#32140f4f';
      c.beginPath(); c.ellipse(0,0,118+moving*18,13,0,0,2*PI); c.fill();
      drawActor(c,id,{
        blink, talk, sway: .19 * breath + moving * .68*sin(step), ...o, walk:step,
        left:hand(o.left), right:hand(o.right),
        lean:(o.lean || 0) + breath*.009,
        nod:(o.nod || 0) + .014*breath + talk*.039
      });
      c.restore();
    },
    table(x=640,y=420,w=840) { wood(c,x,y,w); },
    prop(name,x,y,width,angle=0,spin=0) {
      c.save();
      c.translate(x,y); c.rotate(angle); c.scale(width/200,width/200);
      drawProp(c,name,spin);
      c.restore();
    }
  };
  shot.draw(s,t);
  c.restore();
  c.save();
  const fade = c.createRadialGradient(640,282,240,640,282,764);
  fade.addColorStop(0,'#38180600'); fade.addColorStop(.85,'#36170729'); fade.addColorStop(1,'#230e1555');
  c.fillStyle = fade;
  c.fillRect(0,0,1280,640);
  c.restore();
}
