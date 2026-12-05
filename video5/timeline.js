// Vídeo 5: "E SE UM NINJA DE ANIME VIESSE PRO BRASIL COM A NUVEM NEGRA?" (paródia com personagens originais)
const K = 'kazu', V1 = 'v1', V2 = 'v2', V3 = 'v3';
const DURS = (window.TIMING && TIMING.durs) || [];
const EV = {};

function full(c, who, expr, pal, t, opts = {}) {
  rays(c, 540, 760, pal, t);
  if (opts.aura) aura(c, 540, 820, 1.25, t, opts.auraCol);
  c.save(); c.translate(540 + (opts.dx || 0), 800 + (opts.dy || 0)); c.rotate(opts.rot || 0); c.scale(opts.s || 1.32, opts.s || 1.32);
  drawChar(c, who, expr, t, opts); if (opts.after) opts.after(c, t); c.restore();
}
const TOP_POLY = [[-100, -100], [W + 100, -100], [W + 100, 780], [-100, 1140]];
const BOT_POLY = [[-100, 1140], [W + 100, 780], [W + 100, H + 100], [-100, H + 100]];
function clipPoly(c, P) { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.clip(); }
function split(c, a, b, t) {
  c.save(); clipPoly(c, TOP_POLY); rays(c, 540, 420, a.pal, t); c.save(); c.translate(540 + (a.dx || 0), 520); c.scale(0.66, 0.66); drawChar(c, a.who, a.expr, t, { sync: a.sync }); if (a.after) a.after(c, t); c.restore(); c.restore();
  c.save(); clipPoly(c, BOT_POLY); rays(c, 540, 1380, b.pal, t); c.save(); c.translate(540 + (b.dx || 0), 1290); c.scale(0.66, 0.66); drawChar(c, b.who, b.expr, t, { sync: b.sync }); if (b.after) b.after(c, t); c.restore(); c.restore();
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
function aura(c, x, y, s, t, col = [170, 90, 255]) {
  c.save(); c.translate(x, y); c.scale(s, s); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) {
    const a = -Math.PI / 2 + (i - 12.5) * 0.2, h = 520 + 160 * Math.abs(Math.sin(t * 9 + i * 1.7));
    const bx = Math.cos(a) * 380, by = Math.sin(a) * 420 + 200;
    c.beginPath(); c.moveTo(bx - 60, by + 80); c.quadraticCurveTo(bx * 1.2, by - h * 0.4, bx * 1.05 + Math.sin(t * 7 + i) * 40, by - h * 0.55);
    c.quadraticCurveTo(bx * 1.2 + 30, by - h * 0.2, bx + 60, by + 80); c.closePath();
    c.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${0.12 + 0.06 * Math.sin(t * 12 + i)})`; c.fill();
  }
  const g = c.createRadialGradient(0, 200, 100, 0, 200, 900); g.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},0.35)`); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.beginPath(); c.arc(0, 200, 900, 0, 7); c.fill(); c.restore();
}

