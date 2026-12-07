// Vídeo 18: "E SE SUA NAMORADA ERA UM HOMEM?" — golpe do perfil falso, estilo plano minimalista
const W = 1080, H = 1920;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, p) => a + (b - a) * p;
const easeOut = p => 1 - Math.pow(1 - p, 3);
const easeIO = p => p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
function rnd(seed) { const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); }
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
const prog = (lt, a, b) => clamp((lt - a) / (b - a), 0, 1);
const KEYS = ['l00', 'l01', 'l02', 'l03', 'l04', 'l05', 'l06', 'l07', 'l08', 'l09', 'l10', 'l11', 'l12', 'l13'];
function P(i, texts) {
  const dur = TIMING.lines[KEYS[i]], wc = texts.map(s => s.split(' ').length), tot = wc.reduce((a, b) => a + b, 0); let acc = 0;
  return texts.map((s, j) => { const st = 0.2 + dur * acc / tot; acc += wc[j]; return [st, s]; });
}

// ---------- paleta
const SKIN = '#c68a5c', HAIR = '#231c1c', HOOD = '#3f7d8c', HOOD_D = '#2f6170', PANTS = '#2a2e3d', SHOE = '#e9e4da';

// ---------- personagem (formas arredondadas, moletom)
function limb(c, x1, y1, x2, y2, bend, w, col) {
  const mx = (x1 + x2) / 2 + bend[0], my = (y1 + y2) / 2 + bend[1];
  c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(mx, my, x2, y2); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.stroke();
}
function face(c, o) {
  const look = o.look || 0; // 0 frente, 1 olhando para baixo
  const ey = -380 + look * 22;
  c.fillStyle = '#1a1414';
  if (o.eyes === 'closed') { c.lineWidth = 7; c.strokeStyle = '#1a1414'; c.lineCap = 'round'; [-30, 30].forEach(dx => { c.beginPath(); c.arc(dx, ey - 4, 14, 0.2, Math.PI - 0.2); c.stroke(); }); }
  else { [-30, 30].forEach(dx => { c.beginPath(); c.ellipse(dx, ey, 8, 11, 0, 0, 7); c.fill(); }); }
  if (o.sad) { c.lineWidth = 6; c.strokeStyle = '#1a1414'; [-1, 1].forEach(sg => { c.beginPath(); c.moveTo(sg * 18, ey - 26); c.lineTo(sg * 44, ey - 34 + 10); c.stroke(); }); }
  c.lineWidth = 6; c.strokeStyle = '#5a2e22'; c.beginPath();
  if (o.sad) c.arc(0, ey + 52, 16, Math.PI + 0.4, -0.4); else c.arc(0, ey + 30, 12, 0.3, Math.PI - 0.3);
  c.stroke();
  if (o.tear) { const q = o.tear % 1; c.fillStyle = '#9fd8ff'; [-30, 30].forEach((dx, k) => { const yy = ey + 16 + ((q + k * 0.5) % 1) * 90; c.globalAlpha = 1 - ((q + k * 0.5) % 1); c.beginPath(); c.moveTo(dx, yy - 12); c.quadraticCurveTo(dx + 9, yy + 4, dx, yy + 8); c.quadraticCurveTo(dx - 9, yy + 4, dx, yy - 12); c.fill(); }); c.globalAlpha = 1; }
}
function head(c, o) {
  c.save(); c.translate(0, -300); c.rotate(o.tilt || 0); c.translate(0, 300);
  c.fillStyle = HOOD_D; c.beginPath(); c.ellipse(0, -300, 92, 40, 0, 0, 7); c.fill(); // capuz atrás
  c.fillStyle = SKIN; c.beginPath(); c.ellipse(0, -330, 30, 30, 0, 0, 7); c.fill(); // pescoço
  c.beginPath(); c.arc(0, -385, 90, 0, 7); c.fill();
  c.fillStyle = SKIN; c.beginPath(); c.arc(-88, -380, 16, 0, 7); c.arc(88, -380, 16, 0, 7); c.fill();
  // cabelo
  c.fillStyle = HAIR; c.beginPath(); c.arc(0, -392, 94, Math.PI * 1.02, Math.PI * 1.98); c.quadraticCurveTo(60, -420, 20, -410); c.quadraticCurveTo(-30, -440, -94, -400); c.closePath(); c.fill();
  for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(-60 + k * 30, -462 + Math.abs(k - 2) * 6, 26, 0, 7); c.fill(); }
  if (o.glow) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, -330, 10, 0, -360, 170); g.addColorStop(0, `rgba(110,170,255,${0.35 * o.glow})`); g.addColorStop(1, 'rgba(60,120,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, -385, 92, 0, 7); c.fill(); c.restore(); }
  face(c, o);
  c.restore();
}
function phoneObj(c, x, y, s, rot, glow, screenCol = '#8fc4ff') {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  rr(c, -34, -58, 68, 116, 12); c.fillStyle = '#15161c'; c.fill();
  rr(c, -28, -50, 56, 100, 8); c.fillStyle = glow > 0.05 ? screenCol : '#24262f'; c.globalAlpha = glow > 0.05 ? 0.4 + 0.6 * glow : 1; c.fill(); c.globalAlpha = 1;
  if (glow > 0.05) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, 0, 5, 0, 0, 220); g.addColorStop(0, `rgba(120,180,255,${0.35 * glow})`); g.addColorStop(1, 'rgba(60,120,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 220, 0, 7); c.fill(); c.restore(); }
  c.restore();
}
function kid(c, x, y, s, o = {}) {
  const t = o.t || 0, br = Math.sin(t * 2.2) * 4;
  c.save(); c.translate(x, y); c.scale(s, s); if (o.rot) c.rotate(o.rot);
  // sombra
  if (!o.rot) { c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(0, o.pose === 'stand' ? 300 : o.pose === 'floor' ? 10 : 200, 150, 24, 0, 0, 7); c.fill(); }
  // pernas
  if (o.pose === 'stand' || o.rot) {
    [-1, 1].forEach(sg => { limb(c, sg * 36, -10, sg * 40, 280, [0, 0], 56, PANTS); c.fillStyle = SHOE; c.beginPath(); c.ellipse(sg * 46, 292, 40, 20, 0, 0, 7); c.fill(); });
  } else if (o.pose === 'sit') {
    [-1, 1].forEach(sg => { c.fillStyle = PANTS; c.beginPath(); c.ellipse(sg * 44, 30, 40, 48, 0, 0, 7); c.fill(); limb(c, sg * 46, 50, sg * 50, 175, [0, 0], 54, PANTS); c.fillStyle = SHOE; c.beginPath(); c.ellipse(sg * 56, 190, 40, 20, 0, 0, 7); c.fill(); });
  }
  c.translate(0, br * (o.pose === 'floor' ? 0.5 : 1));
  // tronco (moletom arredondado)
  c.fillStyle = HOOD; c.beginPath(); c.moveTo(-92, 10); c.quadraticCurveTo(-112, -170, -88, -270); c.quadraticCurveTo(0, -330, 88, -270); c.quadraticCurveTo(112, -170, 92, 10); c.quadraticCurveTo(0, 30, -92, 10); c.fill();
  c.strokeStyle = HOOD_D; c.lineWidth = 6; c.beginPath(); c.moveTo(-50, -60); c.quadraticCurveTo(0, -40, 50, -60); c.stroke();
  c.fillStyle = '#f0ece4'; [-14, 14].forEach(dx => { c.fillRect(dx - 3, -290, 6, 70); }); // cordinhas
  head(c, o);
  // braços
  const SH = [[-86, -258], [86, -258]], arms = o.arms || 'down';
  let hands;
  if (arms === 'phone') hands = [[-26, -170], [26, -170]];
  else if (arms === 'ear') hands = [[-104, -40], [72, -380]];
  else if (arms === 'hug') hands = [[-60, -130], [60, -130]];
  else if (arms === 'chest') hands = [[-30, -150], [30, -150]];
  else hands = [[-108, -30], [108, -30]];
  if (o.pose === 'floor') {
    // joelhos dobrados à frente
    [-1, 1].forEach(sg => { limb(c, sg * 50, 0, sg * 52, -170, [sg * 10, 0], 62, PANTS); limb(c, sg * 52, -170, sg * 64, 0, [sg * 30, 0], 58, PANTS); c.fillStyle = SHOE; c.beginPath(); c.ellipse(sg * 70, 6, 42, 20, 0, 0, 7); c.fill(); });
  }
  if (o.phone !== undefined && (arms === 'phone' || arms === 'hug' || arms === 'chest')) phoneObj(c, 0, arms === 'phone' ? -190 : arms === 'hug' ? -150 : -160, 1, arms === 'phone' ? -0.15 : 0.1, o.phone);
  SH.forEach((sh, k) => { const hd = hands[k], sg = k ? 1 : -1; limb(c, sh[0], sh[1], hd[0], hd[1], arms === 'ear' && k ? [40, 40] : [sg * 40, 20], 44, HOOD); c.fillStyle = SKIN; c.beginPath(); c.arc(hd[0], hd[1], 23, 0, 7); c.fill(); });
  if (arms === 'ear') phoneObj(c, 64, -392, 1, 0.25, o.phone || 0);
  c.restore();
}

