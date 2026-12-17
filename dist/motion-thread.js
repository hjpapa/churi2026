// The last four paintings share a thread and the changing light on the paper.
const { sin, cos, PI } = Math;
const rise = (t, a, b) => {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

function stroke(c, color, width) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

function light(c, x, y, width, height, color, angle = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(width, height);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + '00');
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}

// Sample a length of moving cord, then lay a finer twisted strand over the dye.
function cord(c, t, at) {
  const points = [];
  for (let i = 0; i <= 120; i++) points.push(at(i / 120));
  c.save();
  c.translate(2, 4);
  c.beginPath();
  for (const [px, py] of points) c.lineTo(px, py);
  stroke(c, '#380f0560', 7);
  stroke(c, '#40120955', 4);
  c.restore();
  c.beginPath();
  for (const [px, py] of points) c.lineTo(px, py);
  stroke(c, '#58100d', 5.7);
  stroke(c, '#bd2716', 4);
  c.beginPath();
  let length = 0;
  for (let i = 1; i < points.length; i++) {
    const [px, py] = points[i];
    const dx = px - points[i - 1][0], dy = py - points[i - 1][1];
    const d = Math.hypot(dx, dy) || .01;
    length += d;
    const twist = 1.45 * sin(length * .83);
    c.lineTo(px + twist * dy / d, py - .7 - twist * dx / d);
  }
  stroke(c, '#ff9956bf', 1.35);
  const p = Math.floor(108 * rise(t, .07, .88));
  c.beginPath();
  for (let i = p; i <= p + 12; i++) c.lineTo(points[i][0], points[i][1] - 1);
  stroke(c, '#ffd090b0', 1.8);
  light(c, ...points[p + 6], 20, 17, '#ffad4c77');
}

function butterfly(c, t) {
  const u = rise(t, 0, .96);
  c.save();
  c.translate(234 + 348 * u, 784 - 69 * sin(PI * u) + 85 * u + 13 * sin(t * 17));
  c.rotate(.48 + .48 * sin(8 * t));
  c.scale(.44 + .56 * sin(PI * u), .81);
  // Two overlapping palms, with separated fingers at the wing tips.
  c.beginPath();
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side * (.71 + .28 * cos(27 * t + side * .21)), 1);
    c.moveTo(-4, -12);
    c.bezierCurveTo(12, -19, 24, -26, 59, -61);
    c.bezierCurveTo(71, -72, 79, -60, 69, -48);
    c.lineTo(53, -32);
    c.bezierCurveTo(93, -64, 101, -45, 86, -34);
    c.lineTo(62, -15);
    c.bezierCurveTo(101, -36, 101, -16, 85, -10);
    c.lineTo(61, 1);
    c.bezierCurveTo(95, -3, 85, 13, 68, 14);
    c.bezierCurveTo(53, 15, 55, 46, 32, 42);
    c.quadraticCurveTo(6, 38, -4, 10);
    c.closePath();
    c.restore();
  }
  c.moveTo(8, 0);
  c.ellipse(0, 0, 8, 17, 0, 0, 2 * PI);
  c.fillStyle = '#1a0c10a6';
  c.fill();
  stroke(c, '#29131133', 5);
  c.restore();
}

function types(c, t, choice) {
  const u = rise(t, .02, .75);
  light(c, 237 + 206 * u, 771 + 95 * u, 176, 43, '#ffe091ad', .43);
  light(c, 237, 773, 32 + 28 * sin(PI * t), 26, '#fff9c3e0');
  if (choice === 0) return butterfly(c, t);
  if (choice === 1) {
    c.save();
    c.translate(478, 762);
    c.rotate(-.11);
    c.globalAlpha *= rise(t, 0, .34);
    c.fillStyle = '#34233988';
    c.beginPath();
    c.moveTo(-168, 298);
    c.bezierCurveTo(-45, 95, -83, -10, 0, -10);
    c.bezierCurveTo(85, -10, 37, 127, 95, 295);
    c.fill();
    for (const side of [-1, 1]) {
      const s = rise(t, side < 0 ? .24 : .51, side < 0 ? .51 : .79);
      c.beginPath();
      c.moveTo(9 * side, -9);
      c.lineTo((9 + 27 * Math.min(1, 2 * s)) * side, -9 - 25 * Math.min(1, 2 * s));
      if (s > .5) c.lineTo((36 + 10 * (2 * s - 1)) * side, -34 + 43 * (2 * s - 1));
      stroke(c, '#392626dd', 3.4);
    }
    c.restore();
    return;
  }
  // Dust becomes visible only where the winter sun reaches the type case.
  for (let i = 0; i < 31; i++) {
    const x = 257 + 154 * sin(i * 29) + 116 * t + 11 * cos(8 * t + i);
    const y = 767 + 75 * cos(i * 48) - t * (39 + i * 3);
    light(c, x, y, 2 + i % 4, 4, '#fff5bada');
  }
}

