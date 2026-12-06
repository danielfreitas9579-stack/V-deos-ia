// Vídeo 9: "E SE SEU CELULAR VIRASSE UMA PESSOA DE VERDADE?"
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

// ---------- o CEL: pessoa com cabeça de celular (coordenadas: cabeça centrada em 0,0 como os outros)
function drawCel(ctx, expr, t, opts = {}) {
  const bat = opts.bat == null ? 0.8 : opts.bat, m = opts.sync ? MOUTH(t) : null, off = expr === 'off';
  ctx.save();
  // corpo
  ctx.beginPath(); ctx.moveTo(-210, 300); ctx.lineTo(210, 300); ctx.lineTo(520, 440); ctx.lineTo(560, 1400); ctx.lineTo(-560, 1400); ctx.lineTo(-520, 440); ctx.closePath(); fillStroke(ctx, '#2b2f3a');
  rr(ctx, -110, 260, 220, 70, 20); fillStroke(ctx, '#3a3f4c');
  circle(ctx, 0, 700, 60, '#1e6bff', 10); ctx.font = '70px Luckiest'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText('C', 0, 706);
  // cabeça = celular
  rr(ctx, -260, -470, 520, 760, 80); fillStroke(ctx, '#15171c', 16);
  const g = ctx.createLinearGradient(0, -430, 0, 250); g.addColorStop(0, off ? '#0a0b0e' : '#5fd0ff'); g.addColorStop(1, off ? '#14161b' : '#b7ecff');
  rr(ctx, -225, -430, 450, 680, 56); ctx.fillStyle = g; ctx.fill();
  rr(ctx, -70, -440, 140, 30, 15); ctx.fillStyle = '#15171c'; ctx.fill();
  if (!off) {
    ctx.font = '40px Luckiest'; ctx.textAlign = 'left'; ctx.fillStyle = '#0d2b44'; ctx.fillText('12:30', -190, -370);
    // bateria
    const bc = bat < 0.15 ? '#ff3030' : bat < 0.4 ? '#ffb000' : '#16b84e';
    rr(ctx, 90, -395, 100, 46, 10); ctx.lineWidth = 7; ctx.strokeStyle = '#0d2b44'; ctx.stroke(); rr(ctx, 192, -382, 10, 20, 4); ctx.fillStyle = '#0d2b44'; ctx.fill();
    rr(ctx, 96, -389, Math.max(6, 88 * bat), 34, 6); ctx.fillStyle = (bat < 0.15 && Math.floor(t * 4) % 2) ? '#661010' : bc; ctx.fill();
    // olhos
    const ey = -130, ex = 105;
    if (expr === 'happy') [-ex, ex].forEach(x => { ctx.beginPath(); ctx.arc(x, ey + 20, 50, 1.15 * Math.PI, 1.85 * Math.PI); ctx.lineWidth = 18; ctx.strokeStyle = '#0d2b44'; ctx.stroke(); });
    else if (expr === 'sleep' || expr === 'weak') [-ex, ex].forEach(x => { ctx.beginPath(); ctx.arc(x, ey - 10, 46, 0.15 * Math.PI, 0.85 * Math.PI); ctx.lineWidth = 16; ctx.strokeStyle = '#0d2b44'; ctx.stroke(); });
    else { const big = expr === 'shocked' ? 75 : 55; [-ex, ex].forEach(x => { ctx.beginPath(); ctx.ellipse(x, ey, big * 0.8, big, 0, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = '#0d2b44'; ctx.stroke(); circle(ctx, x + (opts.look || 0) * 15, ey + 6, expr === 'shocked' ? 16 : 26, '#0d2b44', 1); }); }
    // sobrancelhas
    ctx.lineWidth = 22; ctx.strokeStyle = '#0d2b44'; ctx.lineCap = 'round';
    if (expr === 'angry' || expr === 'jealous') { ctx.beginPath(); ctx.moveTo(-180, -250); ctx.lineTo(-50, -200); ctx.moveTo(180, -250); ctx.lineTo(50, -200); ctx.stroke(); }
    else if (expr === 'sweat' || expr === 'weak') { ctx.beginPath(); ctx.moveTo(-170, -205); ctx.lineTo(-50, -245); ctx.moveTo(170, -205); ctx.lineTo(50, -245); ctx.stroke(); }
    else if (expr === 'smug') { ctx.beginPath(); ctx.moveTo(-170, -240); ctx.lineTo(-50, -230); ctx.moveTo(170, -265); ctx.lineTo(50, -225); ctx.stroke(); }
    // boca
    const my = 70; ctx.fillStyle = '#0d2b44';
    if (m !== null && m > 0.08 && expr !== 'sleep') { rr(ctx, -90, my - 20, 180, 30 + 110 * m, 30); ctx.fill(); }
    else if (expr === 'shocked') { ctx.beginPath(); ctx.ellipse(0, my + 20, 45, 60, 0, 0, 7); ctx.fill(); }
    else if (expr === 'angry' || expr === 'jealous') { ctx.beginPath(); ctx.arc(0, my + 60, 80, 1.2 * Math.PI, 1.8 * Math.PI); ctx.lineWidth = 18; ctx.strokeStyle = '#0d2b44'; ctx.stroke(); }
    else if (expr === 'sweat' || expr === 'weak') { ctx.beginPath(); ctx.moveTo(-90, my + 10); for (let i = 0; i <= 6; i++) ctx.lineTo(-90 + i * 30, my + 10 + (i % 2 ? -14 : 14)); ctx.lineWidth = 14; ctx.strokeStyle = '#0d2b44'; ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(0, my - 20, 100, 0.2 * Math.PI, 0.8 * Math.PI); ctx.lineWidth = 18; ctx.strokeStyle = '#0d2b44'; ctx.stroke(); }
    if (expr === 'sweat' || expr === 'weak') for (let i = 0; i < 3; i++) { const ph = (t * 1.5 + i * 0.33) % 1; ctx.globalAlpha = 1 - ph * 0.6; ctx.beginPath(); const x = [-200, 190, -160][i], y = -300 + ph * 250; ctx.moveTo(x, y - 34); ctx.quadraticCurveTo(x + 26, y + 8, x, y + 22); ctx.quadraticCurveTo(x - 26, y + 8, x, y - 34); fillStroke(ctx, '#7fd6ff', 6); ctx.globalAlpha = 1; }
    if (expr === 'sleep') { ctx.font = '90px Luckiest'; ctx.fillStyle = '#0d2b44'; ctx.fillText('z', 150, -260 - (t * 40 % 60)); }
  } else { ctx.font = '120px Luckiest'; ctx.textAlign = 'center'; ctx.fillStyle = '#ff3030'; ctx.fillText('0%', 0, -60); }
  // reflexo
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.moveTo(-200, -420); ctx.lineTo(-80, -420); ctx.lineTo(-200, -200); ctx.closePath(); ctx.fill();
  if (opts.after) opts.after(ctx, t);
  ctx.restore();
}
function cel(c, expr, t, x, y, s, opts = {}) { c.save(); c.translate(x, y); c.scale(s, s); if (opts.rot) c.rotate(opts.rot); drawCel(c, expr, t, opts); c.restore(); }
function celFull(c, expr, pal, t, opts = {}) { if (pal) rays(c, 540, 760, pal, t); cel(c, expr, t, 540 + (opts.dx || 0), 900 + (opts.dy || 0), opts.s || 1.15, opts); }
function sunny(c, t, sunset) {
  const g = c.createLinearGradient(0, 0, 0, 1300); g.addColorStop(0, sunset ? '#ff7a59' : '#4fc3ff'); g.addColorStop(1, sunset ? '#ffd27a' : '#c8f0ff'); c.fillStyle = g; c.fillRect(-100, -100, W + 200, 1400);
  circle(c, sunset ? 540 : 860, sunset ? 1120 : 260, sunset ? 200 : 110, sunset ? '#ffb347' : '#ffd400', 10);
  c.fillStyle = '#5fbf4e'; c.fillRect(-100, 1200, W + 200, 900);
  [[120, 1200], [980, 1180]].forEach(([x, y]) => { rr(c, x - 20, y - 260, 40, 280, 10); fillStroke(c, '#7a5233', 10); circle(c, x, y - 300, 130, '#3f8f4a', 10); });
  for (let i = 0; i < 3; i++) { const bx = (t * 120 + i * 300) % 1300 - 100; c.beginPath(); c.moveTo(bx, 300 + i * 60); c.quadraticCurveTo(bx + 20, 280 + i * 60, bx + 40, 300 + i * 60); c.quadraticCurveTo(bx + 60, 280 + i * 60, bx + 80, 300 + i * 60); c.lineWidth = 8; c.strokeStyle = '#333'; c.stroke(); }
}
function kid(c, x, y, s, t, seed) {
  const jump = Math.abs(Math.sin(t * 6 + seed * 2)) * 40;
  c.save(); c.translate(x, y - jump); c.scale(s, s);
  rr(c, -90, 60, 180, 260, 40); fillStroke(c, ['#1e6bff', '#e0262b', '#16b84e', '#8a3ffc', '#ff3ea5', '#00b8b0'][seed % 6], 12);
  rr(c, -80, -120, 160, 160, 30); fillStroke(c, ['#f5c9a3', '#c98a5a', '#8d5a3b', '#e9a877'][seed % 4], 12);
  c.lineWidth = 10; c.strokeStyle = INK; [-30, 30].forEach(ex => { c.beginPath(); c.arc(ex, -45, 16, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke(); });
  c.beginPath(); c.moveTo(-40, -15); c.lineTo(40, -15); c.quadraticCurveTo(40, 35, 0, 35); c.quadraticCurveTo(-40, 35, -40, -15); fillStroke(c, '#5a0f14', 8);
  c.restore();
}
function classroom(c, t) {
  c.fillStyle = '#f2e3c4'; c.fillRect(-100, -100, W + 200, 2100);
  rr(c, 90, 160, 900, 420, 20); fillStroke(c, '#2f5d3a', 16); c.font = '60px Luckiest'; c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillText('2 + 2 = 4', 540, 300);
  c.fillStyle = '#c9a36b'; c.fillRect(-100, 1500, W + 200, 600);
}
function photo(c, x, y, s, rot) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); rr(c, -200, -160, 400, 320, 14); fillStroke(c, '#fff', 12); rr(c, -170, -130, 340, 230, 6); c.fillStyle = '#bfe6ff'; c.fill();
  c.save(); c.beginPath(); c.rect(-170, -130, 340, 230); c.clip(); c.translate(0, 40); c.scale(0.3, 0.3); drawChar(c, 'voce', 'sleep', 0, {}); c.restore();
  c.fillStyle = '#7fd6ff'; c.beginPath(); c.ellipse(30, 40, 14, 24, 0, 0, 7); c.fill(); c.font = '34px Luckiest'; c.textAlign = 'center'; c.fillStyle = INK; c.fillText('BABANDO KKK', 0, 130); c.restore(); }
