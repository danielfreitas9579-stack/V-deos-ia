// Vídeo 6: "E SE VOCÊ TIVESSE 24 HORAS ATÉ CAIR UMA BOMBA NUCLEAR?" — virada: bomba de chocolate
const YO = 'voce', MAE = 'mae';
const DURS = (window.TIMING && TIMING.durs) || [];
const EV = {};

function full(c, who, expr, pal, t, opts = {}) {
  rays(c, 540, 760, pal, t);
  c.save(); c.translate(540 + (opts.dx || 0), 800 + (opts.dy || 0)); c.rotate(opts.rot || 0); c.scale(opts.s || 1.32, opts.s || 1.32);
  drawChar(c, who, expr, t, opts); if (opts.after) opts.after(c, t); c.restore();
}
const TOP_POLY = [[-100, -100], [W + 100, -100], [W + 100, 780], [-100, 1140]];
const BOT_POLY = [[-100, 1140], [W + 100, 780], [W + 100, H + 100], [-100, H + 100]];
function clipPoly(c, P) { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.clip(); }
function split(c, a, b, t) {
  c.save(); clipPoly(c, TOP_POLY); rays(c, 540, 420, a.pal, t); c.save(); c.translate(540 + (a.dx || 0), 520); c.scale(0.66, 0.66); drawChar(c, a.who, a.expr, t, { sync: a.sync, talk: a.talk }); if (a.after) a.after(c, t); c.restore(); c.restore();
  c.save(); clipPoly(c, BOT_POLY); rays(c, 540, 1380, b.pal, t); c.save(); c.translate(540 + (b.dx || 0), 1290); c.scale(0.66, 0.66); drawChar(c, b.who, b.expr, t, { sync: b.sync, talk: b.talk }); if (b.after) b.after(c, t); c.restore(); c.restore();
  c.save(); c.beginPath(); c.moveTo(-100, 1140); c.lineTo(W + 100, 780); c.lineWidth = 64; c.strokeStyle = INK; c.stroke(); c.lineWidth = 44; c.strokeStyle = '#fff'; c.stroke(); c.restore();
}
function fly(lt, t0, dur, from, to) {
  const p = clamp((lt - t0) / dur, 0, 1), e = easeOutBack(p);
  if (lt < t0) return null;
  let sx = 1, sy = 1;
  if (p < 0.6) { sx = 0.75; sy = 1.3; } else { const q = (lt - t0 - dur * 0.6) / 0.25; if (q < 1) { const k = Math.sin(q * Math.PI) * 0.3; sx = 1 + k; sy = 1 - k; } }
  return { x: lerp(from[0], to[0], e), y: lerp(from[1], to[1], e), sx, sy };
}
const shout = (amp = 1) => () => amp;

