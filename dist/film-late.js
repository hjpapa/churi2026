// Dajeong's memories. Each cut is reconstructed from the clock, including the
// path of the paper through her hands and the loose end of the binding thread.
const { sin, cos, PI } = Math;
function rise(t, a = 0, b = 1) {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
function arc(t, a = 0, b = 1) {
  return sin(PI * rise(t, a, b));
}

function patch(c, x, y, w, h, fill, outline = '', width = 2) {
  c.fillStyle = fill;
  c.fillRect(x, y, w, h);
  if (outline) {
    c.lineWidth = width;
    c.strokeStyle = outline;
    c.strokeRect(x, y, w, h);
  }
}
function oval(c, x, y, rx, ry, color, a = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, a, 0, PI * 2);
  c.fillStyle = color;
  c.fill();
}
function path(c, color, width) {
  c.lineWidth = width;
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = color;
  c.stroke();
}
function desk(s, light = 'dusk') {
  s.table(650, 417, 830);
  s.prop('ink', 955, 425, 57);
  if (light === 'night') s.prop('lamp', 380, 374, 65);
  else s.prop('thread', 372, 394, 50);
}

// A metal spoon slips against the edge of the half-finished meal.
function supper(s, t) {
  const c = s.c;
  c.save();
  c.translate(521, 435);
  oval(c, 0, 12, 64, 9, '#3d1a1a63');
  const g = c.createLinearGradient(-40, 0, 40, 12);
  g.addColorStop(0, '#f9e5bb');
  g.addColorStop(.3, '#c89c79');
  g.addColorStop(1, '#745643');
  oval(c, 0, -11, 46, 28, g);
  oval(c, 0, -20, 47, 16, '#ffe0a7');
  oval(c, 0, -19, 42, 13, '#754431');
  c.translate(0, -18);
  const drop = rise(t, .1, .3);
  c.rotate(-1.35 + 1.02 * drop - .26 * arc(t, .3, .44) - .09 * arc(t, .44, .55));
  oval(c, 6, 0, 15, 5, '#b49b73');
  oval(c, 50, 0, 51, 4, '#9b754d');
  oval(c, 50, -1.5, 51, 2.4, '#ffd999');
  c.restore();
}

function news(s, t, shot) {
  const answer = shot === 2;
  const fear = shot === 1;
  const lift = !shot ? 0 : answer ? 1 : rise(t, .06, .63);
  const turn = !shot ? 0 : answer ? 1 : rise(t, .58, .81);
  const reach = answer ? rise(t, .17, .7) : 0;
  const x = 710 + lift * 45;
  const y = 416 - lift * 94 - 20 * (fear ? arc(t, .11, .57) : 0);
  if (!shot) s.camera(572 + 60 * t, 320 - 64 * rise(t), 1.22 + .25 * t);
  if (fear) s.camera(826 - 8 * t, 259 - 34 * lift, 2.55 + .26 * t);
  if (answer) s.camera(565 + 46 * reach, 201 + 13 * reach, 1.83 + .17 * t);
  s.set('room', 'night');
  s.actor('eun', 487, 558, 492, 1, {
    left: [566 + reach * 107, 366 - 66 * reach], right: [510, 373],
    mood: answer && t > .32 ? 'smile' : 'worry', look: shot ? .29 : rise(t, .06, .6),
    lean: .05 + .19 * reach, nod: answer ? .12 * arc(t, .14, .54) : .08
  });
  s.actor('da12', 801, 558, 426, -1, {
    left: [x - 33, y - 5], right: [x + 29, y + 24], mood: !shot && t > .21 ? 'surprise' : 'worry',
    look: 1 - 1.45 * turn, nod: .18 - turn * .32, lean: .2 - .25 * lift
  });
  s.table(646, 416, 850);
  s.prop('lamp', 340, 380, 70);
  supper(s, shot ? 1 : t);
  s.prop('note', x, y, 97, .03 + .18 * lift);
}

