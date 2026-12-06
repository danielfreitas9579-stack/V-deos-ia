// Vídeo 10 (parte 3): "O PAI MENTALISTA"
const LEO = 'voce', BIA = 'bia', PAI = 'pai';
const DURS = (window.TIMING && TIMING.durs) || [];
const EV = {};

function full(c, who, expr, pal, t, opts = {}) {
  if (pal) rays(c, 540, 760, pal, t);
  c.save(); c.translate(540 + (opts.dx || 0), 800 + (opts.dy || 0)); c.rotate(opts.rot || 0); c.scale(opts.s || 1.32, opts.s || 1.32);
  drawChar(c, who, expr, t, opts); if (opts.glow) glowEyes(c, t, opts.glow); if (opts.after) opts.after(c, t); c.restore();
}
function charAt(c, who, expr, t, x, y, s, opts = {}) { c.save(); c.translate(x, y); c.scale(s, s); drawChar(c, who, expr, t, opts); if (opts.glow) glowEyes(c, t, opts.glow); if (opts.after) opts.after(c, t); c.restore(); }
function glowEyes(c, t, kind) {
  const pk = kind === 'pink', gd = kind === 'gold';
  c.save(); c.globalCompositeOperation = 'lighter';
  [-120, 120].forEach(x => { const g = c.createRadialGradient(x, -60, 5, x, -60, 150); g.addColorStop(0, gd ? 'rgba(255,230,120,0.95)' : pk ? 'rgba(255,150,220,0.95)' : 'rgba(120,220,255,0.95)'); g.addColorStop(0.35, gd ? 'rgba(255,170,0,0.5)' : pk ? 'rgba(255,60,170,0.5)' : 'rgba(60,160,255,0.5)'); g.addColorStop(1, 'rgba(255,0,120,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, -60, 150, 0, 7); c.fill(); });
  c.restore();
}
function fly(lt, t0, dur, from, to) {
  const p = clamp((lt - t0) / dur, 0, 1), e = easeOutBack(p);
  if (lt < t0) return null;
  let sx = 1, sy = 1;
  if (p < 0.6) { sx = 0.75; sy = 1.3; } else { const q = (lt - t0 - dur * 0.6) / 0.25; if (q < 1) { const k = Math.sin(q * Math.PI) * 0.3; sx = 1 + k; sy = 1 - k; } }
  return { x: lerp(from[0], to[0], e), y: lerp(from[1], to[1], e), sx, sy };
}
const shout = (amp = 1) => () => amp;

// ---------- cenários
function nightRoom(c, t, wall = '#1f2a55') {
  c.fillStyle = wall; c.fillRect(-100, -100, W + 200, 1400);
  c.fillStyle = '#3a2a22'; c.fillRect(-100, 1300, W + 200, 800);
  rr(c, 640, 180, 320, 300, 16); fillStroke(c, '#0d1430', 14); circle(c, 860, 270, 50, '#fff5c8', 8);
  for (let i = 0; i < 12; i++) { c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 3 + i); c.fillStyle = '#fff'; c.beginPath(); c.arc(670 + rnd(i * 7) * 260, 200 + rnd(i * 3) * 260, 3, 0, 7); c.fill(); }
  c.globalAlpha = 1; c.beginPath(); c.moveTo(800, 180); c.lineTo(800, 480); c.moveTo(640, 330); c.lineTo(960, 330); c.lineWidth = 12; c.strokeStyle = '#0d1430'; c.stroke();
}
function phoneGlow(c, x, y, r = 380) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 10, x, y, r); g.addColorStop(0, 'rgba(120,200,255,0.55)'); g.addColorStop(1, 'rgba(0,80,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore(); }
function phone(c, x, y, s, rot = 0, glow = true) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  rr(c, -70, -130, 140, 260, 22); fillStroke(c, '#222', 10); rr(c, -58, -112, 116, 224, 12); c.fillStyle = glow ? '#7fd4ff' : '#334'; c.fill();
  if (glow) { c.fillStyle = '#ffd400'; c.fillRect(-40, -60, 30, 30); c.fillStyle = '#ff3ea5'; c.fillRect(10, -20, 30, 30); c.fillStyle = '#3dff6e'; c.fillRect(-30, 30, 30, 30); }
  c.restore();
}
function bed(c, x, y, s, blanket = '#2f7f9a') {
  c.save(); c.translate(x, y); c.scale(s, s);
  rr(c, -420, -40, 840, 260, 30); fillStroke(c, '#8a5a36', 14); rr(c, -400, -90, 800, 120, 40); fillStroke(c, '#f7f4ee', 12);
  rr(c, -420, -260, 60, 480, 20); fillStroke(c, '#6b4428', 12);
  c.restore();
}
function door(c, x, y, h, open) { rr(c, x, y, 260, h, 8); fillStroke(c, '#0d0a14', 14); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 120 * open, y + 40); c.lineTo(x - 120 * open, y + h + 40); c.lineTo(x, y + h); c.closePath(); fillStroke(c, '#b98552', 12); }
function kitchenBg(c, t) {
  c.fillStyle = '#f2e7d6'; c.fillRect(-100, -100, W + 200, 1300); c.fillStyle = '#d9cbb3'; c.fillRect(-100, 1200, W + 200, 900);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { c.strokeStyle = 'rgba(0,0,0,0.06)'; c.lineWidth = 3; c.strokeRect(i * 130, 700 + j * 120, 130, 120); }
  rr(c, -40, 1000, 700, 260, 16); fillStroke(c, '#f4f1ea', 12); rr(c, -40, 980, 700, 40, 8); fillStroke(c, '#4a4a4f', 10);
  rr(c, 760, 560, 300, 720, 30); fillStroke(c, '#d7dde0', 14); c.fillStyle = '#888'; c.fillRect(790, 700, 14, 160);
}
function bathBg(c, t) {
  c.fillStyle = '#cfe9ef'; c.fillRect(-100, -100, W + 200, 2100);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 14; j++) { c.strokeStyle = 'rgba(30,90,110,0.18)'; c.lineWidth = 4; c.strokeRect(i * 130, j * 130, 130, 130); }
  rr(c, 260, 260, 560, 420, 30); fillStroke(c, '#e8fbff', 14); c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.moveTo(300, 600); c.lineTo(420, 300); c.lineTo(470, 300); c.lineTo(350, 600); c.fill();
}
function breakfastBg(c, t) {
  c.fillStyle = '#ffe9a8'; c.fillRect(-100, -100, W + 200, 2100);
  circle(c, 880, 260, 110, '#ffd400', 12);
  rr(c, -60, 1240, 1200, 80, 20); fillStroke(c, '#a8774a', 12);
  [[200, 1210], [860, 1210]].forEach(([x, y]) => { rr(c, x - 50, y - 70, 100, 90, 16); fillStroke(c, '#fff', 10); });
}
// planta da casa vista de cima (12 × 9,5 m)
const ROOMS = [
  { n: 'SALA', x: 0, z: 0, w: 6, d: 5, c: '#e8cfa6' }, { n: 'COZINHA', x: 6, z: 0, w: 4, d: 5, c: '#ece7de' }, { n: 'LAV.', x: 10, z: 0, w: 2, d: 5, c: '#d8e3e6' },
  { n: 'CORREDOR', x: 0, z: 5, w: 12, d: 1.2, c: '#dcbf96' }, { n: 'LÉO', x: 0, z: 6.2, w: 4, d: 3.3, c: '#cfe0f5' }, { n: 'WC', x: 4, z: 6.2, w: 2.5, d: 3.3, c: '#d2ecf1' }, { n: 'PAI', x: 6.5, z: 6.2, w: 5.5, d: 3.3, c: '#f3d6c6' },
];
const PS = 82, PX = 48, PY = 520; // escala e origem da planta
const pp = (x, z) => [PX + x * PS, PY + z * PS];
function plan(c, t, dark) {
  c.fillStyle = dark ? '#0b1a33' : '#20345c'; c.fillRect(-100, -100, W + 200, 2100);
  c.strokeStyle = dark ? 'rgba(80,170,255,0.15)' : 'rgba(255,255,255,0.08)'; c.lineWidth = 2;
  for (let x = 0; x < W; x += 54) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y < H; y += 54) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  ROOMS.forEach(r => { const [x, y] = pp(r.x, r.z); c.fillStyle = dark ? 'rgba(60,140,255,0.12)' : r.c; c.fillRect(x, y, r.w * PS, r.d * PS); c.lineWidth = 8; c.strokeStyle = dark ? '#6cc6ff' : '#111'; c.strokeRect(x, y, r.w * PS, r.d * PS);
    c.font = '34px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = dark ? '#9fdcff' : '#111'; c.fillText(r.n, x + r.w * PS / 2, y + r.d * PS / 2 + (r.d < 2 ? 4 : -60)); });
  // móveis
  const F = (x, z, w, d, col) => { const [a, b] = pp(x, z); rr(c, a, b, w * PS, d * PS, 6); fillStroke(c, dark ? 'rgba(108,198,255,0.25)' : col, 4); };
  F(3.8, 1.3, 0.9, 2.4, '#4f6d8f'); F(0.1, 1.6, 0.4, 1.9, '#3b3b40'); F(6.9, 2.6, 1.3, 0.8, '#a8774a'); F(0.1, 7.3, 1.0, 2.0, '#2f7f9a'); F(8.8, 7.4, 1.6, 2.0, '#c65b33'); F(6.6, 7.6, 0.5, 1.3, '#8a5a36'); F(9.1, 6.3, 2.6, 0.6, '#e8dfd0');
}
function crossMark(c, x, y, s, col = '#ff3030') { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 16; c.strokeStyle = col; c.beginPath(); c.moveTo(-30, -30); c.lineTo(30, 30); c.moveTo(30, -30); c.lineTo(-30, 30); c.stroke(); c.restore(); }
function dotted(c, pts, p, col = '#ffd400') {
  c.save(); c.setLineDash([22, 18]); c.lineWidth = 12; c.strokeStyle = col; c.beginPath();
  const tot = pts.length - 1, n = p * tot; for (let i = 0; i <= Math.floor(n) && i < pts.length; i++) i ? c.lineTo(...pts[i]) : c.moveTo(...pts[i]);
  const k = Math.floor(n); if (k < tot) { const f = n - k; c.lineTo(lerp(pts[k][0], pts[k + 1][0], f), lerp(pts[k][1], pts[k + 1][1], f)); }
  c.stroke(); c.restore();
}
function alibi(c, text, lt, t0 = 0.5) { seal(c, text, 540, 1480, pop(lt - t0), '#3dff6e', -0.05, 96, '#111'); }
function scream(c, text, x, y, lt, t0 = 0) { const s = pop(lt - t0); if (s) { c.save(); c.translate(x, y); c.scale(s, s); outlined(c, text, 0, 0, 120, '#fff', INK, 26); c.restore(); } }
function button(c, text, x, y, s, color) {
  if (!s) return;
  c.save(); c.translate(x, y); c.scale(s, s); c.font = '58px Luckiest';
  const w = Math.max(380, c.measureText(text).width + 70);
  c.fillStyle = INK; rr(c, -w / 2 + 10, -64 + 14, w, 128, 64); c.fill();
  rr(c, -w / 2, -64, w, 128, 64); fillStroke(c, color, 16);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(text, 0, 6); c.restore();
}
function codeRain(c, t, col = 'rgba(120,220,255,0.5)') {
  c.font = '34px Luckiest'; c.textAlign = 'center'; c.fillStyle = col;
  const sy = ['?', '!', '+', '÷', '%', '=', '∞', '1', '0'];
  for (let i = 0; i < 26; i++) { const x = rnd(i * 5) * W, y = ((rnd(i * 9) * H + t * (120 + rnd(i) * 160)) % (H + 100)) - 50; c.fillText(sy[i % sy.length], x, y); }
}

// ---------- extras da parte 2
function pinkBg(c, t) { c.fillStyle = '#2a0b26'; c.fillRect(-100, -100, W + 200, 2100); codeRain(c, t, 'rgba(255,120,210,0.5)'); }
function halo(c, t) { c.save(); c.translate(0, -470 + Math.sin(t * 3) * 10); c.beginPath(); c.ellipse(0, 0, 220, 50, 0, 0, 7); c.lineWidth = 26; c.strokeStyle = '#ffd400'; c.stroke(); c.restore(); }
function battery(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rr(c, -200, -360, 400, 720, 50); fillStroke(c, '#222', 16); rr(c, -170, -320, 340, 640, 24); c.fillStyle = '#10141c'; c.fill();
  rr(c, -90, -120, 180, 280, 18); fillStroke(c, '#10141c', 12); rr(c, -40, -150, 80, 30, 8); fillStroke(c, '#333', 8);
  const blink = Math.floor(t * 4) % 2; rr(c, -72, 120, 144, 22, 6); c.fillStyle = blink ? '#ff3030' : '#661010'; c.fill();
  c.font = '90px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ff3030'; c.fillText('2%', 0, 240);
  for (let i = 0; i < 4; i++) { const ph = (t * 1.2 + i * 0.25) % 1; c.globalAlpha = 1 - ph; c.beginPath(); c.moveTo(-150 + i * 100, -380 - ph * 160); c.quadraticCurveTo(-120 + i * 100, -440 - ph * 160, -150 + i * 100, -500 - ph * 160); c.lineWidth = 14; c.strokeStyle = '#ff8a50'; c.stroke(); }
  c.globalAlpha = 1; c.restore();
}
function plate(c, x, y, s) { c.beginPath(); c.ellipse(x, y, 90 * s, 30 * s, 0, 0, 7); fillStroke(c, '#fff', 8); c.beginPath(); c.ellipse(x, y, 55 * s, 18 * s, 0, 0, 7); c.lineWidth = 5; c.strokeStyle = '#cfd6dc'; c.stroke(); }
function checkItem(c, text, x, y, s) { if (!s) return; c.save(); c.translate(x, y); c.scale(s, s); rr(c, -230, -50, 460, 100, 24); fillStroke(c, '#fff', 10); circle(c, -170, 0, 30, '#3dff6e', 8); c.beginPath(); c.moveTo(-185, 0); c.lineTo(-172, 14); c.lineTo(-152, -12); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.font = '52px Luckiest'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText(text, -120, 6); c.restore(); }

// ---------- extras da parte 3
function goldBg(c, t) { c.fillStyle = '#1e1405'; c.fillRect(-100, -100, W + 200, 2100); codeRain(c, t, 'rgba(255,200,80,0.45)'); }
function cork(c, t) {
  c.fillStyle = '#3a2a1c'; c.fillRect(-100, -100, W + 200, 2100);
  rr(c, 60, 380, 960, 1000, 20); fillStroke(c, '#c99a62', 16);
  for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(120,80,40,0.25)'; c.beginPath(); c.arc(80 + rnd(i * 3) * 920, 400 + rnd(i * 7) * 960, 4, 0, 7); c.fill(); }
}
function polaroid(c, who, expr, x, y, s, rot, t, label) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  rr(c, -150, -170, 300, 340, 8); fillStroke(c, '#fff', 10); rr(c, -125, -145, 250, 240, 4); c.fillStyle = '#bfe6ff'; c.fill();
  c.save(); c.beginPath(); c.rect(-125, -145, 250, 240); c.clip(); c.translate(0, 0); c.scale(0.34, 0.34); drawChar(c, who, expr, t, {}); c.restore();
  if (label) { c.font = '36px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText(label, 0, 132); }
  circle(c, 0, -160, 16, '#e0262b', 6); c.restore();
}
function string(c, a, b) { c.beginPath(); c.moveTo(...a); c.quadraticCurveTo((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 60, ...b); c.lineWidth = 7; c.strokeStyle = '#d61f2b'; c.stroke(); }
function fingerprint(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(0, 0, 18 + i * 14, 26 + i * 18, 0, Math.PI * (0.1 + i * 0.03), Math.PI * (1.9 - i * 0.02)); c.lineWidth = 6; c.strokeStyle = '#3a6ea8'; c.stroke(); }
  c.restore();
}
function magnifier(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); circle(c, 0, 0, 120, null, 18); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.arc(0, 0, 110, 0, 7); c.fill(); c.restore(); c.beginPath(); c.moveTo(85, 85); c.lineTo(220, 220); c.lineWidth = 40; c.strokeStyle = '#6b4428'; c.lineCap = 'round'; c.stroke(); c.restore(); }
function lock(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.arc(0, -40, 60, Math.PI, 0); c.lineWidth = 26; c.strokeStyle = '#999'; c.stroke(); rr(c, -90, -40, 180, 150, 20); fillStroke(c, '#ffc400', 12); circle(c, 0, 20, 18, INK, 1); c.restore(); }
function badge(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); starPath(c, 0, 0, 150, 90, 6); fillStroke(c, '#ffc400', 14); circle(c, 0, 0, 60, '#e8b000', 10); c.font = '40px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText('POLÍCIA', 0, 4); c.restore(); }
function button3(c, text, x, y, s, color) {
  if (!s) return; c.save(); c.translate(x, y); c.scale(s, s); c.font = '54px Luckiest';
  const w = Math.max(280, c.measureText(text).width + 60); c.fillStyle = INK; rr(c, -w / 2 + 10, -60 + 14, w, 120, 60); c.fill();
  rr(c, -w / 2, -60, w, 120, 60); fillStroke(c, color, 14); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(text, 0, 6); c.restore();
}
const magAfter = (cx) => { circle(cx, 120, -60, 120, null, 18); cx.beginPath(); cx.moveTo(200, 30); cx.lineTo(320, 200); cx.lineWidth = 34; cx.strokeStyle = '#6b4428'; cx.stroke(); };

