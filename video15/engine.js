// Motor de animação "E SE...?" — tudo desenhado em canvas, determinístico por tempo t (segundos).
const W = 1080, H = 1920;
const INK = '#111';
const LW = 16; // contorno grosso

// ---------- utilidades ----------
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, p) => a + (b - a) * p;
const easeOut = p => 1 - Math.pow(1 - p, 3);
const easeOutBack = p => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); };
// pop 0,5 -> 1,15 -> 1,0 em 0,2s
function pop(dt, dur = 0.2) {
  if (dt <= 0) return 0;
  const p = dt / dur;
  if (p >= 1) return 1;
  if (p < 0.6) return lerp(0.5, 1.15, easeOut(p / 0.6));
  return lerp(1.15, 1.0, easeOut((p - 0.6) / 0.4));
}
function rnd(seed) { const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); }

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function fillStroke(ctx, fill, lw = LW) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
}
function circle(ctx, x, y, r, fill, lw = LW) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); fillStroke(ctx, fill, lw); }
function starPath(ctx, x, y, r1, r2, n = 5, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? r2 : r1, a = rot + i * Math.PI / n;
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.closePath();
}

// ---------- paletas de fundo ----------
const PAL = {
  red: ['#ff3b30', '#ff6a4d'], orange: ['#ff8a00', '#ffb000'], yellow: ['#ffd400', '#ffe95c'],
  blue: ['#1e6bff', '#4d8dff'], green: ['#16b84e', '#3fd96f'], purple: ['#8a3ffc', '#a970ff'],
  pink: ['#ff3ea5', '#ff73c0'], teal: ['#00b8b0', '#2fd9d0'], navy: ['#1b2a6b', '#2c3f99'],
  dark: ['#2a2238', '#3a3150'], gold: ['#ffb800', '#ffd24d'], lime: ['#8bd100', '#adeb2f'],
  cyan: ['#00b4ff', '#4dcfff'], crimson: ['#c4001d', '#ff1f3d'],
};

function rays(ctx, cx, cy, pal, t, n = 18) {
  const [a, b] = PAL[pal] || pal;
  ctx.fillStyle = a; ctx.fillRect(-200, -200, W + 400, H + 400);
  const R = 2600, rot = t * 0.25; // giro lento contínuo
  ctx.fillStyle = b;
  for (let i = 0; i < n; i++) {
    const a0 = rot + i * 2 * Math.PI / n, a1 = a0 + Math.PI / n;
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a0) * R, cy + Math.sin(a0) * R);
    ctx.lineTo(cx + Math.cos(a1) * R, cy + Math.sin(a1) * R);
    ctx.closePath(); ctx.fill();
  }
  // vinheta suave
  const g = ctx.createRadialGradient(cx, cy, 200, cx, cy, 1400);
  g.addColorStop(0, 'rgba(255,255,255,0.18)'); g.addColorStop(1, 'rgba(0,0,0,0.25)');
  ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
}