function winter(s, t) {
  const reach = rise(t, .05, .33) - rise(t, .63, .96);
  const giggle = arc(t, .34, .60);
  s.camera(639, 227, 1.72 + .45 * rise(t));
  s.set('shop');
  s.actor('da12', 759 + 9 * giggle, 563 + 9 * giggle, 430, -1, {
    mood: t < .3 ? 'surprise' : 'smile', nod: -.15 - .18 * giggle, look: -.42,
    right: [733, 377 - 93 * rise(t, .4, .67)], left: [672, 384 - 57 * giggle]
  });
  s.actor('granny', 525, 563, 467, 1, {
    right: [526, 394], left: [586 + 101 * reach, 369 - 129 * reach + 11 * giggle],
    lean: .12 + .18 * reach, nod: .10 + .12 * arc(t, .21, .59), mood: 'smile', look: .45
  });
  desk(s);
  s.prop('basket', 452, 390, 160);
}

function jot(s, t) {
  const dot = rise(t, .14, .78);
  const x = 615 + 65 * dot, y = 416 + 4 * sin(66 * dot);
  const lift = 38 * rise(t, .78, .98);
  const angle = 2.18 + .12 * sin(dot * 20);
  const px = x - 58 * cos(angle), py = y - 58 * sin(angle) - lift;
  s.camera(663, 341 - 66 * rise(t), 2.24 - .57 * rise(t));
  s.set('shop');
  s.actor('da12', 738, 540, 425, -1, {
    mood: 'focus', lean: .31 - lift / 220, look: 1, nod: .21 + .04 * sin(24 * dot),
    right: [px, py], left: [611, 404]
  });
  desk(s);
  s.prop('book', 648, 422, 202);
  patch(s.c, 596, 390, 103, 34, '#ffebc0');
  s.c.save();
  s.c.beginPath();
  s.c.rect(596, 390, 20 + 83 * dot, 34);
  s.c.clip();
  ink(s.c, '칸볕', 643, 417, 27);
  s.c.restore();
  s.prop('pencil', px, py, 116, angle);
}

// Dajeong follows the moving pool of light with her finger as the drawer opens.
function drawer(s, t, reply) {
  const c = s.c;
  const u = reply ? 1 : rise(t, .13, .83);
  const dx = 407 + 153 * u, dy = 409 + 30 * u;
  const v = reply ? rise(t, .05, .62) : 0;
  if (reply) s.camera(730 - 42 * v, 283, 1.8 - .1 * t);
  else s.camera(531 + 52 * u, 252 + 142 * rise(t,.61,.93), 1.55 + 1.37 * rise(t,.61,.93));
  s.set('shop');
  s.actor('eun', 416, 550, 484, 1, {
    mood: 'smile', look: .4 + .6 * u, lean: .11 + .21 * u, nod: .14 + .07 * arc(t),
    left: [dx - 20, dy - 23], right: [414 + 66 * u, 378]
  });
  s.actor('da12', 788, 554, 426, -1, {
    mood: reply ? 'focus' : 'surprise', pose: 'point', look: u, lean: .1 + v * .23, nod: .18 * u,
    right: [745 - 113 * v, 326 + 69 * v], left: [674, 353]
  });
  desk(s);
  s.prop('note', 813, 427, 94, -.1);
  c.save();
  c.translate(dx, dy);
  c.transform(1, 0, .22, 1, 0, 0);
  patch(c, -112, -63, 228, 86, '#714027', '#371f18', 4);
  patch(c, -104, -56, 212, 55, '#381f1b', '#c67d40', 3);
  for (let i = 0; i < 10; i++) {
    const x = -99 + i * 21;
    for (const y of [-51, -25]) {
      patch(c, x, y, 14, 19, '#656062', '#292d34');
      patch(c, x, y, 14, 5, '#b5a59a');
      patch(c, x + 4, y + 1, 3, 4, '#4f3f3f');
    }
  }
  patch(c, -37, 5, 69, 12, '#9c633a', '#391e1a');
  c.restore();
  c.save();
  c.globalCompositeOperation = 'screen';
  const g = c.createLinearGradient(619, 440, 729, 82);
  g.addColorStop(0,'#fff7b4af');
  g.addColorStop(1,'#f6d88900');
  c.beginPath();
  c.moveTo(815, 20);
  c.lineTo(660, 441);
  c.lineTo(588, 421);
  c.lineTo(742, 20);
  c.fillStyle = g;
  c.fill();
  c.globalAlpha = rise(u, .27, .85);
  oval(c, 624, 411, 39, 13, '#ffe785aa');
  for (let i = 0; i < 16; i++) {
    const y = (i * 67 + 79 * t) % 300;
    oval(c, 605 + 46 * sin(i * 3) + y * .34, 424 - y, 1.5, 1.2, '#ffedc0');
  }
  c.restore();
}

