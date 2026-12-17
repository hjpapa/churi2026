// Stage coordinates are those of the 800 × 1000 story plates.
const { sin, cos, PI } = Math;
const clamp = v => Math.min(1, Math.max(0, v));
const smooth = v => (v = clamp(v), v * v * (3 - 2 * v));

function oval(c, x, y, rx, ry, paint, tilt = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, tilt, 0, 2 * PI);
  c.fillStyle = paint;
  c.fill();
}

function wash(c, x, y, rx, ry, color) {
  c.save();
  c.translate(x, y);
  c.scale(rx, ry);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, color);
  g.addColorStop(1, 'transparent');
  oval(c, 0, 0, 1, 1, g);
  c.restore();
}

function stroke(c, paint, width) {
  c.strokeStyle = paint;
  c.lineWidth = width;
  c.stroke();
}

function seed(c) {
  const g = c.createLinearGradient(-8, -19, 8, 20);
  g.addColorStop(0, '#fff7d6');
  g.addColorStop(.45, '#ebca8e');
  g.addColorStop(.85, '#d69a58');
  g.addColorStop(1, '#7f4323');
  c.beginPath();
  c.moveTo(41, 0);
  c.bezierCurveTo(30, -17, -19, -30, -35, -9);
  c.bezierCurveTo(-49, 12, -10, 27, 18, 12);
  c.quadraticCurveTo(28, 6, 41, 0);
  c.fillStyle = g;
  c.fill();
  stroke(c, '#774624', 1.5);
  c.scale(.81, .73);
  c.fillStyle = '#ffe5b1';
  c.fill();
  stroke(c, '#b88751', 2);
  c.beginPath();
  c.moveTo(-33, -4);
  c.quadraticCurveTo(-19, -20, 17, -9);
  stroke(c, '#fff9dd', 3);
  c.beginPath();
  c.moveTo(-14, 3);
  c.quadraticCurveTo(10, 5, 36, 0);
  stroke(c, '#dfb572', 1.4);
}

// Each hop loses height and time. Keep the contact shadow on the paper.
function spill(c, t, earth) {
  const landings = [[434, 815, -.39], [348, 865, -2.68], [497, 894, .38]];
  const count = earth ? 9 : 3;
  for (let i = 0; i < count; i++) {
    const u = clamp((t - i * (earth ? .035 : .15)) / .58);
    if (!u) continue;
    const [endX, endY, angle] = earth
      ? [322 + 85 * sin(i * 8.2), 814 + 30 * cos(i * 5.1), 0] : landings[i];
    const s = earth ? (i ? .08 + .05 * sin(i) : .36) : 1;
    const roll = 1 - (1 - u) ** 2;
    const x = endX + (295 + 14 * i - endX) * (1 - roll);
    const y = endY + (773 - endY) * (1 - roll);
    const arc = u < .56 ? 1 - (u / .56) ** 2
      : u < .85 ? .24 * sin(PI * (u - .56) / .29) : .055 * sin(PI * (u - .85) / .15);
    const h = arc * (earth ? 60 : 74) * (1 + .1 * i);
    c.save();
    c.globalAlpha *= smooth(u * 6);
    wash(c, x + 8 + h * .21, y + 6, 52 * s, (22 + h * .17) * s, '#522610b8');
    c.translate(x, y - h);
    c.rotate(angle + (i % 2 ? 1 : -1) * 5.5 * (1 - roll));
    c.scale(s, s * (.23 + .77 * Math.abs(cos(PI * 2 * roll))));
    if (!earth) seed(c);
    else {
      oval(c, 0, 0, 32, 28, '#663519');
      oval(c, -12, -7, 22, 21, '#91522a');
      oval(c, -16, -17, 13, 8, '#c18748', -.45);
      oval(c, 19, 16, 17, 13, '#442413');
    }
    c.restore();
  }
}

function leaf(c, x, y, tilt, size) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.scale(size, size);
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(5, -28, 37, -30, 65, -11);
  c.bezierCurveTo(39, 12, 13, 16, 0, 0);
  c.fillStyle = '#889039';
  c.fill();
  stroke(c, '#505420', 1.8);
  c.bezierCurveTo(22, -9, 38, -13, 65, -11);
  c.fillStyle = '#c4bb53';
  c.fill();
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(30, -12, 60, -11);
  stroke(c, '#ffe796', 2.4);
  c.restore();
}

