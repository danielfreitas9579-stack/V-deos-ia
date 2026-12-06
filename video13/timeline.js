// Vídeo 13: "E SE TODAS AS PESSOAS DO MUNDO SUMISSEM?" — palitinhos com cenário
const DURS = (window.TIMING && TIMING.durs) || [];
const EV = {};
const ME = { cap: '#ff6b35' };
const me = (o = {}) => Object.assign({}, ME, o);
const P = (lt, i, a = 0, b = 1) => clamp((lt / (DURS[i] || 3) - a) / (b - a), 0, 1);
const shout = (amp = 1) => () => amp;

// ---------- extras
function emptyStreet(c, t, kind, lightsOff, decay = 0) {
  sky(c, kind, t);
  const shades = kind === 'night' ? ['#1b2246', '#232c58', '#2c3668'] : ['#9fb8cc', '#7f9ab3', '#5f7c99'];
  for (let layer = 0; layer < 3; layer++) for (let i = 0; i < 8; i++) {
    const w = 140 + rnd(i * 3 + layer) * 120, h0 = 300 + rnd(i * 7 + layer * 5) * (500 - layer * 120), x = i * 150 - 60 + layer * 50;
    const fall = decay > 0.7 && rnd(i + layer * 9) > 0.5 ? (decay - 0.7) / 0.3 : 0, h = h0 * (1 - fall * 0.6);
    c.save(); c.translate(x + w / 2, GY); c.rotate(fall * (rnd(i) > 0.5 ? 0.25 : -0.25)); c.fillStyle = decay > 0.3 ? `rgb(${120 - layer * 15},${125 - layer * 15},${120 - layer * 15})` : shades[layer]; c.fillRect(-w / 2, -h, w, h);
    for (let wy = -h + 30; wy < -40; wy += 60) for (let wx = -w / 2 + 20; wx < w / 2 - 30; wx += 46) { c.fillStyle = kind === 'night' ? (!lightsOff && rnd(wx * wy + i) > 0.5 ? '#ffd86b' : '#1a2040') : decay > 0.3 ? '#2a2f2a' : 'rgba(255,255,255,0.35)'; c.fillRect(wx, wy, 22, 30); }
    if (decay > 0.3) for (let k = 0; k < 4; k++) circle(c, -w / 2 + rnd(i * 5 + k) * w, -h * rnd(k * 3 + i), 28 + 30 * decay, '#3f8f4a', 4);
    c.restore();
  }
  ground(c, '#4c4c55'); c.fillStyle = '#fff'; for (let x = -100; x < W + 100; x += 160) c.fillRect(x, GY + 120, 80, 14);
  c.fillStyle = '#b9b2a6'; c.fillRect(-100, GY - 10, W + 200, 40);
  if (decay > 0.05) { // rachaduras + mato
    c.strokeStyle = '#2a2a30'; c.lineWidth = 6; for (let i = 0; i < 6; i++) { const x = 80 + i * 180; c.beginPath(); c.moveTo(x, GY + 40); c.lineTo(x + 30, GY + 120); c.lineTo(x - 10, GY + 200); c.lineTo(x + 40, GY + 300); c.stroke(); }
    for (let i = 0; i < Math.floor(40 * Math.min(1, decay * 2)); i++) { const x = rnd(i * 7) * W, y = GY + 30 + rnd(i * 3) * 400; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 12, y - 40 - decay * 30); c.moveTo(x, y); c.lineTo(x + 12, y - 44 - decay * 30); c.moveTo(x, y); c.lineTo(x, y - 52 - decay * 40); c.lineWidth = 7; c.strokeStyle = '#4fa84a'; c.stroke(); }
  }
}
function mall(c, t) {
  c.fillStyle = '#f4efe6'; c.fillRect(-100, -100, W + 200, GY + 100); ground(c, '#e6dccd');
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = 40 + i * 260, y = 260 + j * 520; rr(c, x, y, 220, 380, 10); fillStroke(c, ['#ff5a8a', '#1e6bff', '#16b84e', '#ffb000'][(i + j) % 4], 10); rr(c, x + 20, y + 80, 180, 280, 6); c.fillStyle = '#d9f2ff'; c.fill(); c.font = '34px Luckiest'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(['GAMES', 'TÊNIS', 'TECH', 'DOCES'][(i + j) % 4], x + 110, y + 50); }
  c.fillStyle = 'rgba(0,0,0,0.06)'; for (let x = 0; x < W; x += 120) c.fillRect(x, GY, 4, 600);
}
function arcade(c, x, s, t) { c.save(); c.translate(x, GY); c.scale(s, s); rr(c, -140, -560, 280, 560, 20); fillStroke(c, '#8a3ffc', 12); rr(c, -110, -500, 220, 180, 10); c.fillStyle = '#071430'; c.fill(); for (let i = 0; i < 5; i++) { c.fillStyle = ['#ff3ea5', '#3dff6e', '#ffd400', '#4dcfff', '#fff'][i]; c.fillRect(-90 + ((t * 120 + i * 50) % 180), -480 + i * 30, 20, 20); } rr(c, -120, -300, 240, 80, 10); fillStroke(c, '#222', 8); circle(c, -60, -260, 22, '#e0262b', 6); circle(c, 40, -260, 18, '#ffd400', 6); c.restore(); }
function iceCream(c, x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-50, 0); c.lineTo(50, 0); c.lineTo(0, 160); c.closePath(); fillStroke(c, '#e0a65a', 8); circle(c, 0, -30, 55, '#ff9fc4', 8); circle(c, -20, -90, 48, '#fff3d6', 8); circle(c, 20, -140, 42, '#8a5a36', 8); c.restore(); }
function powerPlant(c, t, off) { sky(c, off ? 'storm' : 'day', t); ground(c, '#7c8a6a');
  [260, 560].forEach((x, i) => { c.save(); c.translate(x, GY); c.beginPath(); c.moveTo(-130, 0); c.quadraticCurveTo(-80, -300, -110, -560); c.lineTo(110, -560); c.quadraticCurveTo(80, -300, 130, 0); c.closePath(); fillStroke(c, '#c9c2b6', 12); if (!off) for (let k = 0; k < 5; k++) { const ph = (t * 0.4 + k / 5 + i * 0.3) % 1; c.globalAlpha = 1 - ph; circle(c, Math.sin(k + t) * 30, -600 - ph * 400, 60 + ph * 80, '#eee', 1); } c.globalAlpha = 1; c.restore(); });
  rr(c, 720, GY - 300, 300, 300, 10); fillStroke(c, '#8f99a3', 12); for (let i = 0; i < 4; i++) { c.save(); c.translate(780 + i * 60, GY - 420); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 120); c.lineWidth = 8; c.strokeStyle = '#555'; c.stroke(); c.restore(); }
  c.font = '90px Luckiest'; c.textAlign = 'center'; c.fillStyle = off ? '#e0262b' : '#16b84e'; c.fillText(off ? 'OFF' : 'ON', 870, GY - 120); }