function slip(c, x, y, angle, lift) {
  light(c, x + 6, y + 6 + lift * .3, 72, 33, '#491e0cd6', angle);
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.beginPath();
  c.moveTo(-48, -18);
  c.quadraticCurveTo(18, -12, 43, -19 - lift);
  c.lineTo(49, 17 - lift);
  c.quadraticCurveTo(10, 23, -43, 17);
  c.closePath();
  const g = c.createLinearGradient(-17, 0, 44, 0);
  g.addColorStop(0, '#f6d098');
  g.addColorStop(.62, '#d5a568');
  g.addColorStop(1, '#fff6cd');
  c.fillStyle = g;
  c.fill();
  stroke(c, '#fff1c6', 1.5);
  c.clip();
  c.fillStyle = '#843b152b';
  for (let j = 0; j < 90; j++) c.fillRect(49 * cos(72 * j), 26 * sin(16 * j) - lift / 3, 2 + j % 4, 1);
  c.restore();
}

function notes(c, t, choice) {
  if (choice === 0) {
    const u = rise(t, .01, .74);
    cord(c, t, s => [
      476 - 57 * s - 126 * u * s ** 2 + 22 * s * sin(8 * s - 8 * t),
      708 + (44 + u * 78) * s + 35 * sin(PI * s) * sin(7 * t + 4 * s)
    ]);
    return;
  }
  if (choice === 1) {
    for (let i = 0; i < 2; i++) {
      const u = rise(t, i * .15, .48 + i * .13);
      const lift = i ? 38 * sin(PI * rise(t, .52, .87)) : 0;
      slip(c, (448 + 100 * i) + u * (88 + i * 4), 561 + u * (157 + 8 * i), (1 - u) * (1.16 - i * 2.52) + u * .09, lift);
    }
    return;
  }
  // Late autumn light travels from the window across the two pieces of paper.
  const u = rise(t, .04, .89);
  light(c, 621 - 247 * u, 489 + 132 * u, 40, 147, '#fff1a8bf', -.36);
  light(c, 659 - 344 * u, 728, 87, 44, '#ffeab1ae', -.11);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side < 0 ? 390 : 513, side < 0 ? 514 : 493);
    c.rotate(side < 0 ? -.23 : .09);
    const h = (13 + 8 * sin(13 * t + side)) * sin(PI * t);
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(42, 2, 72, -h);
    c.lineTo(70, 22);
    c.quadraticCurveTo(44, 3, 0, 0);
    c.fillStyle = '#fff5bfbe';
    c.fill();
    stroke(c, '#fff6d8ce', 1.4);
    c.restore();
  }
}

// August leaves turn from deep olive to gold as their undersides catch the sun.
function leaf(c, x, y, scale, roll) {
  c.save();
  c.translate(x, y);
  c.rotate(roll * .55 + .6 * sin(roll));
  c.scale(scale, scale * (.18 + .82 * Math.abs(cos(roll))));
  const g = c.createLinearGradient(-28, -10, 28, 12);
  g.addColorStop(0, '#504119');
  g.addColorStop(.54, cos(roll) > 0 ? '#928523' : '#dab63a');
  g.addColorStop(1, '#fff5a3');
  c.beginPath();
  c.moveTo(-28, 2);
  c.bezierCurveTo(-20, -23, 7, -12, 32, -4);
  c.bezierCurveTo(9, 3, 1, 26, -28, 2);
  c.fillStyle = g;
  c.fill();
  stroke(c, '#6c531bac', 1.4);
  c.beginPath();
  c.moveTo(-42, 7);
  c.quadraticCurveTo(-10, -5, 30, -4);
  for (let i = -20; i <= 10; i += 8) {
    c.moveTo(i, -1);
    c.lineTo(i + 8, -10);
    c.moveTo(i, -1);
    c.lineTo(i + 9, 9);
  }
  stroke(c, '#fff6a596', 1.2);
  c.restore();
}