// ---------- objetos
function clock24(c, x, y, s, secsLeft, red = false) {
  const h = Math.floor(secsLeft / 3600), m = Math.floor(secsLeft % 3600 / 60), sc = Math.floor(secsLeft % 60);
  const txt = [h, m, sc].map(v => String(v).padStart(2, '0')).join(':');
  c.save(); c.translate(x, y); c.scale(s, s);
  rr(c, -330, -90, 660, 180, 30); fillStroke(c, '#111', 14);
  c.font = '130px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = red ? '#ff3030' : '#3dff6e'; c.fillText(txt, 0, 10);
  c.restore();
}
function phone(c, x, y, s, t, screen) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rr(c, -190, -360, 380, 720, 50); fillStroke(c, '#222', 16);
  rr(c, -160, -310, 320, 600, 24); c.fillStyle = '#f4f6fa'; c.fill();
  c.save(); rr(c, -160, -310, 320, 600, 24); c.clip(); screen(c, t); c.restore();
  rr(c, -50, -340, 100, 16, 8); c.fillStyle = '#444'; c.fill();
  c.restore();
}
function cartoonBomb(c, x, y, s, t, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  circle(c, 0, 0, 200, '#1d1d24', 16);
  c.fillStyle = 'rgba(255,255,255,0.25)'; c.beginPath(); c.ellipse(-70, -80, 50, 30, -0.6, 0, 7); c.fill();
  rr(c, -50, -250, 100, 70, 14); fillStroke(c, '#555', 12);
  c.beginPath(); c.moveTo(0, -250); c.quadraticCurveTo(60, -330, 30, -380); c.lineWidth = 14; c.strokeStyle = '#a0662f'; c.stroke();
  const f = 1 + 0.3 * Math.sin(t * 30);
  starPath(c, 30, -390, 50 * f, 20 * f, 8, t * 5); fillStroke(c, '#ffd400', 6);
  // símbolo de perigo (triângulo)
  c.beginPath(); c.moveTo(0, -90); c.lineTo(95, 75); c.lineTo(-95, 75); c.closePath(); fillStroke(c, '#ffd400', 10);
  c.font = '120px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText('!', 0, 20);
  c.restore();
}
function eclair(c, x, y, s, t) { // bomba de chocolate (doce)
  c.save(); c.translate(x, y); c.scale(s, s);
  rr(c, -420, -120, 840, 260, 130); fillStroke(c, '#e8b260', 16);
  c.beginPath(); c.moveTo(-400, -40); c.quadraticCurveTo(-410, -130, -300, -130); c.lineTo(300, -130); c.quadraticCurveTo(410, -130, 400, -40);
  for (let i = 0; i <= 10; i++) c.lineTo(400 - i * 80, -20 + (i % 2 ? 30 : 0) + Math.sin(t * 2 + i) * 4);
  c.closePath(); fillStroke(c, '#5a2d14', 12);
  c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(-150, -95, 160, 16, 0, 0, 7); c.fill();
  for (let i = 0; i < 12; i++) { c.fillStyle = ['#ff3ea5', '#ffd400', '#4dcfff', '#fff'][i % 4]; c.save(); c.translate(-320 + i * 58, -90 + (i % 3) * 14); c.rotate(i); c.fillRect(-12, -5, 24, 10); c.restore(); }
  c.restore();
}
function cart(c, x, y, s, t, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.beginPath(); c.moveTo(-200, -120); c.lineTo(200, -120); c.lineTo(160, 60); c.lineTo(-160, 60); c.closePath(); fillStroke(c, '#c9d2dc', 12);
  for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 50, -120); c.lineTo(i * 42, 60); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); }
  c.beginPath(); c.moveTo(-200, -120); c.lineTo(-260, -200); c.lineWidth = 14; c.strokeStyle = INK; c.stroke();
  [-110, 110].forEach(wx => circle(c, wx, 100, 28, '#333', 8));
  paperRoll(c, -60, -170, 0.5, 0.2); paperRoll(c, 60, -160, 0.5, -0.3);
  c.restore();
}
function paperRoll(c, x, y, s, rot) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  rr(c, -90, -110, 180, 220, 40); fillStroke(c, '#fff', 12);
  c.beginPath(); c.ellipse(0, -110, 90, 30, 0, 0, 7); fillStroke(c, '#f2f2f2', 10);
  c.beginPath(); c.ellipse(0, -110, 30, 12, 0, 0, 7); fillStroke(c, '#c9a36b', 6);
  c.restore();
}
function runner(c, x, y, s, t, seed, dir = 1) {
  const bob = Math.abs(Math.sin(t * 14 + seed)) * 30;
  c.save(); c.translate(x, y - bob); c.scale(s * dir, s);
  const col = ['#ffb000', '#1e6bff', '#16b84e', '#8a3ffc', '#ff3ea5', '#00b8b0'][seed % 6];
  [-1, 1].forEach(k => { c.save(); c.translate(k * 40, 300); c.rotate(Math.sin(t * 14 + seed) * 0.6 * k); rr(c, -22, 0, 44, 150, 18); fillStroke(c, '#334', 10); c.restore(); });
  rr(c, -90, 60, 180, 260, 40); fillStroke(c, col, 12);
  rr(c, -80, -120, 160, 160, 30); fillStroke(c, ['#f5c9a3', '#c98a5a', '#8d5a3b', '#e9a877'][seed % 4], 12);
  circle(c, -30, -50, 16, '#fff', 6); circle(c, 30, -50, 16, '#fff', 6); circle(c, -30, -50, 6, INK, 1); circle(c, 30, -50, 6, INK, 1);
  c.beginPath(); c.ellipse(0, 0, 20, 26, 0, 0, 7); fillStroke(c, '#5a0f14', 6);
  [-1, 1].forEach(k => { c.save(); c.translate(k * 90, 90); c.rotate(-k * 2.4 + Math.sin(t * 14 + seed) * 0.5); rr(c, -18, 0, 36, 130, 16); fillStroke(c, col, 10); c.restore(); });
  c.restore();
}
function lookUp(c, x, y, s, t, seed) { // pessoa olhando pro céu
  c.save(); c.translate(x, y); c.scale(s, s);
  rr(c, -90, 60, 180, 260, 40); fillStroke(c, ['#ffb000', '#1e6bff', '#16b84e', '#8a3ffc', '#ff3ea5', '#00b8b0'][seed % 6], 12);
  rr(c, -80, -120, 160, 160, 30); fillStroke(c, ['#f5c9a3', '#c98a5a', '#8d5a3b', '#e9a877'][seed % 4], 12);
  circle(c, -30, -75, 16, '#fff', 6); circle(c, 30, -75, 16, '#fff', 6); circle(c, -30, -84, 6, INK, 1); circle(c, 30, -84, 6, INK, 1);
  c.beginPath(); c.ellipse(0, -10, 14, 20 + 4 * Math.sin(t * 6 + seed), 0, 0, 7); fillStroke(c, '#5a0f14', 6);
  c.restore();
}
function crowdAngry(c, lt, t, baseY, s) {
  const cols = ['#ffb000', '#1e6bff', '#16b84e', '#8a3ffc', '#ff3ea5', '#00b8b0', '#ffffff'];
  const texts = ['SOCORRO!', 'CADÊ MEU\nCASACO?', 'ACABOU O\nPAPEL!', 'MÃÃÃE!'];
  for (let i = 0; i < 4; i++) {
    const x = 150 + i * 260, y = baseY - 520 * s + Math.abs(Math.sin(t * 8 + i)) * -50;
    sign(c, texts[i], x, y, 300 * s, 200 * s, ['#fff', '#ffd400', '#fff', '#ffd400'][i], Math.sin(t * 7 + i * 2) * 0.2, 44 * s);
  }
  for (let row = 0; row < 2; row++) for (let i = 0; i < 6; i++) { const seed = row * 6 + i; crowdPerson(c, 60 + i * 195 + (row ? 95 : 0), baseY + row * 230 * s, (row ? 1.15 : 0.95) * s, t, seed, cols[seed % cols.length]); }
}
function crowdEat(c, x, y, s, t, seed) {
  const jump = Math.abs(Math.sin(t * 7 + seed * 2)) * 40;
  c.save(); c.translate(x, y - jump); c.scale(s, s);
  rr(c, -90, 60, 180, 260, 40); fillStroke(c, ['#1e6bff', '#e0262b', '#16b84e', '#8a3ffc', '#ff3ea5', '#00b8b0'][seed % 6], 12);
  rr(c, -80, -120, 160, 160, 30); fillStroke(c, ['#f5c9a3', '#c98a5a', '#8d5a3b', '#e9a877'][seed % 4], 12);
  c.lineWidth = 10; c.strokeStyle = INK; [-30, 30].forEach(ex => { c.beginPath(); c.arc(ex, -45, 16, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke(); });
  c.beginPath(); c.moveTo(-40, -15); c.lineTo(40, -15); c.quadraticCurveTo(40, 35, 0, 35); c.quadraticCurveTo(-40, 35, -40, -15); fillStroke(c, '#5a0f14', 8);
  c.fillStyle = '#5a2d14'; c.beginPath(); c.arc(-50, 10, 12, 0, 7); c.arc(55, -5, 10, 0, 7); c.fill(); // chocolate na cara
  c.restore();
}
function tomatoes(c, lt) {
  for (let i = 0; i < 4; i++) {
    const t0 = 0.2 + i * 0.4, p = (lt - t0) / 0.7; if (p < 0 || p > 1) continue;
    const x = lerp(i % 2 ? 1150 : -80, 540 + (i - 1.5) * 160, p), y = lerp(1500, 800 + i * 60, p) - Math.sin(p * Math.PI) * 400;
    const st = p < 0.85 ? [0.8, 1.25] : [1.5, 0.6];
    c.save(); c.translate(x, y); c.scale(st[0], st[1]); paperRoll(c, 0, 0, 0.5, p * 8); c.restore();
  }
}
function happyBar(c, lt) {
  const s = pop(lt - 0.05);
  c.save(); c.translate(540, 1250); c.scale(s, s); c.rotate(-0.05);
  rr(c, -440, -150, 880, 300, 40); fillStroke(c, '#fff', 16);
  c.font = '70px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText('FELICIDADE', 0, -80);
  const p = clamp((lt - 0.2) / 1.2, 0, 1), v = Math.round(easeOut(p) * 100);
  rr(c, -380, -20, 760, 120, 30); fillStroke(c, '#ddd', 12);
  if (v > 0) { rr(c, -380, -20, 760 * v / 100, 120, 30); fillStroke(c, v < 100 ? '#ffb000' : '#16b84e', 12); }
  const ts = v === 100 ? pop(lt - 1.45, 0.25) : 1;
  c.save(); c.translate(0, 42); c.scale(ts, ts); outlined(c, v + '%', 0, 0, 100, '#fff', INK, 20); c.restore(); c.restore();
}
function button(c, text, x, y, s, color) {
  if (!s) return;
  c.save(); c.translate(x, y); c.scale(s, s); c.font = '62px Luckiest';
  const w = Math.max(380, c.measureText(text).width + 80);
  c.fillStyle = INK; rr(c, -w / 2 + 10, -66 + 14, w, 132, 66); c.fill();
  rr(c, -w / 2, -66, w, 132, 66); fillStroke(c, color, 16);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(text, 0, 6); c.restore();
}
function spinStars(c, t) {
  for (let i = 0; i < 10; i++) { const a = t * 1.5 + i * Math.PI / 5, r = 420 + 40 * Math.sin(t * 4 + i); starPath(c, 540 + Math.cos(a) * r, 900 + Math.sin(a) * r * 1.5, 50, 22, 5, t * 4 + i); fillStroke(c, i % 2 ? '#ffd400' : '#fff', 8); }
}
function nightSky(c, t, red = 0) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, red ? '#3a0a14' : '#0b1030'); g.addColorStop(1, red ? '#8a1a20' : '#2a2f6a'); c.fillStyle = g; c.fillRect(-100, -100, W + 200, H + 200);
  for (let i = 0; i < 80; i++) { c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 3 + i); c.fillStyle = '#fff'; c.beginPath(); c.arc(rnd(i * 7) * W, rnd(i * 13) * 1100, 2 + rnd(i) * 3, 0, 7); c.fill(); }
  c.globalAlpha = 1;
}