// The second visit. First her hand reaches for Dajeong, then it stops the paper.
function visit(s, t, inside) {
  const u = inside ? 1 : 1 - (1 - t) ** 1.4;
  const v = inside ? rise(t, .04, .64) : 0;
  const x = 165 + 330 * u;
  s.camera(482 + 59 * u, inside ? 216 + v * 18 : 330, inside ? 1.8 + .23 * t : 1.04 + .22 * u);
  s.set('shop', 'dusk');
  s.actor('granny', x, 560, 466, 1, {
    stride: inside ? 0 : .66 * (1 - rise(t, .65, .97)), lean: .1 + .11 * v, look: .35,
    nod: .1 - .2 * arc(t, .37, .73), mood: v > .75 ? 'smile' : 'worry',
    left: [x + 97 + 73 * v, 347 - 33 * v], right: [x + 55, 302]
  });
  s.actor('da12', 805 - 80 * u, 560, 424, -1, {
    mood: !inside ? 'surprise' : 'smile', lean: .07 + .1 * v, look: -.3,
    right: [762 - 60 * u, 360 - 49 * v], left: [713 - 53 * u, 327 - 11 * v]
  });
  desk(s);
  s.prop('note', 755, 401, 79, .26);
}

function halted(s, t, stop) {
  const tap = stop ? rise(t, .04, .57) : 0;
  const pull = stop ? .74 + .26 * tap : .74 * rise(t, .03, .95);
  const top = stop ? 0 : arc(t, .04, .87);
  const x = 833 - 194 * pull;
  const y = 409 - top * 45 - 16 * pull;
  const hand = [x + 53 + 15 * pull, y + 9];
  s.camera(stop ? 638 : 772 - 81 * pull, stop ? 349 + 36 * tap : 280, stop ? 2.94 - .44 * t : 1.51 + .12 * t);
  s.set('shop', 'dusk');
  s.actor('da12', 768 - 18 * pull, 560, 426, -1, {
    lean: -.22 + .46 * pull - .21 * tap, nod: .23 - .46 * tap,
    look: 1 - 1.32 * tap, mood: tap > .46 ? 'surprise' : 'smile', right: hand,
    left: [x - 20, y - 25]
  });
  desk(s);
  s.prop('sheet', x, y, 133, .22 - .46 * pull);
  s.c.save();
  s.c.beginPath();
  s.c.rect(0, 0, 1280, 417);
  s.c.clip();
  s.actor('granny', 505, 560, 468, 1, {
    lean: .12 + .13 * tap, mood: 'worry', look: .25 + .73 * pull,
    nod: .05 - .06 * sin(17 * tap), right: [536, 372],
    left: [561 + 55 * tap, 317 + 55 * tap - 34 * arc(t, .07, .52) * Number(stop)]
  });
  s.c.restore();
}