// ---------- personagens ----------
const CHARS = {
  lula: {
    skin: '#e9a877', skinShade: '#d38d5c', hair: '#d7d7d7', hairShade: '#b5b5b5',
    brow: '#bdbdbd', suit: '#2b2b33', shirt: '#ffffff', tie: '#e0262b', beard: true,
  },
  bolso: {
    skin: '#f5c9a3', skinShade: '#e3ae84', hair: '#9a9a9a', hairShade: '#7c7c7c',
    brow: '#5b5b5b', suit: '#1d2f6b', shirt: '#ffffff', tie: '#169c45', beard: false,
  },
  kazu: { skin: '#f5c9a3', skinShade: '#e3ae84', hair: '#e8452c', hairShade: '#b83018', brow: '#a83220', suit: '#2456d6', outfit: 'ninja', hairStyle: 'spiky', band: true },
  v1: { skin: '#e8cdb2', skinShade: '#cfae90', hair: '#23233a', hairShade: '#3a3a5a', brow: '#23233a', suit: '#141420', outfit: 'cloak', hairStyle: 'long', marks: true },
  v2: { skin: '#c98a5a', skinShade: '#ad7046', hair: '#7a3cff', hairShade: '#5a22cc', brow: '#4a1a99', suit: '#141420', outfit: 'cloak', hairStyle: 'mohawk' },
  voce: { skin: '#e9b98f', skinShade: '#d39d72', hair: '#5a3a22', hairShade: '#3e2614', brow: '#3e2614', suit: '#ff6b35', outfit: 'hoodie', hairStyle: 'messy' },
  mae: { skin: '#f0c49e', skinShade: '#dba882', hair: '#7a4a2a', hairShade: '#5a3418', brow: '#5a3418', suit: '#e0479e', outfit: 'dress', hairStyle: 'bun' },
  ju: { skin: '#f0c49e', skinShade: '#dba882', hair: '#6a3418', hairShade: '#4a220c', brow: '#4a220c', suit: '#ff5a8a', outfit: 'dress', hairStyle: 'long' },
  pedro: { skin: '#b97a50', skinShade: '#9c6140', hair: '#1c1c22', hairShade: '#33333a', brow: '#1c1c22', suit: '#2db84b', hood: '#1f9a3c', outfit: 'hoodie', hairStyle: 'short' },
  bia: { skin: '#f3c9a6', skinShade: '#ddae88', hair: '#4a2a18', hairShade: '#33190c', brow: '#33190c', suit: '#8a5cd6', outfit: 'pajama', hairStyle: 'pigtails' },
  pai: { skin: '#e2b089', skinShade: '#c99570', hair: '#2a2a30', hairShade: '#44444c', brow: '#22222a', suit: '#2f5d9a', outfit: 'robe', hairStyle: 'short', mustache: true },
  v3: { skin: '#f2d0b0', skinShade: '#ddb592', hair: '#ffd400', hairShade: '#d9a800', brow: '#b38a00', suit: '#141420', outfit: 'cloak', hairStyle: 'slick' },
};
function drawOutfit(ctx, C, t) {
  if (C.outfit === 'pajama' || C.outfit === 'robe') {
    ctx.beginPath(); ctx.moveTo(-210, 270); ctx.lineTo(210, 270); ctx.lineTo(520, 420); ctx.lineTo(560, 1400); ctx.lineTo(-560, 1400); ctx.lineTo(-520, 420); ctx.closePath(); fillStroke(ctx, C.suit);
    if (C.outfit === 'pajama') {
      for (let i = 0; i < 9; i++) { starPath(ctx, -380 + (i % 3) * 380 + (Math.floor(i / 3) % 2) * 190, 560 + Math.floor(i / 3) * 280, 40, 18); fillStroke(ctx, '#ffd400', 6); }
      ctx.beginPath(); ctx.moveTo(-150, 270); ctx.lineTo(0, 420); ctx.lineTo(150, 270); ctx.lineWidth = 16; ctx.strokeStyle = '#b896f0'; ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(-200, 270); ctx.lineTo(60, 900); ctx.lineTo(-40, 1400); ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-180, 270); ctx.lineTo(-20, 650); ctx.lineTo(180, 270); ctx.closePath(); fillStroke(ctx, '#f0e6d6', 12);
      rr(ctx, -520, 820, 1040, 60, 20); fillStroke(ctx, '#244b80', 10);
      rr(ctx, 260, 560, 160, 140, 20); fillStroke(ctx, '#244b80', 10);
      circle(ctx, 340, 520, 46, null, 12); ctx.beginPath(); ctx.moveTo(372, 552); ctx.lineTo(420, 610); ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.stroke(); // lupa no bolso
    }
  } else if (C.outfit === 'hoodie' || C.outfit === 'dress') {
    ctx.beginPath(); ctx.moveTo(-210, 270); ctx.lineTo(210, 270); ctx.lineTo(520, 420); ctx.lineTo(560, 1400); ctx.lineTo(-560, 1400); ctx.lineTo(-520, 420); ctx.closePath(); fillStroke(ctx, C.suit);
    if (C.outfit === 'hoodie') {
      ctx.beginPath(); ctx.moveTo(-260, 250); ctx.quadraticCurveTo(0, 420, 260, 250); ctx.lineTo(240, 330); ctx.quadraticCurveTo(0, 480, -240, 330); ctx.closePath(); fillStroke(ctx, C.hood || '#e0521f', 12);
      [-60, 60].forEach(x => { ctx.beginPath(); ctx.moveTo(x, 380); ctx.lineTo(x + (x > 0 ? 10 : -10), 620); ctx.lineWidth = 10; ctx.strokeStyle = '#fff'; ctx.stroke(); circle(ctx, x + (x > 0 ? 10 : -10), 630, 14, '#fff', 6); });
      rr(ctx, -200, 880, 400, 160, 40); fillStroke(ctx, C.hood || '#e0521f', 12);
    } else {
      ctx.beginPath(); ctx.moveTo(-140, 270); ctx.quadraticCurveTo(0, 420, 140, 270); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.fillStyle = '#f0c49e'; ctx.fill(); ctx.stroke();
      for (let i = 0; i < 6; i++) circle(ctx, -300 + (i % 3) * 300 + (i > 2 ? 150 : 0), 650 + (i > 2 ? 300 : 0), 40, '#fff', 8);
    }
  } else if (C.outfit === 'ninja') {
    ctx.beginPath(); ctx.moveTo(-210, 270); ctx.lineTo(210, 270); ctx.lineTo(520, 420); ctx.lineTo(560, 1400); ctx.lineTo(-560, 1400); ctx.lineTo(-520, 420); ctx.closePath(); fillStroke(ctx, C.suit);
    // ombros/gola e zíper
    rr(ctx, -230, 250, 460, 110, 50); fillStroke(ctx, '#1a3fa8', 14);
    ctx.beginPath(); ctx.moveTo(0, 330); ctx.lineTo(0, 1400); ctx.lineWidth = 22; ctx.strokeStyle = '#ffd400'; ctx.stroke();
    ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
    // estrela no peito
    starPath(ctx, -280, 620, 70, 30); fillStroke(ctx, '#ffd400', 10);
  } else { // capa de vilão: preta com raios roxos e gola alta
    ctx.beginPath(); ctx.moveTo(-230, 250); ctx.lineTo(230, 250); ctx.lineTo(560, 430); ctx.lineTo(620, 1400); ctx.lineTo(-620, 1400); ctx.lineTo(-560, 430); ctx.closePath(); fillStroke(ctx, C.suit);
    [[-380, 620], [330, 720], [-200, 1000], [420, 1050]].forEach(([x, y], i) => {
      ctx.beginPath(); ctx.moveTo(x, y - 90); ctx.lineTo(x - 40, y); ctx.lineTo(x + 10, y); ctx.lineTo(x - 30, y + 90); ctx.lineTo(x + 60, y - 20); ctx.lineTo(x + 10, y - 20); ctx.lineTo(x + 40, y - 90); ctx.closePath();
      fillStroke(ctx, '#9b4dff', 8);
    });
    // gola alta
    ctx.beginPath(); ctx.moveTo(-300, 160); ctx.lineTo(-250, 400); ctx.lineTo(250, 400); ctx.lineTo(300, 160); ctx.lineTo(160, 300); ctx.lineTo(-160, 300); ctx.closePath(); fillStroke(ctx, '#0c0c14', 14);
  }
}
function drawHair(ctx, C, t) {
  if (C.hairStyle === 'pigtails') {
    [-1, 1].forEach(k => { ctx.save(); ctx.translate(k * 360, -120); ctx.rotate(k * 0.3 + Math.sin(t * 4) * 0.05 * k); ctx.beginPath(); ctx.ellipse(0, 0, 90, 150, 0, 0, 7); fillStroke(ctx, C.hair, 14); ctx.restore(); circle(ctx, k * 300, -170, 30, '#ff3ea5', 10); });
    ctx.beginPath(); ctx.moveTo(-310, -60); ctx.lineTo(-320, -230); ctx.quadraticCurveTo(-300, -350, 0, -350); ctx.quadraticCurveTo(300, -350, 320, -230); ctx.lineTo(310, -60); ctx.lineTo(260, -60);
    ctx.lineTo(250, -190); ctx.quadraticCurveTo(0, -150, -250, -190); ctx.lineTo(-260, -60); ctx.closePath(); fillStroke(ctx, C.hair);
  } else if (C.hairStyle === 'short') {
    ctx.beginPath(); ctx.moveTo(-305, -110); ctx.lineTo(-305, -240); ctx.quadraticCurveTo(-300, -340, 0, -340); ctx.quadraticCurveTo(300, -340, 305, -240); ctx.lineTo(305, -110); ctx.lineTo(262, -110); ctx.lineTo(255, -215);
    ctx.lineTo(-255, -215); ctx.lineTo(-262, -110); ctx.closePath(); fillStroke(ctx, C.hair);
  } else if (C.hairStyle === 'messy') {
    ctx.beginPath(); ctx.moveTo(-320, -80);
    [[-340, -250], [-260, -300], [-280, -380], [-150, -350], [-90, -420], [20, -360], [120, -420], [180, -340], [300, -370], [300, -260], [340, -200], [320, -80]].forEach(([x, y]) => ctx.lineTo(x, y + Math.sin(t * 2 + x) * 3));
    ctx.lineTo(260, -170); ctx.quadraticCurveTo(80, -240, -60, -180); ctx.lineTo(-260, -170); ctx.closePath(); fillStroke(ctx, C.hair);
  } else if (C.hairStyle === 'bun') {
    circle(ctx, 0, -400, 110, C.hair, 14);
    ctx.beginPath(); ctx.moveTo(-320, 60); ctx.lineTo(-330, -220); ctx.quadraticCurveTo(-300, -350, 0, -350); ctx.quadraticCurveTo(300, -350, 330, -220); ctx.lineTo(320, 60); ctx.lineTo(270, 60);
    ctx.lineTo(260, -180); ctx.quadraticCurveTo(0, -240, -260, -180); ctx.lineTo(-270, 60); ctx.closePath(); fillStroke(ctx, C.hair);
    [-130, 130].forEach(x => circle(ctx, x * 2.45, 90, 22, '#ffd400', 8));
  } else if (C.hairStyle === 'spiky') {
    ctx.beginPath(); ctx.moveTo(-320, -60);
    const sp = [[-380, -200], [-300, -230], [-330, -400], [-180, -330], [-120, -500], [0, -360], [90, -510], [160, -340], [320, -420], [290, -240], [390, -180], [320, -60]];
    sp.forEach(([x, y]) => ctx.lineTo(x, y + Math.sin(t * 3 + x) * 4));
    ctx.lineTo(260, -190); ctx.lineTo(-260, -190); ctx.closePath(); fillStroke(ctx, C.hair);
  } else if (C.hairStyle === 'long') {
    ctx.beginPath(); ctx.moveTo(-330, 330); ctx.lineTo(-340, -220); ctx.quadraticCurveTo(-320, -360, 0, -365); ctx.quadraticCurveTo(320, -360, 340, -220); ctx.lineTo(330, 330);
    ctx.lineTo(270, 330); ctx.lineTo(260, -170); ctx.quadraticCurveTo(0, -260, -260, -170); ctx.lineTo(-270, 330); ctx.closePath(); fillStroke(ctx, C.hair);
  } else if (C.hairStyle === 'mohawk') {
    ctx.beginPath(); ctx.moveTo(-90, -280); for (let i = 0; i <= 6; i++) ctx.lineTo(-90 + i * 30, i % 2 ? -470 : -300); ctx.lineTo(90, -280); ctx.closePath(); fillStroke(ctx, C.hair);
    rr(ctx, -300, -300, 600, 70, 35); ctx.fillStyle = C.hairShade; ctx.fill();
  } else if (C.hairStyle === 'slick') {
    ctx.beginPath(); ctx.moveTo(-310, -120); ctx.quadraticCurveTo(-320, -360, 0, -360); ctx.quadraticCurveTo(330, -360, 420, -260); ctx.lineTo(330, -230); ctx.lineTo(310, -120); ctx.lineTo(260, -120); ctx.lineTo(250, -210);
    ctx.lineTo(-250, -210); ctx.lineTo(-260, -120); ctx.closePath(); fillStroke(ctx, C.hair);
    [-150, -50, 50, 150].forEach(x => { ctx.beginPath(); ctx.moveTo(x - 60, -330); ctx.quadraticCurveTo(x + 60, -320, x + 140, -260); ctx.lineWidth = 8; ctx.strokeStyle = C.hairShade; ctx.stroke(); });
  }
  if (C.band) { // bandana com estrela
    rr(ctx, -315, -230, 630, 90, 20); fillStroke(ctx, '#2a2a3a', 12);
    rr(ctx, -120, -225, 240, 80, 14); fillStroke(ctx, '#c9d2dc', 10);
    starPath(ctx, 0, -185, 32, 14); fillStroke(ctx, '#2a2a3a', 6);
    ctx.save(); ctx.translate(310, -185); ctx.rotate(0.4 + Math.sin(t * 8) * 0.15); rr(ctx, 0, -20, 170, 40, 16); fillStroke(ctx, '#2a2a3a', 10); ctx.restore();
  }
  if (C.mustache) { ctx.beginPath(); ctx.moveTo(-150, 120); ctx.quadraticCurveTo(-80, 50, 0, 85); ctx.quadraticCurveTo(80, 50, 150, 120); ctx.quadraticCurveTo(80, 100, 0, 110); ctx.quadraticCurveTo(-80, 100, -150, 120); ctx.closePath(); fillStroke(ctx, C.hair, 10); }
  if (C.marks) { // marcas roxas sob os olhos (vilão)
    ctx.strokeStyle = '#9b4dff'; ctx.lineWidth = 12;
    [-120, 120].forEach(x => { ctx.beginPath(); ctx.moveTo(x - 30, 30); ctx.lineTo(x - 10, 80); ctx.stroke(); });
  }
}

