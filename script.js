const canvas = document.getElementById('card');
const c = canvas.getContext('2d');
const $ = id => document.getElementById(id);
const W = 900, H = 1400, TAU = Math.PI * 2;
const MOON = { x: 200, y: 215 }, TREE = { x: 525, top: 405, base: 1180 };

const templates = {
  night:  { sky: '#1b3f9c', tree: '#0f6b45', bauble: '#d7192d' },
  aurora: { sky: '#0c5566', tree: '#14603a', bauble: '#e2417a' },
  berry:  { sky: '#4a1f6b', tree: '#1d5c3f', bauble: '#ff3b3b' },
  frost:  { sky: '#41649a', tree: '#2f7a6d', bauble: '#3c7bff' }
};

// Seeded random: the painting stays the same while you type.
let seed = 1;
const rnd = (a = 0, b = 1) => {
  seed = (seed * 16807) % 2147483647;
  return a + (seed / 2147483647) * (b - a);
};
const pick = list => list[Math.floor(rnd(0, list.length))];

// Lighten (amt > 0) or darken (amt < 0) a hex colour.
function shade(hex, amt, alpha = 1) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [16, 8, 0].map(s => {
    const v = (n >> s) & 255;
    return Math.round(amt > 0 ? v + (255 - v) * amt : v * (1 + amt));
  });
  return `rgba(${r},${g},${b},${alpha})`;
}

function dot(x, y, r, color) {
  c.fillStyle = color;
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
}

function glow(x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255,230,150,0)');
  dot(x, y, r, g);
}

// One brush stroke.
function stroke(x1, y1, cx, cy, x2, y2, width, color) {
  c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(cx, cy, x2, y2); c.stroke();
}

function star(x, y, r, color, points = 5) {
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = -Math.PI / 2 + i * Math.PI / points;
    const d = i % 2 ? r * 0.42 : r;
    c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  c.closePath(); c.fill();
}

function sky(base) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, shade(base, -0.72));
  g.addColorStop(0.5, shade(base, -0.2));
  g.addColorStop(0.85, shade(base, 0.35));
  c.fillStyle = g; c.fillRect(0, 0, W, H);

  // Swirling galaxy strokes around several centres
  const swirls = [[MOON.x, MOON.y, 360], [690, 260, 300], [220, 720, 300], [700, 800, 330]];
  for (const [sx, sy, size] of swirls) {
    for (let i = 0; i < 420; i++) {
      const r = rnd(30, size), a = rnd(0, TAU), len = rnd(0.15, 0.5);
      const p = t => [sx + Math.cos(a + t) * (r + t * 25), sy + Math.sin(a + t) * (r + t * 25) * 0.7];
      stroke(...p(0), ...p(len / 2), ...p(len), rnd(3, 11), shade(base, rnd(-0.45, 0.5), rnd(0.15, 0.45)));
    }
  }
}

function moon() {
  glow(MOON.x, MOON.y, 230, 'rgba(255,235,160,0.75)');
  dot(MOON.x, MOON.y, 92, '#ffedaa');
  c.save();
  c.beginPath(); c.arc(MOON.x, MOON.y, 92, 0, TAU); c.clip();
  for (let i = 0; i < 260; i++) {
    const x = MOON.x + rnd(-90, 90), y = MOON.y + rnd(-90, 90);
    stroke(x, y, x + 9, y - 7, x + 20, y, rnd(4, 12), pick(['#fff6cc88', '#f3d67a66', '#fffbe577']));
  }
  c.restore();
}

function starField() {
  for (let i = 0; i < 650; i++)
    dot(rnd(0, W), rnd(0, 950), rnd(0.5, 2), pick(['#ffffffcc', '#ffe28acc', '#cfdcffaa']));
  for (let i = 0; i < 38; i++) {
    const x = rnd(0, W), y = rnd(0, 800), r = rnd(5, 11);
    glow(x, y, r * 2, 'rgba(255,240,190,0.45)');
    star(x, y, r, pick(['#fff', '#ffe28a', '#dfe6f5']), 4);
  }
}

