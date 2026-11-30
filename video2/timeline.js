// Vídeo 2: "E SE... LULA E BOLSONARO GANHASSEM UM PAÍS CADA UM?"
const L = 'lula', B = 'bolso';
const EV = (window.TIMING && window.TIMING.ev) || { vazios: 1.2, rico: 1.4 };

function full(ctx, who, expr, pal, t, opts = {}) {
  rays(ctx, 540, 760, pal, t);
  ctx.save(); ctx.translate(540 + (opts.dx || 0), 800 + (opts.dy || 0)); ctx.scale(opts.s || 1.32, opts.s || 1.32);
  drawChar(ctx, who, expr, t, opts); ctx.restore();
}
const TOP_POLY = [[-100, -100], [W + 100, -100], [W + 100, 780], [-100, 1140]];
const BOT_POLY = [[-100, 1140], [W + 100, 780], [W + 100, H + 100], [-100, H + 100]];
function clipPoly(ctx, P) { ctx.beginPath(); P.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.clip(); }
function split(ctx, a, b, t, extraTop, extraBot) {
  ctx.save(); clipPoly(ctx, TOP_POLY); rays(ctx, 540, 420, a.pal, t);
  ctx.save(); ctx.translate(540 + (a.dx || 0), 520); ctx.scale(0.66, 0.66); drawChar(ctx, a.who, a.expr, t, Object.assign({ sync: a.sync }, a.opts || {})); if (a.after) a.after(ctx, t); ctx.restore();
  if (extraTop) extraTop(ctx); ctx.restore();
  ctx.save(); clipPoly(ctx, BOT_POLY); rays(ctx, 540, 1380, b.pal, t);
  ctx.save(); ctx.translate(540 + (b.dx || 0), 1290); ctx.scale(0.66, 0.66); drawChar(ctx, b.who, b.expr, t, Object.assign({ sync: b.sync }, b.opts || {})); if (b.after) b.after(ctx, t); ctx.restore();
  if (extraBot) extraBot(ctx); ctx.restore();
  band(ctx);
}
function band(ctx) {
  ctx.save(); ctx.beginPath(); ctx.moveTo(-100, 1140); ctx.lineTo(W + 100, 780);
  ctx.lineWidth = 64; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 44; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore();
}
function fly(lt, t0, dur, from, to) {
  const p = clamp((lt - t0) / dur, 0, 1), e = easeOutBack(p);
  const x = lerp(from[0], to[0], e), y = lerp(from[1], to[1], e);
  let sx = 1, sy = 1;
  if (p < 0.6) { sx = 0.75; sy = 1.3; } else { const q = (lt - t0 - dur * 0.6) / 0.25; if (q < 1) { const k = Math.sin(q * Math.PI) * 0.3; sx = 1 + k; sy = 1 - k; } }
  if (lt < t0) return null;
  return { x, y, sx, sy };
}
const shout = (amp = 1) => lt => amp;
// coroa presa na cabeça (coordenadas locais do personagem)
const withCrown = (c, t) => crown(c, 0, -400, 1.0, Math.sin(t * 3) * 0.08);