function MOUTH(t) { const e = window.MOUTH_ENV; if (!e) return 0.5 + 0.5 * Math.sin(t * 28); return e[Math.min(e.length - 1, Math.max(0, Math.floor(t * 30)))] || 0; }

// desenha personagem com cabeça 600x600 centrada em (0,0); corpo abaixo.
function drawChar(ctx, who, expr, t, opts = {}) {
  const C = CHARS[who];
  const m = opts.sync ? MOUTH(t) : null;
  let talk = opts.talk ? (Math.sin(t * 28) > 0 ? 1 : 0.35) : 0;
  if (m !== null && (opts.talk || expr === 'smile' || expr === 'talk')) talk = m;
  ctx.save();
  // ---- corpo / terno
  if (C.outfit) { drawOutfit(ctx, C, t); rr(ctx, -110, 220, 220, 90, 20); fillStroke(ctx, C.skinShade); } else {
  ctx.beginPath();
  ctx.moveTo(-210, 270); ctx.lineTo(210, 270);
  ctx.lineTo(520, 420); ctx.lineTo(560, 1400); ctx.lineTo(-560, 1400); ctx.lineTo(-520, 420);
  ctx.closePath(); fillStroke(ctx, C.suit);
  // camisa em V
  ctx.beginPath(); ctx.moveTo(-150, 280); ctx.lineTo(150, 280); ctx.lineTo(0, 640); ctx.closePath(); fillStroke(ctx, C.shirt);
  // gravata
  ctx.beginPath(); ctx.moveTo(-45, 300); ctx.lineTo(45, 300); ctx.lineTo(30, 360); ctx.lineTo(-30, 360); ctx.closePath(); fillStroke(ctx, C.tie, 12);
  ctx.beginPath(); ctx.moveTo(-30, 360); ctx.lineTo(30, 360); ctx.lineTo(60, 600); ctx.lineTo(0, 660); ctx.lineTo(-60, 600); ctx.closePath(); fillStroke(ctx, C.tie, 12);
  // lapelas
  ctx.beginPath(); ctx.moveTo(-150, 280); ctx.lineTo(-250, 420); ctx.lineTo(-170, 450); ctx.lineTo(-40, 650); ctx.closePath(); fillStroke(ctx, C.suit, 12);
  ctx.beginPath(); ctx.moveTo(150, 280); ctx.lineTo(250, 420); ctx.lineTo(170, 450); ctx.lineTo(40, 650); ctx.closePath(); fillStroke(ctx, C.suit, 12);
  // pescoço
  rr(ctx, -110, 220, 220, 90, 20); fillStroke(ctx, C.skinShade);
  }

  // ---- orelhas
  rr(ctx, -345, -70, 70, 130, 30); fillStroke(ctx, C.skin);
  rr(ctx, 275, -70, 70, 130, 30); fillStroke(ctx, C.skin);

  // ---- cabeça quadrada
  let face = C.skin;
  if (expr === 'angry') face = '#ef8a6a';
  rr(ctx, -300, -300, 600, 600, 70); fillStroke(ctx, face);

  // ---- cabelo
  if (C.hairStyle) { drawHair(ctx, C, t); } else if (who === 'lula') {
    ctx.beginPath();
    ctx.moveTo(-305, -110);
    ctx.lineTo(-305, -230);
    ctx.quadraticCurveTo(-300, -330, -180, -335);
    for (let i = 0; i < 7; i++) { const x = -180 + i * 60; ctx.quadraticCurveTo(x + 30, -380, x + 60, -335); }
    ctx.quadraticCurveTo(300, -330, 305, -230);
    ctx.lineTo(305, -110); ctx.lineTo(260, -110); ctx.lineTo(250, -220);
    ctx.lineTo(-250, -220); ctx.lineTo(-260, -110); ctx.closePath();
    fillStroke(ctx, C.hair);
  } else {
    ctx.beginPath();
    ctx.moveTo(-305, -100);
    ctx.lineTo(-305, -240);
    ctx.quadraticCurveTo(-300, -340, -150, -345);
    ctx.quadraticCurveTo(150, -360, 300, -300);
    ctx.quadraticCurveTo(330, -250, 305, -100);
    ctx.lineTo(265, -100); ctx.lineTo(255, -200);
    ctx.quadraticCurveTo(60, -250, -120, -205);
    ctx.lineTo(-255, -200); ctx.lineTo(-265, -100); ctx.closePath();
    fillStroke(ctx, C.hair);
    // risca lateral e topete varrido
    ctx.beginPath(); ctx.moveTo(-150, -340); ctx.quadraticCurveTo(-140, -280, -120, -210);
    ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-60, -320); ctx.quadraticCurveTo(100, -320, 230, -270);
    ctx.lineWidth = 8; ctx.strokeStyle = C.hairShade; ctx.stroke();
  }

  // ---- barba (Lula)
  if (C.beard) {
    ctx.beginPath();
    ctx.moveTo(-300, -40);
    ctx.lineTo(-262, -40);
    ctx.quadraticCurveTo(-250, 120, -150, 150);
    ctx.quadraticCurveTo(0, 175, 150, 150);
    ctx.quadraticCurveTo(250, 120, 262, -40);
    ctx.lineTo(300, -40);
    ctx.lineTo(300, 230);
    ctx.quadraticCurveTo(300, 300, 230, 300);
    ctx.lineTo(-230, 300);
    ctx.quadraticCurveTo(-300, 300, -300, 230);
    ctx.closePath();
    fillStroke(ctx, C.hair);
    // textura
    ctx.strokeStyle = C.hairShade; ctx.lineWidth = 6;
    for (let i = 0; i < 9; i++) { const x = -220 + i * 55; ctx.beginPath(); ctx.moveTo(x, 200); ctx.lineTo(x + 10, 260); ctx.stroke(); }
  }

  // ---- olhos
  const ex = 120, ey = -60;
  if (expr === 'stars') {
    const s = 1 + 0.12 * Math.sin(t * 14);
    [-ex, ex].forEach(x => { starPath(ctx, x, ey, 85 * s, 38 * s, 5, -Math.PI / 2 + t * 2); fillStroke(ctx, '#ffd400', 12); });
  } else if (expr === 'sleep') {
    [-ex, ex].forEach(x => { ctx.beginPath(); ctx.arc(x, ey - 10, 50, 0.15 * Math.PI, 0.85 * Math.PI); ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.stroke(); });
  } else if (expr === 'happy') {
    [-ex, ex].forEach(x => { ctx.beginPath(); ctx.arc(x, ey + 20, 50, 1.15 * Math.PI, 1.85 * Math.PI); ctx.lineWidth = 18; ctx.strokeStyle = INK; ctx.stroke(); });
  } else if (expr === 'cry') {
    [-ex, ex].forEach((x, i) => {
      ctx.beginPath(); ctx.arc(x, ey + 15, 48, 1.15 * Math.PI, 1.85 * Math.PI); ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.stroke();
      // cachoeira de lágrimas
      const off = (t * 900) % 120;
      ctx.fillStyle = '#5ec8ff';
      rr(ctx, x - 28, ey + 5, 56, 420, 28); ctx.fill();
      ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = '#bdeaff';
      for (let k = 0; k < 4; k++) { rr(ctx, x - 10, ey + 20 + ((off + k * 120) % 400), 20, 40, 10); ctx.fill(); }
    });
  } else {
    const big = expr === 'shocked' ? 82 : 58;
    const pr = expr === 'shocked' ? 16 : expr === 'angry' ? 18 : 26;
    const look = opts.look || 0;
    [-ex, ex].forEach(x => {
      circle(ctx, x, ey, big, '#fff', 14);
      circle(ctx, x + look * 18, ey + 4, pr, INK, 1);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + look * 18 - pr * 0.35, ey - pr * 0.3, pr * 0.32, 0, 7); ctx.fill();
    });
  }

  // ---- sobrancelhas
  ctx.lineCap = 'round';
  const browY = expr === 'shocked' ? -190 : -150;
  const bw = 30;
  const drawBrow = (x1, y1, x2, y2) => {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.lineWidth = bw + 14; ctx.strokeStyle = INK; ctx.stroke();
    ctx.lineWidth = bw; ctx.strokeStyle = C.brow; ctx.stroke();
  };
  if (expr === 'angry') { drawBrow(-200, browY - 40, -50, browY + 25); drawBrow(200, browY - 40, 50, browY + 25); }
  else if (expr === 'sweat' || expr === 'cry') { drawBrow(-200, browY + 10, -60, browY - 35); drawBrow(200, browY + 10, 60, browY - 35); }
  else if (expr === 'shocked') { drawBrow(-190, browY, -60, browY - 20); drawBrow(190, browY, 60, browY - 20); }
  else { drawBrow(-190, browY, -60, browY - 8); drawBrow(190, browY, 60, browY - 8); }

  // ---- nariz
  if (who === 'lula') { rr(ctx, -55, -10, 110, 95, 45); fillStroke(ctx, C.skinShade, 12); }
  else { rr(ctx, -38, -15, 76, 95, 30); fillStroke(ctx, C.skinShade, 12); }

  // ---- boca
  const my = C.beard ? 160 : 165;
  ctx.save();
  if (expr === 'angry' || opts.shout) {
    const open = m !== null ? 0.28 + 0.8 * m : 0.85 + 0.15 * Math.sin(t * 30);
    rr(ctx, -130, my - 50, 260, 150 * open, 40); fillStroke(ctx, '#5a0f14', 14);
    ctx.fillStyle = '#fff'; rr(ctx, -110, my - 42, 220, 34, 10); ctx.fill();
    ctx.fillStyle = '#ff6b7a'; rr(ctx, -70, my - 50 + 150 * open - 50, 140, 40, 20); ctx.fill();
  } else if (expr === 'shocked') {
    ctx.beginPath(); ctx.ellipse(0, my + 10, 60, m !== null ? 35 + 60 * m : 85, 0, 0, Math.PI * 2); fillStroke(ctx, '#5a0f14', 14);
  } else if (expr === 'sweat') {
    ctx.beginPath(); ctx.moveTo(-110, my + 10);
    for (let i = 0; i <= 8; i++) ctx.lineTo(-110 + i * 27.5, my + 10 + (i % 2 ? -18 : 18));
    ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.stroke();
  } else if (expr === 'sleep') {
    ctx.beginPath(); ctx.ellipse(0, my + 15, 34, 26 + 8 * Math.sin(t * 3), 0, 0, Math.PI * 2); fillStroke(ctx, '#5a0f14', 12);
  } else if (expr === 'cry') {
    ctx.beginPath(); ctx.moveTo(-120, my + 70); ctx.quadraticCurveTo(0, my - 60 + 10 * Math.sin(t * 20), 120, my + 70); ctx.closePath(); fillStroke(ctx, '#5a0f14', 14);
  } else if (expr === 'stars' || expr === 'happy') {
    if (m !== null) { const f = 0.4 + 0.65 * m; ctx.translate(0, my - 30); ctx.scale(1, f); ctx.translate(0, -(my - 30)); }
    ctx.beginPath(); ctx.moveTo(-140, my - 30); ctx.lineTo(140, my - 30); ctx.quadraticCurveTo(140, my + 130, 0, my + 130); ctx.quadraticCurveTo(-140, my + 130, -140, my - 30); ctx.closePath();
    fillStroke(ctx, '#5a0f14', 14);
    ctx.fillStyle = '#fff'; rr(ctx, -120, my - 26, 240, 34, 8); ctx.fill();
    ctx.fillStyle = '#ff6b7a'; ctx.beginPath(); ctx.ellipse(0, my + 95, 70, 28, 0, 0, Math.PI * 2); ctx.fill();
  } else { // smile / talk
    if (talk > 0.08) {
      ctx.beginPath(); ctx.moveTo(-110, my - 20); ctx.lineTo(110, my - 20); ctx.quadraticCurveTo(110, my - 20 + 120 * talk, 0, my - 20 + 120 * talk); ctx.quadraticCurveTo(-110, my - 20 + 120 * talk, -110, my - 20); ctx.closePath();
      fillStroke(ctx, '#5a0f14', 14);
    } else {
      ctx.beginPath(); ctx.arc(0, my - 40, 120, 0.2 * Math.PI, 0.8 * Math.PI); ctx.lineWidth = 18; ctx.strokeStyle = INK; ctx.stroke();
    }
  }
  ctx.restore();
  // bigode (Lula) por cima da boca
  if (C.beard) {
    ctx.beginPath();
    ctx.moveTo(-150, my - 30); ctx.quadraticCurveTo(-80, my - 95, 0, my - 70); ctx.quadraticCurveTo(80, my - 95, 150, my - 30);
    ctx.quadraticCurveTo(80, my - 50, 0, my - 45); ctx.quadraticCurveTo(-80, my - 50, -150, my - 30); ctx.closePath();
    fillStroke(ctx, C.hair, 12);
  }

  // ---- bochechas
  if (expr === 'angry' || expr === 'happy' || expr === 'stars') {
    ctx.fillStyle = 'rgba(255,60,60,0.35)';
    ctx.beginPath(); ctx.ellipse(-200, 60, 50, 30, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(200, 60, 50, 30, 0, 0, 7); ctx.fill();
  }

  // ---- extras
  if (expr === 'sweat') {
    for (let i = 0; i < 4; i++) {
      const ph = ((t * 1.6 + i * 0.27) % 1);
      const x = [-250, 230, -200, 260][i], y = -230 + ph * 300;
      ctx.globalAlpha = 1 - ph * 0.6;
      ctx.beginPath(); ctx.moveTo(x, y - 40); ctx.quadraticCurveTo(x + 30, y + 10, x, y + 25); ctx.quadraticCurveTo(x - 30, y + 10, x, y - 40); fillStroke(ctx, '#7fd6ff', 8);
      ctx.globalAlpha = 1;
    }
  }
  if (expr === 'angry') {
    // veia de raiva + vapor
    const s = 1 + 0.15 * Math.sin(t * 25);
    ctx.save(); ctx.translate(200, -230); ctx.scale(s, s);
    ctx.strokeStyle = '#d10000'; ctx.lineWidth = 16;
    for (let k = 0; k < 4; k++) { ctx.save(); ctx.rotate(k * Math.PI / 2); ctx.beginPath(); ctx.moveTo(12, 12); ctx.quadraticCurveTo(40, 15, 45, 45); ctx.stroke(); ctx.restore(); }
    ctx.restore();
  }
  if (expr === 'sleep') {
    ctx.font = '110px Luckiest'; ctx.textAlign = 'center';
    for (let i = 0; i < 3; i++) {
      const ph = (t * 0.7 + i / 3) % 1;
      ctx.globalAlpha = Math.sin(ph * Math.PI);
      ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.fillStyle = '#fff';
      const x = 280 + ph * 160, y = -250 - ph * 300; const sz = 0.5 + ph;
      ctx.save(); ctx.translate(x, y); ctx.scale(sz, sz); ctx.strokeText('Z', 0, 0); ctx.fillText('Z', 0, 0); ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// ---------- texto com contorno ----------
function outlined(ctx, text, x, y, size, fill = '#fff', stroke = INK, sw = null, font = 'Luckiest') {
  ctx.font = `${size}px ${font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.miterLimit = 2;
  ctx.lineWidth = sw || size * 0.22; ctx.strokeStyle = stroke; ctx.strokeText(text, x, y);
  ctx.fillStyle = fill; ctx.fillText(text, x, y);
}

// ---------- objetos ----------
function coin(ctx, x, y, r, t) {
  const sx = Math.cos(t * 14);
  ctx.save(); ctx.translate(x, y); ctx.scale(Math.max(0.08, Math.abs(sx)), 1);
  circle(ctx, 0, 0, r, sx > 0 ? '#ffc400' : '#ffb000', 16);
  circle(ctx, 0, 0, r * 0.72, null, 10);
  ctx.font = `${r}px Luckiest`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK;
  ctx.fillText(sx > 0 ? 'R$' : '★', 0, r * 0.08);
  ctx.restore();
}
function sign(ctx, text, x, y, w, h, color, angle = 0, size = 64) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  rr(ctx, -12, 0, 24, 380, 8); fillStroke(ctx, '#a0662f', 12);
  rr(ctx, -w / 2, -h, w, h, 18); fillStroke(ctx, color, 14);
  const lines = text.split('\n');
  lines.forEach((ln, i) => {
    ctx.font = `${size}px Luckiest`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK;
    ctx.fillText(ln, 0, -h / 2 + (i - (lines.length - 1) / 2) * size * 1.05 + 4);
  });
  ctx.restore();
}
function tomato(ctx, x, y, r, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  circle(ctx, 0, 0, r, '#ff2d2d', 10);
  starPath(ctx, 0, -r * 0.8, r * 0.5, r * 0.2, 5); fillStroke(ctx, '#2db84b', 8);
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(-r * 0.35, -r * 0.2, r * 0.2, r * 0.3, -0.5, 0, 7); ctx.fill();
  ctx.restore();
}
function heart(ctx, x, y, s, color = '#ff3366') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, 30);
  ctx.bezierCurveTo(-60, -10, -50, -60, 0, -30);
  ctx.bezierCurveTo(50, -60, 60, -10, 0, 30);
  fillStroke(ctx, color, 8 / s * 1.2); ctx.restore();
}
function dog(ctx, x, y, s, t, mode = 'happy') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const wag = Math.sin(t * 20) * 0.5;
  // rabo
  ctx.save(); ctx.translate(170, 40); ctx.rotate(-0.8 + (mode === 'sleep' ? 0 : wag));
  rr(ctx, -15, -110, 30, 120, 15); fillStroke(ctx, '#d9963f', 12); ctx.restore();
  // corpo
  rr(ctx, -180, -20, 360, 180, 60); fillStroke(ctx, '#e9a94f', 14);
  // patas
  if (mode !== 'sleep') [-130, -60, 60, 130].forEach(px => { rr(ctx, px - 25, 130, 50, 90, 20); fillStroke(ctx, '#e9a94f', 12); });
  // cabeça
  rr(ctx, -260, -220, 260, 230, 60); fillStroke(ctx, '#f2b75e', 14);
  // orelhas
  rr(ctx, -290, -230, 70, 150, 35); fillStroke(ctx, '#a8692a', 12);
  rr(ctx, -40, -230, 70, 150, 35); fillStroke(ctx, '#a8692a', 12);
  // focinho
  rr(ctx, -190, -90, 120, 80, 35); fillStroke(ctx, '#fff1d6', 10);
  circle(ctx, -130, -85, 22, INK, 1);
  if (mode === 'sleep') {
    [-190, -70].forEach(ex => { ctx.beginPath(); ctx.arc(ex, -140, 22, 0.1 * Math.PI, 0.9 * Math.PI); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); });
  } else {
    [-190, -70].forEach(ex => { circle(ctx, ex, -140, 22, INK, 1); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex - 7, -147, 7, 0, 7); ctx.fill(); });
    // língua
    rr(ctx, -150, -30, 40, 55 + 10 * Math.sin(t * 12), 20); fillStroke(ctx, '#ff6b8a', 8);
  }
  // coleira
  rr(ctx, -250, -20, 240, 30, 12); fillStroke(ctx, '#e0262b', 8);
  circle(ctx, -130, 25, 18, '#ffd400', 8);
  ctx.restore();
}
function gavel(ctx, x, y, s, ang) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(ang);
  rr(ctx, -20, -40, 40, 360, 16); fillStroke(ctx, '#8a4b1f', 12);
  rr(ctx, -130, -120, 260, 110, 30); fillStroke(ctx, '#a35a26', 14);
  rr(ctx, -150, -120, 40, 110, 12); fillStroke(ctx, '#ffd400', 10);
  rr(ctx, 110, -120, 40, 110, 12); fillStroke(ctx, '#ffd400', 10);
  ctx.restore();
}
function urna(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(ctx, -260, -170, 520, 340, 30); fillStroke(ctx, '#e8e2d6', 14);
  rr(ctx, -220, -130, 250, 170, 14); fillStroke(ctx, '#bfe3ff', 10);
  ctx.font = '90px Luckiest'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK; ctx.fillText('50/50', -95, -40);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { rr(ctx, 70 + c * 55, -130 + r * 55, 42, 42, 8); fillStroke(ctx, r === 3 && c === 2 ? '#16b84e' : '#333', 6); }
  ctx.restore();
}
function chair(ctx, x, y, s, sx, sy) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sx, s * sy);
  rr(ctx, -170, -380, 340, 360, 50); fillStroke(ctx, '#7a1f2b', 14);
  rr(ctx, -200, -40, 400, 90, 30); fillStroke(ctx, '#952638', 14);
  rr(ctx, -170, 50, 34, 160, 10); fillStroke(ctx, '#3b2a1a', 10);
  rr(ctx, 136, 50, 34, 160, 10); fillStroke(ctx, '#3b2a1a', 10);
  starPath(ctx, 0, -220, 60, 26); fillStroke(ctx, '#ffd400', 8);
  ctx.restore();
}
function note(ctx, x, y, s, rot, text) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(ctx, -150, -190, 300, 380, 10); fillStroke(ctx, '#fffbe6', 12);
  ctx.font = '50px Luckiest'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#e0262b'; ctx.fillText(text, 0, -135);
  dog(ctx, 0, 40, 0.42, 0, 'happy');
  ctx.restore();
}
function crowdPerson(ctx, x, y, s, t, seed, col) {
  const jump = Math.abs(Math.sin(t * 9 + seed * 3)) * 60;
  ctx.save(); ctx.translate(x, y - jump); ctx.scale(s, s);
  rr(ctx, -90, 60, 180, 260, 40); fillStroke(ctx, col, 12);
  rr(ctx, -80, -120, 160, 160, 30); fillStroke(ctx, ['#f5c9a3', '#c98a5a', '#8d5a3b', '#e9a877'][seed % 4], 12);
  // olhos bravos
  ctx.lineWidth = 10; ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.moveTo(-50, -70); ctx.lineTo(-15, -55); ctx.moveTo(50, -70); ctx.lineTo(15, -55); ctx.stroke();
  circle(ctx, -30, -40, 9, INK, 1); circle(ctx, 30, -40, 9, INK, 1);
  rr(ctx, -30, -10, 60, 30, 10); fillStroke(ctx, '#5a0f14', 8);
  // braço erguido
  ctx.save(); ctx.translate(80, 90); ctx.rotate(-2.4 + Math.sin(t * 12 + seed) * 0.3);
  rr(ctx, -20, 0, 40, 140, 18); fillStroke(ctx, col, 10); circle(ctx, 0, 150, 26, '#f5c9a3', 8); ctx.restore();
  ctx.restore();
}
function firework(ctx, x, y, t0, t, col, seed) {
  const dt = t - t0; if (dt < 0 || dt > 1.2) return;
  const p = easeOut(dt / 1.2);
  ctx.save(); ctx.globalAlpha = 1 - dt / 1.2;
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8 + seed;
    const r = p * 260;
    starPath(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, 22, 9); fillStroke(ctx, col, 5);
  }
  ctx.restore();
}
function confetti(ctx, t, n = 70, seed = 1) {
  const cols = ['#ffd400', '#ff3b30', '#1e6bff', '#16b84e', '#ff3ea5', '#fff'];
  for (let i = 0; i < n; i++) {
    const x = rnd(i * 7 + seed) * W, sp = 300 + rnd(i * 3 + seed) * 400;
    const y = ((rnd(i * 11 + seed) * H + t * sp) % (H + 200)) - 100;
    ctx.save(); ctx.translate(x + Math.sin(t * 3 + i) * 30, y); ctx.rotate(t * 5 + i);
    ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(-14, -7, 28, 14); ctx.restore();
  }
}
// bolha de fala
function bubble(ctx, text, x, y, w, h, tailX, tailY, size = 80, fill = '#fff') {
  ctx.beginPath();
  rr(ctx, x - w / 2, y - h / 2, w, h, 50);
  fillStroke(ctx, fill, 14);
  ctx.beginPath(); ctx.moveTo(x - 50, y + h / 2 - 8); ctx.lineTo(tailX, tailY); ctx.lineTo(x + 30, y + h / 2 - 8);
  ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = fill; ctx.fillRect(x - 46, y + h / 2 - 22, 72, 16);
  ctx.font = `${size}px Luckiest`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK;
  ctx.fillText(text, x, y + 6);
}
// selo
function seal(ctx, text, x, y, s, color = '#ffd400', rot = -0.08, size = 130, txtColor = INK) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.font = `${size}px Luckiest`;
  const w = ctx.measureText(text).width + 90, h = size * 1.35;
  ctx.fillStyle = INK; rr(ctx, -w / 2 + 14, -h / 2 + 16, w, h, 30); ctx.fill();
  rr(ctx, -w / 2, -h / 2, w, h, 30); fillStroke(ctx, color, 16);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = txtColor; ctx.fillText(text, 0, size * 0.06);
  ctx.restore();
}