const SCENES = [
  // 0 GANCHO
  { draw: (c, lt, t) => { full(c, YO, 'shocked', 'red', t, { sync: true }); clock24(c, 540, 1240, 0.95 * pop(lt - 0.4), 86400 - lt * 3000); },
    over: (c, lt) => seal(c, 'E SE...?', 540, 250, pop(lt - 0.05), '#ffd400', -0.08, 150),
    cap: [['E se você tivesse só', 0], ['24 HORAS...', 1]] },
  // 1 bomba
  { shake: shout(0.5),
    draw: (c, lt, t) => { nightSky(c, t, 1); cartoonBomb(c, 540, 900, 1.3 * pop(lt - 0.05, 0.3), t, Math.sin(t * 3) * 0.1); },
    over: (c, lt) => seal(c, 'PERIGO', 540, 300, pop(lt - 0.3), '#ffd400', -0.06, 150),
    cap: [['...antes de uma', 0], ['BOMBA NUCLEAR', 1], ['cair?', 0]] },
  // 2 alerta no celular
  { shake: lt => lt > 0.3 ? 0.6 : 0,
    draw: (c, lt, t) => {
      rays(c, 540, 760, Math.floor(lt * 4) % 2 ? 'red' : 'crimson', t);
      phone(c, 540 + Math.sin(t * 40) * (lt > 0.3 ? 10 : 0), 900, 1.4, t, (cx, tt) => {
        cx.fillStyle = '#e0262b'; cx.fillRect(-160, -310, 320, 200);
        cx.font = '44px Luckiest'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#fff'; cx.fillText('⚠ ALERTA', 0, -240); cx.fillText('NACIONAL', 0, -180);
        cx.fillStyle = INK; cx.font = '34px Luckiest'; cx.fillText('TEMPO RESTANTE:', 0, -40);
        cx.font = '64px Luckiest'; cx.fillStyle = '#e0262b'; cx.fillText('24:00:00', 0, 40);
        cx.font = '30px Luckiest'; cx.fillStyle = '#555'; cx.fillText('06:00 • TERÇA', 0, 140);
      });
    },
    over: (c, lt) => seal(c, '06:00', 540, 250, pop(lt - 0.05), '#fff', -0.06, 140, '#e0262b'),
    cap: [['O celular apita:', 0], ['ALERTA NACIONAL!', 1]] },
  // 3 pânico
  { shake: shout(0.8),
    draw: (c, lt, t) => {
      rays(c, 540, 760, 'orange', t);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { const sp = 700 + (r * 4 + i) * 40, x = ((lt * sp + i * 330 + r * 120) % 1600) - 250; runner(c, x, 620 + r * 330, 0.85, t, r * 4 + i, 1); }
    },
    over: (c, lt) => seal(c, 'PÂNICO!', 540, 250, pop(lt - 0.2), '#e0262b', -0.06, 150, '#fff'),
    cap: [['O país inteiro entrou em', 0], ['PÂNICO!', 1]] },
  // 4 supermercado
  { shake: shout(0.4),
    draw: (c, lt, t) => {
      rays(c, 540, 760, 'cyan', t);
      c.save(); c.translate(540, 760); c.scale(1.0, 1.0); drawChar(c, YO, 'sweat', t, { sync: true }); c.restore();
      const a = fly(lt, 0.05, 0.4, [-500, 1350], [270, 1350]); if (a) cart(c, a.x, a.y, 1.1 * a.sx, t, -0.1);
      const b = fly(lt, 0.3, 0.4, [1600, 1420], [830, 1420]); if (b) cart(c, b.x, b.y, 1.1 * b.sx, t, 0.1);
    },
    over: (c, lt) => seal(c, 'SUPERMERCADO', 540, 250, pop(lt - 0.1), '#fff', -0.05, 110, '#16b84e'),
    cap: [['O supermercado virou um', 0], ['CAMPO DE BATALHA...', 1]] },
  // 5 papel higiênico acabou
  { draw: (c, lt, t) => {
      rays(c, 540, 760, 'yellow', t);
      for (let i = 0; i < 9; i++) { const f = fly(lt, i * 0.12, 0.5, [540, 1700], [130 + (i % 3) * 410, 500 + Math.floor(i / 3) * 360]); if (f) paperRoll(c, f.x, f.y + Math.sin(t * 4 + i) * 15, 0.9 * f.sx, Math.sin(t * 3 + i) * 0.5); }
    },
    over: (c, lt) => seal(c, 'ESGOTADO!', 540, 250, pop(lt - 0.6), '#e0262b', -0.06, 150, '#fff'),
    cap: [['O papel higiênico acabou em', 0], ['30 SEGUNDOS!', 1]] },
  // 6 mãe ao telefone
  { draw: (c, lt, t) => split(c, { who: YO, expr: 'sweat', pal: 'blue', dx: -170, sync: true }, { who: MAE, expr: 'talk', pal: 'pink', dx: 170, talk: true }, t),
    over: (c, lt) => { seal(c, '12:00', 820, 560, pop(lt - 0.05), '#fff', 0.06, 110, '#e0262b'); const s = pop(lt - 1.0); if (s) { c.save(); c.translate(380, 1100); c.scale(s, s); bubble(c, 'LEVA CASACO!', 0, 0, 560, 160, 140, 160, 76); c.restore(); } },
    cap: [['Você liga pra sua mãe... e ela manda', 0], ['LEVAR CASACO.', 1]] },
  // 7 declaração pro crush
  { draw: (c, lt, t) => {
      full(c, YO, 'stars', 'pink', t, { sync: true, dx: -120 });
      phone(c, 820, 1150, 0.75 * pop(lt - 0.2), t, (cx) => { cx.fillStyle = '#e9f7ef'; cx.fillRect(-160, -310, 320, 600); rr(cx, -120, -60, 260, 110, 30); cx.fillStyle = '#25d366'; cx.fill(); cx.font = '48px Luckiest'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#fff'; cx.fillText('TE AMO ❤', 10, -2); });
      for (let i = 0; i < 6; i++) { const s = pop(lt - 0.4 - i * 0.12); if (s) heart(c, [150, 920, 130, 960, 300, 760][i], [400, 360, 900, 700, 250, 250][i] - (lt - 0.4) * 50, 1.6 * s); }
    },
    over: (c, lt) => seal(c, '15:00', 540, 230, pop(lt - 0.05), '#fff', -0.06, 120, '#e0262b'),
    cap: [['Você finalmente se declara pro', 0], ['CRUSH...', 1]] },
  // 8 visualizou e não respondeu
  { draw: (c, lt, t) => {
      full(c, YO, 'cry', 'navy', t, { sync: true, dx: -120 });
      phone(c, 820, 1150, 0.75, t, (cx) => { cx.fillStyle = '#e9f7ef'; cx.fillRect(-160, -310, 320, 600); rr(cx, -120, -60, 260, 110, 30); cx.fillStyle = '#25d366'; cx.fill(); cx.font = '48px Luckiest'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#fff'; cx.fillText('TE AMO ❤', 10, -2); cx.font = '40px Luckiest'; cx.fillStyle = '#34b7f1'; cx.fillText('✓✓ VISTO', 40, 90); });
    },
    over: (c, lt) => seal(c, 'VISUALIZOU...', 540, 230, pop(lt - 0.7), '#34b7f1', -0.06, 110, '#fff'),
    cap: [['VISUALIZOU', 1], ['e não respondeu.', 0]] },
  // 9 REHOOK
  { shake: shout(0.6), draw: (c, lt, t) => { rays(c, 540, 900, Math.floor(lt * 6) % 2 ? 'crimson' : 'red', t); crowdAngry(c, lt, t, 1500, 0.9); tomatoes(c, lt); },
    over: (c, lt) => { const s = pop(lt - 0.05); c.save(); c.translate(540, 520); c.scale(s, s); outlined(c, 'MAS O PIOR...', 0, 0, 150, '#fff', INK, 34); c.restore(); }, cap: [] },
  // 10
  { shake: shout(0.8), draw: (c, lt, t) => { rays(c, 540, 900, Math.floor(lt * 6) % 2 ? 'red' : 'crimson', t); crowdAngry(c, lt, t, 1650, 1.25); tomatoes(c, lt + 1); },
    over: (c, lt) => { const s = pop(lt - 0.05); c.save(); c.translate(540, 430); c.scale(s, s); outlined(c, 'AINDA ESTAVA', 0, -90, 120, '#fff', INK, 30); outlined(c, 'POR VIR...', 0, 60, 150, '#ffd400', INK, 34); c.restore(); }, cap: [] },
  // 11 todos olham pro céu
  { draw: (c, lt, t) => {
      nightSky(c, t, 1);
      const p = clamp(lt / (DURS[11] || 2.5), 0, 1); cartoonBomb(c, 540, lerp(-200, 300, p), 0.35 + p * 0.2, t, t * 0.5);
      for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) lookUp(c, 80 + i * 185 + r * 90, 1200 + r * 260, 1.0, t, r * 6 + i);
      clock24(c, 540, 820, 0.8, 10 - lt * 0.2, true);
    },
    cap: [['Faltando 10 segundos, todo mundo olhou pro', 0], ['CÉU...', 1]] },
  'COUNTDOWN',
  // 17 a bomba caiu
  { shake: lt => lt > 0.5 ? 2.0 * Math.max(0, 1 - (lt - 0.5)) + 0.3 : 0,
    draw: (c, lt, t) => {
      nightSky(c, t, 1);
      const y = lerp(-300, 1000, easeOut(clamp(lt / 0.5, 0, 1)));
      if (lt < 0.55) cartoonBomb(c, 540, y, 1.1, t, 0.4);
      else { c.fillStyle = `rgba(255,255,255,${clamp(1.3 - (lt - 0.5) * 1.2, 0, 1)})`; c.fillRect(0, 0, W, H);
        c.save(); c.globalCompositeOperation = 'lighter'; const k = (lt - 0.5); c.beginPath(); c.arc(540, 1000, 100 + k * 1400, 0, 7); c.lineWidth = 80 * Math.max(0, 1 - k); c.strokeStyle = 'rgba(255,220,150,0.9)'; c.stroke(); c.restore(); }
    },
    over: (c, lt) => { const s = pop(lt - 0.55); if (s) { c.save(); c.translate(540, 700); c.scale(s, s); outlined(c, 'BUUUM!', 0, 0, 200, '#ffd400', INK, 40); c.restore(); } },
    cap: [['E então... a bomba', 0], ['CAIU!', 1]] },
  // 18 era de chocolate
  { draw: (c, lt, t) => { rays(c, 540, 900, 'pink', t); spinStars(c, t); eclair(c, 540, 1000, 1.05 * pop(lt - 0.1, 0.35), t); confetti(c, t, 50, 2); },
    over: (c, lt) => { seal(c, 'BOMBA DE', 540, 330, pop(lt - 0.5), '#fff', -0.06, 120, '#5a2d14'); seal(c, 'CHOCOLATE!', 540, 520, pop(lt - 0.75), '#ffd400', 0.04, 140, '#5a2d14'); },
    cap: [['Era uma bomba...', 0], ['DE CHOCOLATE!', 1]] },
  // 19 gigante, alimenta o país
  { draw: (c, lt, t) => {
      rays(c, 540, 700, 'yellow', t);
      eclair(c, 540, 650, 1.1, t);
      for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) crowdEat(c, 80 + i * 185 + r * 90, 1100 + r * 270, 0.95, t, r * 6 + i);
    },
    cap: [['Dava pra alimentar o', 0], ['PAÍS INTEIRO!', 1]] },
  // 20 a maior festa
  { draw: (c, lt, t) => {
      rays(c, 540, 760, 'green', t);
      c.save(); c.translate(540, 640); c.scale(0.9, 0.9); drawChar(c, YO, 'happy', t, { sync: true }); c.restore();
      for (let i = 0; i < 6; i++) firework(c, [220, 860, 540, 180, 900, 540][i], [300, 280, 200, 900, 860, 1500][i], i * 0.3, lt, ['#fff', '#ffd400', '#ff3ea5', '#4dcfff', '#fff', '#ffd400'][i], i);
      confetti(c, t, 70, 9);
    },
    over: (c, lt) => happyBar(c, lt),
    cap: [['A maior', 0], ['FESTA', 1], ['da história!', 0]] },
  // 21 CTA
  { draw: (c, lt, t) => split(c, { who: YO, expr: 'smile', pal: 'orange', sync: true, dx: -150 }, { who: MAE, expr: 'smile', pal: 'pink', dx: 150 }, t),
    over: (c, lt, d, t) => {
      const p1 = 1 + 0.07 * Math.sin(t * 9), p2 = 1 + 0.07 * Math.sin(t * 9 + Math.PI);
      button(c, 'COMER TUDO', 285, 960, pop(lt - 0.2) * p1, '#e0262b');
      button(c, 'SE DECLARAR', 795, 960, pop(lt - 0.35) * p2, '#ff3ea5');
      seal(c, 'E VOCÊ?', 540, 230, pop(lt - 0.05), '#ffd400', -0.05, 140);
    },
    cap: [['O que você faria nas suas últimas', 0], ['24 HORAS?', 1]] },
];

// contagem regressiva 5..1 — cada número um corte, rostos e cores diferentes
const CD_COLORS = ['red', 'blue', 'orange', 'purple', 'crimson'];
const CD = [];
for (let i = 0; i < 5; i++) {
  const n = 5 - i, who = [YO, MAE, YO, MAE, YO][i];
  CD.push({ shake: shout(0.8 + i * 0.25), pp: true,
    draw: (c, lt, t) => { full(c, who, i < 4 ? 'shocked' : 'sweat', CD_COLORS[i], t, { dx: i % 2 ? 60 : -60, dy: 120 }); },
    over: (c, lt) => { const s = pop(lt, 0.25); c.save(); c.translate(540, 360); c.scale(s, s); outlined(c, String(n), 0, 0, 380, '#fff', INK, 50); c.restore(); },
    cap: [], capSize: 160 });
}
const SC = [];
SCENES.forEach(s => s === 'COUNTDOWN' ? CD.forEach(p => SC.push(p)) : SC.push(s));
if (window.TIMING) { if (TIMING.durs.length !== SC.length) throw new Error('timing ' + TIMING.durs.length + ' vs ' + SC.length); SC.forEach((s, i) => s.d = TIMING.durs[i]); }
else SC.forEach(s => s.d = 2);
