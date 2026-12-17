// Motifs registered to the full 800 × 1000 paintings. No per-frame state:
// a paused scene, a seek, and a replay all show exactly the same brushwork.
const { sin, cos, PI, pow } = Math;
const turn = 2 * PI;
const ramp = (s, e, t) => Math.min(1, Math.max(0, (t - s) / (e - s)));
const ease = u => u * u * (3 - 2 * u);

function oval(c, x, y, w, h, color, a = 0) {
  c.beginPath();
  c.ellipse(x, y, w, h, a, 0, turn);
  c.fillStyle = color;
  c.fill();
}

function line(c, width, color) {
  c.lineWidth = width;
  c.strokeStyle = color;
  c.stroke();
}

function wash(c, x, y, w, h, color, a = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(w, h);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + '00');
  oval(c, 0, 0, 1, 1, g);
  c.restore();
}

// Hanji caught between a fixed crease and a curled, sunlit edge.
function curl(c, x, y, angle, size, lift) {
  if (lift < .01) return;
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size, size);
  const h = 78 * lift;
  wash(c, 0, -h * .38, 124, 32 + h * .62, '#32160bd0');
  c.beginPath();
  c.moveTo(-106, 0);
  c.bezierCurveTo(-58, -h * .27, -37, -h * .55, -14, -h);
  c.quadraticCurveTo(47, -h * .84, 106, 0);
  c.bezierCurveTo(57, -h * .15, -54, -h * .18, -106, 0);
  const paper = c.createLinearGradient(0, 0, 0, -h);
  paper.addColorStop(0, '#a37148');
  paper.addColorStop(.33, '#f2c790');
  paper.addColorStop(.69, '#ffebbe');
  paper.addColorStop(1, '#fffae1');
  c.fillStyle = paper;
  c.fill();
  line(c, 1.6, '#fff2cfdd');
  c.clip();
  for (let i = 0; i < 95; i++) {
    oval(c, 95 * sin(i * 32), -h * (i % 19) / 19, 1 + (i % 4), .65, '#61382331', -.6);
  }
  c.restore();
}

function maple(c, t) {
  const u = ramp(0, .86, t);
  const x = 257 + 128 * ease(ramp(0, .22, u)) + (30 + 89 * ease(ramp(.48, .74, u))) * sin(13 * u);
  const y = 85 + 651 * u + 26 * sin(13 * u);
  const s = .37 + .8 * u;
  const roll = 16 * u * (1.65 - .65 * u);
  if (u > .78) wash(c, x + 25 * (1 - u), 746, 65, 17, '#33120680', -.24);
  c.save();
  c.translate(x, y);
  c.rotate(roll * .53 + .71 * sin(roll));
  c.scale(s, s * (.19 + .81 * Math.abs(cos(roll))));
  c.beginPath();
  c.moveTo(0, 3);
  c.quadraticCurveTo(-7, 21, -3, 43);
  line(c, 2, '#853414');
  // The five serrated lobes roll through the backlight at different angles.
  for (let i = -2; i <= 2; i++) {
    c.save();
    c.rotate(i * .91);
    const h = 54 - 11 * Math.abs(i);
    c.scale(h / 50, h / 50);
    const g = c.createLinearGradient(-11, 0, 12, -43);
    g.addColorStop(0, '#802615');
    g.addColorStop(.48, cos(roll + i) > 0 ? '#cc3715' : '#f56913');
    g.addColorStop(1, '#ffc34b');
    c.beginPath();
    c.moveTo(0, 2);
    for (const [a, b] of [[-14,-16],[-10,-16],[-14,-28],[-9,-24],[-8,-37],[-5,-33],[0,-51],[5,-32],[9,-36],[8,-23],[14,-27],[10,-15],[14,-17]]) c.lineTo(a, b);
    c.closePath();
    c.fillStyle = g;
    c.fill();
    line(c, 1, '#6b1a1390');
    c.beginPath();
    c.moveTo(0, 2);
    c.lineTo(0, -47);
    for (let j = 0; j < 3; j++) {
      c.moveTo(-11 + 2 * j, -15 - 8 * j);
      c.lineTo(0, -6 - 8 * j);
      c.lineTo(11 - 2 * j, -15 - 8 * j);
    }
    line(c, .95, '#ffcf68ce');
    c.restore();
  }
  c.restore();
}