const SCENES = [
  // ---------------- GANCHO
  {
    draw: (c, lt, t) => full(c, B, 'stars', 'blue', t, { sync: true }),
    over: (c, lt) => seal(c, 'E SE...?', 540, 250, pop(lt - 0.05), '#ffd400', -0.08, 150),
    cap: [['E SE', 0], ['LULA', 1], ['E', 0], ['BOLSONARO', 1], ['ganhassem...', 0]],
  },
  {
    draw: (c, lt, t) => full(c, L, 'stars', 'red', t, { sync: true }),
    over: (c, lt) => { seal(c, 'E SE...?', 540, 250, 1, '#ffd400', -0.08, 150); seal(c, '4 ANOS', 820, 520, pop(lt - 0.6), '#fff', 0.12, 110, '#e0262b'); },
    cap: [['...um país', 0], ['CADA UM', 1], ['por 4 anos?', 0]],
  },
  // ---------------- SETUP
  {
    shake: lt => lt > 0.5 ? 0.7 : 0,
    draw: (c, lt, t) => {
      rays(c, 540, 900, 'teal', t);
      const tear = clamp((lt - 0.5) / 0.8, 0, 1);
      brazilMap(c, 540, 930, 1.05, easeOutBack(tear), t);
      // mãos puxando
      const pull = tear * 90;
      [[-1, '#e9a877', '#2b2b33'], [1, '#f5c9a3', '#1d2f6b']].forEach(([sd, skin, suit]) => {
        c.save(); c.translate(540 + sd * (470 + pull), 930); rr(c, -sd * 0 - 120, -60, 240, 120, 40); fillStroke(c, suit, 14); circle(c, -sd * 130, 0, 70, skin, 12); c.restore();
      });
    },
    cap: [['O Brasil foi dividido em', 0], ['DOIS!', 1]],
  },
  {
    draw: (c, lt, t) => split(c,
      { who: L, expr: 'stars', pal: 'orange', dx: -170, after: withCrown, sync: true },
      { who: B, expr: 'stars', pal: 'cyan', dx: 170, after: withCrown, sync: true }, t,
      cx => { const s = pop(lt - 0.15); if (s) seal(cx, 'LULÂNDIA', 790, 560, s, '#fff', 0.06, 90, '#e0262b'); },
      cx => { const s = pop(lt - 0.6); if (s) seal(cx, 'BOLSOLÂNDIA', 330, 1470, s, '#fff', -0.06, 90, '#1e6bff'); }),
    cap: [['LULÂNDIA', 1], ['e', 0], ['BOLSOLÂNDIA!', 1]],
  },
  {
    draw: (c, lt, t) => {
      split(c, { who: L, expr: 'smile', pal: 'gold', dx: -190 }, { who: B, expr: 'smile', pal: 'green', dx: 190 }, t);
      const a = fly(lt, 0.05, 0.4, [-400, 560], [820, 560]); if (a) safe(c, a.x, a.y, 0.62 * a.sx, true, t, false);
      const b = fly(lt, 0.25, 0.4, [1500, 1360], [260, 1360]); if (b) safe(c, b.x, b.y, 0.62 * b.sx, true, t, false);
    },
    over: (c, lt) => seal(c, 'REGRA', 540, 200, pop(lt - 0.05), '#ffd400', -0.06, 120),
    cap: [['Quem ficar mais', 0], ['POBRE', 1], ['perde!', 0]],
  },
  // ---------------- ESCALADA
  {
    draw: (c, lt, t) => {
      full(c, L, 'happy', 'red', t, { sync: true, dy: -60 });
      grill(c, 540, 1380, 1.25, t, false);
      for (let i = 0; i < 6; i++) { const f = fly(lt, 0.2 + i * 0.22, 0.5, [540, 1350], [[150, 930, 130, 950, 160, 920][i], [330, 300, 640, 620, 950, 930][i]]); if (f) picanha(c, f.x, f.y + Math.sin(t * 4 + i) * 20, 1.1 * f.sx, t * 2 + i); }
    },
    over: (c, lt) => seal(c, 'ANO 1', 230, 200, pop(lt - 0.05), '#fff', -0.1, 110),
    cap: [['Lulândia:', 0], ['PICANHA GRÁTIS!', 1]],
  },
  {
    shake: shout(0.4),
    draw: (c, lt, t) => {
      full(c, L, 'stars', 'orange', t, { sync: true });
      const s = pop(lt - 0.05); if (s) calendar(c, 820, 420, 1.1 * s, t);
      for (let i = 0; i < 3; i++) picanha(c, 200 + i * 40, 1350 - i * 60, 1.0, -0.3 + i * 0.2);
    },
    cap: [['...TODO DIA!', 1]],
  },
  {
    draw: (c, lt, t) => {
      rays(c, 540, 760, 'blue', t);
      for (let i = 0; i < 5; i++) { const x = ((lt * 900 + i * 300) % 1700) - 300; moto(c, W - x, 560 + (i % 2) * 90, 0.55, t, ['#16b84e', '#ffd400', '#1e6bff', '#ff3ea5', '#fff'][i]); }
      c.save(); c.translate(540, 700); c.scale(1.1, 1.1); drawChar(c, B, 'happy', t, { sync: true }); c.restore();
      const f = fly(lt, 0.05, 0.35, [540, 2200], [540, 1290]); if (f) moto(c, f.x, f.y, 1.45 * f.sx, t, '#e0262b');
    },
    cap: [['Bolsolândia: motociata', 0], ['OBRIGATÓRIA!', 1]],
  },
  {
    shake: shout(0.5),
    draw: (c, lt, t) => { full(c, L, 'sweat', 'purple', t, { dy: -80 }); grill(c, 540, 1380, 1.25, t, true); },
    cap: [['Acabou o', 0], ['CARVÃO...', 1]],
  },
  {
    shake: shout(0.5),
    draw: (c, lt, t) => {
      full(c, B, 'sweat', 'lime', t, { dx: 140 });
      const f = fly(lt, 0.05, 0.35, [-300, 1200], [240, 1200]); if (f) fuelPump(c, f.x, f.y, 0.9 * f.sx);
    },
    over: (c, lt) => seal(c, 'ESGOTADO', 540, 260, pop(lt - 0.5), '#e0262b', -0.08, 120, '#fff'),
    cap: [['...e a', 0], ['GASOLINA!', 1]],
  },
  {
    draw: (c, lt, t) => {
      full(c, L, 'talk', 'yellow', t, { talk: true, sync: true });
      const s1 = pop(lt - 0.1);
      c.save(); c.translate(850, 300); c.scale(s1 * 1.3, s1 * 1.3); circle(c, 0, 0, 120, '#fff', 14);
      c.save(); c.rotate(t * 10); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -90); c.lineWidth = 14; c.strokeStyle = INK; c.stroke(); c.restore();
      c.save(); c.rotate(t * 1.2); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -55); c.lineWidth = 18; c.strokeStyle = '#e0262b'; c.stroke(); c.restore();
      circle(c, 0, 0, 14, INK, 1); c.restore();
    },
    over: (c, lt) => { seal(c, 'ANO 2', 230, 200, pop(lt - 0.05), '#fff', -0.1, 110); seal(c, '6 HORAS', 820, 560, pop(lt - 0.8), '#ffd400', 0.1, 90); },
    cap: [['Um discurso de', 0], ['6 HORAS...', 1]],
  },
  {
    draw: (c, lt, t) => {
      rays(c, 540, 900, 'navy', t * 0.5);
      const cols = ['#ffb000', '#1e6bff', '#16b84e', '#8a3ffc', '#ff3ea5', '#00b8b0'];
      for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) {
        const seed = r * 4 + i, x = 170 + i * 250 + (r % 2) * 60, y = 520 + r * 380;
        sleepyPerson(c, x, y, 1.0, t, seed, cols[seed % 6]); zzz(c, x + 70, y - 120, t, seed);
      }
    },
    cap: [['NINGUÉM', 1], ['trabalhou!', 0]],
  },
  {
    draw: (c, lt, t) => {
      full(c, B, 'smile', 'green', t, { sync: true, dx: 80 });
      const p = 1 + 0.1 * Math.sin(t * 10);
      thumb(c, 190, 1250, 1.6 * pop(lt - 0.1) * p);
      for (let i = 0; i < 4; i++) { const s = pop(lt - 0.4 - i * 0.3); if (s) { c.save(); c.translate([820, 230, 860, 280][i], [380, 520, 760, 820][i]); c.scale(s, s); c.rotate((i - 1.5) * 0.15); rr(c, -120, -60, 240, 120, 14); fillStroke(c, '#fff', 10); outlined(c, 'APROVADO', 0, 6, 46, '#16b84e', INK, 10); c.restore(); } }
    },
    cap: [['Aprovou tudo com', 0], ['JOINHA...', 1]],
  },
  {
    draw: (c, lt, t) => {
      rays(c, 540, 700, 'cyan', t);
      bridge(c, t);
      c.save(); c.translate(120, 760); c.scale(0.3, 0.3); drawChar(c, B, 'happy', t, { sync: true }); c.restore();
      thumb(c, 250, 700, 0.6, -0.3);
      const s = pop(lt - 0.3); if (s) sign(c, 'LUGAR\nNENHUM →', 860, 1220, 340, 200, '#ffd400', 0.1 * Math.sin(t * 4), 56);
    },
    cap: [['Até ponte pra', 0], ['LUGAR NENHUM!', 1]],
  },
  // ---------------- REHOOK
  {
    shake: shout(0.6),
    draw: (c, lt, t) => { rays(c, 540, 900, Math.floor(lt * 6) % 2 ? 'crimson' : 'red', t); crowd2(c, lt, t, 1500, 0.9); tomatoes(c, lt); },
    over: (c, lt) => { const s = pop(lt - 0.05); c.save(); c.translate(540, 470); c.scale(s, s); outlined(c, 'MAS NO', 0, -90, 120, '#fff', INK, 30); outlined(c, 'ANO 4...', 0, 60, 160, '#ffd400', INK, 36); c.restore(); },
    cap: [],
  },
  {
    shake: shout(0.8),
    draw: (c, lt, t) => { rays(c, 540, 900, Math.floor(lt * 6) % 2 ? 'red' : 'crimson', t); crowd2(c, lt, t, 1650, 1.25); tomatoes(c, lt + 1); },
    over: (c, lt) => { const s = pop(lt - 0.05); c.save(); c.translate(540, 430); c.scale(s, s); outlined(c, 'ACONTECEU', 0, -90, 120, '#fff', INK, 30); outlined(c, 'O PIOR...', 0, 60, 150, '#ffd400', INK, 34); c.restore(); },
    cap: [],
  },
  // ---------------- PICO
  {
    shake: lt => (lt > EV.vazios && lt < EV.vazios + 0.5) ? 1.2 : 0,
    draw: (c, lt, t) => {
      const sh = lt > EV.vazios;
      split(c, { who: L, expr: sh ? 'shocked' : 'sweat', pal: 'purple', dx: -190 }, { who: B, expr: sh ? 'shocked' : 'sweat', pal: 'blue', dx: 190 }, t);
      safe(c, 820, 560, 0.62, false, t); safe(c, 260, 1360, 0.62, false, t);
    },
    over: (c, lt) => seal(c, 'VAZIOS!', 540, 220, pop(lt - EV.vazios), '#e0262b', -0.06, 140, '#fff'),
    cap: [['Os dois cofres... estavam', 0], ['VAZIOS!', 1, 'vazios']],
  },
  'PINGPONG',
  {
    draw: (c, lt, t) => {
      split(c, { who: L, expr: 'shocked', pal: 'gold', dx: -180 }, { who: B, expr: 'shocked', pal: 'teal', dx: 180 }, t);
      const p = clamp(lt / 1.5, 0, 1); const y = lerp(-200, 960, easeOut(p));
      coin(c, 560, y, 120, t * 0.5);
    },
    over: (c, lt) => seal(c, 'SÓ R$ 1', 540, 220, pop(lt - 0.6), '#ffd400', -0.05, 120),
    cap: [['Só sobrou', 0], ['UMA', 1], ['moeda...', 0]],
  },
  {
    draw: (c, lt, t) => {
      split(c, { who: L, expr: 'shocked', pal: 'pink', dx: -180 }, { who: B, expr: 'shocked', pal: 'lime', dx: 180 }, t);
      // entra correndo, pega a moeda no meio, comemora e sai
      const tin = clamp((lt - 0.1) / 0.6, 0, 1), tout = clamp((lt - 1.9) / 0.6, 0, 1);
      const x = lerp(-400, 640, easeOut(tin)) + tout * 1100;
      const hop = lt > 0.7 && lt < 1.9 ? Math.abs(Math.sin((lt - 0.7) * 8)) * 90 : Math.abs(Math.sin(lt * 14)) * 40;
      const got = lt > 0.65;
      if (!got) coin(c, 560, 960, 120, t);
      const sq = lt > 0.65 && lt < 0.8 ? [1.25, 0.8] : [1, 1];
      c.save(); c.translate(x, 1000 - hop); c.scale(sq[0], sq[1]); dog(c, 0, 0, 0.75, t, 'happy');
      if (got) coin(c, -140, -40, 50, t); c.restore();
    },
    cap: [['O cachorro', 0], ['TROVÃOZINHO', 1], ['pegou a moeda!', 0]],
  },
  {
    draw: (c, lt, t) => {
      rays(c, 540, 800, 'yellow', t);
      for (let i = 0; i < 6; i++) crowdHappy(c, 80 + i * 185, 1560, 0.9, t, i);
      stand(c, 540, 900, 1.15, t);
      c.save(); c.translate(540, 760); dog(c, 0, 0, 0.75, t, 'happy'); chefHat(c, -130, -250, 0.9); c.restore();
      for (let i = 0; i < 3; i++) { const f = fly(lt, 0.3 + i * 0.3, 0.4, [540, 900], [[200, 880, 540][i], [400, 420, 330][i]]); if (f) hotdog(c, f.x, f.y, 1.1 * f.sx, Math.sin(t * 3 + i) * 0.3); }
    },
    cap: [['Abriu uma barraca de', 0], ['CACHORRO-QUENTE...', 1]],
  },
  // ---------------- PAYOFF
  {
    draw: (c, lt, t) => {
      rays(c, 540, 820, 'gold', t);
      moneyRain(c, t);
      spinStars(c, t);
      c.save(); c.translate(540, 900); c.scale(1.5, 1.5); dog(c, 0, 0, 1, t, 'happy'); crown(c, -130, -270, 0.75, Math.sin(t * 3) * 0.1); sunglasses(c, -130, -140, 0.75); c.restore();
      for (let i = 0; i < 5; i++) firework(c, [220, 860, 540, 180, 900][i], [300, 280, 220, 1250, 1200][i], i * 0.4, lt, ['#fff', '#ffd400', '#ff3ea5', '#4dcfff', '#fff'][i], i);
      confetti(c, t, 50, 4);
    },
    over: (c, lt) => { if (lt > EV.rico - 0.1) richBar(c, lt - EV.rico + 0.1); },
    cap: [['...e virou o mais', 0], ['RICO', 1, 'rico'], ['dos três países!', 0, 'rico']],
  },
  // ---------------- CTA
  {
    draw: (c, lt, t) => split(c,
      { who: L, expr: 'sweat', pal: 'red', sync: true, after: (cx) => { patch(cx, -330, 700, 1.6); patch(cx, 300, 820, 1.4); } },
      { who: B, expr: 'sweat', pal: 'blue', sync: true, after: (cx) => { patch(cx, 320, 680, 1.6); patch(cx, -300, 860, 1.4); } }, t),
    over: (c, lt, d, t) => {
      const p1 = 1 + 0.07 * Math.sin(t * 9), p2 = 1 + 0.07 * Math.sin(t * 9 + Math.PI);
      button(c, 'LULÂNDIA', 290, 960, pop(lt - 0.15) * p1, '#e0262b');
      button(c, 'BOLSOLÂNDIA', 770, 960, pop(lt - 0.3) * p2, '#1e6bff');
      seal(c, 'QUAL FICA MAIS POBRE?', 540, 200, pop(lt - 0.05), '#ffd400', -0.04, 86);
    },
    cap: [['Qual país ficaria mais', 0], ['POBRE?', 1], ['Comenta aí!', 0]],
  },
];

