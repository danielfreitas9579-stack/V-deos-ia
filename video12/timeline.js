// Vídeo 12: "E SE VOCÊ PEGASSE SUA NAMORADA COM SEU MELHOR AMIGO?" (virada: festa surpresa)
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

const JU = 'ju', PE = 'pedro';
function cake(c, x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s);
  rr(c, -220, -60, 440, 160, 30); fillStroke(c, '#ff9fc4', 12); rr(c, -170, -200, 340, 150, 30); fillStroke(c, '#fff0f6', 12);
  for (let i = 0; i < 8; i++) circle(c, -190 + i * 55, -60, 18, '#ff5a8a', 6);
  [-90, 0, 90].forEach((cx, i) => { rr(c, cx - 10, -290, 20, 90, 6); fillStroke(c, ['#4dcfff', '#ffd400', '#3dff6e'][i], 5); const f = 1 + 0.2 * Math.sin(t * 20 + i); c.beginPath(); c.ellipse(cx, -310, 12 * f, 22 * f, 0, 0, 7); c.fillStyle = '#ffb000'; c.fill(); });
  c.restore(); }
function balloon(c, x, y, s, col, t, i = 0) { c.save(); c.translate(x, y + Math.sin(t * 2 + i) * 14); c.scale(s, s); c.beginPath(); c.moveTo(0, 90); c.quadraticCurveTo(20, 200, -10, 300); c.lineWidth = 5; c.strokeStyle = '#555'; c.stroke(); c.beginPath(); c.ellipse(0, 0, 70, 90, 0, 0, 7); fillStroke(c, col, 10); c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(-24, -30, 14, 24, -0.4, 0, 7); c.fill(); c.restore(); }
function banner(c, y, txt, t) { c.beginPath(); c.moveTo(-50, y); for (let i = 0; i <= 10; i++) c.lineTo(i * 118, y + (i % 2 ? 40 : 0)); c.lineWidth = 6; c.strokeStyle = '#555'; c.stroke();
  [...txt].forEach((ch, i) => { const x = 70 + i * (940 / txt.length); c.save(); c.translate(x, y + 30); c.beginPath(); c.moveTo(-45, 0); c.lineTo(45, 0); c.lineTo(0, 110); c.closePath(); fillStroke(c, ['#ff3ea5', '#ffd400', '#1e6bff', '#16b84e'][i % 4], 6); c.font = '54px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText(ch, 0, 42); c.restore(); }); }
function bakery(c, t) { c.fillStyle = '#f6c98d'; c.fillRect(-100, -100, W + 200, 2100); c.fillStyle = '#9a6a3a'; c.fillRect(-100, 1450, W + 200, 600);
  for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-60 + i * 200, 260); c.lineTo(140 + i * 200, 260); c.lineTo(140 + i * 200, 380); c.quadraticCurveTo(40 + i * 200, 430, -60 + i * 200, 380); c.closePath(); fillStroke(c, i % 2 ? '#fff' : '#c0392b', 10); }
  c.font = '90px Luckiest'; c.textAlign = 'center'; c.fillStyle = '#5a2d14'; c.fillText('PADARIA', 540, 200);
  rr(c, 120, 480, 840, 760, 20); c.fillStyle = '#d9f2ff'; c.fill(); }
function windowMullions(c) { rr(c, 120, 480, 840, 760, 20); c.lineWidth = 22; c.strokeStyle = '#5a2d14'; c.stroke(); c.beginPath(); c.moveTo(540, 480); c.lineTo(540, 1240); c.moveTo(120, 860); c.lineTo(960, 860); c.lineWidth = 16; c.stroke(); c.fillStyle = 'rgba(255,255,255,0.25)'; c.beginPath(); c.moveTo(160, 1100); c.lineTo(360, 520); c.lineTo(420, 520); c.lineTo(220, 1100); c.fill(); }
function chatScreen(c, x, y, s, t, seen) { phone(c, x, y, s, 0, false); c.save(); c.translate(x, y); c.scale(s, s); rr(c, -58, -112, 116, 224, 12); c.fillStyle = '#e9f7ef'; c.fill();
  rr(c, -50, -100, 100, 28, 8); c.fillStyle = '#2db84b'; c.fill(); c.font = '16px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('PEDRO', 0, -86);
  rr(c, -20, -50, 70, 30, 10); c.fillStyle = '#c8f7c5'; c.fill(); c.fillStyle = INK; c.font = '14px Luckiest'; c.fillText('BOM DIA', 15, -35);
  if (seen) { c.fillStyle = '#34b7f1'; c.font = '13px Luckiest'; c.fillText('✓✓ VISTO', 10, -5); } c.restore(); }
function heartBreak(c, x, y, s, k) { c.save(); c.translate(x, y); c.scale(s, s); [[-1, -k * 20], [1, k * 20]].forEach(([sd, dx]) => { c.save(); c.translate(dx, 0); c.rotate(sd * k * 0.2); c.beginPath(); c.moveTo(0, 60); c.bezierCurveTo(sd * -10, 30, sd * -10 * 0, 0, 0, -30); c.bezierCurveTo(sd * 50, -70, sd * 90, -10, 0, 60); fillStroke(c, '#ff3366', 8); c.restore(); }); c.restore(); }

const SCENES = [
  // 0 gancho
  { draw: (c, lt, t) => {
      rays(c, 540, 760, 'red', t);
      charAt(c, JU, 'happy', t, 380, 700, 0.55, {}); charAt(c, PE, 'happy', t, 700, 720, 0.55, {});
      c.save(); c.fillStyle = 'rgba(0,0,0,0.0)'; c.restore();
      charAt(c, LEO, 'shocked', t, 540, 1330, 0.6, { sync: true });
      heartBreak(c, 860, 1080, 1.2, clamp((lt - 0.8) / 0.4, 0, 1));
    },
    over: (c, lt) => seal(c, 'E SE...?', 540, 230, pop(lt - 0.05), '#ffd400', -0.08, 150),
    cap: [['Sua namorada... com o seu', 0], ['MELHOR AMIGO?', 1]] },
  // 1 esconde o celular
  { draw: (c, lt, t) => { rays(c, 540, 760, 'pink', t); full(c, JU, 'sweat', null, t, { dx: -60 }); phone(c, 900, 1200, 0.9, 0.4); },
    over: (c, lt) => seal(c, 'ESCONDENDO...', 540, 250, pop(lt - 0.6), '#fff', -0.05, 110, '#ff3ea5'),
    cap: [['Ela passou a', 0], ['ESCONDER O CELULAR.', 1]] },
  // 2 desliga a tela
  { draw: (c, lt, t) => { rays(c, 540, 760, 'purple', t); charAt(c, LEO, 'shocked', t, 260, 1150, 0.5, { sync: true }); charAt(c, JU, 'smile', t, 720, 820, 0.7, {}); phone(c, 880, 1240, 0.8, -0.2, lt < 1.2); },
    over: (c, lt) => { if (lt > 1.2) seal(c, 'TELA OFF', 540, 250, pop(lt - 1.2), '#111', -0.05, 120, '#fff'); },
    cap: [['Ela', 0], ['DESLIGAVA A TELA.', 1]] },
  // 3 amigo sumiu
  { draw: (c, lt, t) => { rays(c, 540, 760, 'navy', t); charAt(c, LEO, 'cry', t, 300, 900, 0.6, { sync: true }); chatScreen(c, 800, 1000, 2.2 * pop(lt - 0.2), t, lt > 1.6); },
    over: (c, lt) => seal(c, 'VISUALIZOU...', 540, 250, pop(lt - 1.6), '#34b7f1', -0.05, 110, '#fff'),
    cap: [['Seu melhor amigo não respondia nem o', 0], ['BOM DIA.', 1]] },
  // 4 padaria
  { draw: (c, lt, t) => {
      bakery(c, t); c.save(); rr(c, 120, 480, 840, 760, 20); c.clip(); charAt(c, JU, 'happy', t, 420, 1000, 0.6, {}); charAt(c, PE, 'happy', t, 660, 1000, 0.6, {}); c.restore(); windowMullions(c);
      charAt(c, LEO, 'shocked', t, 160, 1500, 0.55, { sync: true });
    },
    over: (c, lt) => seal(c, 'SÁBADO', 540, 380, pop(lt - 0.05), '#111', -0.05, 110, '#fff'),
    cap: [['Os dois juntos...', 0], ['COCHICHANDO NA PADARIA.', 1, 1.6]] },
  // 5 modo detetive
  { draw: (c, lt, t) => { c.fillStyle = '#071430'; c.fillRect(-100, -100, W + 200, 2100); codeRain(c, t); full(c, LEO, 'angry', null, t, { sync: true, after: (cx) => { sunglasses(cx, 0, -60, 1.7); circle(cx, 330, 520, 130, null, 18); cx.beginPath(); cx.moveTo(420, 610); cx.lineTo(540, 740); cx.lineWidth = 36; cx.strokeStyle = '#6b4428'; cx.stroke(); } }); },
    over: (c, lt) => seal(c, 'MODO DETETIVE', 540, 250, pop(lt - 0.6), '#7fd4ff', -0.05, 110, '#071430'),
    cap: [['Você ativou o', 0], ['MODO DETETIVE.', 1]] },
  // 6 pista 1 bolo
  { draw: (c, lt, t) => { rays(c, 540, 760, 'yellow', t); charAt(c, JU, 'happy', t, 300, 860, 0.6, {}); cake(c, 760, 1250, 1.0 * pop(lt - 0.6), t); },
    over: (c, lt) => seal(c, 'PISTA 1', 540, 250, pop(lt - 0.05), '#ffd400', -0.05, 130),
    cap: [['Ela comprou um', 0], ['BOLO ENORME.', 1]] },
  // 7 pista 2 balões
  { draw: (c, lt, t) => { rays(c, 540, 760, 'green', t); charAt(c, PE, 'happy', t, 360, 900, 0.62, {}); ['#ff3ea5', '#1e6bff', '#ffd400', '#16b84e'].forEach((col, i) => { const s = pop(lt - 0.4 - i * 0.15); if (s) balloon(c, 680 + (i % 2) * 180, 520 + Math.floor(i / 2) * 230, 1.0 * s, col, t, i); }); },
    over: (c, lt) => seal(c, 'PISTA 2', 540, 250, pop(lt - 0.05), '#ffd400', -0.05, 130),
    cap: [['Ele carregava uma sacola de', 0], ['BALÕES.', 1]] },
  // 8 pista 3
  { draw: (c, lt, t) => { c.fillStyle = '#1b2448'; c.fillRect(-100, -100, W + 200, 2100); charAt(c, LEO, 'shocked', t, 540, 900, 0.75, { sync: true, glow: true }); },
    over: (c, lt) => seal(c, 'PISTA 3', 540, 250, pop(lt - 0.05), '#ffd400', -0.05, 130),
    cap: [['Você ouviu ela', 0], ['COCHICHANDO...', 1]] },
  // 9 "ele não pode descobrir"
  { draw: (c, lt, t) => { rays(c, 540, 760, 'crimson', t); charAt(c, JU, 'smile', t, 380, 820, 0.7, { sync: true }); charAt(c, PE, 'shocked', t, 760, 860, 0.65, {}); },
    cap: [['"Ele não pode', 0], ['DESCOBRIR!"', 1]] },
  // 10 rehook
  { shake: shout(0.6), draw: (c, lt, t) => { c.fillStyle = Math.floor(lt * 6) % 2 ? '#3a0606' : '#5a0a0a'; c.fillRect(-100, -100, W + 200, 2100); heartBreak(c, 540, 1000, 3.2, 0.5 + 0.5 * Math.sin(t * 6)); },
    over: (c, lt) => { const s = pop(lt - 0.05); c.save(); c.translate(540, 360); c.scale(s, s); outlined(c, 'MAS O PIOR...', 0, 0, 150, '#fff', INK, 34); c.restore(); }, cap: [] },
  // 11
  { shake: shout(0.8), draw: (c, lt, t) => { c.fillStyle = Math.floor(lt * 6) % 2 ? '#5a0a0a' : '#3a0606'; c.fillRect(-100, -100, W + 200, 2100); full(c, LEO, 'angry', null, t, { dy: 200, s: 1.2 }); },
    over: (c, lt) => { const s = pop(lt - 0.05); c.save(); c.translate(540, 330); c.scale(s, s); outlined(c, 'AINDA ESTAVA', 0, -90, 120, '#fff', INK, 30); outlined(c, 'POR VIR...', 0, 60, 150, '#ffd400', INK, 34); c.restore(); }, cap: [] },
  // 12 convite
  { draw: (c, lt, t) => { rays(c, 540, 760, 'pink', t); charAt(c, LEO, 'sweat', t, 300, 900, 0.6, { sync: true }); phone(c, 800, 1050, 1.8, 0, false); c.save(); c.translate(800, 1050); c.scale(1.8, 1.8); rr(c, -58, -112, 116, 224, 12); c.fillStyle = '#ffe3ef'; c.fill(); rr(c, -50, -60, 100, 70, 10); c.fillStyle = '#ff5a8a'; c.fill(); c.font = '13px Luckiest'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('VEM NA CASA', 0, -38); c.fillText('DO PEDRO', 0, -22); c.fillText('SEXTA 20H', 0, -6); c.restore(); },
    over: (c, lt) => seal(c, 'SEXTA', 540, 250, pop(lt - 0.2), '#111', -0.05, 120, '#fff'),
    cap: [['Ela te chamou pra ir na', 0], ['CASA DO SEU AMIGO.', 1]] },
  // 13 sala escura
  { draw: (c, lt, t) => { c.fillStyle = '#05060a'; c.fillRect(-100, -100, W + 200, 2100); c.save(); c.globalAlpha = 0.9; charAt(c, LEO, 'angry', t, 540, 900, 0.75, { sync: true }); c.restore(); const g = c.createRadialGradient(540, 760, 120, 540, 760, 700); g.addColorStop(0, 'rgba(0,0,0,0.1)'); g.addColorStop(1, 'rgba(0,0,0,0.92)'); c.fillStyle = g; c.fillRect(0, 0, W, H); },
    over: (c, lt) => seal(c, 'PRONTO PRA BRIGAR', 540, 250, pop(lt - 0.6), '#e0262b', -0.05, 90, '#fff'),
    cap: [['Você entrou... e a luz tava', 0], ['APAGADA.', 1, 1.6]] },
  // 14 SURPRESA!
  { shake: lt => lt < 0.6 ? 1.4 : 0,
    draw: (c, lt, t) => { rays(c, 540, 760, 'yellow', t); banner(c, 300, 'PARABÉNS!', t);
      for (let i = 0; i < 5; i++) crowdPerson(c, 120 + i * 210, 1580, 0.85, t, i, ['#ff3ea5', '#1e6bff', '#16b84e', '#ffb000', '#8a3ffc'][i]);
      charAt(c, JU, 'happy', t, 280, 900, 0.55, {}); charAt(c, PE, 'happy', t, 800, 900, 0.55, {}); cake(c, 540, 1250, 0.9, t);
      ['#ff3ea5', '#1e6bff', '#ffd400', '#16b84e'].forEach((col, i) => balloon(c, [80, 1000, 160, 920][i], [600, 620, 900, 880][i], 0.8, col, t, i)); confetti(c, t, 70, 3);
      if (lt < 0.25) { c.fillStyle = `rgba(255,255,255,${1 - lt / 0.25})`; c.fillRect(0, 0, W, H); } },
    over: (c, lt) => { const s = pop(lt - 0.05); c.save(); c.translate(540, 560); c.scale(s, s); outlined(c, 'SURPRESA!', 0, 0, 170, '#ffd400', INK, 36); c.restore(); }, cap: [] },
  // 15 festa surpresa
  { draw: (c, lt, t) => { rays(c, 540, 760, 'pink', t); full(c, LEO, 'shocked', null, t, { sync: true }); confetti(c, t, 50, 6); },
    over: (c, lt) => seal(c, 'FESTA SURPRESA!', 540, 250, pop(lt - 0.4), '#ffd400', -0.05, 110),
    cap: [['Era a sua', 0], ['FESTA SURPRESA!', 1]] },
  // 16 bolo, balões
  { draw: (c, lt, t) => { rays(c, 540, 760, 'cyan', t); cake(c, 540, 1150, 1.4, t); ['#ff3ea5', '#1e6bff', '#ffd400', '#16b84e'].forEach((col, i) => balloon(c, [150, 930, 260, 820][i], [460, 480, 760, 740][i], 1.0, col, t, i)); },
    over: (c, lt) => seal(c, 'TUDO PRA VOCÊ', 540, 250, pop(lt - 1.4), '#fff', -0.05, 110, '#ff3ea5'),
    cap: [['O bolo, os balões, o segredo...', 0], ['ERA TUDO PRA VOCÊ.', 1, 1.6]] },
  // 17 vergonha
  { draw: (c, lt, t) => { rays(c, 540, 760, 'red', t); full(c, LEO, 'cry', null, t, { sync: true, after: (cx) => { cx.fillStyle = 'rgba(255,40,40,0.35)'; cx.beginPath(); cx.ellipse(-200, 60, 80, 45, 0, 0, 7); cx.ellipse(200, 60, 80, 45, 0, 0, 7); cx.fill(); } }); },
    over: (c, lt) => seal(c, 'QUE VERGONHA', 540, 250, pop(lt - 1.0), '#fff', -0.05, 110, '#e0262b'),
    cap: [['Quase chorando...', 0], ['DE VERGONHA.', 1, 1.4]] },
  // 18 CTA
  { draw: (c, lt, t) => { rays(c, 540, 760, 'purple', t); charAt(c, JU, 'happy', t, 200, 860, 0.45, {}); charAt(c, LEO, 'smile', t, 540, 820, 0.5, { sync: true }); charAt(c, PE, 'happy', t, 880, 860, 0.45, {}); },
    over: (c, lt, d, t) => {
      const p1 = 1 + 0.07 * Math.sin(t * 9), p2 = 1 + 0.07 * Math.sin(t * 9 + Math.PI);
      button(c, 'DESCONFIARIA', 285, 1300, pop(lt - 0.2) * p1, '#e0262b');
      button(c, 'CONFIARIA', 795, 1300, pop(lt - 0.35) * p2, '#16b84e');
      seal(c, 'E VOCÊ?', 540, 250, pop(lt - 0.05), '#ffd400', -0.05, 150);
    },
    cap: [['Teria desconfiado também?', 0], ['COMENTA AÍ!', 1]] },
];
const SC = SCENES.slice();
if (window.TIMING) { if (TIMING.durs.length !== SC.length) throw new Error('timing ' + TIMING.durs.length + ' vs ' + SC.length); SC.forEach((s, i) => s.d = TIMING.durs[i]); }
else SC.forEach(s => s.d = 2);