function request(s, t) {
  const u = rise(t, .15, .78);
  s.camera(614 + 19 * u, 226, 1.9 + .16 * t);
  s.set('shop', 'dusk');
  s.actor('da12', 770, 554, 422, -1, { mood: 'worry', nod: -.13 + .23 * arc(t, .65, .94), look: -.3 });
  s.actor('granny', 501, 551, 455, 1, {
    mood: 'calm', look: .22, lean: .18, nod: .12 - .15 * u,
    right: [539 + 80 * u, 354 - 96 * u], left: [620, 366], pose: 'point'
  });
  desk(s);
  s.prop('sheet', 639, 401, 124, -.24);
}

function slips(s, t, close) {
  const v = close ? rise(t, .15, .77) : 0;
  const a = close ? 1 : rise(t, .02, .48);
  const b = close ? 1 : rise(t, .42, .96);
  const x1 = 562 + 49 * a, y1 = 411 - 91 * a + 48 * v;
  const x2 = 791 - 85 * b - 19 * v, y2 = 422 - 109 * b + 51 * v;
  s.camera(652, close ? 394 - 129 * v : 303 - 20 * a, close ? 2.75 - 1.07 * v : 1.76 + .08 * b);
  s.set('shop', 'night');
  s.actor('da12', 692, 540, 420, -1, {
    lean: .24 - .17 * b + .14 * v, look: .95, nod: .25 - .24 * a + .16 * b,
    mood: 'focus', left: [x1 - 16, y1 + 14], right: [x2 + 15, y2 + 14]
  });
  desk(s, 'night');
  s.prop('book', 646, 422, 259, .04);
  for (const [x,y,angle,label] of [[x1,y1,-.24 + .17 * v,'허락'],[x2,y2,.21 - .14 * v,'다시?']]) {
    s.prop('scrap', x, y, 82, angle);
    s.c.save();
    s.c.translate(x,y);
    s.c.rotate(angle);
    patch(s.c, -31, -16, 62, 31, '#feebba');
    ink(s.c, label, 0, 7, 19);
    s.c.restore();
  }
  s.prop('pencil', 834, 456, 100, -.17);
}

// On the street Eunseo has taken her apron off. Cloth lags behind each wrist.
function celebration(s, t, near) {
  const c = s.c;
  const wave = t * 4 * PI;
  const u = near ? 1 : rise(t, .18, .78);
  const a = [257 + 115 * u + 19 * sin(wave) * u, 345 - 144 * u + 43 * sin(wave) * u];
  const b = [410 + 60 * u + 29 * sin(wave) * u, 355 - 186 * u + 42 * cos(wave) * u];
  s.camera(near ? 329 + 4 * t : 685 - 45 * t, near ? 221 : 320, near ? 2.27 : 1.04 + .19 * t);
  s.set('street');
  s.actor('eun', 289, 519 - 13 * sin(wave) * u, 427, 1, {
    left: b, right: a, lean: .06 * cos(wave) * u, nod: -.13, mood: 'smile', look: -.28
  });
  c.save();
  c.beginPath();
  c.moveTo(...a);
  c.quadraticCurveTo((a[0]+b[0])/2, (a[1] + b[1]) / 2 + 38, ...b);
  const bx = b[0] + 66 * u + 28 * cos(wave) * u;
  const by = b[1] + 107 - 42 * u * sin(wave);
  const ax = a[0] + 52 * u + 29 * cos(wave) * u;
  const ay = a[1] + 122 + 42 * u * sin(wave);
  c.quadraticCurveTo(bx - 40, b[1] + 46, bx, by);
  c.bezierCurveTo(bx - 76, by + 25, ax + 63, ay - 24, ax, ay);
  c.quadraticCurveTo(a[0] + 21, ay - 71, ...a);
  const g = c.createLinearGradient(a[0], a[1], b[0], b[1]);
  for (const [k, color] of [[0,'#ffedbc'], [.21,'#fffbde'], [.34,'#caa77f'], [.49,'#fff2c5'], [.77,'#fff8e2'], [.9,'#cfab82'], [1,'#ffedc1']]) g.addColorStop(k, color);
  c.fillStyle = g;
  c.fill();
  path(c, '#7a5338', 3);
  c.restore();
  if (!near) {
    for (let i = 0; i < 2; i++) {
      const x = 1008 + 127 * i + t * 182;
      s.actor(i ? 'boy' : 'young', x, 457 - i * 12, 290 - i * 41, 1, {
        stride: .73, left: [x + 80, 238 + i * 24 - 34 * sin(wave)], mood: 'smile'
      });
    }
  }
  streetPair(s, u, false);
}