function sprout(c, t) {
  const grow = smooth(t / .68);
  const open = smooth((t - .26) / .46);
  const x = 422 - 20 * grow + 6 * sin(9 * t);
  const y = 821 - 146 * grow;
  wash(c, 421, 822, 108, 33, '#ffdf85bf');
  c.beginPath();
  c.moveTo(422, 821);
  c.bezierCurveTo(422 - 36 * grow, 821 - 53 * grow, x + 29 * grow, y + 36 * grow, x, y);
  stroke(c, '#576220', 9);
  stroke(c, '#dfce63', 3);
  leaf(c, x, y, -1.33 + .98 * open, open * 1.22);
  leaf(c, x, y, -1.52 - 1.02 * open, open);
}

function pumpkin(c, t, choice) {
  if (choice === 1) {
    // The reflected strip of light runs along the rows of raised metal.
    const slots = [[576, 858], [604, 858], [630, 859], [682, 861], [711, 862], [740, 864]];
    slots.forEach(([x, y], i) => {
      const u = clamp((t - i * .095) / .33);
      if (!u || u === 1) return;
      c.save();
      c.globalAlpha *= sin(PI * u);
      c.translate(x, y);
      c.transform(1, .06, -.47, .84, 0, -u * 8);
      wash(c, 0, 0, 47, 58, '#ffda78b8');
      c.fillStyle = '#ffe9b180';
      c.fillRect(-10, -19, 19, 34);
      c.beginPath();
      c.moveTo(-10, 13);
      c.lineTo(-10, -19);
      c.lineTo(9, -19);
      stroke(c, '#ffffd9', 4);
      c.restore();
    });
    wash(c, 657, 860, 36, 42, 'rgba(255,211,110,' + smooth((t - .5) * 4) + ')');
    return;
  }
  const entry = choice == null;
  const u = entry ? t : clamp((t < .41 ? t : t - .41) / .41);
  const bump = sin(u * PI);
  const bounce = entry ? 0 : bump * (1 - u) * 59;
  if (entry) {
    // A shaft of window light catches the pumpkin ribs in succession.
    for (let i = 0; i < 4; i++) {
      c.save();
      c.globalAlpha *= sin(PI * clamp((u - .13 * i) / .54)) * .73;
      c.beginPath();
      c.moveTo(432 + i * 12, 525);
      c.bezierCurveTo(351 + i * 70, 519, 258 + i * 96, 663, 340 + i * 60, 750);
      stroke(c, '#ffdd784a', 29);
      stroke(c, '#fff0a4ba', 6);
      c.restore();
    }
  } else {
    c.save();
    c.globalAlpha *= bump;
    wash(c, 452, 633, 117, 106, '#fff09dac');
    for (const side of [-1, 1]) {
      c.beginPath();
      const a = side === 1 ? 0 : PI;
      c.ellipse(452, 633, 31 + u * 157, 28 + u * 118, -.1, a - .68, a + .68);
      stroke(c, '#74371259', 12);
      stroke(c, '#ffebae', 6 - 4 * u);
    }
    c.restore();
  }
  wash(c, 412, 531, 55, 17, '#47270687');
  leaf(c, 453, 513 - bounce, 2.93 + .29 * sin(10 * t) + bounce * .021, 1.23);
}

function newspaper(c, t, choice) {
  if (choice === 1) {
    for (let i = 0; i < 11; i++) {
      const u = clamp((t - i * .073) / .34);
      if (!u || u === 1) continue;
      const side = i % 2 ? 1 : -1;
      const a = .33 + i * .266;
      c.save();
      c.globalAlpha *= .91 * smooth(u * 5) * smooth((1 - u) * 2.1);
      c.translate(427 - 258 * cos(a), 664 + 207 * sin(a));
      c.rotate(Math.atan2(207 * cos(a), 258 * sin(a)));
      c.translate(0, 14 * side);
      c.rotate(-.11 * side);
      const ink = '#432219';
      oval(c, -12, 0, 7, 7, ink);
      oval(c, 8, 0, 13, 9, ink, .18 * side);
      oval(c, 13, 2, 4, 1, '#ebc994b0');
      c.restore();
    }
    return;
  }
  const entry = choice == null;
  const u = entry ? smooth(t) : 1 - smooth(t);
  c.translate(429, 699);
  c.save();
  c.beginPath();
  c.arc(0, 0, 137, 0, PI * 2);
  c.clip();
  // Keep the reflected window close to the rim, clear of the newsprint portrait.
  c.rotate(entry ? -1.06 + 1.38 * u : .33 + 1.92 * u);
  c.translate(0, -108);
  const shine = c.createLinearGradient(-70, 0, 75, 0);
  shine.addColorStop(0, 'transparent');
  shine.addColorStop(.42, '#fff2c87d');
  shine.addColorStop(.65, '#fffdf166');
  shine.addColorStop(1, 'transparent');
  c.fillStyle = shine;
  c.fillRect(-72, -54, 145, 79);
  c.fillStyle = '#fffff340';
  for (const y of [-27, 1]) {
    c.fillRect(-18, y, 19, 24);
    c.fillRect(6, y, 37, 24);
  }
  c.restore();
  const a = 2.4 + u * 3.68;
  for (const angle of [a, a + PI]) {
    const x = 147 * cos(angle), y = 147 * sin(angle);
    wash(c, x, y, 54, 54, '#ffdf8aea');
    c.beginPath();
    c.arc(0, 0, 147, angle - .23, angle + .23);
    stroke(c, '#ffda84ad', 10);
    stroke(c, '#fff9df', 3);
    oval(c, x, y, 4, 10, '#fffeee', angle);
  }
}

