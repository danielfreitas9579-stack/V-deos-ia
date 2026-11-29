// Timeline do vídeo "E SE... LULA E BOLSONARO GOVERNASSEM JUNTOS?"
// Cada cena: d (duração s), draw(ctx, lt, t, d) = conteúdo com zoom, over(ctx, lt, d) = selos sem zoom,
// cap = legenda [[texto, destaque]], shake = função(lt)->intensidade.

const L = 'lula', B = 'bolso';
const EV = (window.TIMING && window.TIMING.ev) || { gavel: 0.7, tok: 1.6, moto: 1.4 };

function full(ctx, who, expr, pal, t, opts = {}) {
  rays(ctx, 540, 760, pal, t);
  ctx.save(); ctx.translate(540 + (opts.dx || 0), 800 + (opts.dy || 0)); ctx.scale(1.32, 1.32);
  drawChar(ctx, who, expr, t, opts); ctx.restore();
}
// tela dividida na diagonal (cima / baixo) com faixa branca grossa
const TOP_POLY = [[-100, -100], [W + 100, -100], [W + 100, 780], [-100, 1140]];
const BOT_POLY = [[-100, 1140], [W + 100, 780], [W + 100, H + 100], [-100, H + 100]];
function clipPoly(ctx, P) { ctx.beginPath(); P.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.clip(); }
function split(ctx, a, b, t) {
  // a = {who, expr, pal, opts}, b idem
  ctx.save(); clipPoly(ctx, TOP_POLY); rays(ctx, 540, 420, a.pal, t);
  ctx.translate(540 + (a.dx || 0), 520); ctx.scale(0.66, 0.66); drawChar(ctx, a.who, a.expr, t, Object.assign({ sync: a.sync }, a.opts || {})); ctx.restore();
  ctx.save(); clipPoly(ctx, BOT_POLY); rays(ctx, 540, 1380, b.pal, t);
  ctx.translate(540 + (b.dx || 0), 1290); ctx.scale(0.66, 0.66); drawChar(ctx, b.who, b.expr, t, Object.assign({ sync: b.sync }, b.opts || {})); ctx.restore();
  band(ctx);
}
function band(ctx) {
  ctx.save(); ctx.beginPath(); ctx.moveTo(-100, 1140); ctx.lineTo(W + 100, 780);
  ctx.lineWidth = 64; ctx.strokeStyle = INK; ctx.stroke();
  ctx.lineWidth = 44; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore();
}
// objeto voando com squash & stretch: retorna {x,y,sx,sy}
function fly(lt, t0, dur, from, to) {
  const p = clamp((lt - t0) / dur, 0, 1);
  const e = easeOutBack(p);
  const x = lerp(from[0], to[0], e), y = lerp(from[1], to[1], e);
  let sx = 1, sy = 1;
  if (p < 0.6) { sx = 0.75; sy = 1.3; }               // esticado no voo
  else { const q = (lt - t0 - dur * 0.6) / 0.25; if (q < 1) { const k = Math.sin(q * Math.PI) * 0.3; sx = 1 + k; sy = 1 - k; } } // amassa ao chegar
  if (lt < t0) return null;
  return { x, y, sx, sy };
}
const shout = (amp = 1) => lt => amp;

