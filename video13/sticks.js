// Palitinhos (stick figures) + cenários completos
const SK = '#15151a';
// (x,y) = ponto dos pés no chão
function stick(c, x, y, s, pose, t, o = {}) {
  c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  let lift = 0, lean = 0, armL = 0.25, armR = -0.25, legL = 0.15, legR = -0.15, ph = t * (o.speed || 1) + (o.seed || 0);
  if (pose === 'walk') { const a = Math.sin(ph * 8); legL = 0.45 * a; legR = -0.45 * a; armL = -0.4 * a; armR = 0.4 * a; lift = Math.abs(Math.cos(ph * 8)) * 6; }
  if (pose === 'run') { const a = Math.sin(ph * 13); legL = 0.85 * a; legR = -0.85 * a; armL = -1.0 * a; armR = 1.0 * a; lean = 0.25; lift = Math.abs(Math.cos(ph * 13)) * 16; }
  if (pose === 'cheer' || pose === 'jump') { armL = 2.6 + Math.sin(ph * 10) * 0.2; armR = -2.6 - Math.sin(ph * 10) * 0.2; legL = 0.25; legR = -0.25; lift = Math.abs(Math.sin(ph * 6)) * (pose === 'jump' ? 90 : 40); }
  if (pose === 'shocked') { armL = 2.3; armR = -2.3; legL = 0.3; legR = -0.3; }
  if (pose === 'point') { armR = -1.5; armL = 0.2; }
  if (pose === 'hold') { armR = -1.2; armL = 1.2; }
  if (pose === 'idea') { armR = -2.7; armL = 0.25; }
  if (pose === 'dance') { const a = Math.sin(ph * 9); armL = 2.0 + a * 0.6; armR = -0.6 + a * 0.8; legL = 0.3 + a * 0.2; legR = -0.3 + a * 0.2; lift = Math.abs(a) * 20; }
  c.translate(0, -lift); c.rotate(lean);
  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = o.color || SK; c.lineWidth = 13;
  const hip = [0, -125], neck = [0, -265], sh = [0, -250];
  const limb = (from, ang, len) => { c.beginPath(); c.moveTo(...from); c.lineTo(from[0] + Math.sin(ang) * len, from[1] + Math.cos(ang) * len); c.stroke(); };
  if (pose === 'sit') { c.beginPath(); c.moveTo(0, -125); c.lineTo(90, -125); c.lineTo(95, -10); c.stroke(); c.beginPath(); c.moveTo(0, -125); c.lineTo(70, -120); c.lineTo(70, -5); c.stroke(); }
  else { limb(hip, legL, 125); limb(hip, legR, 125); }
  c.beginPath(); c.moveTo(...hip); c.lineTo(...neck); c.stroke();
  if (pose !== 'swim') { limb(sh, armL, 115); limb(sh, armR, 115); }
  // cabeça
  const hy = -312; c.beginPath(); c.arc(0, hy, 46, 0, 7); c.fillStyle = '#fff'; c.fill(); c.stroke();
  const ex = o.expr || 'happy';
  c.fillStyle = SK;
  if (ex === 'sleep') { c.lineWidth = 6; [-15, 15].forEach(dx => { c.beginPath(); c.arc(dx, hy - 4, 8, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke(); }); }
  else if (ex === 'shocked') { [-15, 15].forEach(dx => { c.beginPath(); c.arc(dx, hy - 8, 8, 0, 7); c.fill(); }); c.beginPath(); c.ellipse(0, hy + 18, 9, 13, 0, 0, 7); c.fill(); }
  else { [-15, 15].forEach(dx => { c.beginPath(); c.arc(dx, hy - 8, 6, 0, 7); c.fill(); }); }
  c.lineWidth = 6;
  if (ex === 'happy') { c.beginPath(); c.arc(0, hy + 4, 20, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
  if (ex === 'sad' || ex === 'sweat') { c.beginPath(); c.arc(0, hy + 30, 16, 1.2 * Math.PI, 1.8 * Math.PI); c.stroke(); }
  if (ex === 'sweat') { c.fillStyle = '#5ec8ff'; c.beginPath(); c.ellipse(36, hy - 22, 7, 11, 0, 0, 7); c.fill(); }
  if (ex === 'cool') { c.fillStyle = SK; c.fillRect(-34, hy - 18, 28, 16); c.fillRect(6, hy - 18, 28, 16); c.fillRect(-6, hy - 14, 12, 4); c.beginPath(); c.arc(0, hy + 6, 18, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
  if (o.cap) { c.fillStyle = o.cap; c.beginPath(); c.arc(0, hy - 6, 48, Math.PI, 0); c.closePath(); c.fill(); c.lineWidth = 8; c.stroke(); c.fillRect(0, hy - 12, 70, 12); c.strokeRect(0, hy - 12, 70, 12); }
  if (o.crown) { c.save(); c.translate(0, hy - 60); c.beginPath(); c.moveTo(-40, 20); c.lineTo(-46, -26); c.lineTo(-20, 0); c.lineTo(0, -34); c.lineTo(20, 0); c.lineTo(46, -26); c.lineTo(40, 20); c.closePath(); c.fillStyle = '#ffc400'; c.fill(); c.lineWidth = 6; c.stroke(); c.restore(); }
  if (o.hand) { const a = armR, hx = sh[0] + Math.sin(a) * 115, hyy = sh[1] + Math.cos(a) * 115; c.save(); c.translate(hx, hyy); c.scale(1 / 1, 1); o.hand(c); c.restore(); }
  c.restore();
}
function lying(c, x, y, s, t, o = {}) { c.save(); c.translate(x, y); c.rotate(-Math.PI / 2); stick(c, 0, 0, s, o.pose || 'stand', t, o); c.restore(); }
function swimmer(c, x, y, s, t, seed) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.strokeStyle = SK; c.lineWidth = 13;
  const a = t * 6 + seed; c.beginPath(); c.moveTo(-60, 0); c.lineTo(60, 0); c.stroke();
  c.beginPath(); c.moveTo(40, 0); c.lineTo(40 + Math.cos(a) * 90, Math.sin(a) * 90); c.stroke(); c.beginPath(); c.moveTo(40, 0); c.lineTo(40 + Math.cos(a + Math.PI) * 90, Math.sin(a + Math.PI) * 90); c.stroke();
  c.beginPath(); c.arc(110, -20, 40, 0, 7); c.fillStyle = '#fff'; c.fill(); c.stroke(); c.fillStyle = SK; c.beginPath(); c.arc(120, -28, 6, 0, 7); c.fill(); c.lineWidth = 6; c.beginPath(); c.arc(118, -14, 14, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke();
  c.restore();
}

// ---------- moedas
function cent(c, x, y, r, rot = 0, flip = 1) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(Math.max(0.15, Math.abs(flip)), 1);
  c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = flip > 0 ? '#f2b632' : '#d99a1e'; c.fill(); c.lineWidth = Math.max(2, r * 0.12); c.strokeStyle = '#8a5a10'; c.stroke();
  c.beginPath(); c.arc(0, 0, r * 0.72, 0, 7); c.lineWidth = Math.max(1, r * 0.06); c.stroke();
  if (r > 14) { c.font = `${r}px Luckiest`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#8a5a10'; c.fillText('1', 0, r * 0.08); }
  c.restore();
}
function coinRain(c, t, n = 60, seed = 1, sp = 1, area = [0, W, -100, H]) {
  for (let i = 0; i < n; i++) {
    const x = area[0] + rnd(i * 7 + seed) * (area[1] - area[0]), speed = (500 + rnd(i * 3 + seed) * 700) * sp;
    const y = area[2] + ((rnd(i * 11 + seed) * (area[3] - area[2]) + t * speed) % (area[3] - area[2]));
    cent(c, x, y, 18 + rnd(i * 5) * 14, t * 3 + i, Math.cos(t * 10 + i));
  }
}
function coinPile(c, x, y, w, h, seed = 3) {
  c.save(); c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(x, y - h * 2, x + w / 2, y); c.closePath(); c.fillStyle = '#e0a62a'; c.fill(); c.clip();
  for (let i = 0; i < w * h / 900; i++) cent(c, x - w / 2 + rnd(i * 3 + seed) * w, y - rnd(i * 7 + seed) * h * 1.1, 16 + rnd(i) * 8, i, 1);
  c.restore();
}
function coinSea(c, level, t) { // nível de moedas subindo (y do topo)
  c.save(); c.beginPath(); c.moveTo(-100, H + 100); c.lineTo(-100, level); for (let x = -100; x <= W + 100; x += 60) c.lineTo(x, level + Math.sin(x * 0.02 + t * 2) * 14); c.lineTo(W + 100, H + 100); c.closePath();
  c.fillStyle = '#e0a62a'; c.fill(); c.clip();
  for (let i = 0; i < 160; i++) cent(c, rnd(i * 3) * W, level + rnd(i * 7) * (H - level + 100), 20 + rnd(i) * 10, i + t, 1);
  c.restore();
}
function counter(c, value, y, s = 1, label) {
  const txt = 'R$ ' + value.toLocaleString('pt-BR', { minimumFractionDigits: value < 1000 ? 2 : 0, maximumFractionDigits: value < 1000 ? 2 : 0 });
  c.save(); c.translate(540, y); c.scale(s, s);
  c.font = '108px Luckiest'; const w = Math.max(560, c.measureText(txt).width + 80);
  c.fillStyle = INK; rr(c, -w / 2 + 12, -82 + 14, w, 164, 30); c.fill();
  rr(c, -w / 2, -82, w, 164, 30); fillStroke(c, '#16b84e', 14);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(txt, 0, 8);
  if (label) { c.font = '46px Luckiest'; c.fillStyle = INK; c.fillText(label, 0, 130); }
  c.restore();
}
function timerBox(c, txt, x, y, s = 1, col = '#ff3030') { c.save(); c.translate(x, y); c.scale(s, s); rr(c, -170, -60, 340, 120, 24); fillStroke(c, '#111', 12); c.font = '80px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(txt, 0, 6); c.restore(); }

// ---------- cenários (GY = linha do chão)
const GY = 1450;
function sky(c, kind, t) {
  const cols = { day: ['#5cc8ff', '#c9efff'], night: ['#0b1030', '#2a2f6a'], sunset: ['#ff7a59', '#ffd27a'], storm: ['#4a3a20', '#a67a2a'] }[kind];
  const g = c.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]); c.fillStyle = g; c.fillRect(-100, -100, W + 200, GY + 120);
  if (kind === 'night') { for (let i = 0; i < 60; i++) { c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 3 + i); c.fillStyle = '#fff'; c.beginPath(); c.arc(rnd(i * 7) * W, rnd(i * 13) * 900, 2.5, 0, 7); c.fill(); } c.globalAlpha = 1; circle(c, 860, 260, 80, '#fff5c8', 8); }
  else if (kind === 'day') { circle(c, 880, 230, 90, '#ffd400', 8); for (let i = 0; i < 4; i++) { const cx = ((t * 30 + i * 330) % 1400) - 150, cy = 180 + i * 90; c.fillStyle = '#fff'; [[0, 0, 60], [55, -20, 70], [115, 0, 55]].forEach(([a, b, r]) => { c.beginPath(); c.arc(cx + a, cy + b, r, 0, 7); c.fill(); }); } }
  else if (kind === 'sunset') circle(c, 540, GY - 120, 220, '#ffb347', 8);
}
function city(c, t, kind = 'day') {
  sky(c, kind, t);
  const shades = kind === 'night' ? ['#1b2246', '#232c58', '#2c3668'] : ['#9fb8cc', '#7f9ab3', '#5f7c99'];
  for (let layer = 0; layer < 3; layer++) for (let i = 0; i < 8; i++) {
    const w = 140 + rnd(i * 3 + layer) * 120, h = 300 + rnd(i * 7 + layer * 5) * (500 - layer * 120), x = i * 150 - 60 + layer * 50;
    c.fillStyle = shades[layer]; c.fillRect(x, GY - h, w, h);
    for (let wy = GY - h + 30; wy < GY - 40; wy += 60) for (let wx = x + 20; wx < x + w - 30; wx += 46) { c.fillStyle = kind === 'night' ? (rnd(wx * wy) > 0.5 ? '#ffd86b' : '#2a3460') : 'rgba(255,255,255,0.35)'; c.fillRect(wx, wy, 22, 30); }
  }
  ground(c, '#4c4c55'); c.fillStyle = '#fff'; for (let x = -100; x < W + 100; x += 160) c.fillRect(x + (t * 0) % 160, GY + 120, 80, 14);
  c.fillStyle = '#b9b2a6'; c.fillRect(-100, GY - 10, W + 200, 40);
}
function ground(c, col) { c.fillStyle = col; c.fillRect(-100, GY, W + 200, H - GY + 200); }
function tree(c, x, s = 1) { c.save(); c.translate(x, GY); c.scale(s, s); rr(c, -18, -220, 36, 230, 10); fillStroke(c, '#7a5233', 8); circle(c, 0, -260, 110, '#3f8f4a', 8); circle(c, -60, -220, 70, '#4c9e55', 8); c.restore(); }
function room(c, wall, floor) { c.fillStyle = wall; c.fillRect(-100, -100, W + 200, GY + 100); ground(c, floor); c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(-100, GY - 30, W + 200, 30); }
function windowFrame(c, x, y, w, h, kind, t) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); sky(c, kind, t); c.restore(); rr(c, x, y, w, h, 8); c.lineWidth = 16; c.strokeStyle = '#fff'; c.stroke(); c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.lineWidth = 10; c.stroke(); }
function shelf(c, x, y, w, items, col) { rr(c, x, y, w, 20, 4); fillStroke(c, '#8a5a36', 6); for (let i = 0; i < items; i++) { rr(c, x + 20 + i * (w - 40) / items, y - 120, (w - 40) / items - 20, 120, 12); fillStroke(c, col, 6); rr(c, x + 30 + i * (w - 40) / items, y - 110, (w - 40) / items - 40, 90, 8); c.fillStyle = '#7fd4ff'; c.fill(); } }
function car(c, x, y, s, col, t, wheelSpin = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rr(c, -260, -120, 520, 120, 40); fillStroke(c, col, 12); c.beginPath(); c.moveTo(-150, -120); c.lineTo(-90, -210); c.lineTo(110, -210); c.lineTo(170, -120); c.closePath(); fillStroke(c, col, 12);
  rr(c, -80, -195, 85, 70, 8); fillStroke(c, '#bfe6ff', 6); rr(c, 20, -195, 85, 70, 8); fillStroke(c, '#bfe6ff', 6);
  [-160, 160].forEach(wx => { c.save(); c.translate(wx, 0); c.rotate(wheelSpin); circle(c, 0, 0, 56, '#222', 10); circle(c, 0, 0, 22, '#bbb', 6); c.restore(); });
  c.restore();
}
function house(c, x, s, col = '#f2d16b', roof = '#c0392b') { c.save(); c.translate(x, GY); c.scale(s, s); rr(c, -260, -360, 520, 360, 6); fillStroke(c, col, 12); c.beginPath(); c.moveTo(-300, -350); c.lineTo(0, -560); c.lineTo(300, -350); c.closePath(); fillStroke(c, roof, 12); rr(c, -50, -170, 100, 170, 8); fillStroke(c, '#8a5a36', 8); [-170, 170].forEach(wx => { rr(c, wx - 55, -280, 110, 90, 8); fillStroke(c, '#bfe6ff', 8); }); c.restore(); }
function mansion(c, t) { c.save(); c.translate(540, GY); rr(c, -480, -560, 960, 560, 10); fillStroke(c, '#fafafa', 12); c.beginPath(); c.moveTo(-520, -550); c.lineTo(0, -760); c.lineTo(520, -550); c.closePath(); fillStroke(c, '#5a6a7a', 12);
  for (let i = 0; i < 5; i++) { rr(c, -420 + i * 180, -480, 120, 150, 8); fillStroke(c, '#bfe6ff', 8); rr(c, -420 + i * 180, -280, 120, 150, 8); fillStroke(c, '#bfe6ff', 8); }
  for (let i = 0; i < 6; i++) { rr(c, -470 + i * 188, -560, 26, 560, 6); fillStroke(c, '#e6e6e6', 6); } c.restore();
  rr(c, 100, GY + 40, 860, 180, 40); fillStroke(c, '#3ec1f0', 12); for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(180 + i * 130 + Math.sin(t * 2 + i) * 10, GY + 120, 30, Math.PI, 0); c.lineWidth = 6; c.strokeStyle = '#bff0ff'; c.stroke(); } }