// ---------- objetos novos
function pastel(c, x, y, s, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.beginPath(); c.moveTo(-150, 40); c.quadraticCurveTo(-150, -110, 0, -110); c.quadraticCurveTo(150, -110, 150, 40); c.closePath(); fillStroke(c, '#f2b84b', 12);
  c.beginPath(); for (let i = 0; i <= 12; i++) { const x0 = -140 + i * 23.3; c.moveTo(x0, 40); c.lineTo(x0 + 6, 22); } c.lineWidth = 6; c.strokeStyle = '#b5761d'; c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(-50, -60, 40, 18, -0.3, 0, 7); c.fill();
  c.restore();
}
function coxinha(c, x, y, s, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.beginPath(); c.moveTo(0, -150); c.quadraticCurveTo(40, -90, 100, -10); c.quadraticCurveTo(140, 90, 0, 100); c.quadraticCurveTo(-140, 90, -100, -10); c.quadraticCurveTo(-40, -90, 0, -150); fillStroke(c, '#d9822b', 12);
  for (let i = 0; i < 14; i++) { c.fillStyle = '#a85d18'; c.beginPath(); c.arc((rnd(i * 3) - 0.5) * 160, (rnd(i * 7) - 0.3) * 160, 6, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(-40, -20, 18, 34, 0.3, 0, 7); c.fill();
  c.restore();
}
function beach(c, t) {
  const g = c.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, '#3fb8ff'); g.addColorStop(1, '#a8e6ff'); c.fillStyle = g; c.fillRect(-100, -100, W + 200, 1100);
  const sp = 1 + 0.05 * Math.sin(t * 3); circle(c, 880, 230, 120 * sp, '#ffd400', 12);
  for (let i = 0; i < 12; i++) { c.save(); c.translate(880, 230); c.rotate(i * Math.PI / 6 + t * 0.5); rr(c, 150, -14, 70, 28, 14); fillStroke(c, '#ffb000', 8); c.restore(); }
  c.fillStyle = '#1e8fe0'; c.fillRect(-100, 980, W + 200, 260);
  for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(i * 160 + (t * 60 % 160), 990, 80, Math.PI, 0); c.lineWidth = 12; c.strokeStyle = '#fff'; c.stroke(); }
  c.fillStyle = '#f5d88a'; c.fillRect(-100, 1240, W + 200, 800);
  // coqueiro
  c.save(); c.translate(130, 1500); rr(c, -30, -700, 60, 720, 20); fillStroke(c, '#8a5a2b', 12);
  for (let i = 0; i < 5; i++) { c.save(); c.translate(0, -700); c.rotate(-1.4 + i * 0.7 + Math.sin(t * 2 + i) * 0.05); c.beginPath(); c.ellipse(170, 0, 180, 45, 0, 0, 7); fillStroke(c, '#2db84b', 10); c.restore(); }
  c.restore();
}
function portal(c, x, y, r, t, alpha = 1) {
  c.save(); c.globalAlpha = alpha; c.translate(x, y);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r * 1.4); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.3, 'rgba(170,90,255,0.8)'); g.addColorStop(1, 'rgba(90,0,180,0)');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 1.4, 0, 7); c.fill();
  for (let k = 0; k < 6; k++) { c.save(); c.rotate(t * (2 + k * 0.4) + k); c.beginPath(); c.arc(0, 0, r * (1 - k * 0.14), 0, Math.PI * 1.3); c.lineWidth = 22 - k * 2; c.strokeStyle = k % 2 ? '#d9b3ff' : '#7a2cff'; c.stroke(); c.restore(); }
  c.restore();
}
function thermometer(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rr(c, -60, -420, 120, 520, 60); fillStroke(c, '#fff', 14); circle(c, 0, 140, 110, '#ff2d2d', 14);
  const lvl = 380 + 20 * Math.sin(t * 6); rr(c, -26, 100 - lvl, 52, lvl, 26); c.fillStyle = '#ff2d2d'; c.fill();
  for (let i = 0; i < 8; i++) { c.fillStyle = INK; c.fillRect(30, -360 + i * 50, 26, 8); }
  c.restore();
  outlined(c, '40°', x + 150 * s, y - 200 * s, 150 * s, '#ff2d2d', INK, 30 * s);
}
function puddle(c, x, y, w, t, col = '#141420') {
  c.save(); c.translate(x, y); c.beginPath(); c.ellipse(0, 0, w + 20 * Math.sin(t * 3), w * 0.22, 0, 0, 7); fillStroke(c, col, 12);
  c.fillStyle = 'rgba(155,77,255,0.6)'; c.beginPath(); c.ellipse(-w * 0.3, -w * 0.05, w * 0.25, w * 0.05, 0, 0, 7); c.fill(); c.restore();
}
function bus(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rr(c, -460, -230, 920, 400, 50); fillStroke(c, '#ffb000', 16);
  for (let i = 0; i < 4; i++) {
    const wx = -420 + i * 210, wy = -190;
    c.save(); rr(c, wx, wy, 180, 170, 18); c.fillStyle = '#bfe6ff'; c.fill(); c.clip();
    for (let k = 0; k < 3; k++) { c.save(); c.translate(wx + 30 + k * 60, wy + 120 + Math.sin(t * 9 + i + k) * 6); c.scale(0.12, 0.12); drawChar(c, K, k === 1 ? 'sweat' : 'shocked', t, {}); c.restore(); }
    c.restore(); rr(c, wx, wy, 180, 170, 18); c.lineWidth = 12; c.strokeStyle = INK; c.stroke();
  }
  rr(c, -440, 20, 880, 40, 10); fillStroke(c, '#e0262b', 8);
  c.font = '64px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText('LOTADO', 0, 110);
  [-300, 300].forEach(wx => { circle(c, wx, 180, 70, '#222', 14); circle(c, wx, 180, 26, '#bbb', 8); });
  // clones pendurados do lado de fora
  for (let k = 0; k < 3; k++) { c.save(); c.translate(470 + k * 30, -40 + k * 70); c.rotate(0.3); c.scale(0.16, 0.16); drawChar(c, K, 'stars', t, {}); c.restore(); }
  c.restore();
}
function car(c, x, y, s, col) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rr(c, -170, -60, 340, 110, 30); fillStroke(c, col, 12); rr(c, -100, -130, 200, 80, 24); fillStroke(c, col, 12);
  rr(c, -85, -118, 80, 56, 10); fillStroke(c, '#bfe6ff', 8); rr(c, 5, -118, 80, 56, 10); fillStroke(c, '#bfe6ff', 8);
  [-100, 100].forEach(wx => circle(c, wx, 55, 40, '#222', 10)); c.restore();
}
function feiraStand(c, x, y, s, t, label = 'PASTEL • COXINHA') {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-360 + i * 120, -300); c.lineTo(-240 + i * 120, -300); c.lineTo(-240 + i * 120, -200); c.quadraticCurveTo(-300 + i * 120, -160, -360 + i * 120, -200); c.closePath(); fillStroke(c, i % 2 ? '#fff' : '#16b84e', 10); }
  rr(c, -340, -200, 30, 380, 8); fillStroke(c, '#8a5a2b', 8); rr(c, 310, -200, 30, 380, 8); fillStroke(c, '#8a5a2b', 8);
  rr(c, -380, 60, 760, 240, 24); fillStroke(c, '#ffd400', 14);
  c.font = label.length > 16 ? '58px Luckiest' : '72px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText(label, 0, 140);
  c.font = '50px Luckiest'; c.fillText('R$ 8', 0, 230);
  c.restore();
}
function apron(c) { // avental + chapéu de cozinheiro (coordenadas do personagem)
  c.beginPath(); c.moveTo(-200, 360); c.lineTo(200, 360); c.lineTo(260, 1400); c.lineTo(-260, 1400); c.closePath(); fillStroke(c, '#fff', 14);
  rr(c, -110, 640, 220, 140, 20); fillStroke(c, '#f2f2f2', 10);
  chefHat(c, 0, -330, 2.2);
}
function crowdCheer(c, x, y, s, t, seed) {
  const jump = Math.abs(Math.sin(t * 8 + seed * 2)) * 50;
  c.save(); c.translate(x, y - jump); c.scale(s, s);
  rr(c, -90, 60, 180, 260, 40); fillStroke(c, ['#1e6bff', '#e0262b', '#16b84e', '#8a3ffc', '#ff3ea5', '#00b8b0'][seed % 6], 12);
  rr(c, -80, -120, 160, 160, 30); fillStroke(c, ['#f5c9a3', '#c98a5a', '#8d5a3b', '#e9a877'][seed % 4], 12);
  circle(c, -30, -50, 10, INK, 1); circle(c, 30, -50, 10, INK, 1);
  c.beginPath(); c.arc(0, -15, 30, 0.1 * Math.PI, 0.9 * Math.PI); c.lineWidth = 10; c.strokeStyle = INK; c.stroke();
  pastel(c, 100, 60, 0.35, -0.5); c.restore();
}
function crowdAngry(c, lt, t, baseY, s) {
  const cols = ['#ffb000', '#1e6bff', '#16b84e', '#8a3ffc', '#ff3ea5', '#00b8b0', '#ffffff'];
  const texts = ['CADÊ O\nATAQUE?', 'MEU\nÔNIBUS!', 'VAI TER\nPASTEL?', 'SOCORRO!'];
  for (let i = 0; i < 4; i++) {
    const x = 150 + i * 260, y = baseY - 520 * s + Math.abs(Math.sin(t * 8 + i)) * -50;
    sign(c, texts[i], x, y, 300 * s, 200 * s, ['#fff', '#ffd400', '#fff', '#ffd400'][i], Math.sin(t * 7 + i * 2) * 0.2, 44 * s);
  }
  for (let row = 0; row < 2; row++) for (let i = 0; i < 6; i++) { const seed = row * 6 + i; crowdPerson(c, 60 + i * 195 + (row ? 95 : 0), baseY + row * 230 * s, (row ? 1.15 : 0.95) * s, t, seed, cols[seed % cols.length]); }
}
function tomatoes(c, lt) {
  for (let i = 0; i < 4; i++) {
    const t0 = 0.2 + i * 0.4, p = (lt - t0) / 0.7; if (p < 0 || p > 1) continue;
    const x = lerp(i % 2 ? 1150 : -80, 540 + (i - 1.5) * 160, p), y = lerp(1500, 800 + i * 60, p) - Math.sin(p * Math.PI) * 400;
    const st = p < 0.85 ? [0.8, 1.25] : [1.5, 0.6];
    c.save(); c.translate(x, y); c.scale(st[0], st[1]); tomato(c, 0, 0, 60, p * 8); c.restore();
  }
}
function successBar(c, lt) {
  const s = pop(lt - 0.05);
  c.save(); c.translate(540, 470); c.scale(s, s); c.rotate(-0.05);
  rr(c, -440, -150, 880, 300, 40); fillStroke(c, '#fff', 16);
  c.font = '70px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText('SUCESSO', 0, -80);
  const p = clamp((lt - 0.2) / 1.2, 0, 1), v = Math.round(easeOut(p) * 100);
  rr(c, -380, -20, 760, 120, 30); fillStroke(c, '#ddd', 12);
  if (v > 0) { rr(c, -380, -20, 760 * v / 100, 120, 30); fillStroke(c, v < 100 ? '#ffb000' : '#16b84e', 12); }
  const ts = v === 100 ? pop(lt - 1.45, 0.25) : 1;
  c.save(); c.translate(0, 42); c.scale(ts, ts); outlined(c, v + '%', 0, 0, 100, '#fff', INK, 20); c.restore(); c.restore();
}
function button(c, text, x, y, s, color) {
  if (!s) return;
  c.save(); c.translate(x, y); c.scale(s, s); c.font = '70px Luckiest';
  const w = Math.max(380, c.measureText(text).width + 80);
  c.fillStyle = INK; rr(c, -w / 2 + 10, -66 + 14, w, 132, 66); c.fill();
  rr(c, -w / 2, -66, w, 132, 66); fillStroke(c, color, 16);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(text, 0, 6); c.restore();
}
function spinStars(c, t) {
  for (let i = 0; i < 10; i++) { const a = t * 1.5 + i * Math.PI / 5, r = 420 + 40 * Math.sin(t * 4 + i); starPath(c, 540 + Math.cos(a) * r, 900 + Math.sin(a) * r * 1.5, 50, 22, 5, t * 4 + i); fillStroke(c, i % 2 ? '#ffd400' : '#fff', 8); }
}
function villainsTrio(c, t, exprs = ['angry', 'smile', 'angry'], sync = false, after) {
  [[V2, 170, 0.55], [V3, 910, 0.55], [V1, 540, 0.72]].forEach(([who, x, s], i) => {
    c.save(); c.translate(x, i === 2 ? 880 : 1060); c.scale(s, s); drawChar(c, who, exprs[i], t, { sync: sync && i === 2 }); if (after) after(c, t); c.restore();
  });
}