// ---------- vó
function rockingChair(c, x, y, s, a, empty) {
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(a);
  const wood = '#6b3f26', wood2 = '#874f30';
  c.strokeStyle = wood; c.lineCap = 'round'; c.lineWidth = 22;
  c.beginPath(); c.moveTo(-230, 250); c.quadraticCurveTo(0, 330, 230, 250); c.stroke(); // balanço
  [-130, 130].forEach(dx => { c.beginPath(); c.moveTo(dx, 0); c.lineTo(dx * 1.05, 272); c.stroke(); });
  c.beginPath(); c.moveTo(-150, -420); c.lineTo(-140, 10); c.moveTo(150, -420); c.lineTo(140, 10); c.stroke();
  rr(c, -150, -440, 300, 50, 20); c.fillStyle = wood2; c.fill();
  for (let k = -2; k <= 2; k++) { c.fillStyle = wood2; c.fillRect(k * 50 - 10, -400, 20, 380); }
  rr(c, -175, -20, 350, 50, 18); c.fillStyle = wood2; c.fill();
  rr(c, -140, -60, 280, 50, 20); c.fillStyle = '#a5546a'; c.fill(); // almofada
  if (empty) { rr(c, -110, -280, 220, 150, 30); c.fillStyle = '#c9a882'; c.fill(); c.strokeStyle = '#a58660'; c.lineWidth = 5; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(-100, -260 + k * 36); c.lineTo(100, -260 + k * 36); c.stroke(); } } // manta dobrada
  c.restore();
}
function grandma(c, x, y, s, o = {}) {
  const t = o.t || 0;
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(o.rock || 0);
  // saia e pés
  c.fillStyle = '#4e3f5e'; c.beginPath(); c.moveTo(-120, -30); c.lineTo(120, -30); c.lineTo(110, 200); c.lineTo(-110, 200); c.closePath(); c.fill();
  c.fillStyle = '#3a2a22'; [-50, 50].forEach(dx => { c.beginPath(); c.ellipse(dx, 210, 44, 20, 0, 0, 7); c.fill(); });
  // casaco
  c.fillStyle = '#9b7fb6'; c.beginPath(); c.moveTo(-120, 0); c.quadraticCurveTo(-140, -200, -80, -260); c.quadraticCurveTo(0, -290, 80, -260); c.quadraticCurveTo(140, -200, 120, 0); c.closePath(); c.fill();
  c.fillStyle = '#e8dccb'; c.beginPath(); c.moveTo(-40, -262); c.lineTo(0, -150); c.lineTo(40, -262); c.closePath(); c.fill();
  c.fillStyle = '#7a5f96'; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(0, -130 + k * 45, 7, 0, 7); c.fill(); }
  // cabeça
  c.fillStyle = '#b07a52'; c.beginPath(); c.arc(0, -340, 80, 0, 7); c.fill();
  c.fillStyle = '#dcdcdc'; c.beginPath(); c.arc(0, -350, 86, Math.PI * 1.0, Math.PI * 2); c.quadraticCurveTo(40, -380, 0, -372); c.quadraticCurveTo(-40, -380, -86, -350); c.fill();
  c.beginPath(); c.arc(0, -440, 40, 0, 7); c.fill(); // coque
  c.beginPath(); c.arc(-82, -330, 22, 0, 7); c.arc(82, -330, 22, 0, 7); c.fill();
  // óculos e rosto
  c.strokeStyle = '#3a2a22'; c.lineWidth = 5; [-30, 30].forEach(dx => { c.beginPath(); c.arc(dx, -336, 22, 0, 7); c.stroke(); }); c.beginPath(); c.moveTo(-8, -336); c.lineTo(8, -336); c.stroke();
  c.fillStyle = '#1a1414'; [-30, 30].forEach(dx => { if (o.sad) { c.fillRect(dx - 9, -334, 18, 5); } else { c.beginPath(); c.arc(dx, -334, 6, 0, 7); c.fill(); } });
  c.strokeStyle = '#6b3a28'; c.lineWidth = 5; c.beginPath(); if (o.sad) c.arc(0, -282, 14, Math.PI + 0.5, -0.5); else c.arc(0, -300, 16, 0.3, Math.PI - 0.3); c.stroke();
  c.fillStyle = 'rgba(230,120,120,0.35)'; [-50, 50].forEach(dx => { c.beginPath(); c.arc(dx, -305, 14, 0, 7); c.fill(); });
  // braços e celular
  const hands = o.arms === 'mouth' ? [[-24, -270], [24, -270]] : [[-40, -60], [40, -60]];
  [[-88, -230], [88, -230]].forEach((sh, k) => { limb(c, sh[0], sh[1], hands[k][0], hands[k][1], [(k ? 1 : -1) * 50, 40], 40, '#9b7fb6'); });
  phoneObj(c, 0, hands[0][1] - 10, 0.9, o.arms === 'mouth' ? 0 : 0.5, o.phone || 0);
  hands.forEach(h => { c.fillStyle = '#b07a52'; c.beginPath(); c.arc(h[0], h[1], 20, 0, 7); c.fill(); });
  c.restore();
}