function bankBuilding(c, x, s, happy, t) { c.save(); c.translate(x, GY); c.scale(s, s); rr(c, -330, -520, 660, 520, 6); fillStroke(c, '#e8e2d6', 12); c.beginPath(); c.moveTo(-380, -510); c.lineTo(0, -700); c.lineTo(380, -510); c.closePath(); fillStroke(c, '#d6cbb8', 12);
  for (let i = 0; i < 5; i++) { rr(c, -280 + i * 130, -440, 40, 440, 6); fillStroke(c, '#f4efe6', 6); } rr(c, -200, -500, 400, 70, 10); fillStroke(c, '#16b84e', 8);
  c.font = '56px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('BANCO', 0, -462);
  if (happy) { circle(c, -60, -600, 14, INK, 1); circle(c, 60, -600, 14, INK, 1); c.beginPath(); c.arc(0, -590, 50, 0.15 * Math.PI, 0.85 * Math.PI); c.lineWidth = 12; c.strokeStyle = INK; c.stroke(); }
  c.restore(); }
function bills(c, t, n = 18, seed = 2) { for (let i = 0; i < n; i++) { const x = rnd(i * 5 + seed) * W, sp = 200 + rnd(i * 9 + seed) * 250, y = ((rnd(i * 13 + seed) * H + t * sp) % (H + 200)) - 100; c.save(); c.translate(x + Math.sin(t * 2 + i) * 40, y); c.rotate(Math.sin(t * 3 + i) * 0.8); rr(c, -80, -40, 160, 80, 8); fillStroke(c, '#5fcf7a', 6); circle(c, 0, 0, 22, '#3fa85a', 4); c.font = '30px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText('10', 0, 3); c.restore(); } }
function stopwatch(c, x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); circle(c, 0, 0, 220, '#fff', 16); rr(c, -40, -280, 80, 60, 10); fillStroke(c, '#ddd', 10); for (let i = 0; i < 60; i++) { c.save(); c.rotate(i * Math.PI / 30); c.fillStyle = INK; c.fillRect(-3, -200, 6, i % 5 ? 14 : 30); c.restore(); } c.save(); c.rotate(t * 40); c.beginPath(); c.moveTo(0, 20); c.lineTo(0, -180); c.lineWidth = 10; c.strokeStyle = '#e0262b'; c.stroke(); c.restore(); circle(c, 0, 0, 16, INK, 1); c.restore(); }
function bigClock(c, x, y, s, t, sp = 1) { c.save(); c.translate(x, y); c.scale(s, s); circle(c, 0, 0, 200, '#fff', 16); for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * Math.PI / 6); c.fillStyle = INK; c.fillRect(-5, -180, 10, 30); c.restore(); } c.save(); c.rotate(t * 6 * sp); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -160); c.lineWidth = 10; c.strokeStyle = INK; c.stroke(); c.restore(); c.save(); c.rotate(t * 0.5 * sp); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -100); c.lineWidth = 16; c.strokeStyle = INK; c.stroke(); c.restore(); circle(c, 0, 0, 14, '#e0262b', 1); c.restore(); }
function pastelStand(c, x, s) { c.save(); c.translate(x, GY); c.scale(s, s); for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-360 + i * 120, -700); c.lineTo(-240 + i * 120, -700); c.lineTo(-240 + i * 120, -600); c.quadraticCurveTo(-300 + i * 120, -560, -360 + i * 120, -600); c.closePath(); fillStroke(c, i % 2 ? '#fff' : '#16b84e', 10); }
  rr(c, -340, -600, 30, 600, 8); fillStroke(c, '#8a5a36', 8); rr(c, 310, -600, 30, 600, 8); fillStroke(c, '#8a5a36', 8); rr(c, -380, -330, 760, 330, 24); fillStroke(c, '#ffd400', 14);
  c.font = '80px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText('PASTEL', 0, -230); c.font = '56px Luckiest'; c.fillText('R$ 8', 0, -130); c.restore(); }