function streetPair(s, u, near) {
  const x = 658 + 109 * u;
  const y = 443 + 24 * rise(u, .67, 1);
  const reach = near ? u : 0;
  const girl = near ? 655 : 531 + 124 * u;
  const woman = near ? 857 : 788 + 69 * u;
  const lift = near ? 1 : rise(u, .67, 1);
  s.prop('chair', near ? 767 : x, near ? 467 : y, 139, near ? 0 : .06 * sin(PI * u));
  s.actor('granny', woman, 578, 473, -1, {
    stride: near ? 0 : .28 * sin(PI * u), mood: reach < .53 ? 'surprise' : 'smile', lean: .18, look: .63, nod: .14 - .26 * reach,
    left: [woman - 98, 365 - 42 * reach], right: [woman - 62 - 36 * reach, 403 - 78 * reach]
  });
  s.actor('da15', girl, 585, 452, 1, {
    stride: near ? 0 : .28 * sin(PI * u), mood: 'smile', lean: .12, nod: -.14 + .11 * lift, look: -.18,
    left: [girl + 85 + 22 * reach, 386 - 59 * reach], right: [girl + 61 + 27 * reach, 411 - 66 * reach]
  });
}

function hands(s, t) {
  const u = rise(t, .05, .63);
  s.camera(764, 350 - 126 * rise(t, .32, .91), 2.86 - .95 * rise(t,.35,.89));
  s.set('street');
  streetPair(s, u, true);
}

function chair(s, t) {
  const foot = rise(t, .24, .78);
  const angle = arc(t, .24, .98);
  s.camera(648 + 60 * foot, 310 - 42 * foot, 1.37 + .22 * t);
  s.set('street', 'dusk');
  s.actor('young', 172 + 990 * t, 459, 225, 1, {stride: .85, right: [210 + 990 * t,337], lean: .07});
  s.actor('granny', 806, 569, 465, 1, {
    mood: t < .6 ? 'worry' : 'sad', lean: .08 + .11 * angle,
    right: [797, 339 - 114 * angle], left: [849, 357], nod: .12 - .23 * angle, look: -.2
  });
  s.prop('chair', 633, 472, 145);
  s.actor('da15', 429, 581, 449, 1, {
    mood: 'focus', lean: .04 + .1 * angle, nod: -.06 - .17 * angle
  });
}

function ink(c, text, x, y, size, fill = '#422319') {
  c.save();
  c.font = '700 ' + size + 'px StorySerif, "Noto Serif CJK KR", serif';
  c.textAlign = 'center';
  c.fillStyle = fill;
  c.fillText(text, x, y);
  c.restore();
}

// The ordinary word '모두' which opened the 1905 mystery occurs again.
function all(s, t, interrupt) {
  const u = interrupt ? rise(t, .08, .56) : 0;
  const v = interrupt ? 1 : rise(t, .13, .61);
  const px = 585 + 75 * v + 23 * u, py = 391 + 4 * sin(31 * v) - 40 * rise(v, .78, 1);
  s.camera(interrupt ? 669 + 72 * u : 550 + 80 * v, interrupt ? 392 - 178 * u : 267 + 148 * v, interrupt ? 2.71 - .75 * u : 1.61 + 1.32 * v);
  s.set('room', 'night');
  s.actor('da15', 511, 560, 447, 1, {
    lean: .22 - u * .19, nod: .14 - u * .29, look: 1 - u * 1.3, mood: u > .32 ? 'surprise' : 'smile',
    right: [px, py], left: [597, 352]
  });
  s.actor('granny', 789, 558, 469, -1, {
    lean: .08 + .2 * u, nod: .2 - .13 * u, look: 1 - .72 * u,
    left: [706, 371], right: [771 - 104 * u, 351 + 45 * u - 35 * arc(t) * Number(interrupt)],
    pose: 'point', mood: 'calm'
  });
  desk(s, 'night');
  s.prop('book', 656, 444, 268);
  patch(s.c, 616, 410, 88, 46, '#ffe6b1');
  s.c.save();
  s.c.beginPath();
  s.c.rect(617, 410, 88 * v, 46);
  s.c.clip();
  ink(s.c, '모두', 659, 444, 34);
  s.c.restore();
  s.prop('pencil', px, py, 116, .94 - .2 * u);
}