// S-shaped sparkle path from the moon to the tree topper, plus two halo rings
function starTrail() {
  const P = [[MOON.x + 70, MOON.y + 90], [800, 330], [-40, 620], [TREE.x - 70, TREE.top + 40]];
  const at = (t, k) => {
    const u = 1 - t;
    return u * u * u * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t * t * t * P[3][k];
  };
  for (let i = 0; i < 620; i++) {
    const t = rnd(), spread = rnd(-1, 1) * (8 + 30 * Math.sin(t * Math.PI));
    const x = at(t, 0) + spread * 0.5, y = at(t, 1) + spread;
    dot(x, y, rnd(0.6, 2.8), pick(['#fff', '#ffdf7e', '#fff3bd']));
    if (i % 22 === 0) { glow(x, y, 18, 'rgba(255,225,130,0.6)'); star(x, y, rnd(6, 13), '#fff1b0'); }
  }
  for (const [x, y, r] of [[MOON.x, MOON.y, 135], [TREE.x, TREE.top, 92]])
    for (let i = 0; i < 170; i++) {
      const a = rnd(0, TAU), d = r + rnd(-10, 10);
      dot(x + Math.cos(a) * d, y + Math.sin(a) * d, rnd(0.5, 2.4), pick(['#fff', '#ffd966']));
    }
}

// Layered pine made of individual brush strokes
function pine(x, base, height, width, color, snowiness) {
  stroke(x, base, x, base - 20, x, base - height * 0.3, width * 0.07, '#3a2418');
  const tiers = 10;
  for (let t = 0; t < tiers; t++) {
    const f = t / (tiers - 1);
    const y = base - 25 - f * (height - 75);
    const half = width / 2 * (1 - f * 0.86);
    const top = y - height * 0.15;
    c.fillStyle = shade(color, -0.35);
    c.beginPath(); c.moveTo(x, top); c.lineTo(x + half, y); c.quadraticCurveTo(x, y + 18, x - half, y); c.fill();
    for (let i = 0; i < half * 0.9; i++) {
      const s = rnd(-1, 1), sx = x + s * half * rnd(0, 0.6), sy = top + rnd(20, height * 0.11);
      stroke(sx, sy, sx + s * 18, sy + 3, x + s * half * rnd(0.55, 1.08), y + rnd(-10, 12),
        rnd(2, Math.max(3, width / 55)), shade(color, rnd(-0.3, 0.3)));
    }
    for (let i = 0; i < half * snowiness; i++) {
      const s = rnd(-1, 1), sx = x + s * half, sy = y - (1 - Math.abs(s)) * rnd(0, 22) + rnd(-4, 5);
      stroke(sx, sy, sx + 5, sy - 4, sx + rnd(6, 15), sy + 2, rnd(2, 6), pick(['#ffffffdd', '#cfe0ffcc']));
    }
  }
}

function hill(y, lift, color) {
  c.fillStyle = color;
  c.beginPath(); c.moveTo(0, H); c.lineTo(0, y);
  c.bezierCurveTo(250, y - lift, 560, y + lift, W, y - lift / 2);
  c.lineTo(W, H); c.fill();
}

function landscape(o) {
  hill(1010, 90, '#8faee0');
  for (const [x, b, h] of [[40,1080,430],[130,1040,310],[215,1070,230],[300,1045,170],[720,1050,220],[800,1070,360],[875,1100,470]])
    pine(x, b, h, h * 0.4, o.tree, 0.7);
  hill(1100, 65, '#c5d8f7');
  hill(1185, 35, '#eef5ff');
  for (let i = 0; i < 650; i++) {
    const x = rnd(0, W), y = rnd(1150, H);
    stroke(x, y, x + 15, y - 6, x + rnd(20, 45), y, rnd(2, 8), pick(['#ffffff99', '#b9cef266', '#dbe8ff99']));
  }
}

function mainTree(o) {
  const { x, top, base } = TREE, height = base - top;
  glow(x, top + height * 0.55, 390, 'rgba(255,225,140,0.3)');
  pine(x, base, height, 500, o.tree, 0.35);

  // Random point inside the tree's triangle
  const inside = () => {
    const f = Math.sqrt(rnd(0.02, 0.96));
    return [x + rnd(-1, 1) * 215 * f, top + 50 + f * (height - 100)];
  };
  for (let i = 0; i < 170; i++) {
    const [px, py] = inside();
    glow(px, py, 9, 'rgba(255,210,90,0.8)');
    dot(px, py, 2.2, '#fff6c2');
  }
  for (let i = 0; i < 70; i++) {
    const [px, py] = inside(), r = rnd(6, 13);
    const col = pick([o.bauble, o.bauble, '#ffc531', '#fffaf0']);
    const size = col === '#fffaf0' ? r * 0.55 : r;
    dot(px, py, size, col);
    dot(px - size * 0.35, py - size * 0.35, size * 0.28, '#ffffffcc');
  }
  glow(x, top, 130, 'rgba(255,230,120,0.95)');
  star(x, top, 52, '#ffc928');
  star(x, top, 30, '#fff0a0');
}