function pastelIcon(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-150, 40); c.quadraticCurveTo(-150, -110, 0, -110); c.quadraticCurveTo(150, -110, 150, 40); c.closePath(); fillStroke(c, '#f2b84b', 12); c.restore(); }
function phoneIcon(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); rr(c, -60, -110, 120, 220, 20); fillStroke(c, '#222', 10); rr(c, -48, -95, 96, 190, 10); c.fillStyle = '#7fd4ff'; c.fill(); c.restore(); }
function bed(c, x, s) { c.save(); c.translate(x, GY); c.scale(s, s); rr(c, -420, -200, 840, 200, 30); fillStroke(c, '#8a5a36', 12); rr(c, -400, -240, 800, 80, 30); fillStroke(c, '#f7f4ee', 10); rr(c, -440, -420, 60, 420, 20); fillStroke(c, '#6b4428', 10); c.restore(); }
function throne(c, x, s) { c.save(); c.translate(x, GY); c.scale(s, s); rr(c, -200, -620, 400, 620, 40); fillStroke(c, '#ffc400', 14); rr(c, -150, -560, 300, 420, 30); fillStroke(c, '#c0392b', 10); rr(c, -240, -180, 480, 60, 20); fillStroke(c, '#e0a62a', 10); c.restore(); }
function truck(c, x, s, t, tilt) { c.save(); c.translate(x, GY); c.scale(s, s); rr(c, 160, -260, 220, 200, 20); fillStroke(c, '#e0262b', 12); rr(c, 200, -230, 120, 80, 8); fillStroke(c, '#bfe6ff', 6);
  c.save(); c.translate(-280, -80); c.rotate(-tilt); rr(c, 0, -220, 440, 200, 10); fillStroke(c, '#ffb000', 12); coinPile(c, 220, -210, 420, 90); c.restore();
  [-180, 60, 260].forEach(wx => circle(c, wx, -40, 50, '#222', 10)); c.restore(); }