function thumb(c, x, y, angle, t) {
  if (t <= 0) return;
  const press = ease(ramp(0, .17, t));
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(press, press);
  wash(c, 4, 2, 67, 48, '#321405' + (t < .22 ? '9a' : '34'));
  oval(c, 0, 0, 16, 22, '#251a17af');
  for (let i = 0; i < 9; i++) {
    c.beginPath();
    c.ellipse(0, 2, 2 + i * 2.2, 3 + i * 2.7, 0, .84, 6.7 + sin(i) * .4);
    line(c, 1.9, '#211a19d5');
  }
  c.beginPath();
  c.moveTo(14, 5);
  c.quadraticCurveTo(19, 31, -10, 36);
  c.quadraticCurveTo(7, 25, 2, 15);
  c.fillStyle = '#251913cf';
  c.fill();
  for (let i = 1; i < 25; i++) oval(c, 20 * cos(i * 4), 25 * sin(i * 4), i % 3, .9, '#38221977');
  c.restore();
}

// Curves carry a contact shadow, a dyed cotton core and a fine bright twist.
function thread(c, path, end) {
  c.save();
  c.lineCap = 'round';
  c.beginPath();
  for (let i = 0; i <= 90; i++) c.lineTo(...path(i * end / 90));
  line(c, 7, '#38150661');
  line(c, 4.7, '#9b130d');
  c.setLineDash([4, 3]);
  line(c, 1.8, '#ff8960');
  c.restore();
}

function newspaper(c, t, choice) {
  if (choice == null) {
    curl(c, 501, 825, -.69, 1.07, (.65 + .32 * sin(17 * t)) * (1 - ease(ramp(.58, .87, t))));
    maple(c, t);
  } else if (choice === 0) {
    curl(c, 501, 825, -.69, 1.07, 1 - ease(ramp(.03, .28, t)));
    thumb(c, 466, 804, -.64, t - .12);
    thumb(c, 260, 694, .85, t - .42);
  } else {
    const f = ease(ramp(0, .8, t));
    thread(c, u => [663 - 389 * u + 56 * sin(turn * u) * sin(PI * u),
      865 - 96 * u - 122 * sin(PI * u) + 53 * sin(turn * u) - 38 * sin(PI * u) * sin(t * 11) * (1 - f)], f);
    wash(c, 680, 797, 57, 17, '#ffdaa3ae');
  }
}

function blossom(c, x, y, radius, phase, red) {
  c.save();
  c.translate(x, y);
  c.rotate(.24 * phase);
  c.scale(radius / 23, radius / 23);
  for (let i = 0; i < 5; i++) {
    c.rotate(turn / 5);
    oval(c, 0, -13, 7, 13, '#491e1580');
    for (let j = -3; j <= 3; j++) {
      oval(c, j * 1.8, -12, 1.65, 11 - j*j * .46, red ?
        ['#a42b1d', '#cb4732', '#ea7052'][Math.abs(j) % 3] :
        ['#e8b87b', '#ffedc4', '#fff7d8'][Math.abs(j) % 3], j * .11);
    }
  }
  oval(c, 0, 0, 5, 5, '#882b16');
  for (let i = 0; i < 5; i++) oval(c, 4 * cos(turn*i/5), 4 * sin(turn*i/5), 2, 2, '#ffbd38');
  c.restore();
}