// ---------- cenários
function warmRoom(c, t) {
  const g = c.createLinearGradient(0, 0, 0, 1500); g.addColorStop(0, '#e48a73'); g.addColorStop(0.35, '#b98082'); g.addColorStop(1, '#8a7486'); c.fillStyle = g; c.fillRect(-200, -200, W + 400, 1700);
  c.fillStyle = '#5d6577'; c.fillRect(-200, 1500, W + 400, 700);
  c.fillStyle = 'rgba(255,230,200,0.25)'; c.beginPath(); c.moveTo(140, 700); c.lineTo(420, 700); c.lineTo(390, 1060); c.lineTo(170, 1060); c.closePath(); c.fill();
  c.fillStyle = '#f2c99a'; c.beginPath(); c.arc(820, 820, 70, 0, 7); c.fill();
}
function scale(c, x, y, ang, leftObj, rightObj, t) {
  c.fillStyle = '#3b3f4c'; rr(c, x - 120, y + 520, 240, 40, 16); c.fill(); c.fillRect(x - 14, y, 28, 530);
  c.save(); c.translate(x, y); c.rotate(ang);
  rr(c, -330, -14, 660, 28, 14); c.fillStyle = '#4a4f5e'; c.fill(); c.beginPath(); c.arc(0, 0, 26, 0, 7); c.fillStyle = '#d8b25a'; c.fill();
  c.restore();
  [-1, 1].forEach(sg => {
    const ex = x + Math.cos(ang) * 310 * sg, ey = y + Math.sin(ang) * 310 * sg;
    c.strokeStyle = '#4a4f5e'; c.lineWidth = 5; c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex - 110, ey + 230); c.moveTo(ex, ey); c.lineTo(ex + 110, ey + 230); c.stroke();
    c.fillStyle = '#d8d3c8'; c.beginPath(); c.ellipse(ex, ey + 236, 135, 22, 0, 0, 7); c.fill();
    const obj = sg < 0 ? leftObj : rightObj; if (obj) obj(c, ex, ey + 220);
  });
}
function backpack(c, x, y) {
  c.save(); c.translate(x, y);
  rr(c, -95, -190, 190, 190, 40); c.fillStyle = '#c0513f'; c.fill(); rr(c, -70, -100, 140, 80, 20); c.fillStyle = '#a3402f'; c.fill();
  c.strokeStyle = '#7a2e22'; c.lineWidth = 12; c.beginPath(); c.arc(0, -190, 50, Math.PI, 0); c.stroke();
  ['#2f6fb0', '#e0b13c', '#3f9a5c'].forEach((col, k) => { c.fillStyle = col; c.fillRect(-60 + k * 40, -230, 34, 50); });
  c.restore();
}
function nightRoom(c, t, rain = 0, lamp = 0) {
  c.fillStyle = '#1b2238'; c.fillRect(-200, -200, W + 400, 1700); c.fillStyle = '#121729'; c.fillRect(-200, 1500, W + 400, 700);
  // janela
  rr(c, 600, 640, 360, 440, 14); c.fillStyle = '#0c1226'; c.fill();
  c.fillStyle = '#e8e6d8'; c.beginPath(); c.arc(860, 740, 44, 0, 7); c.fill(); c.fillStyle = '#0c1226'; c.beginPath(); c.arc(880, 728, 40, 0, 7); c.fill();
  if (rain) { c.strokeStyle = `rgba(160,190,255,${0.45 * rain})`; c.lineWidth = 3; for (let i = 0; i < 40; i++) { const xx = 610 + rnd(i) * 340, yy = 640 + ((rnd(i * 3) * 440 + t * 700) % 440); c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx - 6, yy + 34); c.stroke(); } }
  c.strokeStyle = '#2c3552'; c.lineWidth = 16; c.strokeRect(600, 640, 360, 440); c.beginPath(); c.moveTo(780, 640); c.lineTo(780, 1080); c.moveTo(600, 860); c.lineTo(960, 860); c.stroke();
  // quadro na parede
  rr(c, 150, 720, 200, 160, 10); c.fillStyle = '#2c3552'; c.fill(); rr(c, 168, 738, 164, 124, 6); c.fillStyle = '#3a4466'; c.fill();
}
function bed(c, x, y) { rr(c, x - 420, y - 60, 840, 200, 30); c.fillStyle = '#2b3554'; c.fill(); rr(c, x - 420, y - 100, 840, 90, 40); c.fillStyle = '#5b6b9a'; c.fill(); rr(c, x - 400, y - 140, 200, 70, 30); c.fillStyle = '#d9dbe6'; c.fill(); rr(c, x - 450, y - 300, 50, 460, 20); c.fillStyle = '#222a44'; c.fill(); }
function vovoRoom(c, t, warm = 1) {
  const g = c.createLinearGradient(0, 0, 0, 1500); g.addColorStop(0, warm ? '#7a4f3a' : '#4a4a52'); g.addColorStop(1, warm ? '#5a3a2c' : '#38383f'); c.fillStyle = g; c.fillRect(-200, -200, W + 400, 1700);
  c.fillStyle = warm ? 'rgba(255,220,180,0.06)' : 'rgba(255,255,255,0.03)'; for (let k = 0; k < 12; k++) c.fillRect(k * 100, -200, 46, 1700);
  c.fillStyle = warm ? '#3e2a22' : '#2a2a30'; c.fillRect(-200, 1500, W + 400, 700);
  // janela de fim de tarde
  rr(c, 90, 660, 330, 420, 12); const wg = c.createLinearGradient(0, 660, 0, 1080); wg.addColorStop(0, warm ? '#f7b267' : '#8a8f9c'); wg.addColorStop(1, warm ? '#f4845f' : '#6d717c'); c.fillStyle = wg; c.fill();
  c.strokeStyle = warm ? '#4a2f24' : '#2e2e34'; c.lineWidth = 16; c.strokeRect(90, 660, 330, 420); c.beginPath(); c.moveTo(255, 660); c.lineTo(255, 1080); c.stroke();
  // retrato na parede
  rr(c, 700, 690, 190, 230, 10); c.fillStyle = '#c7a26a'; c.fill(); rr(c, 716, 706, 158, 198, 6); c.fillStyle = warm ? '#e8d7c0' : '#b9b9b9'; c.fill();
  c.fillStyle = warm ? '#3f7d8c' : '#666'; c.beginPath(); c.arc(795, 860, 60, Math.PI, 0); c.fill(); c.fillStyle = warm ? '#c68a5c' : '#888'; c.beginPath(); c.arc(795, 776, 38, 0, 7); c.fill(); c.fillStyle = HAIR; c.beginPath(); c.arc(795, 768, 40, Math.PI, 0); c.fill();
  // abajur
  c.fillStyle = '#3a2a22'; c.fillRect(905, 1100, 16, 300); c.beginPath(); c.moveTo(850, 1100); c.lineTo(976, 1100); c.lineTo(946, 1010); c.lineTo(880, 1010); c.closePath(); c.fillStyle = warm ? '#f1d49b' : '#9a9a9a'; c.fill();
  if (warm) { c.save(); c.globalCompositeOperation = 'lighter'; const lg = c.createRadialGradient(913, 1080, 10, 913, 1080, 420); lg.addColorStop(0, 'rgba(255,200,120,0.35)'); lg.addColorStop(1, 'rgba(255,160,80,0)'); c.fillStyle = lg; c.beginPath(); c.arc(913, 1080, 420, 0, 7); c.fill(); c.restore(); }
  c.fillStyle = '#4a3226'; rr(c, 840, 1390, 150, 30, 10); c.fill();
}
function heartShape(c, x, y, s, col) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, 12); c.bezierCurveTo(-26, -6, -14, -24, 0, -12); c.bezierCurveTo(14, -24, 26, -6, 0, 12); c.fillStyle = col; c.fill(); c.restore(); }
function audioBubble(c, x, y, w, prog_, t, opts = {}) {
  const h = 120; c.save(); c.globalAlpha = opts.alpha === undefined ? 1 : opts.alpha;
  rr(c, x, y, w, h, 30); c.fillStyle = opts.me ? '#1f5c4a' : '#262d3a'; c.fill();
  c.fillStyle = '#e9edf2'; c.beginPath(); c.moveTo(x + 50, y + 38); c.lineTo(x + 86, y + 60); c.lineTo(x + 50, y + 82); c.closePath(); c.fill();
  const n = 26, bx = x + 120, bw = (w - 220) / n;
  for (let i = 0; i < n; i++) { const v = 0.25 + 0.75 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.45)); const bh = 12 + 56 * v; c.fillStyle = i / n < prog_ ? '#7fd1ff' : '#8b93a3'; rr(c, bx + i * bw, y + 60 - bh / 2, bw * 0.6, bh, 3); c.fill(); }
  c.font = '30px Inter'; c.fillStyle = '#cfd5de'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText(opts.time || '0:12', x + w - 26, y + 92);
  c.restore();
}
function phoneBig(c, x, y, w, h, screen) {
  rr(c, x - 24, y - 24, w + 48, h + 48, 70); c.fillStyle = '#0f1015'; c.fill();
  c.save(); rr(c, x, y, w, h, 50); c.clip(); screen(c, x, y, w, h); c.restore();
  rr(c, x + w / 2 - 70, y + 16, 140, 34, 17); c.fillStyle = '#0f1015'; c.fill();
}
function chatHeader(c, x, y, w, name) {
  c.fillStyle = '#1b222c'; c.fillRect(x, y, w, 190);
  c.fillStyle = '#9b7fb6'; c.beginPath(); c.arc(x + 110, y + 120, 46, 0, 7); c.fill(); c.fillStyle = '#dcdcdc'; c.beginPath(); c.arc(x + 110, y + 104, 30, Math.PI, 0); c.fill();
  c.font = '44px Inter'; c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(name, x + 180, y + 120);
  const nw = c.measureText(name).width; heartShape(c, x + 200 + nw, y + 120, 1.3, '#ff5a7a');
}