// A blank in 1919 and a new sheet of paper in 1945 meet in the same frame.
function returnWithPage(s, t) {
  const u = rise(t, .06, .92);
  const lift = rise(t, .48, .88);
  const gx = 190 + 294 * u;
  s.camera(604, 331 - 42 * u, 1.09 + .38 * u);
  s.set('shop', 'night');
  s.actor('granny', gx, 568, 470, 1, {
    lean: .13, stride: .46 * arc(t), left: [gx + 111, 329 - 20 * lift], right: [gx + 61, 374 - 36 * lift],
    look: .23, mood: 'smile', nod: -.14 * arc(t)
  });
  s.prop('sheet', gx + 119, 334 - 21 * lift, 100, -.13 + .04 * sin(t * 12));
  s.actor('da15', 806, 573, 450, -1, {
    mood: u > .32 ? 'surprise' : 'focus', nod: .21 - .37 * rise(t, .23, .62), lean: .19 - .17 * u,
    look: .98 - u * 1.21, right: [750, 339], left: [695, 380]
  });
  desk(s, 'night');
  s.prop('book', 674, 404, 194);
}

function oldShoe(s, t) {
  const c = s.c;
  const lift = rise(t, .16, .79);
  const height = 361 - 55 * lift;
  s.camera(650, 334 - 64 * lift, 2.62 - 1.08 * lift);
  s.set('shop', 'rain');
  s.actor('eun12', 795, 547, 419, -1, {
    mood: 'worry', nod: .22 - .16 * lift, look: .95 - .68 * lift, lean: .21,
    left: [696, 338], right: [731, 384]
  });
  s.actor('mak', 498, 554, 478, 1, {
    mood: 'focus', lean: .21, look: .93, nod: .21,
    right: [605 - 97 * lift, height - 92 * lift],
    left: [614, height + 15]
  });
  desk(s);
  s.prop('shoe', 645, height, 144, -.1);
  c.beginPath();
  c.moveTo(611, height);
  c.quadraticCurveTo(657 - 84 * lift, height + 103 - 153 * lift, 605 - 97 * lift, height - 92 * lift);
  path(c, '#c62d27', 3.1);
  patch(c, 0, 0, 1280, 640, '#ffa76326');
}

function manuscript(c, x, y, size, angle) {
  c.save();
  c.translate(x,y);
  c.rotate(angle);
  c.scale(size, size);
  for (let i = 4; i >= 0; i--) {
    const g = c.createLinearGradient(-82, -93, 53, 116);
    g.addColorStop(0, i ? '#a96b37' : '#e5bb78');
    g.addColorStop(.25, '#ffdfa5');
    g.addColorStop(.47, '#fff0be');
    g.addColorStop(1, '#eac888');
    patch(c, -89 - i * 1.4, -100 + 2 * i, 178, 201, g, '#69432a', 1.2);
  }
  patch(c, -84, -99, 13, 199, '#81491f40');
  c.beginPath();
  c.moveTo(-66, -98); c.lineTo(-66, 98);
  path(c, '#85522d6b', 1);
  for (let j = 0; j < 8; j++) {
    for (let i = 0; i < 12; i++) {
      if (i === 2 && j > 0 && j < 5) continue;
      const ox = -53 + i * 11;
      const oy = 16 + j * 9;
      patch(c, ox, oy, 3 + 3 * sin(i * 31 + j * 7), 4, '#59371f8c');
      patch(c, ox, oy + 3, 6, 1, '#6c4328a6');
    }
  }
  for (let j = 0; j < 3; j++) patch(c, -40 + 37 * j, -33, 29, 29, '#fff5c8', '#a6442f', 1.4);
  ink(c, '1919', 12, -53, 22, '#77472a');
  for (const dy of [-73, -28, 22, 67]) {
    oval(c, -74, dy, 4.3, 4.3, '#562c1d');
    c.beginPath();
    c.moveTo(-74, dy);
    c.quadraticCurveTo(-93, dy - 4, -95, dy + 5);
    path(c, '#ad201d', 3.2);
  }
  c.restore();
}