const SCENES = [
  // 0 GANCHO
  { draw: (c, lt, t) => full(c, K, 'stars', 'orange', t, { sync: true, aura: true, auraCol: [255, 200, 40] }),
    over: (c, lt) => seal(c, 'E SE...?', 540, 250, pop(lt - 0.05), '#ffd400', -0.08, 150),
    cap: [['E SE UM', 0], ['NINJA', 1], ['viesse pro', 0], ['BRASIL...', 1]] },
  // 1 vilões
  { draw: (c, lt, t) => { rays(c, 540, 760, 'purple', t); aura(c, 540, 900, 1.3, t); villainsTrio(c, t, ['angry', 'smile', 'angry'], true); },
    over: (c, lt) => seal(c, 'PERIGO!', 540, 250, pop(lt - 0.3), '#e0262b', 0.06, 140, '#fff'),
    cap: [['...com a organização mais', 0], ['PERIGOSA', 1], ['do mundo ninja?', 0]] },
  // 2 portal na praia
  { shake: lt => lt > 0.6 ? 0.5 : 0,
    draw: (c, lt, t) => { beach(c, t); portal(c, 560, 1050, 330 * easeOutBack(clamp(lt / 0.8, 0, 1)), t); },
    over: (c, lt) => seal(c, 'PORTAL!', 540, 250, pop(lt - 0.5), '#9b4dff', -0.06, 140, '#fff'),
    cap: [['Um', 0], ['PORTAL', 1], ['se abriu no meio da praia...', 0]] },
  // 3 apresentação
  { draw: (c, lt, t) => split(c, { who: K, expr: 'stars', pal: 'orange', dx: -170, sync: true }, { who: V1, expr: 'angry', pal: 'purple', dx: 170 }, t),
    over: (c, lt) => { seal(c, 'KAZU', 820, 560, pop(lt - 0.3), '#fff', 0.06, 100, '#2456d6'); seal(c, 'NUVEM NEGRA', 330, 1470, pop(lt - 1.2), '#141420', -0.06, 90, '#c9a3ff'); },
    cap: [['O', 0], ['KAZU...', 1], ['e os vilões da', 0], ['NUVEM NEGRA!', 1]] },
  // 4 plano
  { shake: shout(0.5),
    draw: (c, lt, t) => { full(c, V1, 'angry', 'crimson', t, { sync: true, aura: true, dx: 120 }); brazilMap(c, 250, 1250, 0.45 * pop(lt - 0.3), 0, t); },
    over: (c, lt) => seal(c, 'DOMINAR O BRASIL', 540, 250, pop(lt - 0.6), '#ffd400', -0.05, 96),
    cap: [['Dominar o', 0], ['BRASIL', 1], ['em um dia!', 0]] },
  // 5 40 graus
  { draw: (c, lt, t) => { full(c, V2, 'sweat', 'orange', t, { sync: true, dx: 150 }); thermometer(c, 200, 1150, 1.0 * pop(lt - 0.1), t); },
    cap: [['QUARENTA GRAUS', 1], ['à sombra.', 0]] },
  // 6 derretendo
  { draw: (c, lt, t) => {
      beach(c, t);
      const p = clamp(lt / (DURS[6] || 2.5), 0, 1), sink = p * 500;
      puddle(c, 540, 1480, 260 + p * 200, t);
      c.save(); c.beginPath(); c.rect(0, 0, W, 1480); c.clip(); c.translate(540, 900 + sink); c.scale(1.0 + p * 0.25, 1.0 - p * 0.25); drawChar(c, V3, 'cry', t, { sync: true }); c.restore();
      for (let i = 0; i < 5; i++) { const ph = (t * 1.5 + i * 0.2) % 1; c.fillStyle = '#141420'; c.beginPath(); c.ellipse(380 + i * 80, 1000 + sink * 0.5 + ph * 400, 16, 26, 0, 0, 7); c.fill(); }
    },
    over: (c, lt) => seal(c, 'DERRETEU!', 540, 250, pop(lt - 0.8), '#ff8a00', -0.06, 140),
    cap: [['De capa preta, eles', 0], ['DERRETERAM!', 1]] },
  // 7 clones no ônibus
  { draw: (c, lt, t) => {
      rays(c, 540, 700, 'cyan', t);
      const f = fly(lt, 0.05, 0.4, [1500, 980], [560, 980]); if (f) bus(c, f.x + Math.sin(t * 12) * 6, f.y, 1.0 * f.sx, t);
    },
    over: (c, lt) => seal(c, '100 CLONES', 540, 250, pop(lt - 0.2), '#fff', -0.05, 120, '#2456d6'),
    cap: [['100 CLONES...', 1], ['no mesmo', 0], ['ÔNIBUS LOTADO!', 1]] },
  // 8 ataque preso no trânsito
  { shake: lt => lt > 0.6 && lt < 1.0 ? 1 : 0,
    draw: (c, lt, t) => {
      rays(c, 540, 600, 'navy', t);
      c.save(); c.translate(230, 620); c.scale(0.5, 0.5); drawChar(c, V1, lt > 0.9 ? 'shocked' : 'angry', t, { sync: true }); c.restore();
      const beam = clamp((lt - 0.3) / 0.4, 0, 1) * 420;
      c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(170,90,255,0.6)'; rr(c, 360, 560, beam, 60, 30); c.fill(); c.fillStyle = 'rgba(255,255,255,0.8)'; rr(c, 360, 578, beam, 24, 12); c.fill(); c.restore();
      const cols = ['#e0262b', '#1e6bff', '#16b84e', '#ffd400', '#ff3ea5', '#00b8b0'];
      for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) car(c, 150 + i * 270 + (r % 2) * 120, 1050 + r * 220, 0.75, cols[(r * 4 + i) % 6]);
      if (lt > 0.7) { const s = pop(lt - 0.7); c.save(); c.translate(850, 830); c.scale(s, s); outlined(c, 'BIIIII!', 0, 0, 90, '#fff', INK, 20); c.restore(); }
    },
    over: (c, lt) => seal(c, 'TRÂNSITO', 540, 250, pop(lt - 0.9), '#e0262b', -0.06, 130, '#fff'),
    cap: [['O ataque especial... ficou preso no', 0], ['TRÂNSITO!', 1]] },
  // 9 REHOOK
  { shake: shout(0.6), draw: (c, lt, t) => { rays(c, 540, 900, Math.floor(lt * 6) % 2 ? 'crimson' : 'red', t); crowdAngry(c, lt, t, 1500, 0.9); tomatoes(c, lt); },
    over: (c, lt) => { const s = pop(lt - 0.05); c.save(); c.translate(540, 520); c.scale(s, s); outlined(c, 'MAS O PIOR...', 0, 0, 150, '#fff', INK, 34); c.restore(); }, cap: [] },
  // 10
  { shake: shout(0.8), draw: (c, lt, t) => { rays(c, 540, 900, Math.floor(lt * 6) % 2 ? 'red' : 'crimson', t); crowdAngry(c, lt, t, 1650, 1.25); tomatoes(c, lt + 1); },
    over: (c, lt) => { const s = pop(lt - 0.05); c.save(); c.translate(540, 430); c.scale(s, s); outlined(c, 'AINDA ESTAVA', 0, -90, 120, '#fff', INK, 30); outlined(c, 'POR VIR...', 0, 60, 150, '#ffd400', INK, 34); c.restore(); }, cap: [] },
  // 11 feira de domingo
  { draw: (c, lt, t) => {
      rays(c, 540, 700, 'yellow', t);
      c.save(); c.translate(540, 520); c.scale(0.6, 0.6); drawChar(c, K, 'stars', t, { sync: true }); c.restore();
      feiraStand(c, 540, 1000, 1.15, t);
      const a = fly(lt, 0.3, 0.4, [540, 1000], [200, 450]); if (a) pastel(c, a.x, a.y, 0.9 * a.sx, Math.sin(t * 3) * 0.3);
      const b = fly(lt, 0.6, 0.4, [540, 1000], [880, 450]); if (b) coxinha(c, b.x, b.y, 0.9 * b.sx, Math.sin(t * 3 + 1) * 0.3);
    },
    cap: [['Eles descobriram a', 0], ['FEIRA DE DOMINGO.', 1]] },
  // 12 a batalha
  { draw: (c, lt, t) => split(c, { who: K, expr: 'shocked', pal: 'orange', dx: -170, sync: true, after: (cx) => pastel(cx, 480, 380, 1.1, -0.3) }, { who: V1, expr: 'shocked', pal: 'purple', dx: 170, after: (cx) => coxinha(cx, -480, 380, 1.1, 0.3) }, t),
    over: (c, lt) => seal(c, 'A BATALHA FINAL', 540, 250, pop(lt - 0.3), '#ffd400', -0.05, 100),
    cap: [['A batalha mais', 0], ['DIFÍCIL', 1], ['do Brasil!', 0]] },
  'PINGPONG',
  // 21 desistiram
  { draw: (c, lt, t) => { rays(c, 540, 760, 'teal', t); villainsTrio(c, t, ['sweat', 'sweat', 'smile'], true, (cx) => apron(cx)); },
    over: (c, lt) => seal(c, 'DESISTIMOS!', 540, 250, pop(lt - 0.4), '#fff', -0.05, 120, '#16b84e'),
    cap: [['Os vilões', 0], ['DESISTIRAM', 1], ['de dominar o mundo...', 0]] },
  // 22 pastelaria
  { draw: (c, lt, t) => {
      rays(c, 540, 700, 'gold', t);
      c.save(); c.translate(540, 560); c.scale(0.6, 0.6); drawChar(c, V1, 'happy', t, { sync: true }); apron(c); c.restore();
      feiraStand(c, 540, 1050, 1.15, t, 'PASTEL NUVEM NEGRA');
      for (let i = 0; i < 4; i++) { const f = fly(lt, 0.3 + i * 0.25, 0.45, [540, 1000], [[170, 910, 230, 850][i], [420, 380, 700, 640][i]]); if (f) pastel(c, f.x, f.y + Math.sin(t * 4 + i) * 20, 0.8 * f.sx, Math.sin(t * 3 + i) * 0.4); }
      confetti(c, t, 40, 3);
    },
    over: (c, lt) => seal(c, 'INAUGURAÇÃO!', 540, 250, pop(lt - 0.1), '#ffd400', -0.05, 110),
    cap: [['...e abriram uma', 0], ['PASTELARIA!', 1]] },
  // 23 fila
  { draw: (c, lt, t) => {
      rays(c, 540, 900, 'green', t);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) crowdCheer(c, 80 + i * 185 + (r % 2) * 90, 900 + r * 280, 0.8, t, r * 6 + i);
      for (let i = 0; i < 5; i++) firework(c, [220, 860, 540, 180, 900][i], [200, 180, 120, 700, 680][i], i * 0.35, lt, ['#fff', '#ffd400', '#ff3ea5', '#4dcfff', '#fff'][i], i);
      confetti(c, t, 50, 9);
    },
    over: (c, lt) => successBar(c, lt),
    cap: [['A', 0], ['FILA', 1], ['dava a volta no quarteirão!', 0]] },
  // 24 CTA
  { draw: (c, lt, t) => split(c, { who: K, expr: 'smile', pal: 'orange', sync: true, after: (cx) => pastel(cx, 480, 380, 1.1, -0.3) }, { who: V1, expr: 'smile', pal: 'purple', sync: true, after: (cx) => { apron(cx); } }, t),
    over: (c, lt, d, t) => {
      const p1 = 1 + 0.07 * Math.sin(t * 9), p2 = 1 + 0.07 * Math.sin(t * 9 + Math.PI);
      button(c, 'NINJAS', 285, 960, pop(lt - 0.2) * p1, '#2456d6');
      button(c, 'BRASIL', 795, 960, pop(lt - 0.35) * p2, '#16b84e');
      seal(c, 'QUEM VENCEU?', 540, 230, pop(lt - 0.05), '#ffd400', -0.05, 120);
    },
    cap: [['Quem venceu: os ninjas... ou o', 0], ['BRASIL?', 1], ['Comenta!', 0]] },
];

// ping-pong: Kazu "PASTEL!" x líder da Nuvem Negra "COXINHA!"
const PP_COLORS = ['orange', 'purple', 'red', 'blue', 'yellow', 'crimson', 'green', 'navy'];
const PP = [];
for (let i = 0; i < 8; i++) {
  const k = i % 2 === 0;
  PP.push({ shake: shout(1.3), pp: true,
    draw: (c, lt, t) => full(c, k ? K : V1, 'angry', PP_COLORS[i], t, { sync: true, dx: k ? -40 : 40, after: (cx) => k ? pastel(cx, 420, 470, 1.2, -0.3) : coxinha(cx, -420, 470, 1.2, 0.3) }),
    cap: [[k ? 'PASTEL!' : 'COXINHA!', 1]], capSize: 160 });
}
const SC = [];
SCENES.forEach(s => s === 'PINGPONG' ? PP.forEach(p => SC.push(p)) : SC.push(s));
if (window.TIMING) { if (TIMING.durs.length !== SC.length) throw new Error('timing ' + TIMING.durs.length + ' vs ' + SC.length); SC.forEach((s, i) => s.d = TIMING.durs[i]); }
else SC.forEach(s => s.d = 2);