function plugWall(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); rr(c, -80, -110, 160, 220, 20); fillStroke(c, '#fff', 10); circle(c, 0, -30, 50, '#eee', 8); [-18, 18].forEach(dx => circle(c, dx, -30, 9, INK, 1)); c.restore(); }
function bolt(c, x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t * 20) * 0.1); c.beginPath(); c.moveTo(0, -80); c.lineTo(-40, 10); c.lineTo(0, 10); c.lineTo(-20, 80); c.lineTo(50, -20); c.lineTo(10, -20); c.lineTo(30, -80); c.closePath(); fillStroke(c, '#ffd400', 8); c.restore(); }
function charger(c, x, y, s, rot, kind) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  rr(c, -60, -120, 120, 160, 20); fillStroke(c, '#fff', 10); c.beginPath(); c.moveTo(0, 40); c.quadraticCurveTo(40, 160, -60, 260); c.lineWidth = 16; c.strokeStyle = '#eee'; c.stroke(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
  if (kind === 'old') { rr(c, -40, -200, 80, 80, 6); fillStroke(c, '#bbb', 8); } else { rr(c, -25, -180, 50, 60, 20); fillStroke(c, '#bbb', 8); }
  c.restore(); }
function ball2(c, x, y, r, t) { c.save(); c.translate(x, y); c.rotate(t * 6); circle(c, 0, 0, r, '#fff', 8); starPath(c, 0, 0, r * 0.45, r * 0.3, 5); c.fillStyle = INK; c.fill(); c.restore(); }
function buttonC(c, text, x, y, s, color) {
  if (!s) return; c.save(); c.translate(x, y); c.scale(s, s); c.font = '54px Luckiest';
  const w = Math.max(380, c.measureText(text).width + 70); c.fillStyle = INK; rr(c, -w / 2 + 10, -64 + 14, w, 128, 64); c.fill();
  rr(c, -w / 2, -64, w, 128, 64); fillStroke(c, color, 16); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(text, 0, 6); c.restore();
}

