// Vídeo 4: "E SE... LULA E BOLSONARO VIRASSEM UMA PESSOA SÓ?" (fusão)
const L = 'lula', B = 'bolso';
const DURS = (window.TIMING && TIMING.durs) || [];
const EV = { tok: (DURS[6] || 2.4) * 0.6 };

// ---------- personagem fundido: metade Lula (esquerda) + metade Bolsonaro (direita)
function drawFused(c, expr, t, opts = {}) {
  const off = opts.split || 0;
  c.save(); c.translate(-off, 0); c.beginPath(); c.rect(-2000, -2000, 2000, 4000); c.clip(); drawChar(c, L, expr, t, opts);
  c.restore();
  c.save(); c.translate(off, 0); c.beginPath(); c.rect(0, -2000, 2000, 4000); c.clip(); drawChar(c, B, expr, t, opts);
  c.restore();
  // costura de energia
  if (!off) {
    c.save(); c.globalCompositeOperation = 'lighter';
    c.beginPath(); for (let y = -340; y <= 1400; y += 40) c.lineTo((rnd(Math.floor(t * 20) + y) - 0.5) * 16, y);
    c.lineWidth = 22; c.strokeStyle = 'rgba(255,220,60,0.35)'; c.stroke();
    c.lineWidth = 7; c.strokeStyle = 'rgba(255,255,220,0.9)'; c.stroke(); c.restore();
  }
}
// aura de poder (chamas amarelas)
function aura(c, x, y, s, t, col = [255, 210, 40]) {
  c.save(); c.translate(x, y); c.scale(s, s); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) {
    const a = -Math.PI / 2 + (i - 12.5) * 0.2, h = 520 + 160 * Math.abs(Math.sin(t * 9 + i * 1.7));
    const bx = Math.cos(a) * 380, by = Math.sin(a) * 420 + 200;
    c.beginPath(); c.moveTo(bx - 60, by + 80); c.quadraticCurveTo(bx * 1.2, by - h * 0.4, bx * 1.05 + Math.sin(t * 7 + i) * 40, by - h * 0.55);
    c.quadraticCurveTo(bx * 1.2 + 30, by - h * 0.2, bx + 60, by + 80); c.closePath();
    c.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${0.10 + 0.06 * Math.sin(t * 12 + i)})`; c.fill();
  }
  const g = c.createRadialGradient(0, 200, 100, 0, 200, 900); g.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},0.35)`); g.addColorStop(1, 'rgba(255,200,0,0)');
  c.fillStyle = g; c.beginPath(); c.arc(0, 200, 900, 0, 7); c.fill();
  c.restore();
  // faíscas subindo
  for (let i = 0; i < 18; i++) {
    const ph = (t * 1.3 + rnd(i * 7)) % 1, px = x + (rnd(i * 3) - 0.5) * 900 * s, py = y + 600 * s - ph * 1300 * s;
    c.globalAlpha = Math.sin(ph * Math.PI); c.fillStyle = '#fff7b0'; c.beginPath(); c.arc(px, py, 7 * s + 3, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}
function lightning(c, x0, y0, x1, y1, t, w = 1) {
  const pts = [[x0, y0]]; const n = 9;
  for (let i = 1; i < n; i++) { const p = i / n; pts.push([lerp(x0, x1, p) + (rnd(Math.floor(t * 25) * 13 + i) - 0.5) * 140, lerp(y0, y1, p)]); }
  pts.push([x1, y1]);
  c.save(); c.globalCompositeOperation = 'lighter';
  [[40 * w, 'rgba(120,180,255,0.25)'], [16 * w, 'rgba(180,220,255,0.7)'], [6 * w, '#fff']].forEach(([lw, col]) => {
    c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.lineWidth = lw; c.strokeStyle = col; c.lineJoin = 'round'; c.stroke();
  });
  c.restore();
}
function fullFused(c, expr, pal, t, opts = {}) {
  rays(c, 540, 760, pal, t);
  if (opts.lit) { // brilho dourado atrás do lado que está falando
    const gx = opts.lit === 'left' ? 200 : 880, g = c.createRadialGradient(gx, 700, 50, gx, 700, 700);
    g.addColorStop(0, 'rgba(255,240,150,0.85)'); g.addColorStop(1, 'rgba(255,240,150,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  if (opts.aura) aura(c, 540, 820, 1.25, t);
  c.save(); c.translate(540 + (opts.dx || 0), 800 + (opts.dy || 0)); c.rotate(opts.rot || 0); c.scale(opts.s || 1.32, opts.s || 1.32);
  drawFused(c, expr, t, opts); c.restore();
}
function full(c, who, expr, pal, t, opts = {}) {
  rays(c, 540, 760, pal, t);
  c.save(); c.translate(540 + (opts.dx || 0), 800 + (opts.dy || 0)); c.scale(1.32, 1.32); drawChar(c, who, expr, t, opts); c.restore();
}
const TOP_POLY = [[-100, -100], [W + 100, -100], [W + 100, 780], [-100, 1140]];
const BOT_POLY = [[-100, 1140], [W + 100, 780], [W + 100, H + 100], [-100, H + 100]];
function clipPoly(c, P) { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.clip(); }
function split(c, a, b, t) {
  c.save(); clipPoly(c, TOP_POLY); rays(c, 540, 420, a.pal, t); c.translate(540 + (a.dx || 0), 520); c.scale(0.66, 0.66); drawChar(c, a.who, a.expr, t, { sync: a.sync }); c.restore();
  c.save(); clipPoly(c, BOT_POLY); rays(c, 540, 1380, b.pal, t); c.translate(540 + (b.dx || 0), 1290); c.scale(0.66, 0.66); drawChar(c, b.who, b.expr, t, { sync: b.sync }); c.restore();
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
function crowdCheer(c, x, y, s, t, seed) {
  const jump = Math.abs(Math.sin(t * 8 + seed * 2)) * 60;
  c.save(); c.translate(x, y - jump); c.scale(s, s);
  rr(c, -90, 60, 180, 260, 40); fillStroke(c, ['#1e6bff', '#e0262b', '#16b84e', '#8a3ffc', '#ff3ea5', '#00b8b0'][seed % 6], 12);
  rr(c, -80, -120, 160, 160, 30); fillStroke(c, ['#f5c9a3', '#c98a5a', '#8d5a3b', '#e9a877'][seed % 4], 12);
  circle(c, -30, -50, 10, INK, 1); circle(c, 30, -50, 10, INK, 1);
  c.beginPath(); c.moveTo(-40, -20); c.lineTo(40, -20); c.quadraticCurveTo(40, 30, 0, 30); c.quadraticCurveTo(-40, 30, -40, -20); fillStroke(c, '#5a0f14', 8);
  c.save(); c.translate(80, 80); c.rotate(-2.6 + Math.sin(t * 10 + seed) * 0.3); rr(c, -20, 0, 40, 140, 18); fillStroke(c, '#ddd', 10); c.restore();
  c.restore();
}
function approvalBar(c, lt) {
  const s = pop(lt - 0.05);
  c.save(); c.translate(540, 1240); c.scale(s, s); c.rotate(-0.05);
  rr(c, -440, -150, 880, 300, 40); fillStroke(c, '#fff', 16);
  c.font = '70px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText('VOTOS', 0, -80);
  const p = clamp((lt - 0.2) / 1.2, 0, 1), v = Math.round(easeOut(p) * 100);
  rr(c, -380, -20, 760, 120, 30); fillStroke(c, '#ddd', 12);
  if (v > 0) { rr(c, -380, -20, 760 * v / 100, 120, 30); fillStroke(c, v < 100 ? '#ffb000' : '#16b84e', 12); }
  const ts = v === 100 ? pop(lt - 1.45, 0.25) : 1;
  c.save(); c.translate(0, 42); c.scale(ts, ts); outlined(c, v + '%', 0, 0, 100, '#fff', INK, 20); c.restore();
  c.restore();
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
  for (let i = 0; i < 10; i++) {
    const a = t * 1.5 + i * Math.PI / 5, r = 420 + 40 * Math.sin(t * 4 + i);
    starPath(c, 540 + Math.cos(a) * r, 900 + Math.sin(a) * r * 1.5, 50, 22, 5, t * 4 + i); fillStroke(c, i % 2 ? '#ffd400' : '#fff', 8);
  }
}
function tomatoes(c, lt) {
  for (let i = 0; i < 4; i++) {
    const t0 = 0.2 + i * 0.4, p = (lt - t0) / 0.7; if (p < 0 || p > 1) continue;
    const x = lerp(i % 2 ? 1150 : -80, 540 + (i - 1.5) * 160, p), y = lerp(1500, 800 + i * 60, p) - Math.sin(p * Math.PI) * 400;
    const st = p < 0.85 ? [0.8, 1.25] : [1.5, 0.6];
    c.save(); c.translate(x, y); c.scale(st[0], st[1]); tomato(c, 0, 0, 60, p * 8); c.restore();
  }
}
function crowdAngry(c, lt, t, baseY, s) {
  const cols = ['#ffb000', '#1e6bff', '#16b84e', '#8a3ffc', '#ff3ea5', '#00b8b0', '#ffffff'];
  const texts = ['QUEM É\nESSE?', 'VOTO EM\nQUEM?', 'DEVOLVE\nOS DOIS!', 'SOCORRO!'];
  for (let i = 0; i < 4; i++) {
    const x = 150 + i * 260, y = baseY - 520 * s + Math.abs(Math.sin(t * 8 + i)) * -50;
    sign(c, texts[i], x, y, 300 * s, 200 * s, ['#fff', '#ffd400', '#fff', '#ffd400'][i], Math.sin(t * 7 + i * 2) * 0.2, 44 * s);
  }
  for (let row = 0; row < 2; row++) for (let i = 0; i < 6; i++) { const seed = row * 6 + i; crowdPerson(c, 60 + i * 195 + (row ? 95 : 0), baseY + row * 230 * s, (row ? 1.15 : 0.95) * s, t, seed, cols[seed % cols.length]); }
}

const SCENES = [
  // 0 GANCHO
  { draw: (c, lt, t) => fullFused(c, 'stars', 'purple', t, { aura: true, sync: true }),
    over: (c, lt) => seal(c, 'E SE...?', 540, 250, pop(lt - 0.05), '#ffd400', -0.08, 150),
    cap: [['E SE', 0], ['LULA', 1], ['E', 0], ['BOLSONARO...', 1]] },
  // 1
  { draw: (c, lt, t) => split(c, { who: L, expr: 'shocked', pal: 'red', dx: -150, sync: true }, { who: B, expr: 'shocked', pal: 'blue', dx: 150, sync: true }, t),
    over: (c, lt) => seal(c, 'E SE...?', 540, 250, 1, '#ffd400', -0.08, 150),
    cap: [['...virassem', 0], ['UMA PESSOA SÓ?', 1]] },
  // 2 SETUP
  { shake: shout(1), draw: (c, lt, t) => split(c, { who: L, expr: 'angry', pal: 'orange', dx: -170, sync: true }, { who: B, expr: 'angry', pal: 'cyan', dx: 170, sync: true }, t),
    cap: [['Depois de mais uma', 0], ['BRIGA...', 1]] },
  // 3 raio
  { shake: lt => lt > 0.35 ? 1.4 : 0,
    draw: (c, lt, t) => {
      rays(c, 540, 900, 'navy', t);
      c.save(); c.translate(300, 960); c.scale(0.62, 0.62); drawChar(c, L, lt > 0.35 ? 'shocked' : 'angry', t, {}); c.restore();
      c.save(); c.translate(780, 960); c.scale(0.62, 0.62); drawChar(c, B, lt > 0.35 ? 'shocked' : 'angry', t, {}); c.restore();
      if (lt > 0.3) { lightning(c, 540, -100, 300, 760, t, 1.2); lightning(c, 540, -100, 780, 760, t + 0.3, 1.2); }
      if (lt > 0.3 && lt < 0.45) { c.fillStyle = 'rgba(220,235,255,0.8)'; c.fillRect(0, 0, W, H); }
    },
    over: (c, lt) => seal(c, 'ZAP!', 540, 330, pop(lt - 0.35), '#4dcfff', 0.08, 170),
    cap: [['Um', 0], ['RAIO', 1], ['misterioso atingiu os dois...', 0]] },
  // 4 fusão
  { shake: lt => lt > 0.8 && lt < 1.3 ? 1.6 : 0,
    draw: (c, lt, t) => {
      rays(c, 540, 900, lt < 0.8 ? 'teal' : 'yellow', t * 2);
      if (lt < 0.85) {
        const p = easeOut(clamp(lt / 0.8, 0, 1));
        c.save(); c.translate(lerp(170, 500, p), 940); c.scale(0.62, 0.62); c.rotate(p * 0.3); drawChar(c, L, 'shocked', t, {}); c.restore();
        c.save(); c.translate(lerp(910, 580, p), 940); c.scale(0.62, 0.62); c.rotate(-p * 0.3); drawChar(c, B, 'shocked', t, {}); c.restore();
        for (let i = 0; i < 3; i++) lightning(c, 540, 300, lerp(170, 500, p) + i * 40, 900, t + i, 0.6);
      } else {
        aura(c, 540, 900, 1.15, t);
        c.save(); c.translate(540, 880); const s = 1.1 * pop(lt - 0.85, 0.3); c.scale(s, s); drawFused(c, 'stars', t, {}); c.restore();
      }
      if (lt > 0.8 && lt < 1.25) {
        const k = (lt - 0.8) / 0.45; c.fillStyle = `rgba(255,255,255,${1 - k})`; c.fillRect(0, 0, W, H);
        c.save(); c.globalCompositeOperation = 'lighter'; c.beginPath(); c.arc(540, 940, 100 + k * 1100, 0, 7); c.lineWidth = 60 * (1 - k); c.strokeStyle = 'rgba(255,230,120,0.9)'; c.stroke(); c.restore();
      }
    },
    over: (c, lt) => seal(c, 'FUSÃO!', 540, 250, pop(lt - 0.9), '#ffd400', -0.06, 170),
    cap: [['...e eles se', 0], ['FUNDIRAM!', 1]] },
  // 5 nasce o LULONARO
  { draw: (c, lt, t) => { fullFused(c, 'stars', 'gold', t, { aura: true, sync: true }); spinStars(c, t); confetti(c, t, 50, 2); },
    over: (c, lt) => seal(c, 'LULONARO', 540, 260, pop(lt - 0.1), '#fff', -0.05, 150, '#e0262b'),
    cap: [['Nasceu o', 0], ['LULONARO!', 1]] },
  // 6 bordão
  { draw: (c, lt, t) => {
      fullFused(c, 'talk', 'pink', t, { talk: true, sync: true });
      const s1 = pop(lt - 0.25); if (s1 && lt < EV.tok) { c.save(); c.translate(560, 260); c.scale(s1, s1); bubble(c, 'COMPANHEIRO...', 0, 0, 760, 170, -200, 170, 84); c.restore(); }
      const s2 = pop(lt - EV.tok); if (s2) { c.save(); c.translate(600, 260); c.scale(s2 * 1.2, s2 * 1.2); bubble(c, 'TÁ OK?', 0, 0, 440, 170, -150, 170, 96); c.restore(); thumb(c, 900, 1150, 1.3 * pop(lt - EV.tok - 0.1)); }
    },
    cap: [['O bordão dele?', 0], ['COMPANHEIRO...', 1], ['TÁ OK?', 1, 'tok']] },
  // 7 churrasco na moto
  { draw: (c, lt, t) => {
      rays(c, 540, 760, 'red', t);
      for (let i = 0; i < 4; i++) { const x = ((lt * 900 + i * 380) % 1700) - 300; moto(c, W - x, 520 + (i % 2) * 80, 0.5, t, ['#16b84e', '#ffd400', '#1e6bff', '#fff'][i]); }
      c.save(); c.translate(540, 660); c.scale(1.05, 1.05); drawFused(c, 'happy', t, { sync: true }); c.restore();
      grill(c, 800, 1230, 0.55, t, false);
      for (let i = 0; i < 4; i++) { const f = fly(lt, 0.2 + i * 0.3, 0.5, [800, 1200], [[160, 930, 200, 900][i], [420, 380, 760, 700][i]]); if (f) picanha(c, f.x, f.y + Math.sin(t * 4 + i) * 20, f.sx, t * 2 + i); }
      const f = fly(lt, 0.05, 0.35, [540, 2200], [500, 1330]); if (f) moto(c, f.x, f.y, 1.4 * f.sx, t, '#e0262b');
    },
    cap: [['Churrasco... na', 0], ['GARUPA DA MOTO!', 1]] },
  // 8 discurso + joinha
  { draw: (c, lt, t) => {
      fullFused(c, 'talk', 'yellow', t, { talk: true, sync: true });
      const s1 = pop(lt - 0.1); c.save(); c.translate(860, 300); c.scale(s1 * 1.3, s1 * 1.3); circle(c, 0, 0, 120, '#fff', 14);
      c.save(); c.rotate(t * 10); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -90); c.lineWidth = 14; c.strokeStyle = INK; c.stroke(); c.restore();
      c.save(); c.rotate(t * 1.2); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -55); c.lineWidth = 18; c.strokeStyle = '#e0262b'; c.stroke(); c.restore(); circle(c, 0, 0, 14, INK, 1); c.restore();
      thumb(c, 180, 1250, 1.5 * pop(lt - 0.9) * (1 + 0.1 * Math.sin(t * 10)));
      for (let i = 0; i < 3; i++) { const s = pop(lt - 1.2 - i * 0.3); if (s) { c.save(); c.translate([820, 230, 860][i], [560, 520, 820][i]); c.scale(s, s); c.rotate((i - 1) * 0.15); rr(c, -120, -60, 240, 120, 14); fillStroke(c, '#fff', 10); outlined(c, 'APROVADO', 0, 6, 46, '#16b84e', INK, 10); c.restore(); } }
    },
    over: (c, lt) => seal(c, '6 HORAS', 260, 230, pop(lt - 0.3), '#fff', -0.1, 100, '#e0262b'),
    cap: [['Discurso de', 0], ['6 HORAS...', 1], ['só fazendo', 0], ['JOINHA!', 1]] },
  // 9 metade pra cada lado
  { shake: shout(0.6),
    draw: (c, lt, t) => {
      rays(c, 540, 760, 'lime', t);
      const off = 30 + 50 * Math.abs(Math.sin(t * 6));
      c.save(); c.translate(540, 800); c.scale(1.2, 1.2); drawFused(c, 'sweat', t, { split: off, sync: true }); c.restore();
      [[-1, 140], [1, 940]].forEach(([dir, x]) => { const s = pop(lt - 0.3); c.save(); c.translate(x + dir * 20 * Math.sin(t * 8), 420); c.scale(dir * s, s);
        c.beginPath(); c.moveTo(-90, -40); c.lineTo(30, -40); c.lineTo(30, -90); c.lineTo(110, 0); c.lineTo(30, 90); c.lineTo(30, 40); c.lineTo(-90, 40); c.closePath(); fillStroke(c, '#ffd400', 12); c.restore(); });
    },
    cap: [['Metade pra um lado... a outra', 0], ['METADE', 1], ['pro outro!', 0]] },
  // 10 REHOOK
  { shake: shout(0.6), draw: (c, lt, t) => { rays(c, 540, 900, Math.floor(lt * 6) % 2 ? 'crimson' : 'red', t); crowdAngry(c, lt, t, 1500, 0.9); tomatoes(c, lt); },
    over: (c, lt) => { const s = pop(lt - 0.05); c.save(); c.translate(540, 520); c.scale(s, s); outlined(c, 'MAS O PIOR...', 0, 0, 150, '#fff', INK, 34); c.restore(); }, cap: [] },
  // 11
  { shake: shout(0.8), draw: (c, lt, t) => { rays(c, 540, 900, Math.floor(lt * 6) % 2 ? 'red' : 'crimson', t); crowdAngry(c, lt, t, 1650, 1.25); tomatoes(c, lt + 1); },
    over: (c, lt) => { const s = pop(lt - 0.05); c.save(); c.translate(540, 430); c.scale(s, s); outlined(c, 'AINDA ESTAVA', 0, -90, 120, '#fff', INK, 30); outlined(c, 'POR VIR...', 0, 60, 150, '#ffd400', INK, 34); c.restore(); }, cap: [] },
  // 12 discute consigo mesmo
  { shake: shout(0.9), draw: (c, lt, t) => fullFused(c, 'angry', 'purple', t, { sync: true }),
    over: (c, lt) => { const s = pop(lt - 0.6); if (s) { c.save(); c.translate(540, 250); c.scale(s, s); outlined(c, '?!?!', 0, 0, 160, '#ffd400', INK, 30); c.restore(); } },
    cap: [['Começou a discutir... com', 0], ['ELE MESMO!', 1]] },
  'PINGPONG',
  // 21 eleição
  { draw: (c, lt, t) => { fullFused(c, 'sweat', 'teal', t, { dx: 160, sync: true }); const f = fly(lt, 0.05, 0.4, [-400, 1250], [250, 1250]); if (f) { c.save(); c.translate(f.x, f.y); c.scale(f.sx * 0.75, f.sy * 0.75); urna(c, 0, 0, 1); c.restore(); } },
    over: (c, lt) => seal(c, 'ELEIÇÃO', 540, 250, pop(lt - 0.2), '#fff', -0.06, 130, '#1e6bff'),
    cap: [['Fez uma', 0], ['ELEIÇÃO...', 1], ['contra ele mesmo.', 0]] },
  // 22 empate de novo
  { shake: lt => lt > 0.3 && lt < 0.7 ? 1.2 : 0,
    draw: (c, lt, t) => { fullFused(c, 'shocked', 'red', t, { dx: 160, sync: true }); c.save(); c.translate(250, 1250); c.scale(0.75, 0.75); urna(c, 0, 0, 1); c.restore(); },
    over: (c, lt) => { seal(c, 'EMPATE!', 540, 250, pop(lt - 0.3), '#ffd400', -0.06, 150); seal(c, 'DE NOVO!', 700, 430, pop(lt - 1.0), '#e0262b', 0.08, 100, '#fff'); },
    cap: [['O resultado?', 0], ['EMPATE.', 1], ['DE NOVO!', 1]] },
  // 23 virada: todos votaram no mesmo cara
  { draw: (c, lt, t) => {
      rays(c, 540, 700, 'gold', t); aura(c, 540, 560, 0.8, t);
      c.save(); c.translate(540, 560); c.scale(0.78, 0.78); drawFused(c, 'stars', t, { sync: true }); c.restore();
      for (let i = 0; i < 6; i++) crowdCheer(c, 80 + i * 185, 1560, 0.9, t, i);
      confetti(c, t, 40, 5);
    },
    cap: [['Pela primeira vez na', 0], ['HISTÓRIA...', 1]] },
  // 24 aprovação 100%
  { draw: (c, lt, t) => {
      fullFused(c, 'stars', 'green', t, { aura: true, sync: true, dy: -120 }); spinStars(c, t);
      for (let i = 0; i < 5; i++) firework(c, [220, 860, 540, 180, 900][i], [300, 280, 200, 900, 860][i], i * 0.35, lt, ['#fff', '#ffd400', '#ff3ea5', '#4dcfff', '#fff'][i], i);
      confetti(c, t, 60, 9);
    },
    over: (c, lt) => approvalBar(c, lt),
    cap: [['O Brasil inteiro votou no', 0], ['MESMO CARA!', 1]] },
  // 25 CTA
  { draw: (c, lt, t) => fullFused(c, 'smile', 'blue', t, { sync: true, dy: -60 }),
    over: (c, lt, d, t) => {
      const p1 = 1 + 0.07 * Math.sin(t * 9), p2 = 1 + 0.07 * Math.sin(t * 9 + Math.PI);
      button(c, 'DEU CERTO', 285, 1180, pop(lt - 0.2) * p1, '#16b84e');
      button(c, 'DESASTRE', 795, 1180, pop(lt - 0.35) * p2, '#e0262b');
      seal(c, 'E AÍ?', 540, 230, pop(lt - 0.05), '#ffd400', -0.06, 140);
    },
    cap: [['Essa fusão deu certo... ou foi um', 0], ['DESASTRE?', 1], ['Comenta!', 0]] },
];

// ping-pong: o Lulonaro discute com ele mesmo — "SIM!" (lado Lula) x "NÃO!" (lado Bolsonaro)
const PP_COLORS = ['red', 'blue', 'orange', 'green', 'pink', 'cyan', 'yellow', 'purple'];
const PP = [];
for (let i = 0; i < 8; i++) {
  const sim = i % 2 === 0;
  PP.push({ shake: shout(1.3), pp: true,
    draw: (c, lt, t) => fullFused(c, 'angry', PP_COLORS[i], t, { sync: true, lit: sim ? 'left' : 'right', dx: sim ? 90 : -90, rot: sim ? -0.08 : 0.08 }),
    cap: [[sim ? 'SIM!' : 'NÃO!', 1]], capSize: 170 });
}
const SC = [];
SCENES.forEach(s => s === 'PINGPONG' ? PP.forEach(p => SC.push(p)) : SC.push(s));
if (window.TIMING) { if (TIMING.durs.length !== SC.length) throw new Error('timing ' + TIMING.durs.length + ' vs ' + SC.length); SC.forEach((s, i) => s.d = TIMING.durs[i]); }
else SC.forEach(s => s.d = 2);