const SCENES = [
  // 0 gancho
  { draw: (c, lt, t) => { c.fillStyle = '#0b1a33'; c.fillRect(-100, -100, W + 200, 2100); full(c, PAI, 'smile', null, t, { sync: true, glow: 'gold' }); },
    over: (c, lt) => seal(c, 'PARTE 3', 540, 250, pop(lt - 0.05), '#ffd400', -0.06, 140),
    cap: [['Meus filhos acharam que eram', 0], ['MENTALISTAS...', 1]] },
  // 1 policial
  { draw: (c, lt, t) => { rays(c, 540, 760, 'navy', t); full(c, PAI, 'smug' === 'x' ? 'smile' : 'smile', null, t, { sync: true, dx: 120 }); badge(c, 220, 1250, 1.0 * pop(lt - 0.8)); },
    over: (c, lt) => seal(c, 'POLICIAL INVESTIGATIVO', 540, 250, pop(lt - 1.2), '#fff', -0.04, 72, '#2f5d9a'),
    cap: [['Eu sou', 0], ['POLICIAL INVESTIGATIVO.', 1, 1.0]] },
  // 2 operação celular
  { draw: (c, lt, t) => {
      cork(c, t);
      polaroid(c, LEO, 'smile', 300, 650, 1.0, -0.08, t, 'LÉO'); polaroid(c, BIA, 'happy', 780, 650, 1.0, 0.08, t, 'BIA');
      phone(c, 540, 1150, 0.9, 0.1);
      const p = clamp((lt - 0.4) / 0.8, 0, 1); if (p > 0) { string(c, [300, 500], [540, 1000]); string(c, [780, 500], [540, 1000]); }
    },
    over: (c, lt) => seal(c, 'OPERAÇÃO CELULAR', 540, 250, pop(lt - 0.4), '#e0262b', -0.05, 100, '#fff'),
    cap: [['Abri o caso:', 0], ['OPERAÇÃO CELULAR.', 1]] },
  // 3 evidência 1
  { draw: (c, lt, t) => {
      plan(c, t); [[2.6, 2.6], [8, 2.5], [5.2, 7.8]].forEach(([x, z], i) => { const [a, b] = pp(x, z); crossMark(c, a, b, pop(lt - 1.0 - i * 0.5) * 1.6); });
      [['ÁGUA', 7.6, 3.6], ['ESCOVA', 5.2, 8.6], ['SONO', 1.6, 8.6]].forEach(([txt, x, z], i) => { const [a, b] = pp(x, z); const s = pop(lt - 2.4 - i * 0.3); if (s) seal(c, txt, a, b + 60, s * 0.5, '#3dff6e', 0, 80, '#111'); });
    },
    over: (c, lt) => seal(c, 'EVIDÊNCIA 1', 540, 250, pop(lt - 0.1), '#ffd400', -0.05, 120),
    cap: [['Três alarmes falsos... e o Léo sempre com um', 0], ['ÁLIBI PERFEITO.', 1, 2.4]] },
  // 4 evidência 2
  { draw: (c, lt, t) => { cork(c, t); polaroid(c, BIA, 'happy', 540, 880, 2.0, -0.05, t, 'FILHA PERFEITA?'); c.save(); c.translate(540, 880); c.scale(2, 2); c.rotate(-0.05); c.translate(0, -165); c.beginPath(); c.ellipse(0, 0, 60, 14, 0, 0, 7); c.lineWidth = 8; c.strokeStyle = '#ffd400'; c.stroke(); c.restore();
      const s = pop(lt - 1.6); if (s) { c.save(); c.translate(860, 520); c.scale(s, s); outlined(c, '?', 0, 0, 220, '#e0262b', INK, 34); c.restore(); } },
    over: (c, lt) => seal(c, 'EVIDÊNCIA 2', 540, 250, pop(lt - 0.1), '#ffd400', -0.05, 120),
    cap: [['A Bia, do nada, virou a', 0], ['FILHA PERFEITA.', 1, 1.6]] },
  // 5 ninguém lava louça
  { draw: (c, lt, t) => { kitchenBg(c, t); for (let i = 0; i < 4; i++) plate(c, 300 + i * 30, 1180 - i * 28, 1.2); charAt(c, PAI, 'smile', t, 760, 820, 0.62, { sync: true, after: magAfter }); },
    over: (c, lt) => seal(c, 'SUSPEITO!', 540, 250, pop(lt - 0.8), '#e0262b', -0.05, 130, '#fff'),
    cap: [['Ninguém lava a louça sem', 0], ['SEGUNDAS INTENÇÕES.', 1, 1.2]] },
  // 6 rehook
  { shake: shout(0.6),
    draw: (c, lt, t) => { c.fillStyle = Math.floor(lt * 6) % 2 ? '#3a0606' : '#5a0a0a'; c.fillRect(-100, -100, W + 200, 2100); full(c, PAI, 'angry', null, t, { sync: true, glow: 'gold', dy: 160 }); },
    over: (c, lt) => { const s = pop(lt - 0.05); c.save(); c.translate(540, 300); c.scale(s, s); outlined(c, 'MAS O PIOR...', 0, 0, 150, '#fff', INK, 34); c.restore(); }, cap: [] },
  // 7
  { shake: shout(0.8),
    draw: (c, lt, t) => { c.fillStyle = Math.floor(lt * 6) % 2 ? '#5a0a0a' : '#3a0606'; c.fillRect(-100, -100, W + 200, 2100); charAt(c, LEO, 'sleep', t, 300, 1150, 0.5, {}); charAt(c, BIA, 'sleep', t, 780, 1150, 0.5, {}); },
    over: (c, lt) => { const s = pop(lt - 0.05); c.save(); c.translate(540, 300); c.scale(s, s); outlined(c, 'AINDA ESTAVA', 0, -90, 120, '#fff', INK, 30); outlined(c, 'POR VIR...', 0, 60, 150, '#ffd400', INK, 34); c.restore(); }, cap: [] },
  // 8 modo mentalista do pai
  { draw: (c, lt, t) => { goldBg(c, t); const p = easeOut(clamp(lt / 0.8, 0, 1)); full(c, PAI, 'angry', null, t, { sync: true, glow: lt > 0.6 ? 'gold' : false, s: 1.1 + p * 0.25 });
      if (lt > 0.6 && lt < 0.8) { c.fillStyle = 'rgba(255,220,120,0.7)'; c.fillRect(0, 0, W, H); } },
    over: (c, lt) => seal(c, 'MODO MENTALISTA', 540, 250, pop(lt - 0.7), '#ffd400', -0.05, 100, '#1e1405'),
    cap: [['Ativei... o', 0], ['MODO MENTALISTA.', 1]] },
  // 9 celular quente mas o Léo roncava
  { draw: (c, lt, t) => {
      goldBg(c, t);
      if (lt < 2.0) { battery(c, 540, 900, 0.95, t); }
      else { nightRoom(c, t, '#1e1405'); bed(c, 540, 1300, 1.0); charAt(c, LEO, 'sleep', t, 520, 1020, 0.55, {}); rr(c, 160, 1180, 760, 260, 60); fillStroke(c, '#2f7f9a', 14); }
    },
    over: (c, lt) => { if (lt > 2.6) { const s = pop(lt - 2.6); c.save(); c.translate(540, 300); c.scale(s, s); outlined(c, 'QUEM?', 0, 0, 170, '#ffd400', INK, 34); c.restore(); } },
    cap: [['Mas o Léo roncava. Então', 0], ['QUEM TAVA JOGANDO?', 1, 2.6]] },
  // 10 digital pequenininha
  { draw: (c, lt, t) => {
      goldBg(c, t); phone(c, 540, 950, 2.4, 0, false);
      fingerprint(c, 560, 900, 0.5 * pop(lt - 0.6), t); magnifier(c, 560, 900, 1.5 * pop(lt - 1.0));
    },
    over: (c, lt) => seal(c, 'TAMANHO: CRIANÇA', 540, 250, pop(lt - 1.6), '#ff7ad1', -0.05, 90, '#1e1405'),
    cap: [['A digital na tela dele... era', 0], ['PEQUENININHA.', 1, 1.6]] },
  'ACUSA',
  // 15 os dois mentiram
  { shake: lt => lt > 0.5 && lt < 0.9 ? 1.2 : 0,
    draw: (c, lt, t) => { rays(c, 540, 760, 'navy', t); charAt(c, PAI, 'angry', t, 540, 700, 0.7, { sync: true, glow: 'gold' }); charAt(c, LEO, 'shocked', t, 220, 1350, 0.42, {}); charAt(c, BIA, 'shocked', t, 860, 1350, 0.42, {}); },
    over: (c, lt) => seal(c, 'CULPADOS!', 540, 250, pop(lt - 0.5), '#e0262b', -0.05, 140, '#fff'),
    cap: [['Os dois mentiram.', 0], ['OS DOIS ARMARAM.', 1, 1.0]] },
  // 16 os dois confiscados
  { draw: (c, lt, t) => {
      rays(c, 540, 760, 'crimson', t);
      charAt(c, PAI, 'smile', t, 540, 760, 0.7, { sync: true });
      const a = fly(lt, 0.8, 0.4, [-200, 1300], [380, 1200]); if (a) phone(c, a.x, a.y, 0.8, -0.2);
      const b = fly(lt, 2.2, 0.4, [1300, 1300], [700, 1200]); if (b) phone(c, b.x, b.y, 0.8, 0.2);
    },
    over: (c, lt) => { seal(c, 'LÉO: CONFISCADO', 540, 230, pop(lt - 0.9), '#2f7fd0', -0.04, 80, '#fff'); seal(c, 'BIA: CONFISCADO', 540, 380, pop(lt - 2.3), '#ff3ea5', 0.04, 80, '#fff'); },
    cap: [['Celular do Léo... celular da Bia:', 0], ['CONFISCADOS.', 1, 2.3]] },
  // 17 cofre
  { draw: (c, lt, t) => { rays(c, 540, 760, 'gold', t); safe(c, 540, 1000, 1.4, false, t, false); phone(c, 470, 1000, 0.5, -0.2); phone(c, 610, 1000, 0.5, 0.2); lock(c, 540, 700, 1.3 * pop(lt - 1.0)); },
    over: (c, lt) => seal(c, 'TRANCADOS!', 540, 250, pop(lt - 1.1), '#111', -0.05, 130, '#ffd400'),
    cap: [['E dessa vez...', 0], ['TRANCADOS NO COFRE.', 1, 1.0]] },
  // 18 louça juntos
  { draw: (c, lt, t) => {
      kitchenBg(c, t); charAt(c, LEO, 'sweat', t, 300, 800, 0.55, {}); charAt(c, BIA, 'sweat', t, 760, 820, 0.55, {});
      for (let i = 0; i < 6; i++) plate(c, 420 + (i % 3) * 120, 1200 - Math.floor(i / 3) * 40, 1.0);
      for (let i = 0; i < 8; i++) { const ph = (t * 0.8 + i / 8) % 1; c.globalAlpha = 1 - ph; circle(c, 380 + rnd(i) * 320, 1150 - ph * 250, 14 + rnd(i * 3) * 14, '#e8fbff', 4); } c.globalAlpha = 1;
    },
    over: (c, lt) => seal(c, 'TODA NOITE', 540, 250, pop(lt - 1.4), '#fff', -0.05, 120, '#2f5d9a'),
    cap: [['Agora os dois lavam a louça juntos.', 0], ['TODA NOITE.', 1, 1.4]] },
  // 19 pai policial é melhor
  { draw: (c, lt, t) => { rays(c, 540, 760, 'gold', t); full(c, PAI, 'happy', null, t, { sync: true, after: (cx) => sunglasses(cx, 0, -60, 1.7) });
      for (let i = 0; i < 10; i++) { const a = t * 1.5 + i * Math.PI / 5, r = 420; starPath(c, 540 + Math.cos(a) * r, 860 + Math.sin(a) * r * 1.4, 46, 20, 5, t * 4 + i); fillStroke(c, i % 2 ? '#ffd400' : '#fff', 8); } },
    over: (c, lt) => seal(c, 'PAI 2 x 0', 540, 250, pop(lt - 0.3), '#ffd400', -0.05, 140),
    cap: [['Mas pai policial', 0], ['É MELHOR.', 1, 1.6]] },
  // 20 CTA
  { draw: (c, lt, t) => { rays(c, 540, 760, 'purple', t); charAt(c, LEO, 'smile', t, 200, 900, 0.42, { glow: true }); charAt(c, PAI, 'smile', t, 540, 820, 0.5, { sync: true, glow: 'gold' }); charAt(c, BIA, 'smile', t, 880, 900, 0.42, { glow: 'pink' }); },
    over: (c, lt, d, t) => {
      const p = k => 1 + 0.07 * Math.sin(t * 9 + k);
      button3(c, 'LÉO', 200, 1300, pop(lt - 0.2) * p(0), '#2f7fd0');
      button3(c, 'PAI', 540, 1300, pop(lt - 0.3) * p(2), '#e8a000');
      button3(c, 'BIA', 880, 1300, pop(lt - 0.4) * p(4), '#ff3ea5');
      seal(c, 'PARTE 4?', 540, 250, pop(lt - 0.05), '#ffd400', -0.05, 150);
    },
    cap: [['Quem é o maior', 0], ['MENTALISTA DA FAMÍLIA?', 1]] },
];
// acusação: "FOI ELA!" (Léo) x "FOI ELE!" (Bia)
const ACUSA = [];
for (let i = 0; i < 4; i++) {
  const leo = i % 2 === 0;
  ACUSA.push({ shake: shout(1.3), pp: true,
    draw: (c, lt, t) => {
      full(c, leo ? LEO : BIA, 'angry', ['blue', 'pink', 'cyan', 'purple'][i], t, { sync: true, dx: leo ? -60 : 60 });
      c.save(); c.translate(leo ? 930 : 150, 1250); c.scale(leo ? 1 : -1, 1); c.rotate(-0.3);
      rr(c, -120, -50, 160, 110, 30); fillStroke(c, leo ? '#e9b98f' : '#f3c9a6', 12); rr(c, 20, -40, 150, 46, 22); fillStroke(c, leo ? '#e9b98f' : '#f3c9a6', 12); c.restore();
    },
    cap: [[leo ? 'FOI ELA!' : 'FOI ELE!', 1]], capSize: 160 });
}
const SC = [];
SCENES.forEach(s => s === 'ACUSA' ? ACUSA.forEach(p => SC.push(p)) : SC.push(s));
if (window.TIMING) { if (TIMING.durs.length !== SC.length) throw new Error('timing ' + TIMING.durs.length + ' vs ' + SC.length); SC.forEach((s, i) => s.d = TIMING.durs[i]); }
else SC.forEach(s => s.d = 2);
