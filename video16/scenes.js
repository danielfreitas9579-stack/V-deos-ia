// Vídeo 16: "O QUE PESA MAIS?" — história sentimental, estilo plano minimalista
const W = 1080, H = 1920;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, p) => a + (b - a) * p;
const easeOut = p => 1 - Math.pow(1 - p, 3);
const easeIO = p => p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
function rnd(seed) { const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); }
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
const prog = (lt, a, b) => clamp((lt - a) / (b - a), 0, 1);
const KEYS = ['l00', 'l01', 'l02', 'l03', 'vo1', 'l04', 'l05', 'l06', 'l07', 'l08', 'l09', 'l10', 'l11', 'l12'];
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

// ---------- cenas
const SC = [
  { // 0 O que pesa mais?
    fadeIn: 0, fy: 1200,
    draw(c, lt, t) { warmRoom(c, t); scale(c, 430, 900, Math.sin(t * 1.5) * 0.02, null, null, t); kid(c, 860, 1220, 0.95, { pose: 'stand', arms: 'down', t, look: 0.3, tilt: -0.08 }); },
    pages: P(0, ['O QUE *PESA* MAIS?']),
  },
  { // 1 mochila
    fadeIn: 0, fy: 1200, z0: 1.06,
    draw(c, lt, t) {
      warmRoom(c, t); const p = prog(lt, 0.25, 0.7), drop = easeOut(p), a = -0.22 * easeOut(prog(lt, 0.6, 1.2)) + (lt > 0.6 ? Math.sin((lt - 0.6) * 9) * 0.03 * Math.exp(-(lt - 0.6) * 3) : 0);
      scale(c, 430, 900, a, (c, x, y) => backpack(c, x, lerp(y - 700, y, drop)), null, t);
      kid(c, 860, 1220, 0.95, { pose: 'stand', arms: 'down', t, look: 0.4, tilt: -0.12 });
    },
    pages: P(1, ['UMA *MOCHILA* CHEIA DE LIVROS...']),
  },
  { // 2 ou uma mensagem
    fadeIn: 0, fy: 1100, z0: 1.12, zv: 0.1,
    draw(c, lt, t) {
      warmRoom(c, t); const T = 1.7, p = prog(lt, T - 0.4, T);
      let a = -0.22; if (lt > T) a = lerp(-0.22, 0.42, easeOut(prog(lt, T, T + 0.35))) + Math.sin((lt - T) * 10) * 0.04 * Math.exp(-(lt - T) * 2.5);
      scale(c, 430, 900, a, (c, x, y) => backpack(c, x, y), lt > T - 0.4 ? (c, x, y) => { phoneObj(c, x, lerp(y - 700, y - 60, p), 1.4, 0, 1); } : null, t);
      kid(c, 860, 1220, 0.95, { pose: 'stand', arms: 'down', t, look: 0.4, tilt: lt > T ? -0.2 : -0.12, sad: lt > T + 0.5 });
      if (lt > T && lt < T + 0.12) { c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(-100, -100, W + 200, H + 200); }
    },
    pages: P(2, ['OU UMA *MENSAGEM*', 'QUE VOCÊ DEIXOU PRA *RESPONDER DEPOIS*?']),
  },
  { // 3 áudio da vó (noite)
    fy: 1150,
    draw(c, lt, t) {
      nightRoom(c, t); bed(c, 520, 1430);
      kid(c, 470, 1390, 0.95, { pose: 'sit', arms: 'phone', phone: 1, glow: 1, t, look: 1, tilt: 0.05 });
      const s = easeOut(prog(lt, 0.3, 0.7)); if (s > 0) { c.save(); c.translate(540, 760); c.scale(s, s); rr(c, -300, -70, 600, 140, 40); c.fillStyle = 'rgba(30,36,50,0.95)'; c.fill(); c.fillStyle = '#9b7fb6'; c.beginPath(); c.arc(-220, 0, 44, 0, 7); c.fill(); c.font = '40px Inter'; c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('Vó', -150, -18); heartShape(c, -82, -18, 1.1, '#ff5a7a'); c.font = '32px Inter'; c.fillStyle = '#aab3c2'; c.fillText('Áudio (0:12)', -150, 26); c.restore(); }
    },
    pages: P(3, ['ERA SÓ UM *ÁUDIO* DA SUA VÓ.']),
  },
  { // 4 a vó gravando o áudio
    fy: 1150,
    draw(c, lt, t) {
      vovoRoom(c, t); const rk = Math.sin(t * 1.3) * 0.05;
      rockingChair(c, 520, 1320, 1, rk, false); grandma(c, 520, 1290, 1, { arms: 'mouth', phone: 0.8, t, rock: rk });
      audioBubble(c, 200, 690, 680, prog(lt, 0.25, 0.25 + TIMING.lines.vo1), t, { time: '0:12' });
    },
    pages: P(4, ['"OI, MEU *AMOR*.', 'TÔ COM *SAUDADE*.', 'QUANDO VOCÊ VEM *ME VER*?"']),
  },
  { // 5 amanhã eu respondo
    fy: 1250,
    draw(c, lt, t) {
      nightRoom(c, t); bed(c, 520, 1430);
      const off = prog(lt, 3.6, 4.4);
      kid(c, 560, 1290, 0.85, { rot: -Math.PI / 2, arms: 'chest', phone: 1 - off, glow: 0, t: t * 0.5, eyes: lt > 4.4 ? 'closed' : 'open', look: 0 });
      c.fillStyle = `rgba(0,0,10,${0.35 * off})`; c.fillRect(-100, -100, W + 200, H + 200);
    },
    pages: P(5, ['VOCÊ OUVIU. MAS TAVA *CANSADO*.', 'E PENSOU: *AMANHÃ* EU RESPONDO.']),
  },
  { // 6 o tempo passa
    fy: 1000, zv: 0.03,
    draw(c, lt, t, d) {
      const cyc = lt * 2.2, day = (Math.sin(cyc * Math.PI) + 1) / 2;
      c.fillStyle = `rgb(${lerp(20, 120, day) | 0},${lerp(26, 150, day) | 0},${lerp(50, 190, day) | 0})`; c.fillRect(-100, -100, W + 200, H + 200);
      // calendário
      const n = Math.floor(lt * 7);
      rr(c, 240, 700, 600, 640, 30); c.fillStyle = '#f2efe8'; c.fill(); rr(c, 240, 700, 600, 150, 30); c.fillStyle = '#c0513f'; c.fill(); c.fillRect(240, 790, 600, 60);
      c.font = '56px Inter'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(['MARÇO', 'MARÇO', 'ABRIL', 'ABRIL', 'MAIO'][Math.min(4, Math.floor(lt / 1.0))], 540, 775);
      c.font = '260px Inter'; c.fillStyle = '#2a2e3d'; c.fillText(String(((n * 3) % 30) + 1), 540, 1090);
      const fl = (lt * 7) % 1; c.save(); c.translate(540, 850); c.scale(1, 1 - fl); rr(c, -300, 0, 600, 490, 20); c.fillStyle = `rgba(242,239,232,${1 - fl})`; c.fill(); c.restore();
      [-200, 200].forEach(dx => { rr(c, 540 + dx - 14, 670, 28, 80, 14); c.fillStyle = '#555'; c.fill(); });
    },
    pages: P(6, ['O AMANHÃ VIROU *SEMANA*.', 'A SEMANA VIROU *MÊS*.']),
  },
  { // 7 visualizado
    fy: 1150,
    draw(c, lt, t) {
      vovoRoom(c, t); const rk = Math.sin(t * 1.0) * 0.03;
      rockingChair(c, 520, 1320, 1, rk, false); grandma(c, 520, 1290, 1, { arms: 'lap', phone: 0.9, t, rock: rk, sad: lt > 2.4 });
      c.save(); c.globalAlpha = prog(lt, 0.3, 0.7);
      audioBubble(c, 380, 680, 560, 1, t, { me: false, time: '0:12' });
      const v = lt > 2.4; rr(c, 560, 815, 380, 76, 38); c.fillStyle = 'rgba(15,18,26,0.9)'; c.fill(); c.font = '44px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = v ? '#5ec8ff' : '#aab3c2'; c.fillText(v ? '✓✓ Visualizado' : '✓✓ Entregue', 750, 855);
      c.restore();
    },
    pages: P(7, ['E TODA TARDE, ELA *ABRIA A CONVERSA*...', 'E VIA SÓ: *VISUALIZADO*.']),
  },
  { // 8 o celular tocou
    fy: 1200,
    draw(c, lt, t) {
      nightRoom(c, t, 1); bed(c, 600, 1430);
      kid(c, 380, 1390, 0.9, { pose: 'sit', arms: 'down', t, look: 0.2, tilt: 0.12 });
      // criado-mudo com celular tocando
      rr(c, 760, 1180, 240, 300, 14); c.fillStyle = '#3a2f2a'; c.fill();
      const vib = lt > 0.2 && lt < 3.4 ? Math.sin(t * 90) * 5 : 0;
      c.save(); c.translate(880 + vib, 1140); c.rotate(-0.05);
      rr(c, -80, -150, 160, 290, 22); c.fillStyle = '#15161c'; c.fill(); rr(c, -70, -138, 140, 266, 16); c.fillStyle = '#222b3e'; c.fill();
      c.font = '30px Inter'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Mãe', 0, -80); c.font = '20px Inter'; c.fillStyle = '#aab'; c.fillText('chamando...', 0, -46);
      c.fillStyle = '#e04848'; c.beginPath(); c.arc(-36, 80, 22, 0, 7); c.fill(); c.fillStyle = '#3cc46b'; c.beginPath(); c.arc(36, 80, 22, 0, 7); c.fill();
      c.restore();
      if (lt > 0.2 && lt < 3.4) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(880, 1140, 10, 880, 1140, 300 + 30 * Math.sin(t * 12)); g.addColorStop(0, 'rgba(120,170,255,0.4)'); g.addColorStop(1, 'rgba(60,120,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(880, 1140, 340, 0, 7); c.fill(); c.restore(); }
    },
    pages: P(8, ['ATÉ QUE UM DIA, O SEU *CELULAR TOCOU*.', 'MAS *NÃO ERA ELA*.']),
  },
  { // 9 era a mãe
    fy: 1000, z0: 1.15, zv: 0.15,
    draw(c, lt, t) {
      nightRoom(c, t, 1); bed(c, 600, 1430);
      kid(c, 480, 1390, 1.0, { pose: 'sit', arms: 'ear', phone: 0.6, glow: 0.4, t: t * 0.3, look: 0.6, eyes: lt > 2.5 ? 'closed' : 'open', sad: true });
    },
    pages: P(9, ['ERA A SUA *MÃE*.', 'COM A VOZ *BAIXINHA*.']),
  },
  { // 10 cadeira vazia
    fy: 1150, fadeIn: 0.9, zv: 0.08,
    draw(c, lt, t) {
      vovoRoom(c, t, 0); const rk = Math.sin(t * 0.9) * 0.025 * Math.exp(-lt * 0.2);
      rockingChair(c, 520, 1320, 1, rk, true);
      phoneObj(c, 520, 1250, 1.0, 1.2, 0);
    },
    pages: P(10, ['E AQUELE *ÁUDIO*...', 'VIROU O *ÚLTIMO*.']),
  },
  { // 11 ouvindo de novo
    fy: 1200, zv: 0.1,
    draw(c, lt, t, d) {
      nightRoom(c, t, 0.6); bed(c, 640, 1430);
      kid(c, 420, 1520, 0.95, { pose: 'floor', arms: 'hug', phone: 1, glow: 0.8, t: t * 0.5, look: 0.8, sad: true, tear: lt > 2 ? lt * 0.7 : 0 });
      const loop = ((lt - 0.6) % 4.2) / 3.6;
      audioBubble(c, 200, 690, 680, clamp(loop, 0, 1), t, { time: '0:12' });
    },
    pages: P(11, ['HOJE, VOCÊ DARIA *TUDO*', 'PRA OUVIR AQUELA *VOZ* DE NOVO.', 'SÓ PRA DIZER:', 'EU TAMBÉM TÔ COM *SAUDADE*, VÓ.']),
  },
  { // 12 liga hoje
    fy: 1150, zv: 0.04,
    draw(c, lt, t) {
      c.fillStyle = '#10141f'; c.fillRect(-100, -100, W + 200, H + 200);
      phoneBig(c, 230, 640, 620, 1080, (c, x, y, w, h) => {
        c.fillStyle = '#121821'; c.fillRect(x, y, w, h); chatHeader(c, x, y, w, 'Mãe');
        c.font = '34px Inter'; c.fillStyle = '#7d8798'; c.textAlign = 'center'; c.fillText('Toque para ligar', x + w / 2, y + 520);
        const s = 1 + 0.08 * Math.sin(t * 6);
        c.save(); c.translate(x + w / 2, y + 760); c.scale(s, s); c.fillStyle = '#3cc46b'; c.beginPath(); c.arc(0, 0, 90, 0, 7); c.fill();
        c.fillStyle = '#fff'; c.save(); c.rotate(-0.6); rr(c, -16, -50, 32, 100, 16); c.fill(); c.restore(); c.restore();
        if (lt > 2.6) { const r = (lt - 2.6) * 300; c.strokeStyle = `rgba(60,196,107,${clamp(1 - r / 400, 0, 1)})`; c.lineWidth = 8; c.beginPath(); c.arc(x + w / 2, y + 760, 90 + r * 0.6, 0, 7); c.stroke(); }
      });
      const tp = prog(lt, 1.8, 2.5); c.save(); c.translate(lerp(760, 560, easeOut(tp)), lerp(1700, 1440, easeOut(tp))); c.rotate(-0.35); c.fillStyle = SKIN; rr(c, -28, -20, 56, 190, 28); c.fill(); rr(c, -40, 120, 190, 220, 60); c.fill(); rr(c, 30, 150, 50, 120, 25); c.fillStyle = '#b57a4e'; c.fill(); c.fillStyle = HOOD; rr(c, -50, 310, 210, 400, 40); c.fill(); c.restore();
    },
    pages: P(12, ['NÃO DEIXA PRA *AMANHÃ*.', '*RESPONDE* HOJE. *LIGA* HOJE.']),
  },
  { // 13 final
    fy: 1000, fadeIn: 0.8, zv: 0.05,
    draw(c, lt, t, d) {
      c.fillStyle = '#07080c'; c.fillRect(-100, -100, W + 200, H + 200);
      const a = prog(lt, 0.4, 1.4) * (1 - prog(lt, d - 1.6, d - 0.2));
      c.save(); c.globalAlpha = a; c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(540, 1000, 10, 540, 1000, 420); g.addColorStop(0, 'rgba(255,190,140,0.22)'); g.addColorStop(1, 'rgba(255,140,90,0)'); c.fillStyle = g; c.beginPath(); c.arc(540, 1000, 420, 0, 7); c.fill(); c.restore();
      audioBubble(c, 200, 940, 680, 0, t, { time: '0:12', alpha: a });
      c.save(); c.globalAlpha = a; heartShape(c, 540, 1180, 2.2, '#ff5a7a'); c.restore();
      if (lt > d - 0.2) { c.fillStyle = '#000'; c.fillRect(-100, -100, W + 200, H + 200); }
    },
    over(c, lt, d) { const f = prog(lt, d - 1.2, d - 0.1); if (f > 0) { c.fillStyle = `rgba(0,0,0,${f})`; c.fillRect(0, 0, W, H); } },
    pages: P(13, ['PORQUE TEM GENTE...', 'QUE *NÃO PODE ESPERAR*.']),
  },
];
