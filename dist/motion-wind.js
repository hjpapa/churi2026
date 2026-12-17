// Wind, paper and thread. All measurements follow the painted 800 × 1000 frame.
const turn = Math.PI * 2;
const unit = t => Math.max(0, Math.min(1, t));
const smooth = t => unit(t) ** 2 * (3 - 2 * unit(t));
const wave = t => Math.sin(t * turn);

function paint(c, fill, ink, width = 1) {
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (ink) { c.strokeStyle = ink; c.lineWidth = width; c.stroke(); }
}

function shade(c, x, y, dx, dy, ...colors) {
  const g = c.createLinearGradient(x, y, x + dx, y + dy);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}

function oval(c, x, y, rx, ry, fill, ink, width) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, turn);
  paint(c, fill, ink, width);
}

function polygon(c, fill, ...points) {
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.closePath();
  paint(c, fill);
}

function glint(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255,204,126,0)');
  oval(c, x, y, r, r, g);
}

function rotor(c, t, blown) {
  // One breath, then coast. A quarter turn also lands on the four original folds.
  const u = unit((t - .02) / .88);
  const spin = 1 - (1 - u) ** 4 * (1 + 4 * u);
  const speed = u * (1 - u) ** 3 / .10547;
  c.translate(402, 490);
  c.globalAlpha *= smooth(t * 10) * (1 - smooth((t - .63) * 4));
  const blur = c.createRadialGradient(0, 0, 7, 0, 0, 178);
  blur.addColorStop(0, '#ffd5ad');
  blur.addColorStop(.6, '#efad91ef');
  blur.addColorStop(.83, '#ffb39ac9');
  blur.addColorStop(1, '#fca98300');
  oval(c, 0, 0, 178, 178, blur);
  c.save();
  c.rotate(spin * turn * (blown ? 1 : .75));
  c.globalAlpha *= .93 - speed * (blown ? .4 : .23);
  const red = shade(c, 36, -56, 24, 80, '#f77748', '#bd3222', '#842616');
  const ivory = shade(c, 79, -26, 0, 117, '#fff9db', '#f9d9ae', '#cf8b57');
  const fold = shade(c, 8, 40, 86, -57, '#a32d18', '#d46239', '#ffe0ad');
  for (let i = 0; i < 4; i++) {
    c.rotate(turn / 4);
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(25, -65, 82, -78, 119, -72);
    c.lineTo(168, 6);
    c.quadraticCurveTo(104, -48, 0, 0);
    paint(c, red, '#ffcb9473', 1.5);
    polygon(c, '#86231b70', 0, 0, 41, -18, 119, -72, 66, -17);
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(58, -29, 107, -15);
    c.quadraticCurveTo(128, 67, 120, 125);
    c.quadraticCurveTo(74, 54, 0, 0);
    paint(c, ivory, '#ffecc5c0', 2);
    polygon(c, fold, 0, 0, 59, 23, 107, -15);
    polygon(c, '#fff4cf91', 57, 24, 107, -15, 114, 47);
  }
  c.restore();
  c.save();
  c.globalAlpha *= speed;
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4 + spin * turn;
    c.beginPath();
    c.arc(0, 0, 95 + (i * 41) % 92, a, a + .37 + (i % 3) * .26);
    paint(c, null, i % 3 ? '#fff6cc9e' : '#ffe7c279', i % 3 ? 2 : 6);
  }
  c.restore();
  oval(c, 0, 0, 10, 10, shade(c, -4, -9, 10, 17, '#fff4a1', '#c88839', '#713520'), '#7b4728', 1.5);
  oval(c, -2, -3, 2, 2, '#fff6d1');
}

function rabbit(c, t) {
  const lift = smooth((t - .05) * 4);
  oval(c, 228, 881, 94, 15, '#63301038');
  c.translate(229, 877 - 24 * lift - 9 * wave(t * 2));
  for (const side of [-1, 1]) {
    const p = unit((t - (side < 0 ? 0 : .095)) * 2.8);
    const spring = Math.sin(p * Math.PI) * (1 - p);
    c.save();
    c.translate(side * 25, 0);
    c.rotate(side * (1.43 - 1.16 * smooth(p) - .57 * spring + .09 * wave(t * 2.5 + .2 * side)));
    c.scale(1, .19 + .81 * smooth(p));
    const cream = shade(c, -36, 0, 72, 0, '#d0925c', '#fff2d4', '#f9deb1');
    polygon(c, cream, -16, 2, -34, -134, -18, -175, 9, -192, 35, -148, 17, 3);
    paint(c, null, '#fff9d6ca', 2);
    polygon(c, '#df8061', -4, -12, -21, -127, 6, -169, 19, -126, 3, -15);
    polygon(c, '#ffa885', -4, -12, 6, -169, 19, -126, 3, -15);
    polygon(c, '#fff9db', -34, -134, 9, -192, -18, -175);
    polygon(c, '#99532f45', 9, -192, 35, -148, 17, 3, 25, -143);
    c.restore();
  }
  polygon(c, shade(c, 0, -30, 0, 44, '#fff4cd', '#e7b17d'), -83, -23, 79, -31, 69, 1, -68, 12);
  polygon(c, '#b44832', -76, -9, 75, -18, 73, -12, -73, -3);
}

