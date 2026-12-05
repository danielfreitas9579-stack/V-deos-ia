// Vídeo 8 (parte 2): "A VINGANÇA DA BIA"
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
  const pk = kind === 'pink';
  c.save(); c.globalCompositeOperation = 'lighter';
  [-120, 120].forEach(x => { const g = c.createRadialGradient(x, -60, 5, x, -60, 150); g.addColorStop(0, pk ? 'rgba(255,150,220,0.95)' : 'rgba(120,220,255,0.95)'); g.addColorStop(0.35, pk ? 'rgba(255,60,170,0.5)' : 'rgba(60,160,255,0.5)'); g.addColorStop(1, 'rgba(255,0,120,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, -60, 150, 0, 7); c.fill(); });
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

const SCENES = [
  // 0 gancho
  { draw: (c, lt, t) => { pinkBg(c, t); full(c, BIA, 'happy', null, t, { sync: true, glow: 'pink' }); },
    over: (c, lt) => seal(c, 'MODO MENTALISTA', 540, 250, pop(lt - 0.1), '#ff7ad1', -0.05, 100, '#2a0b26'),
    cap: [['Meu irmão virou mentalista... então eu virei', 0], ['UMA TAMBÉM.', 1, 1.6]] },
  // 1 recap
  { draw: (c, lt, t) => { plan(c, t); [[2.6, 2.6], [8, 2.5], [5.2, 7.8]].forEach(([x, z], i) => { const [a, b] = pp(x, z); crossMark(c, a, b, pop(lt - 1.0 - i * 0.5) * 1.6); }); },
    over: (c, lt) => seal(c, '3 ALARMES FALSOS', 540, 250, pop(lt - 0.2), '#ff3ea5', -0.05, 96, '#fff'),
    cap: [['Ele me fez gritar', 0], ['TRÊS NOITES À TOA.', 1]] },
  // 2 ouviu pela parede
  { draw: (c, lt, t) => {
      nightRoom(c, t, '#2a1a4a'); c.fillStyle = '#e6dccd'; c.fillRect(640, 0, 60, 1300);
      charAt(c, BIA, 'smile', t, 380, 900, 0.7, { sync: true });
      for (let i = 0; i < 3; i++) { const ph = (t * 1.5 + i / 3) % 1; c.globalAlpha = 1 - ph; c.beginPath(); c.arc(700, 760, 60 + ph * 220, -0.7, 0.7); c.lineWidth = 12; c.strokeStyle = '#ffd400'; c.stroke(); } c.globalAlpha = 1;
      c.font = '46px Luckiest'; c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,0.85)'; c.fillText('"...EU USO A BIA..."', 760, 1180);
    },
    cap: [['Mas eu ouvi tudo...', 0], ['PELA PAREDE.', 1]] },
  // 3 ativando
  { draw: (c, lt, t) => {
      pinkBg(c, t); const p = easeOut(clamp(lt / 0.8, 0, 1)); full(c, BIA, 'angry', null, t, { sync: true, glow: lt > 0.6 ? 'pink' : false, s: 1.1 + p * 0.25 });
      if (lt > 0.6 && lt < 0.8) { c.fillStyle = 'rgba(255,170,230,0.7)'; c.fillRect(0, 0, W, H); }
    },
    over: (c, lt) => seal(c, 'ATIVADO', 540, 250, pop(lt - 0.7), '#ff7ad1', -0.06, 140, '#2a0b26'),
    cap: [['Ativando... o', 0], ['MODO MENTALISTA.', 1]] },
  // 4 ponto fraco 1
  { draw: (c, lt, t) => {
      plan(c, t, true); codeRain(c, t, 'rgba(255,120,210,0.25)');
      const [a, b] = pp(0.6, 8.6); const s = pop(lt - 0.6); if (s) { c.save(); c.translate(a + 110, b); c.scale(s, s); rr(c, -60, -34, 120, 68, 30); fillStroke(c, '#fff', 8); phone(c, 0, -10, 0.35, 0.3); c.restore(); circle(c, a + 110, b, 90 + 10 * Math.sin(t * 5), null, 8); }
    },
    over: (c, lt) => seal(c, 'PONTO FRACO 1', 540, 250, pop(lt - 0.1), '#ff7ad1', -0.05, 110, '#2a0b26'),
    cap: [['Ele dorme com o celular', 0], ['DEBAIXO DO TRAVESSEIRO.', 1]] },
  // 5 policial ama prova
  { draw: (c, lt, t) => { rays(c, 540, 760, 'navy', t); full(c, PAI, 'smile', null, t, { dx: 60, after: (cx) => { circle(cx, 120, -60, 120, null, 18); cx.beginPath(); cx.moveTo(200, 30); cx.lineTo(320, 200); cx.lineWidth = 34; cx.strokeStyle = '#6b4428'; cx.stroke(); } }); },
    over: (c, lt) => { seal(c, 'PONTO FRACO 2', 540, 250, pop(lt - 0.1), '#ff7ad1', -0.05, 110, '#2a0b26'); seal(c, 'AMA UMA PROVA', 540, 430, pop(lt - 2.0), '#ffd400', 0.05, 100); },
    cap: [['O papai é policial... e policial', 0], ['AMA UMA PROVA.', 1, 1.8]] },
  // 6 filha perfeita
  { draw: (c, lt, t) => { rays(c, 540, 760, 'pink', t); full(c, BIA, 'happy', null, t, { sync: true, after: (cx) => halo(cx, t) }); },
    over: (c, lt) => seal(c, 'FILHA PERFEITA', 540, 250, pop(lt - 0.6), '#fff', -0.05, 110, '#ff3ea5'),
    cap: [['Virar a', 0], ['FILHA PERFEITA.', 1]] },
  // 7 louça, lição, cama
  { draw: (c, lt, t) => {
      kitchenBg(c, t); charAt(c, BIA, 'happy', t, 380, 760, 0.62, { sync: true, after: (cx) => halo(cx, t) });
      for (let i = 0; i < 4; i++) plate(c, 260 + i * 30, 1240 - i * 28, 1.1);
      for (let i = 0; i < 8; i++) { const ph = (t * 0.8 + i / 8) % 1; c.globalAlpha = 1 - ph; circle(c, 160 + rnd(i) * 300, 1200 - ph * 250, 14 + rnd(i * 3) * 14, '#e8fbff', 4); } c.globalAlpha = 1;
      checkItem(c, 'LOUÇA', 760, 420, pop(lt - 0.3)); checkItem(c, 'LIÇÃO', 760, 560, pop(lt - 1.2)); checkItem(c, 'CAMA 20H', 760, 700, pop(lt - 2.1));
    },
    cap: [['Lavei a louça... fiz a lição... e', 0], ['DORMI CEDINHO.', 1, 2.0]] },
  // 8 celular devolvido
  { draw: (c, lt, t) => {
      breakfastBg(c, t);
      charAt(c, BIA, 'stars', t, 300, 820, 0.55, { sync: true });
      charAt(c, PAI, 'happy', t, 790, 820, 0.6, {});
      charAt(c, LEO, 'shocked', t, 860, 1350, 0.32, {});
      const f = fly(lt, 1.0, 0.5, [790, 1100], [380, 1050]); if (f) { phone(c, f.x, f.y, 0.7, -0.2); phoneGlow(c, f.x, f.y, 230); }
      if (lt > 1.5) confetti(c, t, 40, 6);
    },
    over: (c, lt) => seal(c, 'DEVOLVIDO!', 540, 250, pop(lt - 1.4), '#3dff6e', -0.05, 130, '#111'),
    cap: [['Celular devolvido.', 0], ['POR BOM COMPORTAMENTO.', 1, 1.6]] },
  // 9 rehook
  { shake: shout(0.6),
    draw: (c, lt, t) => { pinkBg(c, t); if (Math.floor(lt * 6) % 2) { c.fillStyle = 'rgba(255,40,140,0.25)'; c.fillRect(0, 0, W, H); } full(c, BIA, 'angry', null, t, { sync: true, glow: 'pink', dy: 140 }); },
    over: (c, lt) => { const s = pop(lt - 0.05); c.save(); c.translate(540, 300); c.scale(s, s); outlined(c, 'MAS O PIOR...', 0, 0, 150, '#fff', INK, 34); c.restore(); }, cap: [] },
  // 10
  { shake: shout(0.8),
    draw: (c, lt, t) => { pinkBg(c, t); full(c, BIA, 'happy', null, t, { glow: 'pink', dy: 160, s: 1.45 }); },
    over: (c, lt) => { const s = pop(lt - 0.05); c.save(); c.translate(540, 260); c.scale(s, s); outlined(c, 'AINDA ESTAVA', 0, -90, 120, '#fff', INK, 30); outlined(c, 'POR VIR...', 0, 60, 150, '#ff7ad1', INK, 34); c.restore(); }, cap: [] },
  // 11 2h: pulando as tábuas
  { draw: (c, lt, t) => {
      c.fillStyle = '#1b2448'; c.fillRect(-100, -100, W + 200, 2100);
      for (let i = 0; i < 8; i++) { rr(c, i * 140 - 20, 1250, 140, 90, 6); fillStroke(c, [1, 4, 6].includes(i) ? '#c0392b' : '#8a5a36', 8); }
      const p = clamp(lt / (DURS[11] || 3.5), 0, 1), x = lerp(120, 960, p), hop = Math.abs(Math.sin(p * Math.PI * 3)) * 220;
      charAt(c, BIA, 'smile', t, x, 700 - hop, 0.4, { sync: true, glow: 'pink' });
    },
    over: (c, lt) => seal(c, '02:00', 540, 250, pop(lt - 0.05), '#111', -0.05, 140, '#ff3030'),
    cap: [['Pulei as', 0], ['TRÊS TÁBUAS', 1], ['que rangem...', 0]] },
  // 12 jogou a noite toda: bateria 2%
  { draw: (c, lt, t) => {
      c.fillStyle = '#0b0f1e'; c.fillRect(-100, -100, W + 200, 2100);
      if (lt < 1.6) { charAt(c, BIA, 'stars', t, 540, 820, 0.8, { sync: true }); phone(c, 560, 1200, 1.0, 0); phoneGlow(c, 540, 1000, 500); }
      else battery(c, 540, 900, 1.15 * pop(lt - 1.6, 0.3), t);
    },
    over: (c, lt) => { if (lt >= 1.6) seal(c, 'QUENTINHO', 540, 250, pop(lt - 2.2), '#ff8a00', -0.05, 120, '#fff'); },
    cap: [['Bateria:', 0], ['DOIS POR CENTO.', 1, 1.6]] },
  // 13 devolve e cochicha
  { draw: (c, lt, t) => {
      nightRoom(c, t); bed(c, 420, 1300, 0.95); charAt(c, LEO, 'sleep', t, 400, 1020, 0.55, {}); rr(c, 60, 1180, 700, 260, 60); fillStroke(c, '#2f7f9a', 14);
      charAt(c, BIA, 'happy', t, 860, 1150, 0.4, { sync: true });
      const s = pop(lt - 1.8); if (s) { c.save(); c.translate(720, 560); c.scale(s, s); bubble(c, 'ACHO QUE ELE TÁ JOGANDO...', 0, 0, 700, 140, 120, 150, 50); c.restore(); }
    },
    cap: [['E cochichei pro papai:', 0], ['"ACHO QUE ELE TÁ JOGANDO."', 1, 1.8]] },
  // 14 pai: isso é prova!
  { shake: shout(0.7),
    draw: (c, lt, t) => {
      rays(c, 540, 760, 'crimson', t);
      full(c, PAI, 'angry', null, t, { sync: true, dx: -60 });
      phone(c, 860, 1200, 0.9, 0.3); for (let i = 0; i < 3; i++) { const ph = (t * 1.3 + i / 3) % 1; c.globalAlpha = 1 - ph; c.beginPath(); c.moveTo(820 + i * 40, 1030 - ph * 150); c.quadraticCurveTo(850 + i * 40, 980 - ph * 150, 820 + i * 40, 930 - ph * 150); c.lineWidth = 10; c.strokeStyle = '#ff8a50'; c.stroke(); } c.globalAlpha = 1;
    },
    over: (c, lt) => seal(c, 'ISSO É PROVA!', 540, 250, pop(lt - 2.4), '#ffd400', -0.05, 120),
    cap: [['Celular quente, bateria acabando...', 0], ['ISSO É PROVA!', 1, 2.4]] },
  // 15 Léo: mas eu tava dormindo!
  { shake: shout(0.8),
    draw: (c, lt, t) => { rays(c, 540, 760, 'blue', t); full(c, LEO, 'shocked', null, t, { sync: true }); },
    over: (c, lt) => { const s = pop(lt - 0.6); if (s) { c.save(); c.translate(840, 280); c.scale(s, s); outlined(c, '???', 0, 0, 130, '#ffd400', INK, 26); c.restore(); } },
    cap: [['MAS EU TAVA', 1], ['DORMINDO!', 1]] },
  // 16 confiscado de novo
  { draw: (c, lt, t) => {
      rays(c, 540, 760, 'navy', t);
      charAt(c, PAI, 'angry', t, 720, 820, 0.95, {}); charAt(c, LEO, 'cry', t, 260, 1150, 0.6, {});
      const f = fly(lt, 0.6, 0.4, [300, 1200], [880, 1080]); phone(c, f ? f.x : 300, f ? f.y : 1200, 0.8, 0.3);
    },
    over: (c, lt) => seal(c, 'CONFISCADO DE NOVO!', 540, 250, pop(lt - 0.9), '#ff3030', -0.05, 90, '#fff'),
    cap: [['Celular dele:', 0], ['CONFISCADO DE NOVO.', 1]] },
  // 17 irmã mais nova é melhor
  { draw: (c, lt, t) => {
      rays(c, 540, 760, 'pink', t);
      full(c, BIA, 'happy', null, t, { sync: true, after: (cx) => sunglasses(cx, 0, -60, 1.7) });
      for (let i = 0; i < 10; i++) { const a = t * 1.5 + i * Math.PI / 5, r = 420; starPath(c, 540 + Math.cos(a) * r, 860 + Math.sin(a) * r * 1.4, 46, 20, 5, t * 4 + i); fillStroke(c, i % 2 ? '#ffd400' : '#fff', 8); }
    },
    over: (c, lt) => seal(c, 'BIA 1 x 1 LÉO', 540, 250, pop(lt - 0.3), '#ff7ad1', -0.05, 120, '#2a0b26'),
    cap: [['Mas irmã mais nova', 0], ['É MELHOR.', 1, 1.6]] },
  // 18 CTA
  { draw: (c, lt, t) => {
      rays(c, 540, 760, 'purple', t);
      charAt(c, BIA, 'smile', t, 300, 780, 0.6, { sync: true, glow: 'pink' });
      charAt(c, LEO, 'angry', t, 790, 780, 0.6, { glow: true });
    },
    over: (c, lt, d, t) => {
      const p1 = 1 + 0.07 * Math.sin(t * 9), p2 = 1 + 0.07 * Math.sin(t * 9 + Math.PI);
      button(c, 'A BIA', 285, 1250, pop(lt - 0.2) * p1, '#ff3ea5');
      button(c, 'O LÉO', 795, 1250, pop(lt - 0.35) * p2, '#2f7fd0');
      seal(c, 'PARTE 3?', 540, 250, pop(lt - 0.05), '#ffd400', -0.05, 150);
    },
    cap: [['Quem venceu:', 0], ['EU OU O LÉO?', 1]] },
];
const SC = SCENES.slice();
if (window.TIMING) { if (TIMING.durs.length !== SC.length) throw new Error('timing ' + TIMING.durs.length + ' vs ' + SC.length); SC.forEach((s, i) => s.d = TIMING.durs[i]); }
else SC.forEach(s => s.d = 2);