// ping-pong: "CULPA DELE!" alternando, apontando um pro outro
const PP_COLORS = ['red', 'blue', 'orange', 'green'];
const PP = [];
for (let i = 0; i < 4; i++) {
  const lula = i % 2 === 0;
  PP.push({
    shake: shout(1.3), pp: true,
    draw: (c, lt, t) => {
      full(c, lula ? L : B, 'angry', PP_COLORS[i], t, { dx: lula ? -60 : 60, sync: true });
      // dedo apontando
      c.save(); c.translate(lula ? 930 : 150, 1250); c.scale(lula ? 1 : -1, 1); c.rotate(-0.3);
      rr(c, -120, -50, 160, 110, 30); fillStroke(c, lula ? '#e9a877' : '#f5c9a3', 12); rr(c, 20, -40, 150, 46, 22); fillStroke(c, lula ? '#e9a877' : '#f5c9a3', 12); c.restore();
    },
    cap: [['CULPA DELE!', 1]], capSize: 140,
  });
}
const SC = [];
SCENES.forEach(s => s === 'PINGPONG' ? PP.forEach(p => SC.push(p)) : SC.push(s));
SC.forEach(s => { if (!s.d) s.d = 2; });
if (window.TIMING) { if (TIMING.durs.length !== SC.length) throw new Error('timing ' + TIMING.durs.length + ' vs ' + SC.length); SC.forEach((s, i) => s.d = TIMING.durs[i]); }