function gifts(o) {
  for (const [x, y, s, col] of [[330,1140,75,o.bauble],[650,1145,65,'#e8a820'],[710,1170,48,o.bauble]]) {
    c.fillStyle = col; c.fillRect(x, y, s, s * 0.8);
    c.fillStyle = '#fff3c4';
    c.fillRect(x + s * 0.43, y, s * 0.14, s * 0.8);
    c.fillRect(x, y + s * 0.3, s, s * 0.12);
    stroke(x + s / 2, y, x + s * 0.1, y - s * 0.4, x + s / 2, y - 3, 6, '#fff3c4');
    stroke(x + s / 2, y, x + s * 0.9, y - s * 0.4, x + s / 2, y - 3, 6, '#fff3c4');
  }
}

function santa() {
  c.save(); c.translate(170, 1090);
  dot(0, 55, 55, '#c81e2c');
  c.fillStyle = '#222'; c.fillRect(-52, 52, 104, 12);
  dot(0, -12, 30, '#f3c6a5');
  for (const [x, y, r] of [[-20,5,17],[0,15,23],[20,5,17]]) dot(x, y, r, '#fff');
  dot(-10, -17, 3, '#222'); dot(10, -17, 3, '#222'); dot(0, -7, 7, '#e58b80');
  c.fillStyle = '#c81e2c';
  c.beginPath(); c.moveTo(-32, -30); c.quadraticCurveTo(0, -95, 48, -48); c.lineTo(30, -30); c.fill();
  stroke(-30, -32, 0, -40, 30, -32, 13, '#fff');
  dot(49, -47, 10, '#fff');
  c.restore();
}

function snowfall() {
  for (let i = 0; i < 480; i++)
    dot(rnd(0, W), rnd(0, H), rnd(0.6, 2.6), '#ffffffbb');
  for (let i = 0; i < 26; i++) {
    const x = rnd(0, W), y = rnd(0, 1150), r = rnd(5, 11);
    for (let a = 0; a < 3; a++) {
      const dx = Math.cos(a * Math.PI / 3) * r, dy = Math.sin(a * Math.PI / 3) * r;
      stroke(x - dx, y - dy, x, y, x + dx, y + dy, 1.6, '#ffffffcc');
    }
  }
}

function greeting() {
  c.fillStyle = 'rgba(9,22,66,0.78)';
  c.beginPath(); c.roundRect(55, 1190, 790, 180, 28); c.fill();
  c.fillStyle = $('ink').value;
  c.textAlign = 'center';
  c.font = '76px "Great Vibes", cursive';
  c.fillText($('greeting').value, W / 2, 1262, 740);
  c.font = 'italic 28px Georgia, serif';
  c.fillText($('message').value.replace(/\n/g, ' '), W / 2, 1310, 740);
  const from = $('from').value.trim();
  if (from) c.fillText(`With love, ${from}`, W / 2, 1350, 740);
}

function draw() {
  const o = { tree: $('tree').value, bauble: $('bauble').value };
  // Each layer gets its own seed so toggles don't reshuffle the others
  const layer = (s, fn) => { seed = s; fn(); };
  c.clearRect(0, 0, W, H);
  c.save();
  c.beginPath(); c.roundRect(0, 0, W, H, 48); c.clip();
  layer(11, () => sky($('sky').value));
  if ($('stars').checked) layer(22, starField);
  layer(33, moon);
  if ($('trail').checked) layer(44, starTrail);
  layer(55, () => landscape(o));
  layer(66, () => mainTree(o));
  if ($('gifts').checked) gifts(o);
  if ($('santa').checked) santa();
  if ($('snow').checked) layer(77, snowfall);
  if ($('showText').checked) greeting();
  c.restore();
}

function applyTemplate() {
  Object.entries(templates[$('template').value]).forEach(([id, v]) => $(id).value = v);
}

$('template').addEventListener('change', () => { applyTemplate(); draw(); });
$('controls').addEventListener('input', e => { if (e.target.id !== 'template') draw(); });
$('controls').addEventListener('submit', e => e.preventDefault());
$('download').addEventListener('click', () => {
  const a = document.createElement('a');
  a.download = 'christmas-card.png';
  a.href = canvas.toDataURL('image/png');
  a.click();
});

applyTemplate();
draw();
document.fonts.load('76px "Great Vibes"').then(draw, draw);
