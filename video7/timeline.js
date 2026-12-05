// Vídeo 7: "MINHA IRMÃ ME DEDUROU... E EU VIREI UM MENTALISTA"
const LEO = 'voce', BIA = 'bia', PAI = 'pai';
const DURS = (window.TIMING && TIMING.durs) || [];
const EV = {};

function full(c, who, expr, pal, t, opts = {}) {
  if (pal) rays(c, 540, 760, pal, t);
  c.save(); c.translate(540 + (opts.dx || 0), 800 + (opts.dy || 0)); c.rotate(opts.rot || 0); c.scale(opts.s || 1.32, opts.s || 1.32);
  drawChar(c, who, expr, t, opts); if (opts.glow) glowEyes(c, t); if (opts.after) opts.after(c, t); c.restore();
}
function charAt(c, who, expr, t, x, y, s, opts = {}) { c.save(); c.translate(x, y); c.scale(s, s); drawChar(c, who, expr, t, opts); if (opts.glow) glowEyes(c, t); if (opts.after) opts.after(c, t); c.restore(); }
function glowEyes(c, t) {
  c.save(); c.globalCompositeOperation = 'lighter';
  [-120, 120].forEach(x => { const g = c.createRadialGradient(x, -60, 5, x, -60, 150); g.addColorStop(0, 'rgba(120,220,255,0.95)'); g.addColorStop(0.35, 'rgba(60,160,255,0.5)'); g.addColorStop(1, 'rgba(0,80,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, -60, 150, 0, 7); c.fill(); });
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

const SCENES = [
  // 0 gancho
  { draw: (c, lt, t) => { c.fillStyle = '#071430'; c.fillRect(-100, -100, W + 200, 2100); codeRain(c, t); full(c, LEO, 'smile', null, t, { sync: true, glow: true }); },
    over: (c, lt) => seal(c, 'MODO MENTALISTA', 540, 250, pop(lt - 0.1), '#7fd4ff', -0.05, 100, '#071430'),
    cap: [['Minha irmã me dedurou... e eu virei um', 0], ['MENTALISTA.', 1]] },
  // 1 1h da manhã jogando
  { draw: (c, lt, t) => {
      nightRoom(c, t); bed(c, 540, 1300, 1.0);
      charAt(c, LEO, 'stars', t, 520, 1000, 0.62, { sync: true });
      rr(c, 160, 1200, 760, 260, 60); fillStroke(c, '#2f7f9a', 14);
      phone(c, 560, 1130, 0.9, 0.1); phoneGlow(c, 540, 1000, 420);
    },
    over: (c, lt) => seal(c, '01:00', 540, 250, pop(lt - 0.05), '#111', -0.05, 140, '#ff3030'),
    cap: [['Eu tava na', 0], ['PARTIDA DA MINHA VIDA...', 1]] },
  // 2 Bia viu a luz
  { draw: (c, lt, t) => {
      nightRoom(c, t, '#16204a');
      door(c, 620, 520, 900, 0.6);
      c.save(); c.beginPath(); c.rect(620, 0, 300, 1500); c.clip(); charAt(c, BIA, 'happy', t, 760 - (1 - easeOut(clamp(lt / 0.6, 0, 1))) * 200, 900, 0.75, {}); c.restore();
      phoneGlow(c, 250, 1200, 500);
    },
    over: (c, lt) => seal(c, 'DEDO-DURO', 330, 300, pop(lt - 0.6), '#ff3ea5', -0.08, 100, '#fff'),
    cap: [['...até que a minha irmã', 0], ['VIU A LUZ.', 1]] },
  // 3 PAAAI!
  { shake: shout(1.6), draw: (c, lt, t) => full(c, BIA, 'angry', 'pink', t, { sync: true }),
    over: (c, lt) => scream(c, 'PAAAAI!', 540, 300, lt), cap: [['PAAAAI!', 1]], capSize: 150 },
  // 4 pai confisca
  { draw: (c, lt, t) => {
      rays(c, 540, 760, 'navy', t);
      full(c, PAI, lt > 1.0 ? 'angry' : 'shocked', null, t, { dx: 120 });
      const f = fly(lt, 1.0, 0.4, [200, 1300], [760, 1150]); phone(c, f ? f.x : 200, f ? f.y : 1300, 0.9, f ? 0.4 : 0, true);
    },
    over: (c, lt) => { seal(c, 'POLICIAL INVESTIGATIVO', 540, 240, pop(lt - 0.1), '#fff', -0.04, 70, '#2f5d9a'); seal(c, 'CONFISCADO!', 540, 420, pop(lt - 1.4), '#ff3030', 0.05, 120, '#fff'); },
    cap: [['Em dois segundos:', 0], ['CELULAR CONFISCADO.', 1]] },
  // 5 planta: gaveta
  { draw: (c, lt, t) => {
      plan(c, t);
      const pts = [pp(1.5, 8.6), pp(3.0, 6.6), pp(3.0, 5.6), pp(7.6, 5.6), pp(7.6, 6.8), pp(6.85, 8.3)];
      dotted(c, pts, clamp(lt / 1.6, 0, 1));
      const [gx, gy] = pp(6.85, 8.3); const s = pop(lt - 1.6); if (s) { c.save(); c.translate(gx, gy); c.scale(s, s); circle(c, 0, 0, 46, '#ffd400', 10); phone(c, 0, 0, 0.25, 0, false); c.restore(); }
    },
    over: (c, lt) => { seal(c, 'COFRE: GAVETA', 540, 250, pop(lt - 1.7), '#ffd400', -0.05, 100); seal(c, 'ELE PERCEBE TUDO', 540, 1420, pop(lt - 2.3), '#fff', 0.04, 80, '#2f5d9a'); },
    cap: [['E o meu pai...', 0], ['PERCEBE TUDO.', 1]] },
  // 6 modo mentalista
  { draw: (c, lt, t) => {
      c.fillStyle = '#071430'; c.fillRect(-100, -100, W + 200, 2100); codeRain(c, t, 'rgba(120,220,255,0.7)');
      const p = easeOut(clamp(lt / 0.8, 0, 1)); full(c, LEO, 'smile', null, t, { sync: true, glow: lt > 0.6, s: 1.1 + p * 0.25 });
      if (lt > 0.6 && lt < 0.8) { c.fillStyle = 'rgba(160,230,255,0.7)'; c.fillRect(0, 0, W, H); }
    },
    over: (c, lt) => seal(c, 'ATIVADO', 540, 250, pop(lt - 0.7), '#7fd4ff', -0.06, 140, '#071430'),
    cap: [['Ativei o', 0], ['MODO MENTALISTA.', 1]] },
  // 7 análise na planta
  { draw: (c, lt, t) => {
      plan(c, t, true); codeRain(c, t, 'rgba(120,220,255,0.25)');
      const [zx, zy] = pp(9.6, 7.8); if (lt > 0.3) { const s = pop(lt - 0.3); c.save(); c.translate(zx, zy); c.scale(s, s); outlined(c, 'ZZZ', 0, Math.sin(t * 3) * 10, 70, '#9fdcff', '#071430', 14); c.restore(); }
      [[1.8, 5.6], [5.2, 5.6], [8.8, 5.6]].forEach(([x, z], i) => { const [a, b] = pp(x, z); if (lt > 1.4 + i * 0.25) { c.save(); c.translate(a, b); const s = pop(lt - 1.4 - i * 0.25); c.scale(s, s); rr(c, -40, -20, 80, 40, 6); fillStroke(c, '#ff3030', 6); c.restore(); } });
      const [bx, by] = pp(2.6, 2.5); if (lt > 3.0) { c.save(); c.translate(bx, by); const s = pop(lt - 3.0); c.scale(s * 0.15, s * 0.15); c.beginPath(); c.rect(-700, -900, 1400, 1300); c.clip(); drawChar(c, BIA, 'angry', t, {}); c.restore(); crossMark(c, bx + 70, by - 70, pop(lt - 3.3)); }
    },
    over: (c, lt) => { const items = [['SONO PESADO', 0.3, '#7fd4ff'], ['3 TÁBUAS', 1.4, '#ff3030'], ['A BIA!', 3.0, '#ff3ea5']]; items.forEach(([txt, t0, col], i) => seal(c, txt, 540, 170 + i * 115, pop(lt - t0), col, [-0.04, 0.03, -0.03][i], 64, '#071430')); },
    cap: [['E o maior problema...', 0], ['A BIA.', 1, 3.0]] },
  // 8 eu uso a Bia
  { draw: (c, lt, t) => { c.fillStyle = '#071430'; c.fillRect(-100, -100, W + 200, 2100); codeRain(c, t); full(c, LEO, 'happy', null, t, { sync: true, glow: true }); },
    over: (c, lt) => seal(c, 'PLANO: ALARME FALSO', 540, 250, pop(lt - 1.2), '#ffd400', -0.04, 80),
    cap: [['Se eu não posso passar pela Bia...', 0], ['EU USO A BIA.', 1, 1.2]] },
  // 9 noite 1: tábua
  { shake: lt => lt > 0.8 && lt < 1.3 ? 1 : 0,
    draw: (c, lt, t) => {
      c.fillStyle = '#1b2448'; c.fillRect(-100, -100, W + 200, 2100);
      for (let i = 0; i < 8; i++) { rr(c, i * 140 - 20, 1250, 140, 90, 6); fillStroke(c, i === 4 ? '#c0392b' : '#8a5a36', 8); }
      charAt(c, LEO, 'smile', t, 540, 560, 0.45, { sync: true, glow: true });
      scream(c, 'CRÉÉÉC!', 600, 1420, lt, 0.8);
    },
    over: (c, lt) => seal(c, 'NOITE 1', 540, 250, pop(lt - 0.05), '#fff', -0.06, 120, '#1b2448'),
    cap: [['Pisei na tábua', 0], ['DE PROPÓSITO.', 1]] },
  // 10 Bia grita
  { shake: shout(1.5), draw: (c, lt, t) => full(c, BIA, 'angry', 'red', t, { sync: true }),
    over: (c, lt) => scream(c, 'PAAAAI!', 540, 300, lt), cap: [['ELE TÁ PEGANDO O', 0], ['CELULAR!', 1]] },
  // 11 álibi água
  { draw: (c, lt, t) => {
      kitchenBg(c, t);
      charAt(c, LEO, 'smile', t, 330, 780, 0.6, { sync: true, after: (cx) => { rr(cx, 320, 420, 90, 150, 14); fillStroke(cx, '#bfe6ff', 10); } });
      charAt(c, PAI, 'shocked', t, 780, 900, 0.62, {});
      const s = pop(lt - 1.2); if (s) { c.save(); c.translate(860, 330); c.scale(s, s); outlined(c, '???', 0, 0, 120, '#ffd400', INK, 24); c.restore(); }
    },
    over: (c, lt) => alibi(c, 'ÁLIBI: ÁGUA', lt, 1.4),
    cap: [['...e eu tava só', 0], ['TOMANDO ÁGUA.', 1]] },
  // 12 álibi escova
  { draw: (c, lt, t) => {
      bathBg(c, t);
      charAt(c, LEO, 'happy', t, 380, 900, 0.62, { sync: true, after: (cx) => { rr(cx, 120, 120, 220, 34, 14); fillStroke(cx, '#3dc6ff', 8); for (let i = 0; i < 6; i++) circle(cx, 40 + rnd(i) * 160, 90 + rnd(i * 3) * 100, 16, '#fff', 4); } });
      charAt(c, PAI, 'sweat', t, 820, 1000, 0.55, {}); charAt(c, BIA, 'shocked', t, 920, 1300, 0.35, {});
    },
    over: (c, lt) => { seal(c, 'NOITE 2', 540, 250, pop(lt - 0.05), '#fff', -0.06, 120, '#1b2448'); alibi(c, 'ÁLIBI: ESCOVA', lt, 0.6); },
    cap: [['Noite dois:', 0], ['ESCOVANDO OS DENTES.', 1]] },
  // 13 álibi sono
  { draw: (c, lt, t) => {
      nightRoom(c, t); bed(c, 420, 1300, 0.95, '#2f7f9a');
      charAt(c, LEO, 'sleep', t, 400, 1020, 0.55, {}); rr(c, 60, 1180, 700, 260, 60); fillStroke(c, '#2f7f9a', 14);
      door(c, 760, 520, 900, 0.8); c.save(); c.beginPath(); c.rect(760, 0, 300, 1500); c.clip(); charAt(c, PAI, 'sweat', t, 900, 940, 0.6, {}); c.restore();
      c.save(); c.globalAlpha = 0.55; [-120, 120].forEach(x => { c.fillStyle = '#4a2a5a'; c.beginPath(); c.ellipse(900 + x * 0.6, 940 - 10, 50, 18, 0, 0, 7); c.fill(); }); c.restore();
    },
    over: (c, lt) => { seal(c, 'NOITE 3', 540, 250, pop(lt - 0.05), '#fff', -0.06, 120, '#1b2448'); alibi(c, 'ÁLIBI: SONO', lt, 0.8); },
    cap: [['Eu tava', 0], ['DORMINDO DE VERDADE.', 1]] },
  // 14 a Bia vigiava com o celular
  { draw: (c, lt, t) => {
      rays(c, 540, 760, 'purple', t);
      full(c, BIA, 'sweat', null, t, { dx: -60 });
      phone(c, 820, 1180, 1.1 * pop(lt - 0.6), -0.2); phoneGlow(c, 760, 1100, 420);
    },
    over: (c, lt) => seal(c, 'PEGUEI!', 540, 250, pop(lt - 1.4), '#ffd400', -0.06, 140),
    cap: [['Ela vigiava a noite toda...', 0], ['COM O CELULAR DELA.', 1, 1.2]] },
  // 15 pai confisca o da Bia
  { draw: (c, lt, t) => {
      rays(c, 540, 760, 'navy', t);
      charAt(c, PAI, 'angry', t, 700, 820, 0.95, {});
      charAt(c, BIA, 'cry', t, 260, 1150, 0.6, { sync: false });
      const f = fly(lt, 1.0, 0.4, [300, 1200], [860, 1080]); phone(c, f ? f.x : 300, f ? f.y : 1200, 0.8, 0.3);
    },
    over: (c, lt) => seal(c, 'CONFISCADO!', 540, 250, pop(lt - 1.5), '#ff3030', -0.05, 130, '#fff'),
    cap: [['Três noites acordando a casa?', 0], ['CELULAR CONFISCADO.', 1, 1.4]] },
  // 16 devolvido por bom comportamento
  { draw: (c, lt, t) => {
      breakfastBg(c, t);
      charAt(c, LEO, 'stars', t, 300, 760, 0.6, { sync: true });
      charAt(c, PAI, 'happy', t, 800, 800, 0.6, {});
      const f = fly(lt, 1.6, 0.5, [800, 1100], [380, 1000]); if (f) { phone(c, f.x, f.y, 0.75, -0.2); phoneGlow(c, f.x, f.y, 250); }
      if (lt > 2.2) confetti(c, t, 50, 4);
    },
    over: (c, lt) => seal(c, 'BOM COMPORTAMENTO', 540, 250, pop(lt - 2.0), '#3dff6e', -0.04, 82, '#111'),
    cap: [['Meu pai me devolveu por', 0], ['BOM COMPORTAMENTO.', 1, 1.8]] },
  // 17 método infalível
  { draw: (c, lt, t) => {
      rays(c, 540, 760, 'gold', t);
      full(c, LEO, 'happy', null, t, { sync: true, after: (cx) => sunglasses(cx, 0, -60, 1.7) });
      for (let i = 0; i < 10; i++) { const a = t * 1.5 + i * Math.PI / 5, r = 420; starPath(c, 540 + Math.cos(a) * r, 860 + Math.sin(a) * r * 1.4, 46, 20, 5, t * 4 + i); fillStroke(c, i % 2 ? '#ffd400' : '#fff', 8); }
    },
    over: (c, lt) => seal(c, 'MÉTODO INFALÍVEL', 540, 250, pop(lt - 0.2), '#ffd400', -0.05, 100),
    cap: [['É fazer o seu pai', 0], ['TE DEVOLVER.', 1, 1.8]] },
  // 18 reviravolta
  { draw: (c, lt, t) => {
      c.fillStyle = '#05070d'; c.fillRect(-100, -100, W + 200, 2100);
      charAt(c, LEO, 'shocked', t, 380, 1100, 0.6, {});
      const p = easeOut(clamp(lt / 0.7, 0, 1));
      c.save(); c.globalAlpha = p; charAt(c, PAI, 'smile', t, 780, 760 + (1 - p) * 100, 0.8, { sync: true, after: (cx) => { circle(cx, 120, -60, 120, null, 18); c.save(); cx.globalCompositeOperation = 'lighter'; cx.fillStyle = 'rgba(255,255,255,0.12)'; cx.beginPath(); cx.arc(120, -60, 110, 0, 7); cx.fill(); cx.restore(); cx.beginPath(); cx.moveTo(200, 30); cx.lineTo(320, 200); cx.lineWidth = 34; cx.strokeStyle = '#6b4428'; cx.stroke(); } }); c.restore();
      const g = c.createRadialGradient(700, 760, 200, 700, 760, 900); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.75)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    },
    cap: [['"Eu sei o que', 0], ['VOCÊ FEZ."', 1]] },
  // 19 CTA
  { draw: (c, lt, t) => {
      rays(c, 540, 760, 'blue', t);
      charAt(c, LEO, 'smile', t, 300, 760, 0.6, { sync: true, glow: true });
      charAt(c, PAI, 'smile', t, 800, 800, 0.6, {});
    },
    over: (c, lt, d, t) => {
      const p1 = 1 + 0.07 * Math.sin(t * 9), p2 = 1 + 0.07 * Math.sin(t * 9 + Math.PI);
      button(c, 'O LÉO', 285, 1250, pop(lt - 0.2) * p1, '#2f7fd0');
      button(c, 'O PAI', 795, 1250, pop(lt - 0.35) * p2, '#e0262b');
      seal(c, 'PARTE 2?', 540, 250, pop(lt - 0.05), '#ffd400', -0.05, 150);
    },
    cap: [['Quem é mais esperto:', 0], ['EU OU O MEU PAI?', 1]] },
];
const SC = SCENES.slice();
if (window.TIMING) { if (TIMING.durs.length !== SC.length) throw new Error('timing ' + TIMING.durs.length + ' vs ' + SC.length); SC.forEach((s, i) => s.d = TIMING.durs[i]); }
else SC.forEach(s => s.d = 2);