function street(c, t, choice) {
  if (choice === 0) {
    // Follow the existing tear track while a patch of sunlight finds the hands.
    const u = rise(t, 0, .77);
    const x = 171 - 14 * u, y = 268 + 81 * u;
    light(c, x, y, 5, 12, '#75422bbc');
    light(c, x - 1, y, 5, 7, '#fff2dcf4');
    light(c, x - 2, y - 3, 2, 3, '#ffffff');
    c.save();
    c.globalCompositeOperation = 'screen';
    c.beginPath();
    c.moveTo(132, 509);
    c.bezierCurveTo(202, 410, 271, 486, 278, 547);
    c.lineTo(308, 621);
    c.lineTo(201, 637);
    c.lineTo(103, 606);
    c.closePath();
    c.clip();
    light(c, 309 - 119 * u, 436 + 91 * u, 94, 154, '#ffe1a586', .62);
    for (let i = 0; i < 3; i++) light(c, 231 - 39 * u + i * 21, 479 + i * 12 + 22 * u, 37, 8, '#fff1bdbe', -.53);
    c.restore();
    return;
  }
  const nearby = choice === 1;
  const u = rise(t, 0, .86);
  const x = 617 + 89 * sin(12 * u) - 29 * u + (nearby ? 0 : 90 * (1 - rise(u, .26, .6)));
  const y = (nearby ? 474 : 63) * (1 - u) + 850 * u + 32 * sin(12 * u);
  if (u > .68) light(c, x, 858, 54, 12, '#441701ba');
  leaf(c, x, y + 25 * u, .71 + .55 * u, 11.65 * u + .41);
  if (nearby) {
    // A passer-by interrupts the light falling through the chair's back.
    c.save();
    c.beginPath();
    c.moveTo(338, 858);
    c.lineTo(559, 799);
    c.lineTo(803, 833);
    c.lineTo(636, 927);
    c.closePath();
    c.clip();
    light(c, 855 - 476 * u, 857, 109, 220, '#391809ba', .58);
    c.restore();
  } else {
    leaf(c, 762 - 321 * t + 67 * sin(15 * t), 406 + 466 * t, .72, 12 * t + 1);
  }
}

function binding(c, t, choice) {
  const sway = sin(t * 19) + .34 * sin(t * 49);
  light(c, 18, 674, 255 + 48 * sway, 283 + 35 * sway, '#ffac46b9');
  light(c, 319 + sway * 8, 647, 131, 271, '#ffbb5663', .35);
  c.beginPath();
  c.moveTo(3, 720);
  c.bezierCurveTo(-3, 690, 3, 668, 9 + sway * 11, 622 - 14 * sway);
  c.bezierCurveTo(12, 649, 38 + sway * 4, 694, 14, 720);
  c.fillStyle = '#fffbbcec';
  c.fill();
  const u = rise(t, .01, .87);
  if (choice === 1) {
    // Warm translucent paper reveals fingertips supporting the back of the book.
    c.save();
    c.beginPath();
    c.moveTo(366, 491);
    c.lineTo(627, 493);
    c.lineTo(519, 729);
    c.lineTo(253, 845);
    c.closePath();
    c.clip();
    light(c, 454, 737 - u * 115, 202, 218, '#ffd78ac3');
    c.globalAlpha *= .64;
    for (let i = 0; i < 4; i++) {
      const x = 348 + i * 35 + u * 24, y = 773 - 121 * u + 10 * (i - 1) ** 2;
      light(c, x, y, 28, 107, '#6c3216cb', .25 + .12 * i);
      light(c, x - 7, y + 27, 26, 77, '#71341cc3', .25 + .12 * i);
    }
    light(c, 376, 819 - 82 * u, 126, 102, '#763413c9');
    c.restore();
    return;
  }
  const loop = choice === 0;
  const radius = loop ? 49 : 28 * (1 - u);
  cord(c, t, s => {
    if (s < .56) {
      const p = s / .56;
      return [351 + (83 + 54 * u) * p, 548 + (29 + 39 * u) * p + (33 - u * 18) * sin(PI * p)];
    }
    const q = (s - .56) / .44;
    const a = q * (loop ? 2.26 : 1.94) * PI;
    const tail = q * q * (2 - q);
    const bend = loop ? 0 : 106 * u * q * (1 - q) ** 2;
    return [434 + 54 * u + radius * sin(a) + 8 * q * sin(t * 9) + bend - (loop ? 22 : 116 * u) * tail,
      577 + 39 * u + radius * (1 - cos(a)) + (loop ? 18 : 146 * u) * tail + 7 * q * sin(t * 8)];
  });
}

export function drawThread(c, id, t, choice) {
  c.lineCap = c.lineJoin = 'round';
  if (id === 'language-meaning') types(c, t, choice);
  if (id === 'language-permission') notes(c, t, choice);
  if (id === 'freedom-wait') street(c, t, choice);
  if (id === 'freedom-thread') binding(c, t, choice);
}