function notebook(c, t, choice) {
  if (choice == null) {
    // August leaves dappling the open notebook as the breeze subsides.
    c.save();
    c.beginPath();
    c.moveTo(252, 740);
    c.lineTo(335, 686);
    c.lineTo(650, 667);
    c.lineTo(704, 788);
    c.lineTo(344, 857);
    c.clip();
    for (let i = 0; i < 12; i++) {
      const phase = 8 * t + i * .4;
      wash(c, 315 + 33*i + 48*sin(phase), 755 + 56*cos(i*5) + 23*sin(phase), 97, 31, '#62370b70', .51 + .36*sin(phase));
    }
    wash(c, 435 + 120 * sin(7*t), 702, 182, 48, '#fff0afa0', .45);
    c.restore();
    wash(c, 468, 705, 42, 22, '#fff9ccbc');
  } else if (choice === 0) {
    // Count the embroidered blossoms on the pillow, one for each finger.
    [[125,725],[173,706],[213,685],[268,685],[282,667]].forEach(([x,y], i) => {
      const u = ramp(.03 + i*.13, .38 + i*.13, t);
      const h = sin(PI * u);
      if (!u) return;
      wash(c, x, y, 60, 34, '#ffc36b9d');
      blossom(c, x, y - 14*h, 13 * ease(ramp(0,.45,u)) + 12*h, h, true);
    });
  } else {
    // Two pencil strokes end at the exact tip of the painted pencil.
    const f = ease(ramp(0, .59, t));
    for (let j = 0; j < 2; j++) {
      const progress = j ? ease(ramp(.54,.83,t)) : f;
      c.beginPath();
      for (let i = 0; i <= 32; i++) {
        const u = progress * i / 32;
        c.lineTo(347 + 120*u + 9*j, 733 - 27*u + 9*j + sin(i*11)*.5);
      }
      line(c, j ? 2.5 : 4, '#a11c0fd4');
    }
    wash(c, 347 + 120*f, 733 - 27*f, 37, 19, '#ffe6a9dd');
    wash(c, 483 + 50*f, 677 - 92*f, 33, 8, '#ffffd7da', -1.07);
  }
}

function drip(c, x, y, length, u) {
  const fall = ramp(.28, .68, u);
  if (u < .68) {
    const p = y + length * fall * fall;
    const r = 2 + 5 * ramp(0, .28, u);
    oval(c, x + 1, p + 3, r, r * 1.55, '#301e1a80');
    oval(c, x, p, r, r * 1.55, '#cfe8eff0');
    oval(c, x + 1, p - 1, r*.77, r, '#4a5b6cb0');
    oval(c, x - 2, p - 3, r*.32, r*.54, '#fffce0');
  } else {
    const v = ramp(.68, 1, u);
    c.save();
    c.globalAlpha *= 1 - v;
    c.beginPath();
    c.ellipse(x, y + length, 3 + 47*v, 2 + 10*v, .14, 0, turn);
    line(c, 2.7, '#ffeace');
    for (let i = -3; i <= 3; i++) {
      oval(c, x + i*14*v, y + length - (24 + 9*sin(3*i))*4*v*(1-v), 1.9, 3.3, '#fffde3', .13*i);
    }
    c.restore();
  }
}

function printshop(c, t, choice) {
  if (choice == null) {
    drip(c, 140, 736, 143, (t*4) % 1);
    drip(c, 112, 780, 92, (t*4 + .32) % 1);
    drip(c, 423, 850, 98, (t*3 + .5) % 1);
    drip(c, 464, 841, 93, (t*2 + .24) % 1);
    wash(c, 454, 788, 125, 27, '#f1faff8c', -.43);
  } else if (choice === 0) {
    // Indigo diffuses along the fibres more quickly than across them.
    const f = ease(ramp(0,.85,t));
    for (let i = 0; i < 43; i++) {
      const v = i / 43;
      const r = ease(ramp(v * .55, .27 + v * .55, t));
      if (!r) continue;
      const x = 445 - 106*v + 21*sin(i*2.8);
      const y = 794 - 60*v + 21*cos(i*9);
      wash(c, x, y, r*(24 + 22*sin(i)), r*29, '#123c6b62', -.5);
      oval(c, x, y, r*(17+11*cos(i)), r*16, '#38678225', -.4);
      for (let n = 1; n <= 4; n++) oval(c, x + 32*r*cos(i*n), y + 24*r*sin(i*n), 4*r, 2*r, '#1139644d', -.56);
    }
    wash(c, 468-105*f, 776-64*f, 82, 30, '#fffded78', -.47);
  } else {
    // Two groups passing the narrow door gap, the second returning closer.
    const pulse = sin(PI*ramp(.02,.44,t)) + sin(PI*ramp(.52,.99,t));
    wash(c, 689, 415, 74, 314, '#ffc563b5');
    c.save();
    c.globalAlpha *= pulse;
    wash(c, 671, 420, 97, 334, '#2e170edf');
    wash(c, 690, 383, 21, 360, '#1d0e0bfa');
    wash(c, 682, 662, 161, 45, '#2c150fdf', -.54);
    c.restore();
    wash(c, 670 - 240 * pulse, 676 + 74*pulse, 190, 41, '#fff5b5cd', -.28);
    for (let i = 0; i < 15; i++) {
      const x = 620 + 67*cos(i*8) - 119*t;
      const y = 360 + 17*i + 25*sin(9*t + i);
      oval(c, x, y, 4.8, 1.4, '#fff3cead', -.6 + sin(i + 12*t));
    }
  }
}