function dog(c, x, y, s, t, i = 0) { c.save(); c.translate(x, y); c.scale(s, s); const a = Math.sin(t * 12 + i); c.lineCap = 'round'; c.strokeStyle = SK; c.lineWidth = 12;
  rr(c, -90, -150, 180, 70, 30); c.fillStyle = ['#c98a4b', '#7a5233', '#e8d2a8'][i % 3]; c.fill(); c.stroke();
  [[-70, a], [-40, -a], [50, a], [80, -a]].forEach(([lx, k]) => { c.beginPath(); c.moveTo(lx, -90); c.lineTo(lx + k * 20, 0); c.stroke(); });
  circle(c, 110, -180, 45, ['#c98a4b', '#7a5233', '#e8d2a8'][i % 3], 10); c.fillStyle = SK; c.beginPath(); c.arc(125, -190, 6, 0, 7); c.fill(); c.beginPath(); c.ellipse(85, -215, 14, 26, -0.4, 0, 7); c.fill(); c.beginPath(); c.moveTo(-90, -130); c.lineTo(-140, -170 + a * 10); c.stroke(); c.restore(); }
function cow(c, x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.strokeStyle = SK; c.lineWidth = 12; rr(c, -160, -260, 320, 150, 50); c.fillStyle = '#fff'; c.fill(); c.stroke(); [[-100, -230], [40, -180], [90, -240]].forEach(([a, b]) => { c.fillStyle = SK; c.beginPath(); c.ellipse(a, b, 30, 22, 0, 0, 7); c.fill(); });
  [-120, -60, 70, 130].forEach(lx => { c.beginPath(); c.moveTo(lx, -120); c.lineTo(lx, 0); c.stroke(); }); rr(c, 140, -330, 120, 110, 40); c.fillStyle = '#fff'; c.fill(); c.stroke(); rr(c, 180, -270, 90, 50, 20); c.fillStyle = '#ffb3c6'; c.fill(); c.stroke(); c.fillStyle = SK; c.beginPath(); c.arc(175, -300, 7, 0, 7); c.fill(); c.restore(); }