function slide(c, t) { c.beginPath(); c.moveTo(80, 620); c.quadraticCurveTo(540, 700, 640, 1100); c.quadraticCurveTo(720, 1350, 980, 1380); c.lineWidth = 90; c.strokeStyle = '#ff3ea5'; c.stroke(); c.lineWidth = 60; c.strokeStyle = '#ff7ac4'; c.stroke(); }
function slidePoint(p) { const P0 = [80, 620], P1 = [540, 700], P2 = [640, 1100], Q1 = [720, 1350], Q2 = [980, 1380]; if (p < 0.5) { const u = p * 2; return [lerp(lerp(P0[0], P1[0], u), lerp(P1[0], P2[0], u), u), lerp(lerp(P0[1], P1[1], u), lerp(P1[1], P2[1], u), u)]; } const u = (p - 0.5) * 2; return [lerp(lerp(P2[0], Q1[0], u), lerp(Q1[0], Q2[0], u), u), lerp(lerp(P2[1], Q1[1], u), lerp(Q1[1], Q2[1], u), u)]; }
function bulb(c, x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * Math.PI / 4 + t); rr(c, 90, -6, 50, 12, 6); c.fillStyle = '#ffd400'; c.fill(); c.restore(); } circle(c, 0, -10, 70, '#fff36b', 10); rr(c, -30, 50, 60, 40, 8); fillStroke(c, '#999', 8); c.restore(); }
function buttonX(c, text, x, y, s, color) { if (!s) return; c.save(); c.translate(x, y); c.scale(s, s); c.font = '54px Luckiest'; const w = Math.max(380, c.measureText(text).width + 70); c.fillStyle = INK; rr(c, -w / 2 + 10, -64 + 14, w, 128, 64); c.fill(); rr(c, -w / 2, -64, w, 128, 64); fillStroke(c, color, 16); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(text, 0, 6); c.restore(); }