// ---------- peças novas (romance)
const GSKIN = '#d9a37c', GHAIR = '#4a2a1e';
function girl(c, x, y, s, o = {}) {
  const t = o.t || 0, top = o.top || '#e8665a', hair = o.hair || GHAIR, skin = o.skin || GSKIN, jump = o.laugh ? Math.abs(Math.sin(t * 6)) * 10 : 0;
  c.save(); c.translate(x, y - jump); c.scale(s, s);
  [-1, 1].forEach(sg => { limb(c, sg * 32, -10, sg * 36, 270, [0, 0], 50, '#3b4a78'); c.fillStyle = '#f1ece4'; c.beginPath(); c.ellipse(sg * 42, 282, 36, 18, 0, 0, 7); c.fill(); });
  c.fillStyle = hair; c.beginPath(); c.ellipse(0, -330, 112, 170, 0, 0, 7); c.fill(); // cabelo atrás
  c.fillStyle = top; c.beginPath(); c.moveTo(-84, 10); c.quadraticCurveTo(-100, -170, -80, -262); c.quadraticCurveTo(0, -310, 80, -262); c.quadraticCurveTo(100, -170, 84, 10); c.quadraticCurveTo(0, 26, -84, 10); c.fill();
  c.fillStyle = skin; c.beginPath(); c.ellipse(0, -318, 26, 30, 0, 0, 7); c.fill(); c.beginPath(); c.arc(0, -378, 84, 0, 7); c.fill();
  c.fillStyle = hair; c.beginPath(); c.arc(0, -392, 90, Math.PI * 1.05, Math.PI * 1.95); c.quadraticCurveTo(40, -430, 0, -420); c.quadraticCurveTo(-50, -440, -88, -380); c.closePath(); c.fill();
  c.fillStyle = '#1a1414'; c.strokeStyle = '#1a1414'; c.lineWidth = 6; c.lineCap = 'round';
  if (o.laugh) { [-28, 28].forEach(dx => { c.beginPath(); c.arc(dx, -378, 12, Math.PI + 0.3, -0.3); c.stroke(); }); c.fillStyle = '#7a2230'; c.beginPath(); c.arc(0, -340, 22, 0, Math.PI); c.fill(); }
  else { [-28, 28].forEach(dx => { c.beginPath(); c.arc(dx, -376, 7, 0, 7); c.fill(); }); c.beginPath(); c.moveTo(-14, -334); c.lineTo(14, -334); c.stroke(); }
  c.fillStyle = 'rgba(230,110,110,0.35)'; [-46, 46].forEach(dx => { c.beginPath(); c.arc(dx, -350, 13, 0, 7); c.fill(); });
  const hands = o.laugh ? [[-120, -330 + Math.sin(t * 6) * 10], [120, -330 - Math.sin(t * 6) * 10]] : [[-100, -30], [100, -30]];
  [[-80, -250], [80, -250]].forEach((sh, k) => { limb(c, sh[0], sh[1], hands[k][0], hands[k][1], [(k ? 1 : -1) * 30, 0], 38, top); c.fillStyle = skin; c.beginPath(); c.arc(hands[k][0], hands[k][1], 20, 0, 7); c.fill(); });
  c.restore();
}
function gAvatar(c, x, y, r) { c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); c.fillStyle = '#f2b5a0'; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.fillStyle = GHAIR; c.beginPath(); c.ellipse(x, y + r * 0.2, r * 0.8, r * 1.1, 0, 0, 7); c.fill(); c.fillStyle = GSKIN; c.beginPath(); c.arc(x, y + r * 0.05, r * 0.5, 0, 7); c.fill(); c.fillStyle = '#e8665a'; c.beginPath(); c.arc(x, y + r * 1.3, r * 0.8, 0, 7); c.fill(); c.restore(); }
function wrapT(c, text, maxW) { const out = [], ws = text.split(' '); let cur = ''; ws.forEach(w => { const tt = cur ? cur + ' ' + w : w; if (c.measureText(tt).width > maxW && cur) { out.push(cur); cur = w; } else cur = tt; }); if (cur) out.push(cur); return out; }
function bubble(c, text, x, y, maxW, me, a = 1, glow = 0) {
  c.save(); c.globalAlpha = a; c.font = '38px Inter'; const ls = wrapT(c, text, maxW - 56); const w = Math.max(...ls.map(l => c.measureText(l).width)) + 56, h = ls.length * 50 + 34;
  const bx = me ? x - w : x;
  if (glow) { c.shadowColor = `rgba(255,90,120,${glow})`; c.shadowBlur = 40; }
  rr(c, bx, y, w, h, 28); c.fillStyle = me ? '#2f6f5c' : '#2b3240'; c.fill(); c.shadowBlur = 0;
  c.fillStyle = '#f2f4f7'; c.textAlign = 'left'; c.textBaseline = 'top'; ls.forEach((l, i) => c.fillText(l, bx + 28, y + 18 + i * 50));
  c.restore(); return h;
}
function chat(c, lt, t, draw, sub = 'online') {
  c.fillStyle = '#0d1018'; c.fillRect(-100, -100, W + 200, H + 200);
  phoneBig(c, 150, 620, 780, 1180, (c, x, y, w, h) => {
    c.fillStyle = '#0f141c'; c.fillRect(x, y, w, h);
    c.fillStyle = '#1b222c'; c.fillRect(x, y, w, 180); gAvatar(c, x + 100, y + 112, 44);
    c.font = '44px Inter'; c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('Júlia', x + 170, y + 96);
    c.font = '28px Inter'; c.fillStyle = sub === 'online' ? '#5fd38a' : '#9aa3b2'; c.fillText(sub, x + 170, y + 138);
    draw(c, x, y, w, h);
  });
}
function statusLine(c, x, y, txt, blue) { c.font = '30px Inter'; c.textAlign = 'right'; c.textBaseline = 'top'; c.fillStyle = blue ? '#5ec8ff' : '#8f98a8'; c.fillText(txt, x, y); }
function wallClock(c, x, y, r, t, speed) {
  c.fillStyle = '#e8e4d8'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = '#2c3552'; c.lineWidth = 10; c.stroke();
  const m = t * speed, hA = m / 12 - Math.PI / 2, mA = m - Math.PI / 2;
  c.strokeStyle = '#1b1b22'; c.lineCap = 'round'; c.lineWidth = 10; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(hA) * r * 0.5, y + Math.sin(hA) * r * 0.5); c.stroke();
  c.lineWidth = 6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(mA) * r * 0.8, y + Math.sin(mA) * r * 0.8); c.stroke();
}
function dawnRoom(c, t, k) {
  nightRoom(c, t, 0);
  c.save(); rr(c, 608, 648, 344, 424, 8); c.clip(); const g = c.createLinearGradient(0, 640, 0, 1080); g.addColorStop(0, `rgba(255,170,120,${k})`); g.addColorStop(1, `rgba(255,214,150,${k})`); c.fillStyle = g; c.fillRect(600, 640, 360, 440); c.restore();
  c.strokeStyle = '#2c3552'; c.lineWidth = 16; c.strokeRect(600, 640, 360, 440); c.beginPath(); c.moveTo(780, 640); c.lineTo(780, 1080); c.moveTo(600, 860); c.lineTo(960, 860); c.stroke();
  c.save(); c.globalCompositeOperation = 'lighter'; const lg = c.createRadialGradient(780, 860, 20, 780, 1100, 900); lg.addColorStop(0, `rgba(255,170,110,${0.35 * k})`); lg.addColorStop(1, 'rgba(255,150,90,0)'); c.fillStyle = lg; c.fillRect(-100, -100, W + 200, H + 200); c.restore();
}