const SCENES = [
  // 0 gancho
  { draw: (c, lt, t) => celFull(c, 'happy', 'cyan', t, { sync: true }),
    over: (c, lt) => seal(c, 'E SE...?', 540, 230, pop(lt - 0.05), '#ffd400', -0.08, 150),
    cap: [['E se o seu celular virasse uma', 0], ['PESSOA DE VERDADE?', 1]] },
  // 1 acorda
  { draw: (c, lt, t) => {
      sunny(c, t); c.fillStyle = 'rgba(255,240,210,0.6)'; c.fillRect(-100, -100, W + 200, 2100);
      bed(c, 540, 1400, 1.1); charAt(c, LEO, 'shocked', t, 330, 1060, 0.55, { sync: true }); rr(c, 40, 1260, 600, 260, 60); fillStroke(c, '#2f7f9a', 14);
      cel(c, 'happy', t, 800, 1000, 0.55, {});
    },
    over: (c, lt) => seal(c, 'BOM DIA?!', 540, 250, pop(lt - 0.8), '#fff', -0.06, 120, '#1e6bff'),
    cap: [['Você acorda... e ele tá', 0], ['SENTADO NA SUA CAMA.', 1]] },
  // 2 dormiu às 3h
  { draw: (c, lt, t) => celFull(c, 'smug', 'yellow', t, { sync: true }),
    over: (c, lt) => seal(c, '03:00', 540, 230, pop(lt - 0.6), '#111', -0.05, 140, '#ff3030'),
    cap: [['Você dormiu às 3 da manhã.', 0], ['DE NOVO.', 1, 1.8]] },
  // 3 lembra de tudo
  { draw: (c, lt, t) => { celFull(c, 'smug', 'purple', t, { dx: 140 }); charAt(c, LEO, 'sweat', t, 220, 1250, 0.45, { sync: true }); },
    over: (c, lt) => seal(c, 'ELE LEMBRA DE TUDO', 540, 230, pop(lt - 0.6), '#ffd400', -0.05, 90),
    cap: [['Ele lembra de', 0], ['TUDO.', 1, 1.2]] },
  // 4 histórico
  { draw: (c, lt, t) => {
      rays(c, 540, 760, 'blue', t); cel(c, 'happy', t, 760, 1050, 0.6, { sync: true });
      c.save(); rr(c, 60, 300, 640, 640, 30); fillStroke(c, '#fff', 14);
      for (let i = 0; i < 6; i++) { const s = pop(lt - 0.2 - i * 0.18); if (!s) continue; c.save(); c.translate(380, 380 + i * 95); c.scale(s, s); rr(c, -290, -36, 580, 72, 36); fillStroke(c, '#eef3f7', 6); c.font = '30px Luckiest'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#334'; c.fillText('COMO FICAR RICO DORMINDO', -260, 4); c.restore(); }
      c.restore();
    },
    over: (c, lt) => seal(c, 'x40', 560, 1500, pop(lt - 1.4), '#ff3030', -0.06, 130, '#fff'),
    cap: [['"Como ficar rico dormindo"...', 0], ['QUARENTA VEZES.', 1, 1.4]] },
  // 5 escola: mostrou as fotos
  { draw: (c, lt, t) => {
      classroom(c, t);
      for (let i = 0; i < 5; i++) kid(c, 120 + i * 210, 1620, 0.85, t, i);
      cel(c, 'happy', t, 760, 1050, 0.5, { sync: false });
      charAt(c, LEO, 'cry', t, 240, 1080, 0.45, { sync: true });
      const f = fly(lt, 0.8, 0.4, [760, 1000], [540, 720]); if (f) photo(c, f.x, f.y, 1.1 * f.sx, -0.06);
    },
    over: (c, lt) => seal(c, 'KKKKKK', 540, 1380, pop(lt - 1.4), '#fff', 0.05, 110, '#e0262b'),
    cap: [['E mostrou suas fotos pra', 0], ['TURMA INTEIRA.', 1, 1.6]] },
  // 6 almoço: tomada
  { draw: (c, lt, t) => {
      kitchenBg(c, t); plugWall(c, 160, 820, 1.2);
      cel(c, 'happy', t, 640, 980, 0.6, {});
      c.beginPath(); c.moveTo(160, 790); c.quadraticCurveTo(320, 1050, 480, 900); c.lineWidth = 16; c.strokeStyle = '#eee'; c.stroke(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
      for (let i = 0; i < 3; i++) if (lt > 0.8 + i * 0.25) bolt(c, 300 + i * 130, 700 - i * 40, 0.8 * pop(lt - 0.8 - i * 0.25), t + i);
    },
    over: (c, lt) => seal(c, 'ALMOÇO: TOMADA', 540, 250, pop(lt - 1.0), '#ffd400', -0.05, 100),
    cap: [['No almoço, ele só comia...', 0], ['TOMADA.', 1, 1.2]] },
  // 7 vibra inteiro
  { shake: lt => (Math.floor(lt * 3) % 2 ? 2.2 : 0.3),
    draw: (c, lt, t) => { celFull(c, 'shocked', 'pink', t, { dx: (Math.floor(lt * 3) % 2) ? Math.sin(t * 90) * 20 : 0 }); },
    over: (c, lt) => { if (Math.floor(lt * 3) % 2) { outlined(c, 'BZZZ!', 230, 400, 110, '#fff', INK, 24); outlined(c, 'BZZZ!', 850, 600, 110, '#fff', INK, 24); } },
    cap: [['Toda mensagem... ele', 0], ['VIBRAVA INTEIRO!', 1]] },
  // 8 rehook
  { shake: shout(0.6),
    draw: (c, lt, t) => { rays(c, 540, 900, Math.floor(lt * 6) % 2 ? 'crimson' : 'red', t); cel(c, 'sweat', t, 540, 1100, 0.85, { bat: 0.3 }); },
    over: (c, lt) => { const s = pop(lt - 0.05); c.save(); c.translate(540, 330); c.scale(s, s); outlined(c, 'MAS O PIOR...', 0, 0, 150, '#fff', INK, 34); c.restore(); }, cap: [] },
  // 9
  { shake: shout(0.8),
    draw: (c, lt, t) => { rays(c, 540, 900, Math.floor(lt * 6) % 2 ? 'red' : 'crimson', t); cel(c, 'sweat', t, 540, 1150, 1.0, { bat: 0.12 }); },
    over: (c, lt) => { const s = pop(lt - 0.05); c.save(); c.translate(540, 260); c.scale(s, s); outlined(c, 'AINDA ESTAVA', 0, -90, 120, '#fff', INK, 30); outlined(c, 'POR VIR...', 0, 60, 150, '#ffd400', INK, 34); c.restore(); }, cap: [] },
  // 10 1%
  { draw: (c, lt, t) => celFull(c, 'weak', 'navy', t, { bat: 0.02, sync: false }),
    over: (c, lt) => seal(c, '1%', 540, 240, pop(lt - 0.6), '#ff3030', -0.06, 170, '#fff'),
    cap: [['A bateria chegou em', 0], ['UM POR CENTO.', 1]] },
  'HUNT',
  // 15 carregador errado
  { draw: (c, lt, t) => {
      rays(c, 540, 760, 'yellow', t); charAt(c, LEO, lt > 1.2 ? 'shocked' : 'stars', t, 330, 900, 0.65, { sync: true });
      charger(c, 800, 1100, 1.2 * pop(lt - 0.2), 0.2, 'old');
      if (lt > 1.4) crossMark(c, 800, 900, 2.2 * pop(lt - 1.4));
    },
    over: (c, lt) => seal(c, 'O ANTIGO?!', 540, 250, pop(lt - 1.4), '#ff3030', -0.06, 130, '#fff'),
    cap: [['Era o carregador...', 0], ['DO CELULAR ANTIGO.', 1, 1.2]] },
  // 16 apagou
  { shake: lt => lt < 0.5 ? 1.2 : 0,
    draw: (c, lt, t) => {
      c.fillStyle = '#e8cfa6'; c.fillRect(-100, -100, W + 200, 2100); c.fillStyle = '#c9a77a'; c.fillRect(-100, 1100, W + 200, 1000);
      charAt(c, LEO, 'cry', t, 820, 640, 0.4, { sync: true });
      cel(c, 'off', t, 640, 1300, 0.6, { rot: -Math.PI / 2 * easeOut(clamp(lt / 0.5, 0, 1)) });
    },
    over: (c, lt) => seal(c, 'APAGOU!', 540, 250, pop(lt - 0.4), '#111', -0.06, 140, '#ff3030'),
    cap: [['Zero por cento. Ele', 0], ['APAGOU', 1], ['no meio da sala.', 0]] },
  // 17 mundo real
  { draw: (c, lt, t) => { sunny(c, t); charAt(c, LEO, 'stars', t, 540, 900, 0.7, { sync: true }); },
    over: (c, lt) => seal(c, 'MUNDO REAL', 540, 250, pop(lt - 1.6), '#3dff6e', -0.05, 130, '#111'),
    cap: [['E descobriu o', 0], ['MUNDO REAL.', 1, 1.6]] },
  // 18 bola, gente, pôr do sol
  { draw: (c, lt, t) => {
      const sunset = lt > (DURS[18] || 3) * 0.55; sunny(c, t, sunset);
      for (let i = 0; i < 4; i++) kid(c, 140 + i * 260, 1500, 0.9, t, i + 2);
      charAt(c, LEO, 'happy', t, 540, 980, 0.5, { sync: true });
      ball2(c, 540 + Math.sin(t * 2.5) * 360, 1100 - Math.abs(Math.sin(t * 5)) * 300, 50, t);
    },
    cap: [['Jogou bola, conversou com gente de verdade, viu o', 0], ['PÔR DO SOL...', 1]] },
  // 19 ciúmes
  { draw: (c, lt, t) => {
      rays(c, 540, 760, 'crimson', t); celFull(c, 'jealous', null, t, { bat: 1.0, dx: 120 });
      charAt(c, LEO, 'sweat', t, 200, 1300, 0.42, { sync: true });
      for (let i = 0; i < 3; i++) { const s = pop(lt - 0.8 - i * 0.2); if (s) { heart(c, [260, 860, 920][i], [380, 330, 640][i], 1.6 * s, '#ff3366'); c.save(); c.beginPath(); c.moveTo([260, 860, 920][i], [380, 330, 640][i] - 40); c.lineTo([260, 860, 920][i] + 10, [380, 330, 640][i]); c.lineTo([260, 860, 920][i] - 10, [380, 330, 640][i] + 20); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); c.restore(); } }
    },
    over: (c, lt) => seal(c, 'CIÚMES!', 540, 230, pop(lt - 1.4), '#ff3366', -0.06, 140, '#fff'),
    cap: [['Ele tinha carregado... e tava com', 0], ['CIÚMES!', 1, 1.6]] },
  // 20 quem é esse tal de mundo real?
  { draw: (c, lt, t) => celFull(c, 'jealous', 'red', t, { sync: true, bat: 1.0 }),
    over: (c, lt) => { const s = pop(lt - 0.3); if (s) { c.save(); c.translate(860, 300); c.scale(s, s); outlined(c, '?!', 0, 0, 150, '#ffd400', INK, 30); c.restore(); } },
    cap: [['"Quem é esse tal de', 0], ['MUNDO REAL?"', 1]] },
  // 21 CTA
  { draw: (c, lt, t) => { rays(c, 540, 760, 'blue', t); charAt(c, LEO, 'smile', t, 300, 820, 0.6, { sync: true }); cel(c, 'smug', t, 790, 900, 0.55, {}); },
    over: (c, lt, d, t) => {
      const p1 = 1 + 0.07 * Math.sin(t * 9), p2 = 1 + 0.07 * Math.sin(t * 9 + Math.PI);
      buttonC(c, 'CELULAR', 285, 1300, pop(lt - 0.2) * p1, '#1e6bff');
      buttonC(c, 'MUNDO REAL', 795, 1300, pop(lt - 0.35) * p2, '#16b84e');
      seal(c, 'E VOCÊ?', 540, 250, pop(lt - 0.05), '#ffd400', -0.05, 150);
    },
    cap: [['Ficaria com o celular... ou com o', 0], ['MUNDO REAL?', 1]] },
];
// caça ao carregador: 4 cortes rápidos
const HUNT = [
  ['SOFÁ!', 'orange', (c, t) => { rr(c, 140, 1150, 800, 260, 50); fillStroke(c, '#4f6d8f', 14); rr(c, 140, 1000, 800, 180, 50); fillStroke(c, '#44607f', 14); }],
  ['GAVETA!', 'green', (c, t) => { rr(c, 200, 1100, 680, 360, 20); fillStroke(c, '#8a5a36', 14); rr(c, 240, 1140, 600, 130, 14); fillStroke(c, '#9b6b43', 10); circle(c, 540, 1205, 20, '#ddd', 6); }],
  ['MOCHILA!', 'purple', (c, t) => { rr(c, 330, 1000, 420, 480, 90); fillStroke(c, '#e0262b', 14); rr(c, 400, 1180, 280, 180, 40); fillStroke(c, '#c41f24', 10); }],
  ['DEBAIXO DA CAMA!', 'blue', (c, t) => { rr(c, 80, 1150, 920, 120, 30); fillStroke(c, '#8a5a36', 14); c.fillStyle = '#1a1a22'; c.fillRect(100, 1270, 880, 200); }],
].map(([word, pal, prop], i) => ({ shake: shout(1.1), pp: true,
  draw: (c, lt, t) => { rays(c, 540, 760, pal, t); charAt(c, LEO, i % 2 ? 'sweat' : 'shocked', t, 540 + (i % 2 ? 80 : -80), 640, 0.55, { sync: true }); prop(c, t); },
  cap: [[word, 1]], capSize: 140 }));
const SC = [];
SCENES.forEach(s => s === 'HUNT' ? HUNT.forEach(h => SC.push(h)) : SC.push(s));
if (window.TIMING) { if (TIMING.durs.length !== SC.length) throw new Error('timing ' + TIMING.durs.length + ' vs ' + SC.length); SC.forEach((s, i) => s.d = TIMING.durs[i]); }
else SC.forEach(s => s.d = 2);