function volleyball(c, x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); circle(c, 0, 0, 90, '#fff', 10); c.beginPath(); c.arc(0, 0, 90, -0.5, 1.2); c.moveTo(-90, 10); c.quadraticCurveTo(0, -40, 60, -70); c.lineWidth = 6; c.strokeStyle = '#bbb'; c.stroke();
  c.strokeStyle = '#c0392b'; c.lineWidth = 8; c.beginPath(); c.moveTo(-60, -50); c.lineTo(-30, 40); c.lineTo(30, 40); c.lineTo(60, -50); c.stroke(); c.fillStyle = '#c0392b'; [-28, 28].forEach(dx => { c.beginPath(); c.arc(dx, -20, 9, 0, 7); c.fill(); }); c.restore(); }
function alarmClock(c, x, y, s, t) { c.save(); c.translate(x + Math.sin(t * 60) * 8, y); c.scale(s, s); [-1, 1].forEach(k => circle(c, k * 110, -170, 50, '#ffd400', 10)); circle(c, 0, 0, 170, '#e0262b', 14); circle(c, 0, 0, 130, '#fff', 8); c.save(); c.rotate(-0.6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -90); c.lineWidth = 12; c.strokeStyle = INK; c.stroke(); c.restore(); c.beginPath(); c.moveTo(0, 0); c.lineTo(60, 20); c.lineWidth = 12; c.stroke(); c.restore(); }