function shoe(c, t, choice) {
  if (choice === 1) {
    curl(c, 553, 817, -.09, .66, 1 - ease(ramp(.05,.37,t)));
    // A child traces the player's hand on the lower margin.
    c.save();
    c.translate(400, 915);
    c.scale(.81, .68);
    c.rotate(-.29);
    c.beginPath();
    c.moveTo(-39, 118);
    c.bezierCurveTo(-45, 63, -77, 42, -91, 0);
    c.bezierCurveTo(-98,-21,-80,-23,-51,16);
    c.quadraticCurveTo(-45,19,-48,-6);
    for (let j = 0; j < 4; j++) {
      const x = -48 + 27*j;
      const top = [-81,-101,-86,-55][j];
      c.bezierCurveTo(x,-16, x-6,top,x+7,top);
      c.bezierCurveTo(x+25,top,x+20,-43,x+24,-10);
      c.lineTo(x+27,-8);
    }
    c.bezierCurveTo(68,29,35,64,39,118);
    c.setLineDash([1050*ease(ramp(.12,.97,t)), 1300]);
    line(c, 4, '#972112d7');
    c.restore();
  } else {
    const beat = choice === 0 ? 2 : 3;
    const tug = pow(.5 - .5*cos(beat*turn*t), 1.4);
    thread(c, u => [550+37*u - 92*tug*sin(PI*u), 525 - 51*u - 36*tug*sin(turn*u)], 1);
    wash(c, 552 + 33*tug, 521 - 46*tug, 27, 9, '#ffe4addf', -.92);
    if (choice === 0) {
      wash(c, 377, 575, 62, 30, '#511910c5');
      blossom(c, 377, 571 - 18*tug, 21 + 11*tug, 2*tug, false);
      blossom(c, 526, 558 - 5*tug, 17 + 4*tug, -tug, false);
    } else {
      // Petals from the plum branch pass to the left of Eunseo's cheek.
      for (let i=0; i<3; i++) {
        const u = ramp(i*.13, .78 + i*.11, t);
        const x = 72 + 56*sin(u*13 + i) + 247*ease(ramp(.59,1,u));
        const y = 107 + 737*u + 24*sin(u*13 + i);
        const a = 8*u + i;
        oval(c, x, y, 15, 7 + 4*cos(a*2), '#ac6747ad', a);
        oval(c, x-1, y-2, 14, 6 + 4*cos(a*2), '#ffebce', a);
        oval(c, x+5*cos(a), y-2+5*sin(a), 7, 3, '#f3bd9b', a);
      }
    }
  }
}

export function drawPaper(ctx, id, t, choice) {
  switch (id) {
    case 'treaty-rumor': newspaper(ctx, t, choice); break;
    case 'annex-dates': notebook(ctx, t, choice); break;
    case 'march-door': printshop(ctx, t, choice); break;
    case 'march-name': shoe(ctx, t, choice); break;
  }
}