function unbind(s, t, shot) {
  const c = s.c;
  const pinch = shot > 0 ? 1 : rise(t, .09, .86);
  const pull = shot === 0 ? 0 : shot === 1 ? rise(t, .08, .92) : 1;
  const turn = shot < 2 ? 0 : rise(t, .25, .63);
  const ax = 568, ay = 298;
  const hx = 492 + 64 * pinch - 121 * pull + 27 * turn;
  const hy = 369 - 75 * pinch - 39 * pull + 58 * turn;
  if (!shot) s.camera(525 + 49 * pinch, 237 + 18 * pinch, 2.25 - .39 * pinch);
  if (shot === 1) s.camera(594 - 46 * pull, 322 - 23 * pull, 2.73 + .34 * pull);
  if (shot === 2) s.camera(696 + 61 * turn, 286 - 5 * turn, 1.66 + .19 * turn);
  s.set('shop', 'night');
  s.actor('granny', 460, 554, 465, 1, {
    left: [548, 390], right: [hx, hy], lean: .14 + .11 * pinch - .16 * pull,
    nod: .16 - .16 * turn, look: 1 - .73 * turn, mood: pull > .86 ? 'smile' : 'focus'
  });
  s.actor('da15', 817, 558, 449, -1, {
    left: [703, 380], right: [752, 418 - 39 * turn], look: .95 - .97 * turn,
    lean: .21 - .11 * turn, nod: .22 - .31 * turn, mood: !shot ? 'focus' : pull > .31 ? 'surprise' : 'worry'
  });
  desk(s, 'night');
  manuscript(c, 642, 371, 1, 0);
  const sx = 838 - 40 * turn;
  const sy = 422 - 59 * turn;
  const angle = .21 - .32 * turn;
  s.prop('sheet', sx, sy, 115, angle);
  c.save();
  c.translate(sx,sy);
  c.rotate(angle);
  patch(c, -48, -59, 96, 25, '#fff0c9');
  ink(c, '1945', 0, -41, 19, '#83492f');
  c.restore();
  c.save();
  // The pull first shrinks the loop, then lifts the trailing end free.
  const r = 25 * (1 - rise(pull, .06, .81));
  const loose = 1 - pinch;
  const x = hx + 42 * loose, y = hy - 17 * loose;
  c.beginPath();
  c.moveTo(ax, ay);
  c.bezierCurveTo(ax + r * .25, ay - r * 1.8, ax - r * 2.6, ay - r * 1.45, ax - r * .68, ay + r * .12);
  c.bezierCurveTo(ax - r * .3, ay + r * 1.15, ax + r * 1.2, ay + r * .82, ax - r * .08, ay);
  c.quadraticCurveTo((x + ax) / 2, ay + 34 * (1 - pull) + 26 * turn + 7 * sin(17 * t), x, y);
  path(c, '#641b16', 4);
  path(c, '#e73925', 2.25);
  path(c, '#ffa267', .72);
  c.restore();
}