// ---------- peças do golpe
function profilePhoto(c, x, y, w, h, t, crack = 0) {
  c.save(); rr(c, x, y, w, h, 24); c.clip();
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffb38a'); g.addColorStop(1, '#f07fa3'); c.fillStyle = g; c.fillRect(x, y, w, h);
  girl(c, x + w / 2, y + h * 1.05, w / 420, { t, top: '#ffffff' });
  if (crack > 0) {
    c.fillStyle = `rgba(10,12,18,${0.85 * crack})`; c.fillRect(x, y, w, h);
    c.globalAlpha = crack; c.fillStyle = '#1b1f2a'; c.beginPath(); c.arc(x + w / 2, y + h * 0.42, w * 0.2, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + w / 2, y + h * 0.95, w * 0.35, h * 0.32, 0, 0, 7); c.fill();
    c.font = `${w * 0.3}px Inter`; c.fillStyle = '#ff5a5a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', x + w / 2, y + h * 0.42); c.globalAlpha = 1;
  }
  c.restore();
  if (crack > 0) { c.strokeStyle = `rgba(255,255,255,${0.8 * crack})`; c.lineWidth = 5; c.beginPath(); c.moveTo(x + w * 0.5, y); c.lineTo(x + w * 0.42, y + h * 0.3); c.lineTo(x + w * 0.6, y + h * 0.5); c.lineTo(x + w * 0.45, y + h * 0.75); c.lineTo(x + w * 0.55, y + h); c.moveTo(x + w * 0.6, y + h * 0.5); c.lineTo(x + w, y + h * 0.42); c.stroke(); }
}
function heartF(c, x, y, s, a = 1) { c.save(); c.globalAlpha = a; heartShape(c, x, y, s, '#ff5a7a'); c.restore(); }
function floatHearts(c, lt, cx, cy) { for (let i = 0; i < 8; i++) { const q = ((lt * 0.5 + i * 0.13) % 1); heartF(c, cx + Math.sin(i * 2.3 + lt * 2) * 120, cy - q * 420, 1.6 + rnd(i) * 1.4, 1 - q); } }
function scammer(c, t) {
  c.fillStyle = '#090a10'; c.fillRect(-100, -100, W + 200, H + 200);
  c.save(); c.globalCompositeOperation = 'lighter'; const bg = c.createRadialGradient(540, 1250, 50, 540, 1250, 700); bg.addColorStop(0, 'rgba(70,110,200,0.22)'); bg.addColorStop(1, 'rgba(40,60,120,0)'); c.fillStyle = bg; c.fillRect(-100, -100, W + 200, H + 200); c.restore();
  // silhueta de homem (sem rosto), boné e moletom
  c.fillStyle = '#1c2030';
  c.beginPath(); c.moveTo(250, 1420); c.quadraticCurveTo(250, 1060, 540, 1030); c.quadraticCurveTo(830, 1060, 830, 1420); c.closePath(); c.fill();
  c.beginPath(); c.arc(540, 900, 120, 0, 7); c.fill(); c.beginPath(); c.ellipse(540, 830, 135, 50, 0, Math.PI, 0); c.fill(); rr(c, 540, 812, 190, 34, 17); c.fill();
  c.strokeStyle = 'rgba(120,170,255,0.45)'; c.lineWidth = 6; c.beginPath(); c.arc(540, 900, 122, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
  c.beginPath(); c.moveTo(270, 1300); c.quadraticCurveTo(270, 1080, 540, 1048); c.stroke();
  // mesa
  c.fillStyle = '#2a2d38'; c.fillRect(-100, 1380, W + 200, 40); c.fillStyle = '#16181f'; c.fillRect(-100, 1420, W + 200, 700);
  const n = 6; for (let i = 0; i < n; i++) {
    const x = 140 + i * 160, y = 1300, on = (Math.floor(t * 1.5) + i) % 3 !== 0;
    c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 10, x, y, 180); g.addColorStop(0, `rgba(110,170,255,${on ? 0.3 : 0.1})`); g.addColorStop(1, 'rgba(60,120,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 180, 0, 7); c.fill(); c.restore();
    rr(c, x - 50, y - 90, 100, 175, 12); c.fillStyle = '#0c0d12'; c.fill(); rr(c, x - 42, y - 80, 84, 155, 8); c.fillStyle = on ? '#2a3a55' : '#1a2233'; c.fill();
    rr(c, x - 32, y - 60, 56, 18, 9); c.fillStyle = '#5fd38a'; c.fill(); rr(c, x - 24, y - 30, 50, 18, 9); c.fillStyle = '#8fa0c0'; c.fill(); heartShape(c, x, y + 30, 1.0, '#ff5a7a');
    c.font = '20px Inter'; c.fillStyle = '#cfd5de'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(['Júlia', 'Camila', 'Bia', 'Ana', 'Lívia', 'Duda'][i], x, y - 100 + 0);
  }
}
function pixScreen(c, x, y, w, h, lt) {
  c.fillStyle = '#f4f6f8'; c.fillRect(x, y, w, h);
  c.fillStyle = '#20b2aa'; c.fillRect(x, y, w, 200); c.font = '44px Inter'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Pix', x + w / 2, y + 120);
  c.font = '32px Inter'; c.fillStyle = '#667'; c.fillText('Valor a enviar', x + w / 2, y + 300);
  c.font = '84px Inter'; c.fillStyle = '#1b1f2a'; c.fillText('R$ 500,00', x + w / 2, y + 400);
  c.font = '32px Inter'; c.fillStyle = '#667'; c.fillText('para: Júlia ❤', x + w / 2, y + 500);
  const pr = lt > 1.3; const s = pr ? 0.94 : 1;
  c.save(); c.translate(x + w / 2, y + 700); c.scale(s, s); rr(c, -260, -60, 520, 120, 60); c.fillStyle = '#20b2aa'; c.fill(); c.font = '44px Inter'; c.fillStyle = '#fff'; c.fillText('Confirmar', 0, 2); c.restore();
  if (lt > 1.6) { const q = easeOut(prog(lt, 1.6, 2.0)); c.fillStyle = `rgba(244,246,248,${q})`; c.fillRect(x, y + 200, w, h - 200); c.save(); c.globalAlpha = q; c.fillStyle = '#28c840'; c.beginPath(); c.arc(x + w / 2, y + 520, 110 * q, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 22; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x + w / 2 - 50, y + 520); c.lineTo(x + w / 2 - 12, y + 560); c.lineTo(x + w / 2 + 56, y + 480); c.stroke(); c.font = '48px Inter'; c.fillStyle = '#1b1f2a'; c.textAlign = 'center'; c.fillText('Pix enviado', x + w / 2, y + 720); c.restore(); }
}
function searchScreen(c, x, y, w, h, lt, t) {
  c.fillStyle = '#ffffff'; c.fillRect(x, y, w, h);
  rr(c, x + 30, y + 90, w - 60, 90, 45); c.fillStyle = '#eef1f5'; c.fill(); c.font = '32px Inter'; c.fillStyle = '#556'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('Pesquisa por imagem', x + 80, y + 136);
  profilePhoto(c, x + w / 2 - 120, y + 220, 240, 300, t);
  const sc = prog(lt, 0.4, 1.6); if (sc < 1) { c.fillStyle = 'rgba(80,140,255,0.6)'; c.fillRect(x + w / 2 - 120, y + 220 + 300 * sc, 240, 8); }
  c.font = '30px Inter'; c.fillStyle = '#1b1f2a'; c.textAlign = 'left'; c.fillText(lt > 1.7 ? 'Resultados: 1.240 sites' : 'Buscando...', x + 40, y + 570);
  const res = [['@modelo.oficial', 'Kiev · 2,1 mi seguidores'], ['banco de fotos', 'imagem gratuita'], ['perfil "Camila"', 'denunciado como golpe']];
  res.forEach(([a, b], i) => { const q = easeOut(prog(lt, 1.8 + i * 0.5, 2.2 + i * 0.5)); if (q <= 0) return; c.save(); c.globalAlpha = q; const yy = y + 620 + i * 170; rr(c, x + 30, yy, w - 60, 150, 20); c.fillStyle = i === 2 ? '#ffe9e9' : '#f4f6f8'; c.fill(); profilePhoto(c, x + 50, yy + 15, 100, 120, t); c.font = '34px Inter'; c.fillStyle = '#1b1f2a'; c.fillText(a, x + 180, yy + 55); c.font = '28px Inter'; c.fillStyle = i === 2 ? '#d33' : '#667'; c.fillText(b, x + 180, yy + 100); c.restore(); });
}
const FRAME = (c, draw) => { c.fillStyle = '#0d1018'; c.fillRect(-100, -100, W + 200, H + 200); phoneBig(c, 150, 620, 780, 1180, draw); };
const MSGS = [['Bom dia, lindo', false], ['Bom dia, amor', true], ['Manda um áudio? Quero ouvir sua voz', true], ['Tô sem microfone kkk depois', false]];
const SC = [
  { // 0 gancho
    fy: 1100, zv: 0.08, fadeIn: 0,
    draw(c, lt, t) {
      c.fillStyle = '#0d1018'; c.fillRect(-100, -100, W + 200, H + 200);
      const cr = prog(lt, 2.0, 2.6);
      profilePhoto(c, 290, 680, 500, 640, t, cr);
      c.font = '50px Inter'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Júlia', 520, 1400); heartF(c, 600, 1400, 1.6);
      if (lt > 2.0 && lt < 2.1) { c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(-100, -100, W + 200, H + 200); }
    },
    pages: P(0, ['E SE VOCÊ DESCOBRISSE', 'QUE A SUA *NAMORADA*...', 'ERA UM *HOMEM*?']),
  },
  { // 1 conheceram na internet
    fy: 1150,
    draw(c, lt, t) {
      nightRoom(c, t); bed(c, 520, 1430);
      kid(c, 470, 1390, 0.95, { pose: 'sit', arms: 'phone', phone: 1, glow: 1, t, look: 1 });
      floatHearts(c, lt, 470, 1050);
      const q = easeOut(prog(lt, 0.5, 0.9)); if (q > 0) { c.save(); c.globalAlpha = q; rr(c, 150, 610, 560, 110, 30); c.fillStyle = 'rgba(30,36,50,0.97)'; c.fill(); gAvatar(c, 210, 665, 34); c.font = '36px Inter'; c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('Júlia: pensando em você', 262, 665); c.restore(); }
    },
    pages: P(1, ['VOCÊS SE CONHECERAM NA *INTERNET*.', 'ELA ERA *LINDA*, CARINHOSA...', 'E SEMPRE SABIA *O QUE DIZER*.']),
  },
  { // 2 seis meses, nunca áudio
    fy: 1150, zv: 0.04,
    draw(c, lt, t) {
      chat(c, lt, t, (c, x, y, w, h) => {
        c.font = '28px Inter'; c.fillStyle = '#8f98a8'; c.textAlign = 'center'; c.fillText('há 6 meses', x + w / 2, y + 220);
        let yy = y + 260; MSGS.forEach(([m, me], i) => { const a = prog(lt, 0.3 + i * 0.7, 0.6 + i * 0.7); if (a <= 0) return; yy += bubble(c, m, me ? x + w - 30 : x + 30, yy, 520, me, a) + 22; });
      });
    },
    pages: P(2, ['*SEIS MESES* DE CONVERSA.', 'BOM DIA TODO DIA.', 'MAS *ÁUDIO*? *NUNCA*.']),
  },
  { // 3 chamada de vídeo
    fy: 1150, zv: 0.04,
    draw(c, lt, t) {
      FRAME(c, (c, x, y, w, h) => {
        c.fillStyle = '#05070b'; c.fillRect(x, y, w, h);
        c.font = '40px Inter'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Júlia', x + w / 2, y + 160);
        c.font = '30px Inter'; c.fillStyle = '#9aa3b2'; c.fillText(lt < 1.6 ? 'chamando...' : 'câmera indisponível', x + w / 2, y + 210);
        c.strokeStyle = '#6a7180'; c.lineWidth = 10; c.lineCap = 'round'; rr(c, x + w / 2 - 110, y + 470, 160, 120, 20); c.stroke(); c.beginPath(); c.moveTo(x + w / 2 + 60, y + 510); c.lineTo(x + w / 2 + 120, y + 480); c.lineTo(x + w / 2 + 120, y + 580); c.lineTo(x + w / 2 + 60, y + 550); c.stroke();
        if (lt > 1.6) { c.strokeStyle = '#ff5a5a'; c.lineWidth = 12; c.beginPath(); c.moveTo(x + w / 2 - 150, y + 440); c.lineTo(x + w / 2 + 150, y + 620); c.stroke(); }
        // você no cantinho
        rr(c, x + w - 230, y + h - 420, 190, 260, 20); c.fillStyle = '#1b2238'; c.fill(); c.save(); rr(c, x + w - 230, y + h - 420, 190, 260, 20); c.clip(); kid(c, x + w - 135, y + h - 40, 0.42, { pose: 'stand', arms: 'down', t, look: 0, sad: lt > 2.4 }); c.restore();
        c.fillStyle = '#e04848'; c.beginPath(); c.arc(x + w / 2, y + h - 120, 50, 0, 7); c.fill();
      });
    },
    pages: P(3, ['*CHAMADA DE VÍDEO*?', 'A CÂMERA DELA TAVA *SEMPRE QUEBRADA*.']),
  },
  { // 4 imprevistos
    fy: 1150, zv: 0.04,
    draw(c, lt, t) {
      chat(c, lt, t, (c, x, y, w, h) => {
        const L = [['Amor, surgiu um imprevisto', 0.3], ['Minha mãe passou mal', 1.2], ['Fica pra próxima, tá?', 2.1]];
        let yy = y + 240; L.forEach(([m, a]) => { const q = prog(lt, a, a + 0.3); if (q <= 0) return; yy += bubble(c, m, x + 30, yy, 520, false, q) + 22; });
        if (lt > 2.8) { c.font = '30px Inter'; c.fillStyle = '#ffd23f'; c.textAlign = 'center'; c.fillText('3º encontro cancelado', x + w / 2, yy + 40); }
      });
    },
    pages: P(4, ['*ENCONTRO*?', 'SEMPRE APARECIA UM *IMPREVISTO*', 'NA ÚLTIMA HORA.']),
  },
  { // 5 apaixonado
    fy: 1250,
    draw(c, lt, t) {
      nightRoom(c, t); bed(c, 520, 1430);
      kid(c, 560, 1290, 0.85, { rot: -Math.PI / 2, arms: 'chest', phone: 1, glow: 0, t: t * 0.5, look: 0, eyes: 'closed' });
      floatHearts(c, lt, 540, 1150);
    },
    pages: P(5, ['MAS VOCÊ TAVA *APAIXONADO*.', 'E QUEM TÁ APAIXONADO...', '*NÃO ENXERGA*.']),
  },
  { // 6 pediu pix
    fy: 1150, zv: 0.05,
    draw(c, lt, t) {
      chat(c, lt, t, (c, x, y, w, h) => {
        const L = [['Amor... preciso de um favor', 0.3], ['É uma emergência', 1.1], ['Me faz um pix de 500? Te devolvo amanhã', 1.9]];
        let yy = y + 240; L.forEach(([m, a]) => { const q = prog(lt, a, a + 0.3); if (q <= 0) return; yy += bubble(c, m, x + 30, yy, 560, false, q) + 22; });
      });
    },
    pages: P(6, ['ATÉ QUE UM DIA,', 'ELA PEDIU UM *PIX*.', 'UMA *EMERGÊNCIA*.']),
  },
  { // 7 mandou
    fy: 1150, zv: 0.05,
    draw(c, lt, t) { FRAME(c, (c, x, y, w, h) => pixScreen(c, x, y, w, h, lt)); },
    pages: P(7, ['E VOCÊ *MANDOU*.', 'SEM PENSAR *DUAS VEZES*.']),
  },
  { // 8 o pior
    fy: 1000, z0: 1.0, zv: 0.12,
    draw(c, lt, t) {
      c.fillStyle = '#12060a'; c.fillRect(-100, -100, W + 200, H + 200);
      const b = 1 + 0.08 * Math.max(0, Math.sin(lt * 6.3)); c.save(); c.translate(540, 1050); c.scale(b * 3.2, b * 3.2); heartShape(c, 0, 0, 4, '#8a1f2e'); c.restore();
      c.strokeStyle = '#12060a'; c.lineWidth = 16; c.beginPath(); c.moveTo(540, 900); c.lineTo(500, 1000); c.lineTo(580, 1060); c.lineTo(520, 1160); c.stroke();
    },
    pages: P(8, ['MAS O *PIOR*...', 'AINDA ESTAVA *POR VIR*.']),
  },
  { // 9 pesquisa reversa
    fy: 1150, zv: 0.04,
    draw(c, lt, t) { FRAME(c, (c, x, y, w, h) => searchScreen(c, x, y, w, h, lt, t)); },
    pages: P(9, ['VOCÊ PESQUISOU A *FOTO* DELA...', 'E ACHOU O PERFIL DE *OUTRA PESSOA*.', 'UMA *MODELO*, DE OUTRO PAÍS.']),
  },
  { // 10 o homem do outro lado
    fy: 1150, z0: 1.0, zv: 0.06, fadeIn: 0.7,
    draw(c, lt, t) { scammer(c, t); },
    pages: P(10, ['E DO OUTRO LADO DA TELA...', 'TINHA UM *HOMEM*.', 'FAZENDO ISSO COM *DEZENAS* DE PESSOAS.']),
  },
  { // 11 nada era real
    fy: 1150,
    draw(c, lt, t) {
      chat(c, lt, t, (c, x, y, w, h) => {
        const fade = prog(lt, 0.8, 3.2);
        const L = [['Bom dia, lindo', false], ['Te amo', false], ['Você é tudo pra mim', false], ['Também te amo', true], ['Sonhei com você', false]];
        let yy = y + 240; L.forEach(([m, me], i) => { const a = 1 - clamp(fade * 1.6 - i * 0.15, 0, 1); yy += bubble(c, m, me ? x + w - 30 : x + 30, yy, 520, me, Math.max(0.05, a)) + 22; });
      }, 'conta desativada');
    },
    pages: P(11, ['SEIS MESES DE *CARINHO*.', 'E NADA DAQUILO *ERA REAL*.']),
  },
  { // 12 amar alguém que nunca existiu
    fy: 1200, zv: 0.1,
    draw(c, lt, t) {
      nightRoom(c, t, 0.8); bed(c, 640, 1430);
      kid(c, 420, 1520, 0.95, { pose: 'floor', arms: 'hug', phone: 0.7, glow: 0.6, t: t * 0.5, look: 0.8, sad: true, tear: lt > 1.5 ? lt * 0.7 : 0 });
      c.save(); c.globalAlpha = 0.5 * (1 - prog(lt, 1, 4.5)); profilePhoto(c, 640, 640, 260, 330, t); c.restore();
    },
    pages: P(12, ['O QUE MAIS DOEU *NÃO FOI O DINHEIRO*.', 'FOI AMAR ALGUÉM...', 'QUE *NUNCA EXISTIU*.']),
  },
  { // 13 final
    fy: 1150, fadeIn: 0.6, zv: 0.07,
    draw(c, lt, t, d) { dawnRoom(c, t, 0.5 + 0.5 * prog(lt, 0, 3)); kid(c, 780, 1300, 0.9, { pose: 'stand', arms: 'down', t, look: 0 }); },
    over(c, lt, d) { const f = prog(lt, d - 1.4, d - 0.1); if (f > 0) { c.fillStyle = `rgba(0,0,0,${f})`; c.fillRect(0, 0, W, H); } },
    pages: P(13, ['ENTÃO, SE ALGUÉM *NUNCA APARECE*...', 'TALVEZ SEJA PORQUE', '*NÃO EXISTE*.']),
  },
];
