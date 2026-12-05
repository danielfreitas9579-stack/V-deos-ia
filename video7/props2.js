// Objetos novos do vídeo 2
function brazilPath(c) {
  // mapa estilizado (forma simplificada, cartoon)
  const P = [[-60,-330],[60,-350],[170,-300],[230,-220],[330,-170],[380,-80],[360,10],[300,90],[250,190],[170,260],[90,340],[20,420],[-30,380],[-60,300],[-120,240],[-200,200],[-250,120],[-330,60],[-380,-30],[-350,-120],[-280,-180],[-200,-230],[-130,-300]];
  c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath();
}
function brazilMap(c, x, y, s, tear, t) {
  // tear 0..1: metades se afastam com rasgo em zigue-zague
  const zig = []; for (let i = 0; i <= 12; i++) zig.push([(i % 2 ? 22 : -22), -420 + i * 75]);
  const half = (side) => {
    c.save(); c.translate(x + side * tear * 90, y + side * tear * 20); c.rotate(side * tear * 0.1); c.scale(s, s);
    c.save();
    c.beginPath(); c.moveTo(side * 600, -600); zig.forEach(([zx, zy]) => c.lineTo(zx, zy)); c.lineTo(side * 600, 600); c.closePath(); c.clip();
    brazilPath(c); c.fillStyle = side < 0 ? '#2fbf5a' : '#26a84d'; c.fill();
    c.fillStyle = 'rgba(255,255,255,0.18)'; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(-200 + k * 80, -150 + (k % 3) * 120, 30, 0, 7); c.fill(); }
    brazilPath(c); c.lineWidth = 18; c.strokeStyle = INK; c.stroke();
    if (tear > 0.02) { c.beginPath(); zig.forEach(([zx, zy], i) => i ? c.lineTo(zx, zy) : c.moveTo(zx, zy)); c.lineWidth = 14; c.strokeStyle = INK; c.stroke(); }
    c.restore(); c.restore();
  };
  half(-1); half(1);
}
function crown(c, x, y, s, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.beginPath(); c.moveTo(-150, 60); c.lineTo(-170, -80); c.lineTo(-85, -10); c.lineTo(0, -110); c.lineTo(85, -10); c.lineTo(170, -80); c.lineTo(150, 60); c.closePath();
  fillStroke(c, '#ffc400', 14);
  [-170, 0, 170].forEach((px, i) => circle(c, px, [-80, -110, -80][i], 20, '#ff3b30', 8));
  rr(c, -150, 30, 300, 40, 10); fillStroke(c, '#ffb000', 10);
  c.restore();
}
function safe(c, x, y, s, full, t, open = true) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rr(c, -200, -200, 400, 400, 30); fillStroke(c, '#8a96a8', 16);
  rr(c, -165, -165, 330, 330, 20); fillStroke(c, '#2b2f3a', 12);
  if (full) {
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3 - (r === 2 ? 1 : 0); k++) { const cx = -100 + k * 100 + (r === 2 ? 50 : 0), cy = 100 - r * 90; circle(c, cx, cy, 52, '#ffc400', 10); c.font = '56px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText('$', cx, cy + 4); }
    c.save(); c.translate(0, -110); c.rotate(-0.15); bill(c, 0, 0, 1.2, 0); c.restore();
  } else {
    // teia de aranha + mosca
    c.strokeStyle = '#ddd'; c.lineWidth = 4;
    for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(-160, -160); c.lineTo(-160 + Math.cos(k * 0.3) * 220, -160 + Math.sin(k * 0.3) * 220); c.stroke(); }
    for (let r = 50; r <= 200; r += 50) { c.beginPath(); c.arc(-160, -160, r, 0, Math.PI / 2); c.stroke(); }
    const fx = 40 + Math.sin(t * 7) * 70, fy = 40 + Math.cos(t * 9) * 50;
    circle(c, fx, fy, 14, INK, 1); c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.ellipse(fx - 12, fy - 14, 12, 7, -0.5, 0, 7); c.ellipse(fx + 12, fy - 14, 12, 7, 0.5, 0, 7); c.fill();
  }
  // porta aberta
  if (open) { c.beginPath(); c.moveTo(200, -200); c.lineTo(300, -160); c.lineTo(300, 240); c.lineTo(200, 200); c.closePath(); fillStroke(c, '#a3aebf', 14); circle(c, 260, 20, 28, '#ccd3de', 8); }
  c.restore();
}
function picanha(c, x, y, s, rot) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.beginPath(); c.moveTo(-90, -40); c.quadraticCurveTo(0, -80, 90, -40); c.lineTo(80, 40); c.quadraticCurveTo(0, 60, -80, 40); c.closePath(); fillStroke(c, '#c2413a', 10);
  c.beginPath(); c.moveTo(-90, -40); c.quadraticCurveTo(0, -80, 90, -40); c.lineTo(85, -10); c.quadraticCurveTo(0, -50, -85, -10); c.closePath(); fillStroke(c, '#fff3d6', 8);
  c.strokeStyle = '#7a1f1a'; c.lineWidth = 6; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(k * 40 - 20, 0); c.lineTo(k * 40 + 20, 30); c.stroke(); }
  c.restore();
}
function grill(c, x, y, s, t, empty) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rr(c, -320, -40, 640, 160, 30); fillStroke(c, '#555', 16);
  rr(c, -280, 120, 30, 200, 10); fillStroke(c, '#333', 10); rr(c, 250, 120, 30, 200, 10); fillStroke(c, '#333', 10);
  if (!empty) {
    for (let i = 0; i < 6; i++) { const ph = (t * 3 + i * 0.4) % 1; c.globalAlpha = 1 - ph; c.fillStyle = '#ddd'; c.beginPath(); c.arc(-250 + i * 100 + Math.sin(t * 4 + i) * 20, -80 - ph * 260, 30 + ph * 40, 0, 7); c.fill(); }
    c.globalAlpha = 1;
    for (let i = 0; i < 5; i++) { c.fillStyle = ['#ff6a00', '#ffb000'][i % 2]; c.beginPath(); c.arc(-240 + i * 120, -20, 34 + 6 * Math.sin(t * 20 + i), 0, 7); c.fill(); }
  } else {
    c.font = '70px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#999'; c.fillText('SEM CARVÃO', 0, 45);
  }
  c.beginPath(); for (let i = -6; i <= 6; i++) { c.moveTo(i * 48, -40); c.lineTo(i * 48, 0); } c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  c.restore();
}
function moto(c, x, y, s, t, col = '#e0262b') {
  c.save(); c.translate(x, y); c.scale(s, s);
  const sp = t * 18;
  [-170, 170].forEach(wx => { circle(c, wx, 80, 80, '#222', 14); circle(c, wx, 80, 30, '#bbb', 8); c.save(); c.translate(wx, 80); c.rotate(sp); c.beginPath(); c.moveTo(-60, 0); c.lineTo(60, 0); c.moveTo(0, -60); c.lineTo(0, 60); c.lineWidth = 6; c.strokeStyle = '#bbb'; c.stroke(); c.restore(); });
  c.beginPath(); c.moveTo(-200, 40); c.lineTo(-120, -40); c.lineTo(80, -40); c.lineTo(170, 60); c.lineTo(-80, 60); c.closePath(); fillStroke(c, col, 14);
  rr(c, -150, -80, 160, 50, 20); fillStroke(c, '#222', 10);
  c.beginPath(); c.moveTo(110, -20); c.lineTo(150, -120); c.lineTo(200, -130); c.lineWidth = 16; c.strokeStyle = INK; c.stroke();
  circle(c, 185, -40, 22, '#ffd400', 8);
  c.restore();
}
function fuelPump(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rr(c, -130, -260, 260, 520, 30); fillStroke(c, '#e0262b', 16);
  rr(c, -90, -210, 180, 120, 14); fillStroke(c, '#d9f2ff', 10);
  c.font = '64px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText('0,00', 0, -146);
  c.beginPath(); c.moveTo(130, -60); c.quadraticCurveTo(230, -40, 210, 120); c.lineWidth = 18; c.strokeStyle = INK; c.stroke();
  rr(c, 180, 110, 60, 90, 14); fillStroke(c, '#333', 10);
  c.restore();
}
function calendar(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rr(c, -150, -170, 300, 340, 24); fillStroke(c, '#fff', 14);
  rr(c, -150, -170, 300, 90, 24); fillStroke(c, '#e0262b', 14);
  const d = 1 + Math.floor(t * 10) % 30;
  c.font = '160px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText(String(d), 0, 50);
  c.restore();
}
function bridge(c, t) {
  // ponte que termina no nada, sobre um abismo
  c.fillStyle = '#5e4b3c'; c.beginPath(); c.moveTo(-100, 1100); c.lineTo(260, 1100); c.lineTo(200, 2100); c.lineTo(-100, 2100); c.closePath(); c.fill();
  c.lineWidth = 16; c.strokeStyle = INK; c.stroke();
  c.fillStyle = '#5e4b3c'; c.beginPath(); c.moveTo(W + 100, 1250); c.lineTo(980, 1250); c.lineTo(1020, 2100); c.lineTo(W + 100, 2100); c.closePath(); c.fill(); c.stroke();
  rr(c, 200, 1040, 560, 60, 10); fillStroke(c, '#c98a4b', 14);
  for (let i = 0; i < 6; i++) { rr(c, 230 + i * 90, 1100, 26, 200, 8); fillStroke(c, '#8a5a2b', 10); }
  // pedaço quebrado caindo
  const fy = 1120 + ((t * 300) % 800);
  c.save(); c.translate(820, fy); c.rotate(t * 3); rr(c, -50, -18, 100, 36, 8); fillStroke(c, '#c98a4b', 10); c.restore();
}
function hotdog(c, x, y, s, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  rr(c, -120, -30, 240, 70, 35); fillStroke(c, '#f2c27a', 10);
  rr(c, -135, -45, 270, 45, 22); fillStroke(c, '#c2413a', 10);
  c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(-100 + i * 25, -25 + (i % 2 ? -10 : 10)); c.lineWidth = 8; c.strokeStyle = '#ffd400'; c.stroke();
  c.restore();
}
function stand(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  // toldo listrado
  for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-360 + i * 120, -300); c.lineTo(-240 + i * 120, -300); c.lineTo(-240 + i * 120, -200); c.quadraticCurveTo(-300 + i * 120, -160, -360 + i * 120, -200); c.closePath(); fillStroke(c, i % 2 ? '#fff' : '#e0262b', 10); }
  rr(c, -340, -200, 30, 380, 8); fillStroke(c, '#8a5a2b', 8); rr(c, 310, -200, 30, 380, 8); fillStroke(c, '#8a5a2b', 8);
  rr(c, -380, 60, 760, 240, 24); fillStroke(c, '#ffb000', 14);
  c.font = '72px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText('CACHORRO-QUENTE', 0, 140);
  c.font = '54px Luckiest'; c.fillText('R$ 1', 0, 230);
  c.restore();
}
function chefHat(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  circle(c, -50, -40, 50, '#fff', 10); circle(c, 50, -40, 50, '#fff', 10); circle(c, 0, -70, 55, '#fff', 10);
  rr(c, -70, -20, 140, 60, 10); fillStroke(c, '#fff', 10);
  c.restore();
}
function sunglasses(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rr(c, -150, -30, 130, 70, 25); fillStroke(c, '#111', 8); rr(c, 20, -30, 130, 70, 25); fillStroke(c, '#111', 8);
  c.beginPath(); c.moveTo(-20, -5); c.lineTo(20, -5); c.lineWidth = 12; c.strokeStyle = INK; c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(-130, -20, 30, 12); c.fillRect(40, -20, 30, 12);
  c.restore();
}
function bill(c, x, y, s, rot) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  rr(c, -90, -45, 180, 90, 8); fillStroke(c, '#5fcf7a', 8);
  circle(c, 0, 0, 26, '#3fa85a', 6);
  c.font = '34px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText('$', 0, 3);
  c.restore();
}
function moneyRain(c, t, n = 26) {
  for (let i = 0; i < n; i++) {
    const x = rnd(i * 5 + 1) * W, sp = 250 + rnd(i * 9) * 300;
    const y = ((rnd(i * 13) * H + t * sp) % (H + 200)) - 100;
    bill(c, x + Math.sin(t * 2 + i) * 40, y, 0.8, Math.sin(t * 3 + i) * 0.8);
  }
}
function patch(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.rotate(0.2); rr(c, -45, -40, 90, 80, 8); fillStroke(c, '#c9a36b', 8); c.setLineDash([10, 8]); rr(c, -35, -30, 70, 60, 6); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); c.setLineDash([]); c.restore(); }
function sleepyPerson(c, x, y, s, t, seed, col) {
  const bob = Math.sin(t * 2 + seed) * 8;
  c.save(); c.translate(x, y + bob); c.scale(s, s); c.rotate(Math.sin(t * 1.5 + seed) * 0.08);
  rr(c, -90, 60, 180, 260, 40); fillStroke(c, col, 12);
  rr(c, -80, -120, 160, 160, 30); fillStroke(c, ['#f5c9a3', '#c98a5a', '#8d5a3b', '#e9a877'][seed % 4], 12);
  c.lineWidth = 10; c.strokeStyle = INK;
  c.beginPath(); c.arc(-30, -45, 18, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke(); c.beginPath(); c.arc(30, -45, 18, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke();
  c.beginPath(); c.ellipse(0, 0, 14, 10 + 4 * Math.sin(t * 3 + seed), 0, 0, 7); fillStroke(c, '#5a0f14', 6);
  c.restore();
}
function zzz(c, x, y, t, seed) {
  for (let i = 0; i < 2; i++) {
    const ph = (t * 0.8 + i / 2 + seed * 0.13) % 1;
    c.globalAlpha = Math.sin(ph * Math.PI);
    outlined(c, 'Z', x + ph * 60, y - ph * 120, 50 + ph * 40, '#fff', INK, 10);
  }
  c.globalAlpha = 1;
}
function thumb(c, x, y, s, rot = -0.2, skin = '#f5c9a3') {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  rr(c, -60, -20, 120, 130, 30); fillStroke(c, skin, 12); rr(c, -30, -130, 55, 130, 26); fillStroke(c, skin, 12);
  c.restore();
}