export const lateFilms = {
  'language-meaning': [
    { who: '', line: '우리말을 연구하던 조선어학회 분들이 붙잡혔다.', sound: 'wood', draw(s,t) { news(s,t,0); } },
    { who: 'da12', line: '엄마, 내 공책은 어떡해? 이웃들 말을 모아 뒀는데.', draw(s,t) { news(s,t,1); } },
    { who: 'eun', line: '다정아, 네가 왜 모았는지부터 들려줘.', draw(s,t) { news(s,t,2); } },
    { who: 'granny', line: '다정아, 이리 오렴. 칸볕이 왔구나.', sound: 'wind', draw: winter },
    { who: 'da12', line: '할머니 말이 좋아서 적었어. 칸볕은 따뜻한 날씨라고.', sound: 'paper', draw: jot },
    { who: 'eun', line: '그럼 뜰이 후끈했던 어제는 왜 칸볕이 아니었지?', sound: 'wood', draw(s,t) { drawer(s,t,false); } },
    { who: 'da12', line: '잠깐! 할머니가 그 말을 하실 때, 볕은 어디에 있었지?', draw(s,t) { drawer(s,t,true); } }
  ],
  'language-permission': [
    { who: '', line: '해 질 무렵, 막례 할머니가 인쇄소로 찾아왔다.', sound: 'wind', draw(s,t) { visit(s,t,false); } },
    { who: 'granny', line: '밤새 잠이 안 오더라. 너마저 내 말을 지워 버릴까 봐.', draw(s,t) { visit(s,t,true); } },
    { who: 'da12', line: '그럴 리가요! 당장 찍을 종이를 꺼낼게요.', sound: 'paper', draw(s,t) { halted(s,t,false); } },
    { who: '', line: '종이가 미끄러지다 할머니 손끝에서 멎었다.', sound: 'wood', draw(s,t) { halted(s,t,true); } },
    { who: 'granny', line: '다정아, 내 말을 잘 들어 보렴. 두 가지란다.', draw: request },
    { who: '', line: '한쪽엔 허락받은 일. 다른 쪽엔 다시 여쭐 일.', sound: 'paper', draw(s,t) { slips(s,t,false); } },
    { who: 'da12', line: '할머니는 어디까지 해도 좋다고 하셨지?', sound: 'thread', draw(s,t) { slips(s,t,true); } }
  ],
  'freedom-wait': [
    { who: '', line: '1945년 8월 15일. 의자를 들고 문을 나서는데…', sound: 'wind', draw(s,t) { celebration(s,t,false); } },
    { who: 'eun', line: '해방이래! 다정아, 우리나라가 해방이래!', draw(s,t) { celebration(s,t,true); } },
    { who: '', line: '함성 속에서 할머니가 내 손을 꼭 잡았다.', draw: hands },
    { who: 'da15', line: '가게 앞에 선 사람은 모두 목청껏 외쳤다.', sound: 'paper', draw(s,t) { all(s,t,false); } },
    { who: 'granny', line: '모두? 그렇다면 나는 그 자리에 없었겠네.', draw(s,t) { all(s,t,true); } },
    { who: 'da15', line: '맞아. 할머니는 빈 의자 옆에서 무슨 소리를 기다리셨을까?', sound: 'wind', draw: chair }
  ],
  'freedom-thread': [
    { who: 'granny', line: '다정아, 그 원고 좀 펴 보자. 내가 한 장 써 왔다.', sound: 'paper', draw: returnWithPage },
    { who: '', line: '1919년, 열두 살 은서가 지켜보던 그 작은 신발.', sound: 'thread', draw: oldShoe },
    { who: 'granny', line: '그 뒤로 내가 어떻게 생각했는지는 아무도 안 물었더라.', draw(s,t) { unbind(s,t,0); } },
    { who: '', line: '실끝을 살짝 당기자, 26년 묵은 매듭이 풀렸다.', sound: 'thread', draw(s,t) { unbind(s,t,1); } },
    { who: 'da15', line: '할머니, 이제 이 빈칸에 이름을 써도 될까요?', draw(s,t) { unbind(s,t,2); } }
  ]
};