const SCENES = [
  // ---------------- GANCHO 0-3s
  {
    d: 1.5, shake: shout(1),
    draw: (c, lt, t) => full(c, B, 'angry', 'blue', t, { sync: true }),
    over: (c, lt) => seal(c, 'E SE...?', 540, 250, pop(lt - 0.05), '#ffd400', -0.08, 150),
    cap: [['E SE', 0], ['LULA', 1], ['E', 0], ['BOLSONARO', 1], ['...', 0]],
  },
  {
    d: 1.6,
    draw: (c, lt, t) => full(c, L, 'shocked', 'red', t, { sync: true }),
    over: (c, lt) => seal(c, 'E SE...?', 540, 250, 1, '#ffd400', -0.08, 150),
    cap: [['...governassem o Brasil', 0], ['JUNTOS?', 1]],
  },
  // ---------------- SETUP 3-9s
  {
    d: 3.0,
    draw: (c, lt, t) => {
      split(c, { who: L, expr: 'sweat', pal: 'orange', dx: -170 }, { who: B, expr: 'sweat', pal: 'cyan', dx: 170 }, t);
      const f = fly(lt, 0.0, 0.45, [-500, 940], [600, 940]);
      if (f) { c.save(); c.translate(f.x, f.y); c.scale(f.sx * 0.75, f.sy * 0.75); urna(c, 0, 0, 1); c.restore(); }
    },
    over: (c, lt) => seal(c, '50% x 50%', 540, 210, pop(lt - 0.6), '#fff', 0.06, 140, '#e0262b'),
    cap: [['A eleição deu', 0], ['EMPATE', 1], ['exato!', 0]],
  },
  {
    d: 3.0, shake: lt => (lt > EV.gavel && lt < EV.gavel + 0.4) ? 1.4 : 0,
    draw: (c, lt, t) => {
      split(c, { who: L, expr: lt > EV.gavel ? 'shocked' : 'sweat', pal: 'purple', dx: -150 }, { who: B, expr: lt > EV.gavel ? 'shocked' : 'sweat', pal: 'lime', dx: -150 }, t);
      const g = EV.gavel; const ang = lt < g ? lerp(-1.2, 0.25, easeOut(lt / g)) : 0.25 - 0.1 * Math.sin((lt - g) * 30) * Math.max(0, 1 - (lt - g) * 3);
      gavel(c, 820, 880, 1.0, ang);
      if (lt > EV.gavel && lt < EV.gavel + 0.5) { c.save(); c.globalAlpha = 1 - (lt - EV.gavel) / 0.5; starPath(c, 700, 900, 180 + (lt - EV.gavel) * 300, 80, 8); fillStroke(c, '#fff', 12); c.restore(); }
    },
    over: (c, lt) => seal(c, 'OS DOIS TOMAM POSSE!', 540, 210, pop(lt - EV.gavel - 0.05), '#ffd400', -0.05, 92),
    cap: [['Solução?', 0], ['Os', 0], ['DOIS', 1], ['tomam posse!', 0]],
  },
  // ---------------- ESCALADA 9-19s
  {
    d: 2.3, shake: shout(0.8),
    draw: (c, lt, t) => {
      split(c, { who: L, expr: 'angry', pal: 'red', dx: -200, sync: true }, { who: B, expr: 'angry', pal: 'blue', dx: 200, sync: true }, t);
      const k = Math.sin(lt * 16);
      const f = fly(lt, 0, 0.35, [540, -400], [540, 1010]);
      if (f) chair(c, f.x, f.y, 0.8, f.sx * (1 + 0.35 * k), f.sy * (1 - 0.15 * k));
    },
    over: (c, lt) => seal(c, 'DIA 1', 230, 200, pop(lt - 0.1), '#fff', -0.12, 120),
    cap: [['Dia 1: só tinha', 0], ['UMA', 1], ['cadeira!', 0]],
  },
  {
    d: 2.8, subcuts: () => [2.2, EV.tok - 0.05],
    draw: (c, lt, t) => {
      if (lt < 2.2) {
        split(c, { who: L, expr: 'talk', pal: 'orange', opts: { talk: true }, sync: true }, { who: B, expr: 'sleep', pal: 'teal' }, t);
        const s1 = pop(lt - 0.1);
        if (s1) { c.save(); c.translate(820, 220); c.scale(s1, s1); circle(c, 0, 0, 120, '#fff', 14); outlined(c, '2H', 0, 8, 110, INK, '#fff', 6); c.restore(); }
      } else if (lt < EV.tok - 0.05) {
        const k = lt - 2.2;
        c.save(); c.translate(540, 960); c.scale(1 + k * 0.04, 1 + k * 0.04); c.translate(-540, -960);
        full(c, L, 'talk', 'yellow', t, { talk: true, sync: true });
        c.restore();
        // relógio girando: 2 horas de discurso
        const s1 = pop(k - 0.05);
        c.save(); c.translate(860, 300); c.scale(s1 * 1.3, s1 * 1.3); circle(c, 0, 0, 120, '#fff', 14);
        c.save(); c.rotate(t * 8); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -90); c.lineWidth = 14; c.strokeStyle = INK; c.stroke(); c.restore();
        c.save(); c.rotate(t * 0.7); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -55); c.lineWidth = 18; c.strokeStyle = '#e0262b'; c.stroke(); c.restore();
        circle(c, 0, 0, 14, INK, 1); c.restore();
      } else {
        const k = lt - EV.tok;
        c.save(); c.translate(540, 960); c.scale(1 + k * 0.05, 1 + k * 0.05); c.translate(-540, -960);
        full(c, B, 'smile', 'teal', t, { sync: true });
        c.restore();
        const s2 = pop(k);
        if (s2) { c.save(); c.translate(720, 260); c.scale(s2 * 1.2, s2 * 1.2); bubble(c, 'TÁ OK?', 0, 0, 420, 170, -120, 170, 96); c.restore(); }
        // joinha
        const s3 = pop(k - 0.15);
        if (s3) { c.save(); c.translate(220, 380); c.scale(s3, s3); c.rotate(-0.2); rr(c, -60, -20, 120, 130, 30); fillStroke(c, '#f5c9a3', 12); rr(c, -30, -130, 55, 130, 26); fillStroke(c, '#f5c9a3', 12); c.restore(); }
      }
    },
    cap: [['Discurso de', 0], ['2 HORAS...', 1], ['e o outro:', 0, 'tok'], ['TÁ OK?', 1, 'tok']],
  },
  {
    d: 3.0,
    draw: (c, lt, t) => {
      split(c, { who: L, expr: 'stars', pal: 'pink', dx: -170 }, { who: B, expr: 'stars', pal: 'navy', dx: 170 }, t);
      const y = 1000 - Math.abs(Math.sin(lt * 2.2)) * 420;
      const f = fly(lt, 0, 0.4, [560, 2100], [560, y]);
      if (f) { c.save(); c.translate(f.x, f.y); c.scale(f.sx, f.sy); coin(c, 0, 0, 140, t); c.restore(); }
    },
    over: (c, lt) => seal(c, 'CARA OU COROA?', 540, 200, pop(lt - 0.5), '#ffd400', 0.05, 100),
    cap: [['Pra decidir qualquer coisa?', 0], ['CARA OU COROA!', 1, 1.2]],
  },
  {
    d: 3.2,
    draw: (c, lt, t) => {
      split(c, { who: L, expr: 'happy', pal: 'red', dx: -170, sync: lt < EV.moto }, { who: B, expr: 'happy', pal: 'green', dx: 200, sync: lt >= EV.moto }, t);
      const a = fly(lt, 0.1, 0.45, [810, 1300], [810, 600]);
      if (a) { c.save(); c.translate(a.x, a.y); c.scale(a.sx, a.sy); sign(c, 'CHURRASCO\nTODA SEXTA', 0, 0, 420, 230, '#fff', 0.08 * Math.sin(t * 5), 60); c.restore(); }
      const b = fly(lt, EV.moto, 0.45, [250, 2300], [250, 1420]);
      if (b) { c.save(); c.translate(b.x, b.y); c.scale(b.sx, b.sy); sign(c, 'MOTOCIATA\nTODO DOMINGO', 0, 0, 440, 230, '#fff', -0.08 * Math.sin(t * 5), 58); c.restore(); }
    },
    cap: [['Churrasco toda sexta...', 0], ['MOTOCIATA', 1, 'moto'], ['todo domingo!', 0, 'moto']],
  },
  // ---------------- REHOOK 19-23s
  {
    d: 2.0, shake: shout(0.6), rehook: true,
    draw: (c, lt, t) => {
      const blink = Math.floor(lt * 6) % 2;
      rays(c, 540, 900, blink ? 'crimson' : 'red', t);
      crowd(c, lt, t, 1500, 0.9);
      tomatoes(c, lt);
    },
    over: (c, lt) => { const s = pop(lt - 0.05); c.save(); c.translate(540, 520); c.scale(s, s); outlined(c, 'MAS O PIOR...', 0, 0, 150, '#fff', INK, 34); c.restore(); },
    cap: [],
  },
  {
    d: 2.0, shake: shout(0.8), rehook: true,
    draw: (c, lt, t) => {
      const blink = Math.floor(lt * 6) % 2;
      rays(c, 540, 900, blink ? 'red' : 'crimson', t);
      crowd(c, lt, t, 1650, 1.25);
      tomatoes(c, lt + 1);
    },
    over: (c, lt) => {
      const s = pop(lt - 0.05);
      c.save(); c.translate(540, 430); c.scale(s, s);
      outlined(c, 'AINDA ESTAVA', 0, -90, 120, '#fff', INK, 30); outlined(c, 'POR VIR...', 0, 60, 150, '#ffd400', INK, 34); c.restore();
    },
    cap: [],
  },
  // ---------------- PICO 23-30s
  {
    d: 2.2,
    draw: (c, lt, t) => {
      split(c, { who: L, expr: 'stars', pal: 'yellow', dx: -180 }, { who: B, expr: 'stars', pal: 'cyan', dx: 180 }, t);
      const s = pop(lt - 0.2, 0.25);
      if (s) dog(c, 660, 960, 0.8 * s, t, 'happy');
    },
    over: (c, lt) => seal(c, 'NOME DO CACHORRO?', 540, 200, pop(lt - 0.6), '#fff', -0.05, 96),
    cap: [['Eles tinham que dar nome pro', 0], ['CACHORRO', 1], ['do Palácio!', 0]],
  },
  // ping-pong de palavras (gerado abaixo)
  'PINGPONG',
  {
    d: 1.5,
    draw: (c, lt, t) => {
      rays(c, 540, 900, 'dark', t * 0.3);
      // porta aberta
      rr(c, 290, 300, 500, 900, 20); fillStroke(c, '#0d0a14', 16);
      c.save(); c.beginPath(); c.moveTo(290, 300); c.lineTo(160, 220); c.lineTo(160, 1280); c.lineTo(290, 1200); c.closePath(); fillStroke(c, '#7a4a25', 14); c.restore();
      c.fillStyle = '#5e5170'; c.fillRect(0, 1200, W, 800);
      const f = fly(lt, 0.15, 0.4, [540, 600], [540, 1290]);
      if (f) { c.save(); c.translate(f.x, f.y); c.scale(f.sx * 1.4, f.sy * 1.4); rr(c, -160, -25, 320, 50, 22); fillStroke(c, '#e0262b', 12); circle(c, 0, 50, 34, '#ffd400', 10); c.restore(); }
    },
    over: (c, lt) => seal(c, 'FUGIU!', 540, 260, pop(lt - 0.55), '#e0262b', -0.06, 160, '#fff'),
    cap: [['...e o cachorro', 0], ['FUGIU.', 1]],
  },
  {
    d: 2.8,
    draw: (c, lt, t) => {
      split(c, { who: L, expr: 'cry', pal: 'blue' }, { who: B, expr: 'cry', pal: 'purple' }, t);
      for (let i = 0; i < 5; i++) {
        const f = fly(lt, 0.1 + i * 0.25, 0.45, [i % 2 ? 1400 : -400, 300 + i * 300], [[200, 880, 190, 890, 560][i], [380, 600, 1330, 1290, 950][i]]);
        if (f) note(c, f.x, f.y, 0.62 * f.sx, Math.sin(t * 3 + i) * 0.15 + (i - 2) * 0.1, 'PROCURA-SE');
      }
    },
    cap: [['O', 0], ['BRASIL', 1], ['inteiro parou pra procurar!', 0]],
  },
  {
    d: 2.3,
    draw: (c, lt, t) => {
      split(c, { who: L, expr: 'happy', pal: 'pink', dx: -180 }, { who: B, expr: 'happy', pal: 'gold', dx: 180 }, t);
      const f = fly(lt, 0.05, 0.4, [-600, 980], [640, 960]);
      if (f) { c.save(); c.translate(f.x, f.y); c.scale(f.sx, f.sy); dog(c, 0, 0, 0.8, t, lt > 0.9 ? 'sleep' : 'happy'); c.restore(); }
      for (let i = 0; i < 6; i++) { const s = pop(lt - 0.6 - i * 0.12); if (s) heart(c, [200, 880, 140, 940, 330, 760][i], [700, 640, 1260, 1210, 520, 1400][i] - (lt - 0.6) * 60, 1.5 * s); }
    },
    cap: [['Ele voltou... e dormiu no colo dos', 0], ['DOIS!', 1]],
  },
  {
    d: 1.8,
    draw: (c, lt, t) => {
      split(c, { who: L, expr: 'stars', pal: 'orange', dx: -180, sync: true }, { who: B, expr: 'stars', pal: 'teal', dx: 180, sync: true }, t);
      dog(c, 640, 960, 0.8, t, 'sleep');
    },
    over: (c, lt) => seal(c, 'TROVÃOZINHO!', 540, 210, pop(lt - 0.1), '#ffd400', -0.06, 120),
    cap: [['Nome:', 0], ['TROVÃOZINHO!', 1]],
  },
  // ---------------- PAYOFF 36-42s
  {
    d: 3.0,
    draw: (c, lt, t) => {
      split(c, { who: L, expr: 'stars', pal: 'gold', sync: true }, { who: B, expr: 'stars', pal: 'green', sync: true }, t);
      spinStars(c, t);
      for (let i = 0; i < 6; i++) firework(c, [250, 820, 540, 200, 880, 540][i], [300, 260, 700, 1300, 1250, 1500][i], i * 0.45, lt, ['#fff', '#ffd400', '#ff3ea5', '#4dcfff', '#fff', '#ffd400'][i], i);
      confetti(c, t);
    },
    over: (c, lt) => seal(c, 'DECISÃO UNÂNIME!', 540, 200, pop(lt - 0.2), '#fff', -0.05, 100, '#16b84e'),
    cap: [['Primeira decisão', 0], ['UNÂNIME', 1], ['da história!', 0]],
  },
  {
    d: 3.0,
    draw: (c, lt, t) => {
      split(c, { who: L, expr: 'happy', pal: 'yellow', sync: true }, { who: B, expr: 'happy', pal: 'cyan', sync: true }, t);
      spinStars(c, t + 2);
      confetti(c, t, 70, 9);
      for (let i = 0; i < 4; i++) firework(c, [220, 860, 300, 800][i], [300, 300, 1400, 1450][i], 0.9 + i * 0.4, lt, '#fff', i);
    },
    over: (c, lt) => approvalBar(c, lt),
    cap: [['Aprovação:', 0], ['CEM POR CENTO!', 1]],
  },
  // ---------------- CTA 42-45s
  {
    d: 3.2,
    draw: (c, lt, t) => split(c, { who: L, expr: 'smile', pal: 'red', sync: true }, { who: B, expr: 'smile', pal: 'blue', sync: true }, t),
    over: (c, lt, d, t) => {
      const p1 = 1 + 0.07 * Math.sin(t * 9), p2 = 1 + 0.07 * Math.sin(t * 9 + Math.PI);
      button(c, 'LULA', 300, 960, pop(lt - 0.15) * p1, '#e0262b');
      button(c, 'BOLSONARO', 760, 960, pop(lt - 0.3) * p2, '#1e6bff');
      seal(c, 'VOTARIA EM QUEM?', 540, 200, pop(lt - 0.05), '#ffd400', -0.04, 100);
    },
    cap: [['E você? Votaria em', 0], ['QUEM?', 1], ['Comenta aí!', 0]],
  },
];