// A torn corner catches an updraft. Its loose tip changes curvature before the fold.
function scrap(c, t, held) {
  const p = smooth(t * 2.7);
  const w = wave(t * (held ? 3 : 4));
  const x = held ? 428 + 13 * w : 761 - 353 * t + 29 * wave(t);
  const y = held ? 783 - 116 * p + 12 * wave(2 * t) : 412 + 314 * t + 37 * wave(t * 2);
  if (held) oval(c, 405, 767, 101 - p * 21, 14, '#70371632');
  c.translate(x, y);
  c.rotate(-.21 + .21 * w);
  const scale = held ? .98 : .18 + .78 * t;
  c.scale(scale, scale * (.77 + .21 * wave(3 * t + .3)));
  const tip = w * 32;
  c.beginPath();
  c.moveTo(-100, -44);
  c.bezierCurveTo(-20, -19, 52, -31 + tip, 121, -64 + tip);
  c.lineTo(106, -33 + tip);
  c.lineTo(110, -26 + tip);
  c.lineTo(93, -10 + tip);
  c.lineTo(96, -1 + tip);
  c.lineTo(89, 2 + tip);
  c.lineTo(85, 28 + tip);
  c.bezierCurveTo(24, 57, -38, 48, -92, 31);
  c.quadraticCurveTo(-87, -6, -100, -44);
  paint(c, shade(c, -84, -15, 183, tip, '#ffe9bd', '#fff9de', '#e6b887', '#ffefce'), '#ba8057b8', 1.8);
  polygon(c, '#cd8f5667', 53, -25 + tip, -15, 46, 26, 41);
  polygon(c, '#fff7dbbb', 53, -25 + tip, 26, 41, 37, 38);
  polygon(c, '#fff9da', 121, -64 + tip, 91, -50 + tip, 97, -18 + tip);
}

function leaf(c, x, y, angle, s, autumn) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(s, s * (.38 + .62 * Math.abs(Math.cos(angle))));
  const color = autumn ? '#bd3921' : '#68823a';
  const light = autumn ? '#ffb13c' : '#d8df78';
  if (autumn) {
    polygon(c, shade(c, -16, 19, 9, -53, color, light), 0, 15, -26, 18, -16, 9, -35, -9,
      -10, -4, -15, -17, -5, -11, 0, -40, 8, -12, 18, -20, 14, -3, 34, -10, 17, 9, 22, 17);
    polygon(c, '#e55621', 0, 15, 0, -40, 8, -12, 17, 8);
  } else {
    c.beginPath();
    c.moveTo(0, 21);
    c.quadraticCurveTo(-37, -3, 0, -39);
    c.quadraticCurveTo(33, 0, 0, 21);
    paint(c, shade(c, -15, 7, 32, -8, color, light));
  }
  polygon(c, '#fce48f', -1, 33, 0, -34, 2, 25);
  c.restore();
}

function windowBreeze(c, t) {
  // Two staggered rhythms settle into the same beat at the turn in the street.
  for (let i = 0; i < 2; i++) {
    const beat = t * 5 + i * .4 * (1 - smooth(t * 2));
    const p = beat - Math.floor(beat);
    const x = 590 + t * 54 + i * 64;
    c.save();
    c.globalAlpha *= 1 - p;
    glint(c, x, 488, 44 + 27 * p, '#fff5cee0');
    c.beginPath();
    c.ellipse(x, 488, 12 + 43 * p, 4 + 14 * p, -.15, .15, 3);
    paint(c, null, '#fff3c8', 3);
    c.restore();
  }
  leaf(c, 708 - 112 * t + 33 * wave(2 * t), 145 + 422 * t, 10 * t, .55 + .26 * t, false);
}

function letter(c, t) {
  const p = smooth(t * 1.45);
  const strength = Math.sin(p * Math.PI);
  c.save();
  polygon(c, null, 31, 590, 204, 586, 374, 551, 420, 854, 244, 895, 84, 898, 60, 765, 128, 746,
    136, 724, 117, 699, 123, 673, 105, 653, 43, 651);
  c.clip();
  c.globalAlpha *= strength;
  const x = 220 + p * 219;
  const left = 220 - p * 216;
  for (const [a, b, d] of [[708, 668, 616], [745, 734, 710], [830, 801, 778]]) {
    polygon(c, '#883f253c', left, a, 232, b, x, d, x, d + 23, 232, b + 6, left, a + 25);
    polygon(c, '#fffad9a8', left, a - 22, 232, b - 7, x, d - 22, x, d, 232, b, left, a);
  }
  for (const edge of [x, left]) {
    c.fillStyle = shade(c, edge - 70, 0, 140, 0, '#ffedc300', '#fff2bad9', '#ffedc300');
    c.fillRect(edge - 70, 525, 140, 390);
  }
  c.restore();
}