function butterfly(c, t) {
  const u = smooth(t);
  const x = 238 + 259 * u + sin(t * 14) * 26;
  const y = 750 - 168 * u - 65 * sin(PI * u) + 13 * sin(t * 17);
  const fold = .15 + .85 * (.5 + .5 * cos(t * PI * 12));
  const size = .43 + .62 * smooth(t * 3);
  wash(c, x + 14 * u, y + 54 * u + 10, 70 * size, 25 * size, '#612c2363');
  c.translate(x, y);
  c.rotate(.38 + .36 * sin(11 * t));
  c.scale(size, size);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side * fold, 1);
    c.beginPath();
    c.moveTo(0, 6);
    c.bezierCurveTo(3, -14, 54, -48, 62, -42);
    c.quadraticCurveTo(67, -8, 30, 3);
    c.bezierCurveTo(66, 13, 18, 54, 8, 22);
    c.closePath();
    c.fillStyle = '#a73925';
    c.fill();
    stroke(c, '#59291f', 4);
    oval(c, 33, -17, 28, 10, '#f1a14b', -.6);
    oval(c, 24, 14, 13, 10, '#e57333', -.55);
    oval(c, 48, -18, 4, 6, '#ffe3a1', .6);
    oval(c, 23, 18, 4, 4, '#672f2d');
    c.restore();
    c.beginPath();
    c.moveTo(0, -7);
    c.quadraticCurveTo(4 * side, -23, 13 * side, -23);
    stroke(c, '#40231b', 2);
  }
  oval(c, 0, 4, 4, 19, '#40241b');
}

function map(c, t, choice) {
  if (choice === 0) return butterfly(c, t);
  const entry = choice == null;
  const u = smooth(t / .89);
  const path = () => {
    c.beginPath();
    if (entry) {
      c.moveTo(238, 750);
      c.bezierCurveTo(387, 789, 404, 672, 503, 687);
      c.quadraticCurveTo(537, 691, 574, 673);
    } else {
      c.moveTo(574, 673);
      c.bezierCurveTo(664, 716, 552, 797, 492, 771);
      c.bezierCurveTo(436, 744, 540, 725, 492, 789);
      c.bezierCurveTo(436, 866, 387, 755, 307, 846);
    }
  };
  const length = entry ? 365 : 532;
  c.setLineDash([Math.max(.1, length * u), 1000]);
  c.save();
  c.translate(4, 6);
  path();
  stroke(c, '#6a2f1757', 9);
  c.restore();
  path();
  stroke(c, '#6d211d', 8);
  stroke(c, entry ? '#f79034' : '#c32e22', 6);
  stroke(c, '#ffd389', 1.7);
  if (entry) {
    c.setLineDash([23, 1000]);
    c.lineDashOffset = -length * u + 23;
    stroke(c, '#ffcd6e64', 23);
    stroke(c, '#fff2bb', 5);
    wash(c, 238, 750, 79, 79, 'rgba(255,177,55,' + .8 * (1 - u) + ')');
  }
  wash(c, 574, 673, 68, 68, 'rgba(255,219,125,' + .76 * (entry ? u : 1 - u) + ')');
}

export function drawTraces(ctx, id, t, choice) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  switch (id) {
    case 'village': return choice === 1 ? sprout(ctx, t) : spill(ctx, t, choice === 0);
    case 'spelling': return pumpkin(ctx, t, choice);
    case 'runner': return newspaper(ctx, t, choice);
    case 'chongqing': return map(ctx, t, choice);
  }
}