// ping-pong: Lula "TROVÃO!" x Bolsonaro "BOLINHA!"
const PP_COLORS = ['red', 'blue', 'orange', 'green', 'pink', 'cyan', 'yellow', 'purple', 'crimson', 'teal'];
const PP = [];
for (let i = 0; i < 10; i++) {
  const lula = i % 2 === 0;
  const word = lula ? 'TROVÃO!' : 'BOLINHA!';
  PP.push({
    d: 0.4, shake: shout(1.3), pp: true,
    draw: (c, lt, t) => full(c, lula ? L : B, 'angry', PP_COLORS[i], t, { dx: lula ? -30 : 30, sync: true }),
    cap: [[word, 1]], capSize: 150,
  });
}
const SC = [];
SCENES.forEach(s => s === 'PINGPONG' ? PP.forEach(p => SC.push(p)) : SC.push(s));
if (window.TIMING) { if (TIMING.durs.length !== SC.length) throw new Error('timing ' + TIMING.durs.length + ' vs ' + SC.length); SC.forEach((s, i) => s.d = TIMING.durs[i]); }

// ---------------- auxiliares de cena
function crowd(c, lt, t, baseY, s) {
  const cols = ['#ffb000', '#1e6bff', '#16b84e', '#8a3ffc', '#ff3ea5', '#00b8b0', '#ffffff'];
  const texts = ['QUEREMOS\nUM SÓ!', 'CHEGA DE\nBRIGA!', 'DECIDAM\nLOGO!', 'SOCORRO!'];
  // placas balançando atrás
  for (let i = 0; i < 4; i++) {
    const x = 150 + i * 260, y = baseY - 520 * s + Math.abs(Math.sin(t * 8 + i)) * -50;
    sign(c, texts[i], x, y, 300 * s, 200 * s, ['#fff', '#ffd400', '#fff', '#ffd400'][i], Math.sin(t * 7 + i * 2) * 0.2, 46 * s);
  }
  for (let row = 0; row < 2; row++)
    for (let i = 0; i < 6; i++) {
      const seed = row * 6 + i;
      crowdPerson(c, 60 + i * 195 + (row ? 95 : 0), baseY + row * 230 * s, (row ? 1.15 : 0.95) * s, t, seed, cols[seed % cols.length]);
    }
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
function approvalBar(c, lt) {
  const s = pop(lt - 0.05);
  c.save(); c.translate(540, 960); c.scale(s, s); c.rotate(-0.06);
  rr(c, -440, -150, 880, 300, 40); fillStroke(c, '#fff', 16);
  c.font = '70px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText('APROVAÇÃO', 0, -80);
  const p = clamp((lt - 0.3) / 1.4, 0, 1), v = Math.round(easeOut(p) * 100);
  rr(c, -380, -20, 760, 120, 30); fillStroke(c, '#ddd', 12);
  if (v > 0) { rr(c, -380, -20, 760 * v / 100, 120, 30); fillStroke(c, v < 100 ? '#ffb000' : '#16b84e', 12); }
  const ts = v === 100 ? pop(lt - 1.7, 0.25) : 1;
  c.save(); c.translate(0, 42); c.scale(ts, ts); outlined(c, v + '%', 0, 0, 100, '#fff', INK, 20); c.restore();
  c.restore();
}
function button(c, text, x, y, s, color) {
  if (!s) return;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.font = '80px Luckiest';
  const w = Math.max(360, c.measureText(text).width + 90);
  c.fillStyle = INK; rr(c, -w / 2 + 10, -70 + 14, w, 140, 70); c.fill();
  rr(c, -w / 2, -70, w, 140, 70); fillStroke(c, color, 16);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(text, 0, 6);
  c.restore();
}