function stamp(c, t) {
  const p = smooth(t * 3);
  c.translate(644 + 73 * (1 - p) + wave(t * 1.7) * 8, 680 + (1 - p) * 87 + wave(t * 2) * 6);
  c.rotate(.18 * wave(t));
  c.scale(.63 + .37 * p, .63 + .37 * p);
  const brass = shade(c, -45, -60, 95, 115, '#fff2bc', '#c8803b', '#6c371a', '#ffc573', '#854020');
  oval(c, 6, 8, 63, 63, null, '#65361963', 11);
  c.beginPath();
  c.moveTo(-42, 43);
  c.lineTo(-104, 109);
  paint(c, null, '#50271c', 19);
  paint(c, null, brass, 11);
  oval(c, 0, 0, 61, 61, shade(c, -35, -60, 63, 120, '#fffbd4ba', '#affcff14', '#8b613246'), '#582c17', 13);
  paint(c, null, brass, 9);
  c.beginPath();
  c.arc(0, 0, 49, Math.PI, Math.PI * 1.42);
  paint(c, null, '#fffadce6', 4);
  glint(c, -34 + wave(t * 1.3) * 14, -43, 34, '#fffdd1f0');
}

function footsteps(c, t) {
  for (const [i, start] of [0, .165, .34, .43, .52, .69, .79].entries()) {
    const p = unit((t - start) / .44);
    if (!p || p === 1) continue;
    const step = i % 2 ? 1 : -1;
    c.save();
    c.globalAlpha *= smooth(p * 6) * (1 - smooth((p - .4) / .6));
    glint(c, 119, 773, 118 * (1 - p), '#fff1a9bf');
    c.translate(443 + i * 40, 715 + 17 * step - 12 * wave(i / 6));
    c.rotate(.14 * step);
    const size = .9 + .28 * Math.sin(Math.PI * unit(p * 4));
    c.scale(size, size);
    oval(c, -9, 0, 5, 6, '#94422acc');
    oval(c, 4, 0, 9, 7, '#94422acc');
    for (let k = 0; k < 3; k++) {
      oval(c, 15 - k, (k - 1) * 5 * step, 2.8 - k * .5, 2.7 - k * .5, '#863722');
    }
    c.restore();
  }
}

function thread(c, t, street) {
  const p = smooth(t * 1.34);
  c.beginPath();
  c.moveTo(447, 723);
  if (street) {
    c.lineTo(497, 683);
    c.quadraticCurveTo(501, 680, 507, 683);
    c.lineTo(552, 704);
    c.lineTo(587, 678);
    c.lineTo(632, 693);
    c.lineTo(684, 679);
  } else {
    c.bezierCurveTo(508, 702, 523, 759, 578, 717);
    c.quadraticCurveTo(598, 703, 610, 706);
    c.bezierCurveTo(609, 685, 685, 685, 687, 705);
    c.bezierCurveTo(692, 727, 612, 728, 610, 706);
  }
  c.setLineDash([Math.max(.01, 330 * p), 600]);
  c.save();
  c.translate(2, 4);
  paint(c, null, '#88442057', 8);
  c.restore();
  paint(c, null, '#91261b', 6);
  paint(c, null, '#e54329', 4);
  c.translate(0, -1.7);
  paint(c, null, '#ffaf68', 1.4);
  glint(c, 446 + Math.min(1, p * 1.2) * 230, 712 + 10 * wave(2 * p), 48, '#ffd386a6');
}

export function drawWind(ctx, id, t, choice) {
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  switch (id) {
    case 'children':
      if (choice === 1) rabbit(ctx, t);
      else rotor(ctx, t, choice === 0);
      break;
    case 'june':
      if (choice === 1) windowBreeze(ctx, t);
      else scrap(ctx, t, choice === 0);
      break;
    case 'gwangju-scope':
      ctx.scale(800 / 820, 800 / 820);
      if (choice === 0) letter(ctx, t);
      else if (choice === 1) stamp(ctx, t);
      else leaf(ctx, 550 - 76 * t + 52 * wave(2 * t), 75 + 551 * t + 22 * wave(3 * t), 9 * t, .4 + .66 * t, true);
      break;
    case 'gwangju-voice':
      if (choice === 1) footsteps(ctx, t);
      else thread(ctx, t, choice === 0);
      break;
  }
  ctx.restore();
}