const SCENES = [
  // 0 gancho
  { draw: (c, lt, t) => { emptyStreet(c, t, 'day', false); stick(c, 540, GY + 80, 1.6, 'shocked', t, me({ expr: 'shocked' })); },
    over: (c, lt) => seal(c, 'E SE...?', 540, 230, pop(lt - 0.05), '#ffd400', -0.08, 150),
    cap: [['Todas as pessoas sumissem...', 0], ['MENOS VOCÊ?', 1]] },
  // 1 silêncio
  { draw: (c, lt, t) => { emptyStreet(c, t, 'day', false); const x = lerp(-80, 540, easeOut(P(lt, 1, 0, 0.8))); stick(c, x, GY + 80, 1.4, P(lt, 1) < 0.8 ? 'walk' : 'stand', t, me({ expr: 'sad' })); },
    over: (c, lt) => seal(c, 'SILÊNCIO', 540, 250, pop(lt - 1.0), '#fff', -0.05, 120, '#111'),
    cap: [['A cidade tá em', 0], ['SILÊNCIO TOTAL.', 1]] },
  // 2 ninguém
  { draw: (c, lt, t) => { emptyStreet(c, t, 'day', false); car(c, 300, GY + 160, 1.0, '#1e6bff', t, 0); car(c, 820, GY + 160, 1.0, '#e0262b', t, 0); stick(c, 560, GY + 80, 1.3, 'point', t, me({ expr: 'shocked' })); },
    over: (c, lt) => seal(c, 'NINGUÉM', 540, 250, pop(lt - 1.6), '#e0262b', -0.05, 140, '#fff'),
    cap: [['Nenhum carro. Nenhuma buzina.', 0], ['NINGUÉM.', 1, 1.6]] },
  // 3 shopping
  { draw: (c, lt, t) => { mall(c, t); stick(c, 540, GY + 80, 1.6, 'cheer', t, me({ expr: 'happy' })); },
    over: (c, lt) => seal(c, 'SHOPPING SÓ SEU', 540, 160, pop(lt - 0.8), '#ffd400', -0.05, 100),
    cap: [['Um shopping inteiro', 0], ['SÓ PRA VOCÊ!', 1]] },
  // 4 videogame e sorvete
  { draw: (c, lt, t) => { mall(c, t); arcade(c, 260, 1.1, t); stick(c, 640, GY + 80, 1.4, 'dance', t, me({ expr: 'happy', hand: (cx) => iceCream(cx, 0, -30, 0.5, t) })); confetti(c, t, 30, 2); },
    over: (c, lt) => seal(c, 'TUDO DE GRAÇA', 540, 160, pop(lt - 0.6), '#16b84e', -0.05, 100, '#fff'),
    cap: [['A cidade vira o', 0], ['SEU PARQUE.', 1]] },
  // 5 energia acaba
  { draw: (c, lt, t) => { const off = P(lt, 5) > 0.55; powerPlant(c, t, off); stick(c, 160, GY + 80, 1.1, off ? 'shocked' : 'stand', t, me({ expr: off ? 'shocked' : 'happy' })); if (off && P(lt, 5) < 0.62) { c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(0, 0, W, H); } },
    over: (c, lt) => seal(c, '1 A 2 DIAS', 540, 250, pop(lt - 0.8), '#fff', -0.05, 120, '#e0262b'),
    cap: [['Em um ou dois dias...', 0], ['A ENERGIA ACABA.', 1]] },
  // 6 internet cai
  { draw: (c, lt, t) => { emptyStreet(c, t, 'night', true); stick(c, 540, GY + 80, 1.6, 'hold', t, me({ expr: 'sad', hand: (cx) => phoneIcon(cx, 0, -40, 0.8) })); },
    over: (c, lt) => { seal(c, 'SEM INTERNET', 540, 250, pop(lt - 0.3), '#e0262b', -0.05, 110, '#fff'); },
    cap: [['O celular vira um', 0], ['PESO DE PAPEL.', 1]] },
  // 7 rehook
  { shake: shout(0.6), draw: (c, lt, t) => { emptyStreet(c, t, 'storm', true); c.fillStyle = Math.floor(lt * 6) % 2 ? 'rgba(200,0,0,0.25)' : 'rgba(0,0,0,0)'; c.fillRect(0, 0, W, H); stick(c, 540, GY + 80, 1.6, 'shocked', t, me({ expr: 'shocked' })); },
    over: (c, lt) => { const s = pop(lt - 0.05); c.save(); c.translate(540, 360); c.scale(s, s); outlined(c, 'MAS O PIOR...', 0, 0, 150, '#fff', INK, 34); c.restore(); }, cap: [] },
  // 8
  { shake: shout(0.8), draw: (c, lt, t) => { emptyStreet(c, t, 'storm', true, 0.1); c.fillStyle = Math.floor(lt * 6) % 2 ? 'rgba(0,0,0,0)' : 'rgba(200,0,0,0.25)'; c.fillRect(0, 0, W, H); stick(c, 540, GY + 80, 1.6, 'shocked', t, me({ expr: 'sweat' })); },
    over: (c, lt) => { const s = pop(lt - 0.05); c.save(); c.translate(540, 330); c.scale(s, s); outlined(c, 'AINDA ESTAVA', 0, -90, 120, '#fff', INK, 30); outlined(c, 'POR VIR...', 0, 60, 150, '#ffd400', INK, 34); c.restore(); }, cap: [] },
  // 9 bichos
  { draw: (c, lt, t) => { emptyStreet(c, t, 'day', true, 0.1); cow(c, 600, GY + 60, 0.85, t); for (let i = 0; i < 3; i++) dog(c, ((t * 260 + i * 220) % 1500) - 200, GY + 20 + i * 25, 0.8, t, i); stick(c, 160, GY + 60, 1.1, 'shocked', t, me({ expr: 'shocked' })); },
    over: (c, lt) => seal(c, 'OS BICHOS MANDAM', 540, 250, pop(lt - 0.6), '#16b84e', -0.05, 100, '#fff'),
    cap: [['Cachorros em bando e', 0], ['VACAS NA AVENIDA.', 1]] },
  // 10 1 ano: mato no asfalto
  { draw: (c, lt, t) => { emptyStreet(c, t, 'day', true, 0.25 * easeOut(P(lt, 10))); stick(c, 540, GY + 80, 1.3, 'stand', t, me({ expr: 'sad' })); },
    over: (c, lt) => timerBox(c, '1 ANO', 540, 260, pop(lt - 0.2), '#3dff6e'),
    cap: [['O mato começa a', 0], ['RACHAR O ASFALTO.', 1]] },
  // 11 20 anos: árvores nos prédios
  { draw: (c, lt, t) => { emptyStreet(c, t, 'day', true, 0.35 + 0.25 * easeOut(P(lt, 11))); tree(c, 140, 1.3); tree(c, 960, 1.4); stick(c, 540, GY + 80, 1.3, 'stand', t, me({ expr: 'shocked' })); },
    over: (c, lt) => timerBox(c, '20 ANOS', 540, 260, pop(lt - 0.2), '#3dff6e'),
    cap: [['Árvores crescendo', 0], ['DENTRO DOS PRÉDIOS.', 1]] },
  // 12 100 anos: prédios caem
  { shake: lt => (lt > 1.4 && lt < 2.4) ? 1.2 : 0,
    draw: (c, lt, t) => { emptyStreet(c, t, 'sunset', true, 0.6 + 0.4 * easeOut(P(lt, 12, 0.3, 0.9))); tree(c, 120, 1.5); tree(c, 990, 1.5); stick(c, 540, GY + 80, 1.3, 'shocked', t, me({ expr: 'shocked' })); },
    over: (c, lt) => timerBox(c, '100 ANOS', 540, 260, pop(lt - 0.2), '#3dff6e'),
    cap: [['Os prédios', 0], ['COMEÇAM A CAIR.', 1]] },
  // 13 bola de vôlei
  { draw: (c, lt, t) => { sky(c, 'sunset', t); ground(c, '#d9c08a'); tree(c, 160, 1.3); stick(c, 420, GY + 80, 1.5, 'sit', t, me({ expr: 'happy' })); volleyball(c, 760, GY - 90, 1.0, t); const s = pop(lt - 1.4); if (s) { c.save(); c.translate(760, GY - 340); c.scale(s, s); bubble(c, 'OI!', 0, 0, 220, 120, -40, 110, 70); c.restore(); } },
    over: (c, lt) => seal(c, 'MELHOR AMIGO', 540, 250, pop(lt - 0.6), '#fff', -0.05, 110, '#c0392b'),
    cap: [['Fazendo amizade com uma', 0], ['BOLA DE VÔLEI.', 1]] },
  // 14 um barulho
  { draw: (c, lt, t) => { emptyStreet(c, t, 'night', true, 0.9); stick(c, 540, GY + 80, 1.5, 'shocked', t, me({ expr: 'shocked' })); const s = pop(lt - 1.2); if (s) { c.save(); c.translate(820, 600); c.scale(s, s); outlined(c, 'TRIIIM?', 0, 0, 110, '#ffd400', INK, 24); c.restore(); } },
    over: (c, lt) => {}, cap: [['Você escuta', 0], ['UM BARULHO.', 1]] },
  // 15 era o despertador
  { shake: lt => lt < 0.8 ? 1.0 : 0,
    draw: (c, lt, t) => { c.fillStyle = '#d9e6f2'; c.fillRect(-100, -100, W + 200, GY + 100); ground(c, '#a8774a'); windowFrame(c, 640, 240, 340, 300, 'day', t); bed(c, 480, 1.0); lying(c, 720, GY - 230, 1.0, t, me({ expr: lt < 1.0 ? 'sleep' : 'shocked' })); alarmClock(c, 860, GY - 300, 0.7, lt < 1.6 ? t : 0); if (lt > 2.4) { for (let i = 0; i < 4; i++) stick(c, ((t * 300 + i * 270) % 1400) - 200, GY + 120, 0.6, 'walk', t, { seed: i, expr: 'happy' }); } },
    over: (c, lt) => { seal(c, 'ERA UM SONHO!', 540, 250, pop(lt - 1.2), '#ffd400', -0.05, 110); seal(c, 'ATRASADO!', 540, 420, pop(lt - 2.8), '#e0262b', 0.05, 110, '#fff'); },
    cap: [['Era o despertador... e você tá', 0], ['ATRASADO PRA ESCOLA!', 1, 2.8]] },
  // 16 CTA
  { draw: (c, lt, t) => { emptyStreet(c, t, 'sunset', true, 0.4); stick(c, 540, GY + 80, 1.6, 'point', t, me({ expr: 'happy' })); volleyball(c, 860, GY - 90, 0.7, t); },
    over: (c, lt, d, t) => { const p1 = 1 + 0.07 * Math.sin(t * 9), p2 = 1 + 0.07 * Math.sin(t * 9 + Math.PI);
      buttonX(c, 'CURTIR TUDO', 285, 760, pop(lt - 0.2) * p1, '#ff6b35'); buttonX(c, 'ACHAR ALGUÉM', 795, 760, pop(lt - 0.35) * p2, '#1e6bff'); seal(c, 'E VOCÊ?', 540, 260, pop(lt - 0.05), '#ffd400', -0.05, 150); },
    cap: [['O que faria sozinho no mundo?', 0], ['COMENTA!', 1]] },
];
const SC = SCENES.slice();
if (window.TIMING) { if (TIMING.durs.length !== SC.length) throw new Error('timing ' + TIMING.durs.length + ' vs ' + SC.length); SC.forEach((s, i) => s.d = TIMING.durs[i]); }
else SC.forEach(s => s.d = 2);