// ---------------- auxiliares
function crowd2(c, lt, t, baseY, s) {
  const cols = ['#ffb000', '#1e6bff', '#16b84e', '#8a3ffc', '#ff3ea5', '#00b8b0', '#ffffff'];
  const texts = ['CADÊ O\nDINHEIRO?', 'QUERO MEU\nTROCO!', 'DEVOLVE\nA PICANHA!', 'SOCORRO!'];
  for (let i = 0; i < 4; i++) {
    const x = 150 + i * 260, y = baseY - 520 * s + Math.abs(Math.sin(t * 8 + i)) * -50;
    sign(c, texts[i], x, y, 300 * s, 200 * s, ['#fff', '#ffd400', '#fff', '#ffd400'][i], Math.sin(t * 7 + i * 2) * 0.2, 42 * s);
  }
  for (let row = 0; row < 2; row++) for (let i = 0; i < 6; i++) {
    const seed = row * 6 + i;
    crowdPerson(c, 60 + i * 195 + (row ? 95 : 0), baseY + row * 230 * s, (row ? 1.15 : 0.95) * s, t, seed, cols[seed % cols.length]);
  }
}
function crowdHappy(c, x, y, s, t, seed) {
  const jump = Math.abs(Math.sin(t * 8 + seed * 2)) * 50;
  c.save(); c.translate(x, y - jump); c.scale(s, s);
  rr(c, -90, 60, 180, 260, 40); fillStroke(c, ['#1e6bff', '#e0262b', '#16b84e', '#8a3ffc', '#ff3ea5', '#00b8b0'][seed % 6], 12);
  rr(c, -80, -120, 160, 160, 30); fillStroke(c, ['#f5c9a3', '#c98a5a', '#8d5a3b', '#e9a877'][seed % 4], 12);
  circle(c, -30, -50, 10, INK, 1); circle(c, 30, -50, 10, INK, 1);
  c.beginPath(); c.arc(0, -15, 30, 0.1 * Math.PI, 0.9 * Math.PI); c.lineWidth = 10; c.strokeStyle = INK; c.stroke();
  hotdog(c, 90, 40, 0.5, -0.6);
  c.restore();
}
function tomatoes(c, lt) {
  for (let i = 0; i < 4; i++) {
    const t0 = 0.2 + i * 0.4, p = (lt - t0) / 0.7;
    if (p < 0 || p > 1) continue;
    const x = lerp(i % 2 ? 1150 : -80, 540 + (i - 1.5) * 160, p), y = lerp(1500, 800 + i * 60, p) - Math.sin(p * Math.PI) * 400;
    const st = p < 0.85 ? [0.8, 1.25] : [1.5, 0.6];
    c.save(); c.translate(x, y); c.scale(st[0], st[1]); tomato(c, 0, 0, 60, p * 8); c.restore();
  }
}
function spinStars(c, t) {
  for (let i = 0; i < 10; i++) {
    const a = t * 1.5 + i * Math.PI / 5, r = 420 + 40 * Math.sin(t * 4 + i);
    starPath(c, 540 + Math.cos(a) * r, 960 + Math.sin(a) * r * 1.6, 50, 22, 5, t * 4 + i);
    fillStroke(c, i % 2 ? '#ffd400' : '#fff', 8);
  }
}
function richBar(c, lt) {
  const s = pop(lt);
  c.save(); c.translate(540, 1420); c.scale(s, s); c.rotate(-0.05);
  rr(c, -440, -150, 880, 300, 40); fillStroke(c, '#fff', 16);
  c.font = '70px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText('RIQUEZA', 0, -80);
  const p = clamp((lt - 0.2) / 1.0, 0, 1), v = Math.round(easeOut(p) * 100);
  rr(c, -380, -20, 760, 120, 30); fillStroke(c, '#ddd', 12);
  if (v > 0) { rr(c, -380, -20, 760 * v / 100, 120, 30); fillStroke(c, v < 100 ? '#ffb000' : '#16b84e', 12); }
  const ts = v === 100 ? pop(lt - 1.25, 0.25) : 1;
  c.save(); c.translate(0, 42); c.scale(ts, ts); outlined(c, v + '%', 0, 0, 100, '#fff', INK, 20); c.restore();
  c.restore();
}
function button(c, text, x, y, s, color) {
  if (!s) return;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.font = '70px Luckiest';
  const w = Math.max(360, c.measureText(text).width + 80);
  c.fillStyle = INK; rr(c, -w / 2 + 10, -66 + 14, w, 132, 66); c.fill();
  rr(c, -w / 2, -66, w, 132, 66); fillStroke(c, color, 16);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(text, 0, 6);
  c.restore();
}
