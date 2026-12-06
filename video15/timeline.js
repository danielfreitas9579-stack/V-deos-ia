// Vídeo 15: "COMO FAZER VÍDEOS DE IA COM O CLAUDE" — tutorial animado só com telas (sem personagens)
const DURS = (window.TIMING && TIMING.durs) || [];
const LINES = (window.TIMING && TIMING.lines) || {};
const EV = {};
const KEYS = ['l00', 'l01', 'l02', 'l03', 'l04', 'l05', 'l06', 'l07', 'l08', 'l09', 'l10', 'l11', 'l12', 'l13', 'l14', 'l15'];
const UI = 'Inter', MONO = '"DejaVu Sans Mono", monospace';
const ORANGE = '#e8794f';

// páginas de legenda distribuídas pela duração da fala (palavras com *asterisco* = destaque amarelo)
function P(i, texts) {
  const dur = LINES[KEYS[i]] || 4, words = texts.map(s => s.split(' ').length), tot = words.reduce((a, b) => a + b, 0);
  let acc = 0;
  return texts.map((s, j) => {
    const st = 0.05 + dur * acc / tot; acc += words[j];
    return [st, s.split(' ').map(w => [w.replace(/\*/g, ''), w.includes('*'), 0])];
  });
}
const prog = (lt, a, b) => clamp((lt - a) / (b - a), 0, 1);
const typed = (str, lt, t0, cps = 22) => str.slice(0, Math.max(0, Math.floor((lt - t0) * cps)));
const blink = t => Math.floor(t * 2.4) % 2 === 0;

// ---------- peças de interface
function techBg(c, t, a = '#0d1030', b = '#1b2160') {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b);
  c.fillStyle = g; c.fillRect(-200, -200, W + 400, H + 400);
  c.strokeStyle = 'rgba(120,160,255,0.10)'; c.lineWidth = 2;
  const off = (t * 40) % 90;
  for (let x = -90; x < W + 90; x += 90) { c.beginPath(); c.moveTo(x, -100); c.lineTo(x, H + 100); c.stroke(); }
  for (let y = -90 + off; y < H + 90; y += 90) { c.beginPath(); c.moveTo(-100, y); c.lineTo(W + 100, y); c.stroke(); }
  for (let i = 0; i < 26; i++) { const x = rnd(i * 3.1) * W, y = (rnd(i * 7.7) * H - t * (30 + rnd(i) * 60)) % H; c.fillStyle = `rgba(140,200,255,${0.25 + 0.35 * rnd(i * 5)})`; c.beginPath(); c.arc(x, y < 0 ? y + H : y, 3 + rnd(i * 9) * 4, 0, 7); c.fill(); }
}
function win(c, x, y, w, h, title, body = '#fff', bar = '#e9ecf5') {
  c.save(); c.fillStyle = 'rgba(0,0,0,0.35)'; rr(c, x + 14, y + 18, w, h, 26); c.fill(); c.restore();
  rr(c, x, y, w, h, 26); fillStroke(c, body, 12);
  c.save(); rr(c, x, y, w, h, 26); c.clip(); c.fillStyle = bar; c.fillRect(x, y, w, 70); c.restore();
  c.beginPath(); c.moveTo(x, y + 70); c.lineTo(x + w, y + 70); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  ['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => circle(c, x + 42 + i * 40, y + 35, 12, col, 5));
  if (title) { c.font = `32px ${UI}`; c.fillStyle = '#333'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(title, x + w / 2 + 40, y + 37); }
}
function sparkle(c, x, y, r, rot = 0, col = ORANGE) {
  c.save(); c.translate(x, y); c.rotate(rot); c.beginPath();
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, rr_ = i % 2 ? r * 0.32 : r; c.lineTo(Math.cos(a) * rr_, Math.sin(a) * rr_); }
  c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = r * 0.08; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.restore();
}
function claudeBadge(c, x, y, s = 1, t = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rr(c, -150, -150, 300, 300, 70); fillStroke(c, '#f5efe6', 16);
  sparkle(c, 0, 0, 105, t * 0.6); c.restore();
}
function badge(c, txt, lt, y = 240, col = '#ffd400') {
  const s = pop(lt - 0.05, 0.25); if (s <= 0) return;
  c.save(); c.translate(540, y); c.scale(s, s); c.rotate(-0.04);
  c.font = `86px Luckiest`; const w = c.measureText(txt).width + 90;
  rr(c, -w / 2, -62, w, 124, 30); fillStroke(c, col, 14);
  outlined(c, txt, 0, 6, 86, '#fff', INK, 18); c.restore();
}
function laptop(c, cx, cy, sw, sh, screen) {
  const x = cx - sw / 2, y = cy - sh / 2;
  rr(c, x - 36, y - 36, sw + 72, sh + 72, 34); fillStroke(c, '#2b2f3a', 14);
  c.save(); rr(c, x, y, sw, sh, 10); c.clip(); screen(c, x, y, sw, sh); c.restore();
  rr(c, x, y, sw, sh, 10); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  c.beginPath(); c.moveTo(x - 110, y + sh + 36); c.lineTo(x + sw + 110, y + sh + 36); c.lineTo(x + sw + 60, y + sh + 110); c.lineTo(x - 60, y + sh + 110); c.closePath(); fillStroke(c, '#c9ced8', 14);
  rr(c, cx - 110, y + sh + 50, 220, 24, 12); c.fillStyle = '#9aa1ad'; c.fill();
}
function phoneFrame(c, cx, cy, w, h, screen, rot = 0) {
  c.save(); c.translate(cx, cy); c.rotate(rot);
  rr(c, -w / 2 - 22, -h / 2 - 22, w + 44, h + 44, 56); fillStroke(c, '#1d1f27', 14);
  c.save(); rr(c, -w / 2, -h / 2, w, h, 38); c.clip(); screen(c, -w / 2, -h / 2, w, h); c.restore();
  rr(c, -50, -h / 2 + 10, 100, 26, 13); c.fillStyle = '#1d1f27'; c.fill();
  c.restore();
}
function wrapLines(c, text, maxW) {
  const out = [], ws = text.split(' '); let cur = '';
  ws.forEach(w => { const tst = cur ? cur + ' ' + w : w; if (c.measureText(tst).width > maxW && cur) { out.push(cur); cur = w; } else cur = tst; });
  if (cur) out.push(cur); return out;
}
function textBlock(c, text, x, y, maxW, size, col = '#222', lh = 1.3, font = UI) {
  c.font = `${size}px ${font}`; c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'top';
  const ls = wrapLines(c, text, maxW); ls.forEach((l, i) => c.fillText(l, x, y + i * size * lh)); return ls.length * size * lh;
}
function bubbleMsg(c, text, x, y, maxW, me, s = 1) {
  c.save(); c.font = `38px ${UI}`; const ls = wrapLines(c, text, maxW - 60);
  const w = Math.min(maxW, Math.max(...ls.map(l => c.measureText(l).width)) + 60), h = ls.length * 50 + 36;
  const bx = me ? x - w : x; c.translate(bx + (me ? w : 0), y); c.scale(s, s); c.translate(-(bx + (me ? w : 0)), -y);
  rr(c, bx, y, w, h, 26); fillStroke(c, me ? '#e9ddcf' : '#fff', 6);
  c.fillStyle = '#222'; c.textAlign = 'left'; c.textBaseline = 'top'; ls.forEach((l, i) => c.fillText(l, bx + 30, y + 20 + i * 50));
  c.restore(); return h;
}
function chip(c, txt, x, y, s, col = '#fff', fs = 52) {
  if (s <= 0) return; c.save(); c.translate(x, y); c.scale(s, s);
  c.font = `${fs}px Luckiest`; const w = c.measureText(txt).width + 64;
  rr(c, -w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); fillStroke(c, col, 10);
  outlined(c, txt, 0, 4, fs, '#fff', INK, fs * 0.22); c.restore();
}
function bigX(c, x, y, r, s) {
  if (s <= 0) return; c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round';
  [[34, INK], [20, '#ff2d2d']].forEach(([lw, col]) => { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.moveTo(-r, -r); c.lineTo(r, r); c.moveTo(r, -r); c.lineTo(-r, r); c.stroke(); });
  c.restore();
}
function check(c, x, y, r, s, col = '#28c840') {
  if (s <= 0) return; c.save(); c.translate(x, y); c.scale(s, s); circle(c, 0, 0, r, col, 10);
  c.beginPath(); c.moveTo(-r * 0.45, 0); c.lineTo(-r * 0.1, r * 0.35); c.lineTo(r * 0.5, -r * 0.35); c.lineWidth = r * 0.22; c.strokeStyle = '#fff'; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); c.restore();
}
function playTri(c, x, y, r, col = '#fff') { c.beginPath(); c.moveTo(x - r * 0.5, y - r * 0.7); c.lineTo(x + r * 0.8, y); c.lineTo(x - r * 0.5, y + r * 0.7); c.closePath(); fillStroke(c, col, 8); }
function miniCity(c, x, y, w, h, t, p = 1) {
  c.save(); rr(c, x, y, w, h, 16); c.clip();
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#5ec8ff'); g.addColorStop(1, '#c7f0ff'); c.fillStyle = g; c.fillRect(x, y, w, h);
  if (p > 0.15) circle(c, x + w * 0.8, y + h * 0.25, h * 0.11, '#ffd400', 6);
  const bw = w / 7; for (let i = 0; i < 7; i++) { const q = clamp((p - 0.25 - i * 0.05) / 0.2, 0, 1); if (q <= 0) continue; const bh = h * (0.3 + 0.35 * rnd(i * 4.3)) * easeOutBack(q); c.beginPath(); c.rect(x + i * bw + 6, y + h - bh, bw - 12, bh); fillStroke(c, ['#ff8a00', '#8a3ffc', '#1e6bff', '#16b84e', '#ff3ea5', '#00b8b0', '#ff3b30'][i], 6); }
  if (p > 0.75) for (let i = 0; i < 6; i++) { const yy = y + ((t * 300 + i * 90) % h); coin(c, x + w * (0.12 + 0.15 * i), yy, 22, t); }
  c.restore(); rr(c, x, y, w, h, 16); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
}
function thumb(c, x, y, w, h, i, t, s) {
  if (s <= 0) return; const cols = [PAL.orange, PAL.blue, PAL.pink, PAL.green, PAL.purple, PAL.red][i % 6];
  c.save(); c.translate(x + w / 2, y + h / 2); c.scale(s, s); c.translate(-w / 2, -h / 2);
  rr(c, 0, 0, w, h, 22); fillStroke(c, cols[0], 10);
  c.save(); rr(c, 0, 0, w, h, 22); c.clip(); c.fillStyle = cols[1];
  for (let k = 0; k < 8; k++) { const a0 = t * 0.4 + k * Math.PI / 4; c.beginPath(); c.moveTo(w / 2, h * 0.45); c.lineTo(w / 2 + Math.cos(a0) * 600, h * 0.45 + Math.sin(a0) * 600); c.lineTo(w / 2 + Math.cos(a0 + 0.39) * 600, h * 0.45 + Math.sin(a0 + 0.39) * 600); c.fill(); }
  c.restore();
  outlined(c, 'E SE...?', w / 2, 52, 50, '#ffd400', INK, 12);
  const cx = w / 2, cy = h * 0.5;
  if (i === 0) coin(c, cx, cy, 60, t);
  else if (i === 1) { circle(c, cx, cy, 58, '#333', 10); c.beginPath(); c.moveTo(cx + 30, cy - 45); c.quadraticCurveTo(cx + 60, cy - 90, cx + 80, cy - 80); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); circle(c, cx + 84, cy - 82, 12 + 4 * Math.sin(t * 20), '#ffb000', 4); }
  else if (i === 2) heart(c, cx, cy, 1.0);
  else if (i === 3) { circle(c, cx, cy, 60, '#fff', 10); c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(t * 3) * 40, cy + Math.sin(t * 3) * 40); c.moveTo(cx, cy); c.lineTo(cx, cy - 30); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); }
  else if (i === 4) { rr(c, cx - 34, cy - 62, 68, 124, 12); fillStroke(c, '#222', 8); rr(c, cx - 24, cy - 50, 48, 96, 6); c.fillStyle = '#7fd4ff'; c.fill(); }
  else { starPath(c, cx, cy, 64, 30, 8, t); fillStroke(c, '#ffd400', 8); }
  rr(c, 14, h - 62, w - 28, 46, 23); c.fillStyle = 'rgba(0,0,0,0.6)'; c.fill();
  c.font = `30px ${UI}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('▶ ' + ['2,1 MI', '980 MIL', '1,4 MI', '760 MIL', '3,2 MI', '1,1 MI'][i % 6], w / 2, h - 38);
  c.restore();
}
function heart(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, 40); c.bezierCurveTo(-90, -20, -50, -80, 0, -40); c.bezierCurveTo(50, -80, 90, -20, 0, 40); fillStroke(c, '#ff3e6c', 8); c.restore(); }
function wave(c, x, y, w, h, t, amp, col = '#7fd4ff', n = 48) {
  const bw = w / n;
  for (let i = 0; i < n; i++) {
    const v = amp * (0.25 + 0.75 * Math.abs(Math.sin(i * 0.7 + t * 9) * Math.cos(i * 0.23 - t * 5))) + 0.04;
    const bh = Math.max(8, h * v); rr(c, x + i * bw + bw * 0.18, y - bh / 2, bw * 0.64, bh, bw * 0.3); c.fillStyle = col; c.fill();
  }
}
function drawPath(c, pts, p, col = INK, lw = 12) {
  // desenha a polilinha até a fração p do comprimento
  let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  let rem = L * p; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); let end = pts[0];
  for (let i = 1; i < pts.length && rem > 0; i++) { const f = Math.min(1, rem / seg[i - 1]); end = [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; c.lineTo(end[0], end[1]); rem -= seg[i - 1]; }
  c.lineWidth = lw; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); return end;
}
function pencil(c, x, y) { c.save(); c.translate(x, y); c.rotate(-0.7); rr(c, -14, -150, 28, 120, 6); fillStroke(c, '#ffd400', 6); c.beginPath(); c.moveTo(-14, -30); c.lineTo(14, -30); c.lineTo(0, 0); c.closePath(); fillStroke(c, '#f1c9a0', 6); c.restore(); }
function cursorArrow(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 70); c.lineTo(18, 54); c.lineTo(32, 84); c.lineTo(44, 78); c.lineTo(30, 49); c.lineTo(54, 48); c.closePath(); fillStroke(c, '#fff', 6); c.restore(); }
function ctaButton(c, x, y, w, txt, col, t, ph) {
  const s = 1 + 0.07 * Math.sin(t * 7 + ph);
  c.save(); c.translate(x, y); c.scale(s, s); rr(c, -w / 2, -64, w, 128, 64); fillStroke(c, col, 14);
  outlined(c, txt, 0, 6, 62, '#fff', INK, 14); c.restore();
}

// ---------- cenas
const SC = [
  { // 0 — gancho: vídeos virais
    draw(c, lt, t) {
      rays(c, 540, 820, 'purple', t);
      const tw = 300, th = 400;
      for (let i = 0; i < 6; i++) { const col = i % 3, row = Math.floor(i / 3); thumb(c, 60 + col * 340 + (row ? 20 : 0), 420 + row * 450, tw, th, i, t, pop(lt - 0.3 - i * 0.15, 0.25)); }
      const s = pop(lt - 1.3, 0.3);
      if (s > 0) { c.save(); c.translate(540, 250); c.scale(s, s); c.rotate(-0.05); outlined(c, 'VÍDEOS VIRAIS', 0, -50, 110, '#fff', INK, 24); outlined(c, '100% COM IA', 0, 70, 120, '#ffd400', INK, 26); c.restore(); }
      if (lt > 3.0) { c.fillStyle = `rgba(0,0,0,${0.55 * prog(lt, 3.0, 3.3)})`; c.fillRect(-100, -100, W + 200, H + 200); const s2 = pop(lt - 3.0, 0.3); c.save(); c.translate(540, 900); c.scale(s2, s2); c.rotate(0.04 * Math.sin(t * 6)); outlined(c, 'COMO', 0, -130, 190, '#fff', INK, 36); outlined(c, 'FAZER?', 0, 90, 230, '#ffd400', INK, 40); c.restore(); }
    },
    subcuts: () => [3.0], shake: lt => (lt > 3.0 && lt < 3.4 ? 0.8 : 0),
    pages: P(0, ['ESSES VÍDEOS *VIRALIZANDO*', 'FORAM FEITOS COM *INTELIGÊNCIA ARTIFICIAL*', 'EU VOU TE *MOSTRAR* COMO']),
  },
  { // 1 — sem câmera, sem edição, sem desenho → só o Claude
    draw(c, lt, t, d) {
      const p2 = lt > 2.3;
      if (!p2) {
        rays(c, 540, 800, 'dark', t);
        const ic = [[540, 420], [540, 830], [540, 1240]];
        ic.forEach(([x, y], i) => {
          const s = pop(lt - 0.05 - i * 0.12, 0.25); if (s <= 0) return; c.save(); c.translate(x, y); c.scale(s, s);
          circle(c, 0, 0, 165, '#f2f4ff', 14);
          if (i === 0) { rr(c, -95, -55, 150, 110, 18); fillStroke(c, '#3a3f4f', 12); c.beginPath(); c.moveTo(55, -20); c.lineTo(105, -50); c.lineTo(105, 50); c.lineTo(55, 20); c.closePath(); fillStroke(c, '#3a3f4f', 12); circle(c, -20, 0, 26, '#7fd4ff', 8); }
          else if (i === 1) { for (let k = 0; k < 4; k++) { rr(c, -110 + k * 56, -40, 50, 80, 8); fillStroke(c, ['#ff8a00', '#1e6bff', '#16b84e', '#ff3ea5'][k], 8); } c.beginPath(); c.moveTo(-30, -80); c.lineTo(-30, 80); c.lineWidth = 10; c.strokeStyle = '#ff2d2d'; c.stroke(); }
          else { pencil(c, 40, 70); }
          c.restore();
          bigX(c, x, y, 120, pop(lt - 0.45 - i * 0.5, 0.2));
          c.save(); c.font = '64px Luckiest'; outlined(c, ['CÂMERA', 'EDIÇÃO', 'DESENHO'][i], x, y + 205, 64, '#fff', INK, 14); c.restore();
        });
      } else {
        const q = lt - 2.3; rays(c, 540, 800, 'orange', t);
        claudeBadge(c, 540, 760, 1.6 * pop(q, 0.3), t);
        const s = pop(q - 0.35, 0.25); if (s > 0) { c.save(); c.translate(540, 1180); c.scale(s, s); outlined(c, 'SÓ COM O', 0, -40, 90, '#fff', INK, 20); outlined(c, 'CLAUDE', 0, 80, 150, '#fff', INK, 30); c.restore(); }
      }
    },
    subcuts: () => [2.3], shake: lt => [0.45, 0.95, 1.45].some(a => lt > a && lt < a + 0.18) ? 0.5 : 0,
    pages: P(1, ['SEM *CÂMERA*', 'SEM *EDIÇÃO*, SEM *DESENHAR*', 'SÓ COM O *CLAUDE*']),
  },
  { // 2 — passo 1: escrever a ideia
    draw(c, lt, t, d) {
      techBg(c, t);
      const prompt = 'Faça um vídeo vertical: E se você ganhasse 1 centavo a cada milissegundo?';
      const T0 = 1.2, cps = 20, done = T0 + prompt.length / cps, sent = done + 0.35;
      laptop(c, 540, 820, 900, 640, (c, x, y, w, h) => {
        c.fillStyle = '#faf7f2'; c.fillRect(x, y, w, h);
        c.fillStyle = '#f0e9df'; c.fillRect(x, y, w, 80); sparkle(c, x + 50, y + 40, 24, t * 0.5);
        c.font = `34px ${UI}`; c.fillStyle = '#333'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('Claude', x + 90, y + 42);
        if (lt < sent) {
          c.font = `44px ${UI}`; c.fillStyle = '#b8b0a4'; c.textAlign = 'center'; c.fillText(lt < T0 ? 'Como posso ajudar hoje?' : '', x + w / 2, y + 250);
          rr(c, x + 40, y + h - 260, w - 80, 220, 26); fillStroke(c, '#fff', 6);
          const txt = typed(prompt, lt, T0, cps) + (blink(t) ? '|' : ' ');
          textBlock(c, txt, x + 70, y + h - 235, w - 220, 40, '#222');
          const ready = lt > done; const s = ready ? 1 + 0.12 * Math.sin(t * 12) : 1;
          c.save(); c.translate(x + w - 100, y + h - 90); c.scale(s, s); circle(c, 0, 0, 38, ready ? ORANGE : '#d8d2c8', 6);
          c.beginPath(); c.moveTo(0, 18); c.lineTo(0, -16); c.moveTo(-14, -2); c.lineTo(0, -16); c.lineTo(14, -2); c.lineWidth = 7; c.strokeStyle = '#fff'; c.lineCap = 'round'; c.stroke(); c.restore();
        } else {
          const q = clamp((lt - sent) / 0.35, 0, 1);
          bubbleMsg(c, prompt, x + w - 40, lerp(y + h - 260, y + 120, easeOut(q)), 680, true);
          if (lt > sent + 0.5) { sparkle(c, x + 70, y + 470, 26, t * 3); c.font = `36px ${UI}`; c.fillStyle = '#555'; c.textAlign = 'left'; c.fillText('Criando o vídeo' + '...'.slice(0, 1 + Math.floor(t * 3) % 3), x + 110, y + 472); }
        }
      });
      if (lt > done - 0.1 && lt < sent + 0.2) cursorArrow(c, 1000 - 40 * prog(lt, done - 0.1, done + 0.2), 1080, 1.4);
      badge(c, 'PASSO 1', lt);
      const s = pop(lt - 0.3, 0.25); if (s > 0) { c.save(); c.translate(540, 375); c.scale(s, s); outlined(c, 'ESCREVA A IDEIA', 0, 0, 70, '#ffd400', INK, 16); c.restore(); }
    },
    subcuts: () => [], pages: P(2, ['*PASSO UM*', 'ABRE O CLAUDE E *ESCREVE A IDEIA*', 'E SE VOCÊ GANHASSE *1 CENTAVO*', 'A CADA *MILISSEGUNDO*?']),
  },
  { // 3 — formato
    draw(c, lt, t, d) {
      rays(c, 540, 820, 'blue', t);
      const r = lerp(-Math.PI / 2, 0, easeOutBack(prog(lt, 0.4, 1.1)));
      phoneFrame(c, 540, 830, 380, 680, (c, x, y, w, h) => miniCity(c, x, y, w, h, t, prog(lt, 0.8, 3.5)), r);
      const chips = [['9:16 VERTICAL', 250, 430, '#ff3ea5'], ['90 SEGUNDOS', 820, 520, '#16b84e'], ['DESENHO', 230, 1280, '#ff8a00'], ['PALITINHO', 830, 1180, '#8a3ffc']];
      chips.forEach(([txt, x, y, col], i) => chip(c, txt, x, y + 8 * Math.sin(t * 3 + i), pop(lt - 1.4 - i * 0.8, 0.25), col, 54));
      const s = pop(lt - 0.1, 0.25); if (s > 0) { c.save(); c.translate(540, 250); c.scale(s, s); outlined(c, 'DIGA O FORMATO', 0, 0, 92, '#ffd400', INK, 20); c.restore(); }
    },
    subcuts: () => [1.4], pages: P(3, ['O SEGREDO TÁ NOS *DETALHES*', 'FALA O *FORMATO*', '*VERTICAL*, *90 SEGUNDOS*', 'DESENHO OU *PALITINHO*']),
  },
  { // 4 — ritmo: cortes, flash, legenda
    draw(c, lt, t, d) {
      techBg(c, t, '#1a0d30', '#3a1660');
      // pré-visualização
      const cut = Math.floor(lt / 1.0), lc = lt - cut, pal = ['pink', 'teal', 'orange', 'lime', 'cyan', 'red', 'gold'][cut % 7];
      c.save(); rr(c, 240, 250, 600, 800, 30); c.clip(); rays(c, 540, 650, pal, t); c.restore();
      rr(c, 240, 250, 600, 800, 30); c.lineWidth = 14; c.strokeStyle = INK; c.stroke();
      if (lc < 0.12) { c.save(); rr(c, 240, 250, 600, 800, 30); c.clip(); c.fillStyle = `rgba(255,255,255,${1 - lc / 0.12})`; c.fillRect(240, 250, 600, 800); c.restore(); }
      const s = pop(lt - 3.0, 0.25);
      if (s > 0) { c.save(); c.translate(540, 900); c.scale(s, s); outlined(c, 'PALAVRA', -110, 0, 64, '#fff', INK, 14); outlined(c, 'CHAVE', 150, 0, 64, '#ffd400', INK, 14); c.restore(); }
      starPath(c, 540, 600, 120, 60, 8, t); fillStroke(c, '#fff', 10); outlined(c, 'UAU!', 540, 610, 64, '#ff3ea5', INK, 14);
      // linha do tempo
      rr(c, 60, 1150, 960, 300, 26); fillStroke(c, '#262a3a', 12);
      for (let k = 0; k < 8; k++) { rr(c, 90 + k * 112, 1200, 104, 90, 10); fillStroke(c, ['#ff3ea5', '#00b8b0', '#ff8a00', '#8bd100', '#00b4ff', '#ff3b30', '#ffb800', '#8a3ffc'][k], 6); }
      c.font = `30px ${UI}`; c.fillStyle = '#aab'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('cortes a cada 2s  •  flash branco  •  legenda', 100, 1350);
      wave(c, 90, 1400, 900, 50, t, 0.6, '#ffd400', 60);
      const ph = 90 + ((lt / d) * 900); c.fillStyle = '#ff2d2d'; c.fillRect(ph - 4, 1170, 8, 260); c.beginPath(); c.moveTo(ph - 18, 1160); c.lineTo(ph + 18, 1160); c.lineTo(ph, 1185); c.fill();
      chip(c, 'CORTE 2s', 220, 200, pop(lt - 1.0, 0.25), '#ff3ea5', 46); chip(c, 'FLASH', 860, 200, pop(lt - 2.0, 0.25), '#1e6bff', 46);
    },
    subcuts: () => [], pages: P(4, ['FALA O *RITMO*', '*CORTE* A CADA 2 SEGUNDOS', '*FLASH BRANCO*', 'LEGENDA COM PALAVRA EM *AMARELO*']),
  },
  { // 5 — passo 2: roteiro
    draw(c, lt, t, d) {
      rays(c, 540, 820, 'teal', t);
      win(c, 90, 290, 900, 1130, 'roteiro.txt');
      const secs = [['GANCHO', '#ff3b30'], ['HISTÓRIA', '#1e6bff'], ['REVIRAVOLTA', '#8a3ffc'], ['FINAL', '#16b84e']];
      secs.forEach(([lab, col], i) => {
        const a = 1.5 + i * 0.6, s = pop(lt - a, 0.25), y = 410 + i * 245; if (s <= 0) return;
        c.save(); c.translate(150, y); c.scale(s, s); c.font = '50px Luckiest'; const w = c.measureText(lab).width + 50;
        rr(c, 0, -38, w, 76, 20); fillStroke(c, col, 8); outlined(c, lab, w / 2, 4, 50, '#fff', INK, 10); c.restore();
        for (let k = 0; k < 3; k++) { const q = prog(lt, a + 0.2 + k * 0.15, a + 0.6 + k * 0.15); const L = [700, 620, 480][k] * q; rr(c, 150, y + 60 + k * 44, Math.max(1, L), 22, 11); c.fillStyle = '#c9cfdc'; c.fill(); }
      });
      if (lt > 4.0) check(c, 880, 1330, 60, pop(lt - 4.0, 0.25));
      badge(c, 'PASSO 2', lt); const s = pop(lt - 0.3, 0.25); if (s > 0) { c.save(); c.translate(540, 300 - 70); c.scale(s, s); c.restore(); }
    },
    pages: P(5, ['*PASSO DOIS*', 'O CLAUDE ESCREVE O *ROTEIRO* INTEIRO', '*GANCHO*, HISTÓRIA, *REVIRAVOLTA* E FINAL']),
  },
  { // 6 — passo 3: código vira desenho
    draw(c, lt, t, d) {
      techBg(c, t);
      win(c, 60, 270, 960, 560, 'cena.js', '#1e2030', '#2b2e44');
      const code = [
        ['function ', '#c792ea', 'cena', '#82aaff', '(t) {', '#fff'],
        ['  desenhar(', '#82aaff', "'céu'", '#c3e88d', ');', '#fff'],
        ['  desenhar(', '#82aaff', "'cidade'", '#c3e88d', ');', '#fff'],
        ['  moedas.', '#fff', 'cair', '#82aaff', '(t * 300);', '#f78c6c'],
        ['  legenda(', '#82aaff', "'UAU!'", '#c3e88d', ');', '#fff'],
        ['}', '#fff', '', '#fff', '', '#fff'],
      ];
      c.font = `40px ${MONO}`; c.textAlign = 'left'; c.textBaseline = 'top';
      let shown = Math.max(0, (lt - 0.4) * 26); const lineEnd = [];
      code.forEach((ln, i) => {
        let x = 110, y = 380 + i * 66; c.fillStyle = '#556'; c.fillText(String(i + 1), 80, y);
        x = 140;
        for (let k = 0; k < 6; k += 2) { const str = ln[k]; const n = Math.min(str.length, Math.floor(shown)); c.fillStyle = ln[k + 1]; c.fillText(str.slice(0, n), x, y); x += c.measureText(str).width; shown -= str.length; }
        lineEnd.push(shown >= 0);
      });
      // seta e prévia
      const pv = clamp((lt - 1.0) / 2.8, 0, 1);
      c.save(); c.translate(540, 900); const as = 1 + 0.1 * Math.sin(t * 8); c.scale(as, as); c.beginPath(); c.moveTo(-50, -30); c.lineTo(50, -30); c.lineTo(50, 10); c.lineTo(90, 10); c.lineTo(0, 80); c.lineTo(-90, 10); c.lineTo(-50, 10); c.closePath(); fillStroke(c, '#ffd400', 10); c.restore();
      miniCity(c, 160, 1010, 760, 440, t, pv);
      if (pv > 0.9) { starPath(c, 540, 1180, 90, 45, 8, t); fillStroke(c, '#fff', 8); outlined(c, 'UAU!', 540, 1188, 50, '#ff3ea5', INK, 12); }
      badge(c, 'PASSO 3', lt);
    },
    pages: P(6, ['*PASSO TRÊS*', 'ELE *PROGRAMA* A ANIMAÇÃO', 'CADA CENA VIRA *CÓDIGO*', 'E O CÓDIGO VIRA *DESENHO*']),
  },
  { // 7 — linha por linha
    draw(c, lt, t, d) {
      c.fillStyle = '#fffdf6'; c.fillRect(-100, -100, W + 200, H + 200);
      c.strokeStyle = 'rgba(80,140,255,0.18)'; c.lineWidth = 3; for (let y = 0; y < H; y += 60) { c.beginPath(); c.moveTo(-100, y); c.lineTo(W + 100, y); c.stroke(); }
      const sky = [[80, 1150], [200, 1150], [200, 820], [330, 820], [330, 1150], [380, 1150], [380, 700], [520, 700], [520, 1150], [570, 1150], [570, 900], [700, 900], [700, 1150], [1000, 1150]];
      const p1 = prog(lt, 0.2, 1.8);
      const fill1 = prog(lt, 1.8, 2.1);
      if (fill1 > 0) [[200, 820, 130, 330, '#8a3ffc'], [380, 700, 140, 450, '#1e6bff'], [570, 900, 130, 250, '#ff8a00']].forEach(([x, y, w, h, col]) => { c.globalAlpha = fill1; c.fillStyle = col; c.fillRect(x, y, w, h); c.globalAlpha = 1; });
      let end = drawPath(c, sky, p1);
      // explosão
      const boom = []; for (let i = 0; i <= 16; i++) { const a = -Math.PI / 2 + i * Math.PI / 8, r = i % 2 ? 80 : 170; boom.push([830 + Math.cos(a) * r, 520 + Math.sin(a) * r]); }
      const p2 = prog(lt, 2.0, 3.2);
      if (p2 >= 1) { c.beginPath(); boom.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = '#ffd400'; c.fill(); outlined(c, 'BUM!', 830, 530, 70, '#ff3b30', INK, 14); }
      if (p2 > 0) end = drawPath(c, boom, p2);
      // moeda
      const circ = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2; circ.push([260 + Math.cos(a) * 110, 450 + Math.sin(a) * 110]); }
      const p3 = prog(lt, 3.2, 4.2);
      if (p3 >= 1) coin(c, 260, 450, 110, t);
      else if (p3 > 0) end = drawPath(c, circ, p3);
      if (lt < 4.3) pencil(c, end[0], end[1]);
      const s = pop(lt - 0.1, 0.25); if (s > 0) { c.save(); c.translate(540, 255); c.scale(s, s); outlined(c, 'LINHA POR LINHA', 0, 0, 96, '#ffd400', INK, 20); c.restore(); }
      chip(c, 'SEM IMAGEM PRONTA', 540, 1350, pop(lt - 3.4, 0.25), '#ff3b30', 56);
    },
    subcuts: () => [2.0], pages: P(7, ['*CENÁRIOS*, OBJETOS, *EXPLOSÕES*', 'TUDO DESENHADO *LINHA POR LINHA*', 'SEM NENHUMA *IMAGEM PRONTA*']),
  },
  { // 8 — passo 4: voz
    draw(c, lt, t, d) {
      rays(c, 540, 800, 'pink', t);
      // microfone
      c.save(); c.translate(540, 560); const ms = pop(lt - 0.2, 0.3); c.scale(ms, ms);
      rr(c, -80, -170, 160, 260, 80); fillStroke(c, '#3a3f4f', 14); for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(-60, -110 + k * 40); c.lineTo(60, -110 + k * 40); c.lineWidth = 6; c.strokeStyle = '#6a7080'; c.stroke(); }
      c.beginPath(); c.arc(0, 20, 130, 0.1, Math.PI - 0.1); c.lineWidth = 16; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.moveTo(0, 150); c.lineTo(0, 220); c.moveTo(-70, 220); c.lineTo(70, 220); c.stroke();
      c.restore();
      rr(c, 70, 860, 940, 240, 30); fillStroke(c, '#1e2030', 12);
      wave(c, 100, 980, 880, 200, t, 0.15 + 0.9 * MOUTH(t), '#ff73c0', 44);
      // controle de tom
      const k = lt < 3.9 ? 0.5 : lt < 4.9 ? 0.12 : lt < 5.9 ? 0.88 : 0.7, kx = 160 + 760 * k;
      rr(c, 160, 1225, 760, 26, 13); fillStroke(c, '#fff', 8); circle(c, kx, 1238, 44, '#ffd400', 10);
      c.font = '46px Luckiest'; outlined(c, 'TOM', 540, 1165, 56, '#fff', INK, 12);
      [['MAIS GROSSA', 280, 3.9, '#1e6bff', 1340], ['MAIS FINA', 810, 4.9, '#ff3ea5', 1340], ['ANIMADA', 540, 5.9, '#ff8a00', 1460]].forEach(([txt, x, a, col, yy]) => chip(c, txt, x, yy, pop(lt - a, 0.25), col, 48));
      badge(c, 'PASSO 4', lt);
    },
    pages: P(8, ['*PASSO QUATRO*: A *VOZ*', 'NARRAÇÃO COM *INTELIGÊNCIA ARTIFICIAL*', 'E AINDA MUDA O *TOM*', 'MAIS *GROSSA*, MAIS *FINA*, MAIS *ANIMADA*']),
  },
  { // 9 — sincronia
    draw(c, lt, t, d) {
      techBg(c, t, '#0b1a22', '#0f3a44');
      // boca sincronizada
      rr(c, 290, 260, 500, 420, 30); fillStroke(c, '#ffd9b8', 12);
      const m = MOUTH(t), mh = 20 + 150 * m;
      c.beginPath(); c.ellipse(540, 470, 150, mh / 2 + 10, 0, 0, 7); fillStroke(c, '#7a1f2b', 12);
      if (mh > 60) { c.save(); c.beginPath(); c.ellipse(540, 470, 150, mh / 2 + 10, 0, 0, 7); c.clip(); c.fillStyle = '#ff7a8a'; c.beginPath(); c.ellipse(540, 470 + mh / 2, 90, 50, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillRect(420, 470 - mh / 2 - 10, 240, 24); c.restore(); }
      // trilhas
      const tracks = [['VÍDEO', 790], ['VOZ', 960], ['EFEITOS', 1130]];
      rr(c, 40, 730, 1000, 560, 26); fillStroke(c, '#20242f', 12);
      tracks.forEach(([lab, y]) => { c.font = `30px ${UI}`; c.fillStyle = '#9aa'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(lab, 70, y + 70); });
      for (let k = 0; k < 6; k++) { rr(c, 230 + k * 130, 760, 122, 100, 10); fillStroke(c, ['#ff3ea5', '#00b8b0', '#ff8a00', '#8bd100', '#00b4ff', '#8a3ffc'][k], 6); }
      wave(c, 230, 990, 780, 90, t, 0.2 + 0.8 * MOUTH(t), '#7fd4ff', 50);
      const ph = 230 + (lt / d) * 780;
      [['BUM', 0.27], ['PLIM', 0.48], ['UAU', 0.69]].forEach(([lab, f]) => {
        const x = 230 + f * 780, hit = ph > x, s = hit ? 1 + 0.4 * Math.max(0, 1 - (ph - x) / 60) : 1;
        c.save(); c.translate(x + 55, 1180); c.scale(s, s); rr(c, -55, -40, 110, 80, 14); fillStroke(c, hit ? '#ffd400' : '#555', 6); c.font = '34px Luckiest'; outlined(c, lab, 0, 4, 34, '#fff', INK, 8); c.restore();
      });
      c.fillStyle = '#ff2d2d'; c.fillRect(ph - 4, 740, 8, 540);
      const s = pop(lt - 0.1, 0.25); if (s > 0) { c.save(); c.translate(540, 250); c.scale(s, s); outlined(c, 'TUDO SINCRONIZADO', 0, 0, 84, '#ffd400', INK, 18); c.restore(); }
    },
    pages: P(9, ['E *SINCRONIZA* TUDO', 'A *BOCA* MEXE JUNTO COM A VOZ', 'E OS *EFEITOS SONOROS*', 'ENTRAM NA *HORA CERTA*']),
  },
  { // 10 — reviravolta
    draw(c, lt, t) {
      rays(c, 540, 860, 'crimson', t * 2);
      c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(-100, -100, W + 200, H + 200);
      const s = pop(lt - 0.05, 0.25); c.save(); c.translate(540, 760); c.scale(s, s); outlined(c, 'MAS O', 0, -150, 150, '#fff', INK, 30); outlined(c, 'MELHOR...', 0, 20, 170, '#ffd400', INK, 34); c.restore();
      const s2 = pop(lt - 1.0, 0.25); if (s2 > 0) { c.save(); c.translate(540 + (rnd(Math.floor(t * 20)) - 0.5) * 16, 1130); c.scale(s2, s2); outlined(c, 'AINDA ESTAVA POR VIR', 0, 0, 84, '#ff3b30', '#fff', 18); c.restore(); }
    },
    shake: lt => (lt < 0.4 || (lt > 1.0 && lt < 1.3) ? 1 : 0.15),
    pages: P(10, ['MAS O *MELHOR*...', 'AINDA ESTAVA *POR VIR*']),
  },
  { // 11 — passo 5: render
    draw(c, lt, t, d) {
      techBg(c, t, '#101010', '#262626');
      // filme passando
      c.save(); c.translate(0, 520); c.fillStyle = '#111'; c.fillRect(-100, -130, W + 200, 260);
      const off = (t * 500) % 230;
      for (let k = -1; k < 7; k++) { const x = k * 230 - off; c.fillStyle = ['#ff3ea5', '#00b8b0', '#ff8a00', '#8bd100', '#1e6bff', '#8a3ffc', '#ffd400', '#ff3b30'][(k + 8 + Math.floor(t * 500 / 230)) % 8]; rr(c, x + 20, -95, 190, 190, 10); c.fill(); for (let h = 0; h < 6; h++) { c.fillStyle = '#ddd'; c.fillRect(x + 10 + h * 38, -122, 20, 16); c.fillRect(x + 10 + h * 38, 106, 20, 16); } }
      c.restore();
      win(c, 80, 760, 920, 640, 'terminal', '#0e0f14', '#2b2e44');
      const p = prog(lt, 0.6, 4.4), fr = Math.floor(p * 2700);
      c.font = `38px ${MONO}`; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillStyle = '#3dff6e';
      c.fillText('$ renderizar video.mp4', 120, 860);
      c.fillStyle = '#ccc'; c.fillText(`quadro ${String(fr).padStart(4, '0')} / 2700`, 120, 930); c.fillText('30 quadros por segundo', 120, 990);
      rr(c, 120, 1090, 840, 80, 40); fillStroke(c, '#222', 8); if (p > 0) { rr(c, 128, 1098, Math.max(64, 824 * p), 64, 32); c.fillStyle = '#3dff6e'; c.fill(); }
      outlined(c, Math.floor(p * 100) + '%', 540, 1135, 56, '#fff', INK, 12);
      if (p >= 1) { check(c, 540, 1290, 70, pop(lt - 4.45, 0.25)); }
      badge(c, 'PASSO 5', lt);
    },
    pages: P(11, ['*PASSO CINCO*', 'ELE *RENDERIZA* O VÍDEO SOZINHO', 'QUADRO POR QUADRO', '*30 QUADROS* POR SEGUNDO']),
  },
  { // 12 — mp4 pronto + post
    draw(c, lt, t, d) {
      rays(c, 540, 800, 'green', t);
      const f = fly(lt, 0.2, 0.5, [540, -300], [540, 520]);
      if (f) { c.save(); c.translate(f.x, f.y); c.scale(f.sx, f.sy);
        c.beginPath(); c.moveTo(-150, -200); c.lineTo(80, -200); c.lineTo(150, -130); c.lineTo(150, 200); c.lineTo(-150, 200); c.closePath(); fillStroke(c, '#fff', 14);
        c.beginPath(); c.moveTo(80, -200); c.lineTo(80, -130); c.lineTo(150, -130); c.lineWidth = 12; c.strokeStyle = INK; c.stroke();
        circle(c, 0, -20, 80, ORANGE, 10); playTri(c, 6, -20, 40); outlined(c, 'MP4', 0, 130, 70, '#1e6bff', INK, 14); c.restore();
        check(c, 680, 380, 50, pop(lt - 0.8, 0.25)); }
      const s = pop(lt - 2.0, 0.3);
      if (s > 0) { c.save(); c.translate(540, 1080); c.scale(s, s); rr(c, -440, -200, 880, 400, 30); fillStroke(c, '#fff', 12);
        c.font = '50px Luckiest'; c.textAlign = 'left'; c.fillStyle = INK; c.textBaseline = 'middle'; c.fillText('TÍTULO DO POST', -390, -130);
        for (let k = 0; k < 2; k++) { rr(c, -390, -70 + k * 44, [760, 560][k] * prog(lt, 2.3 + k * 0.2, 2.7 + k * 0.2) + 1, 24, 12); c.fillStyle = '#c9cfdc'; c.fill(); }
        ['#ia', '#claude', '#viral', '#tutorial'].forEach((h, k) => { const q = pop(lt - 2.7 - k * 0.2, 0.2); if (q <= 0) return; c.save(); c.translate(-300 + k * 200, 110); c.scale(q, q); rr(c, -90, -34, 180, 68, 34); fillStroke(c, '#e6f0ff', 6); c.font = `34px ${UI}`; c.fillStyle = '#1e6bff'; c.textAlign = 'center'; c.fillText(h, 0, 2); c.restore(); });
        c.restore(); }
    },
    subcuts: () => [2.0], pages: P(12, ['EM *POUCOS MINUTOS*', 'SAI O *VÍDEO PRONTO*', 'COM *TÍTULO*, DESCRIÇÃO E *HASHTAGS*']),
  },
  { // 13 — pedir ajustes
    draw(c, lt, t, d) {
      techBg(c, t, '#2a1a10', '#4a2a14');
      win(c, 70, 300, 940, 1150, 'Claude', '#faf7f2', '#f0e9df');
      const msgs = [['Troca a voz', 1.2], ['Muda a cor do fundo', 2.4], ['Deixa mais longo', 3.6]];
      let y = 400;
      msgs.forEach(([m, a], i) => {
        const s = pop(lt - a, 0.2); if (s <= 0) return; y += bubbleMsg(c, m, 960, y, 600, true, s) + 18;
        const r = pop(lt - a - 0.55, 0.2); if (r > 0) { sparkle(c, 140, y + 38, 24, t); y += bubbleMsg(c, 'Pronto! Refiz.', 180, y, 500, false, r) + 34; }
      });
      const hue = Math.floor(lt / 1.2);
      c.save(); rr(c, 740, 1180, 220, 220, 20); c.clip(); rays(c, 850, 1290, ['orange', 'blue', 'pink', 'green', 'purple'][hue % 5], t); c.restore(); rr(c, 740, 1180, 220, 220, 20); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
      outlined(c, 'É SÓ PEDIR', 540, 215, 92, '#ffd400', INK, 20);
    },
    pages: P(13, ['NÃO GOSTOU DE *ALGUMA COISA*?', 'É SÓ *PEDIR*', 'TROCA A *VOZ*, MUDA A *COR*', 'ELE *REFAZ* NA HORA']),
  },
  { // 14 — todos os vídeos do perfil
    draw(c, lt, t, d) {
      rays(c, 540, 820, 'gold', t);
      phoneFrame(c, 540, 840, 560, 1000, (c, x, y, w, h) => {
        c.fillStyle = '#111'; c.fillRect(x, y, w, h);
        for (let i = 0; i < 9; i++) { const cx = x + 8 + (i % 3) * (w / 3), cy = y + 120 + Math.floor(i / 3) * 290; thumb(c, cx, cy, w / 3 - 16, 270, i, t, pop(lt - 0.1 - i * 0.07, 0.2) * 1); }
        c.font = `34px ${UI}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('@seu.perfil', x + w / 2, y + 70);
      });
      const v = Math.floor(lerp(0, 1340000, easeOut(prog(lt, 0.3, 2.6))));
      const s = pop(lt - 0.3, 0.25); if (s > 0) { c.save(); c.translate(540, 255); c.scale(s, s); rr(c, -330, -70, 660, 140, 70); fillStroke(c, '#ff3b30', 12); outlined(c, '▶ ' + v.toLocaleString('pt-BR'), 0, 6, 76, '#fff', INK, 16); c.restore(); }
      for (let i = 0; i < 7; i++) { const q = ((lt * 0.8 + i * 0.37) % 1.6) / 1.6; heart(c, 900 + Math.sin(i * 2 + lt * 3) * 40, 1400 - q * 900, 0.6 * (1 - q * 0.5)); }
    },
    pages: P(14, ['FOI ASSIM QUE EU FIZ', '*TODOS OS VÍDEOS* DESSE PERFIL']),
  },
  { // 15 — CTA
    draw(c, lt, t, d) {
      rays(c, 540, 760, 'orange', t);
      claudeBadge(c, 540, 330, 0.75 * pop(lt - 0.05, 0.3), t);
      const s = pop(lt - 0.3, 0.25); if (s > 0) { c.save(); c.translate(540, 600); c.scale(s, s); c.rotate(-0.03); outlined(c, 'QUER OS MEUS', 0, -50, 82, '#fff', INK, 18); outlined(c, 'PROMPTS?', 0, 55, 120, '#ffd400', INK, 26); c.restore(); }
      // caixa de comentário
      const s2 = pop(lt - 0.6, 0.25);
      if (s2 > 0) { c.save(); c.translate(540, 880); c.scale(s2, s2); rr(c, -440, -80, 880, 160, 80); fillStroke(c, '#fff', 12);
        c.font = `56px ${UI}`; c.textAlign = 'left'; c.textBaseline = 'middle'; const txt = typed('PROMPT', lt, 0.9, 8);
        c.fillStyle = txt ? INK : '#aaa'; c.fillText(txt || 'Adicione um comentário...', -390, 2); if (txt && blink(t)) { const w = c.measureText(txt).width; c.fillRect(-386 + w, -30, 5, 60); }
        circle(c, 360, 0, 52, txt.length === 6 ? '#ff3b30' : '#ddd', 8); c.beginPath(); c.moveTo(338, -24); c.lineTo(390, 0); c.lineTo(338, 24); c.lineTo(348, 0); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.restore(); }
      const s3 = pop(lt - 2.0, 0.25);
      if (s3 > 0) { c.save(); c.translate(540, 1070); c.scale(s3, s3); outlined(c, 'DIGITE "PROMPT"', 0, 0, 92, '#fff', INK, 20); outlined(c, 'NOS COMENTÁRIOS', 0, 100, 70, '#ffd400', INK, 16); c.restore(); }
      if (lt > 2.6) { ctaButton(c, 290, 1360, 420, 'SEGUIR', '#ff3b30', t, 0); ctaButton(c, 790, 1360, 420, 'COMENTAR', '#1e6bff', t, 1.6); }
      if (lt > 2.4) for (let i = 0; i < 14; i++) { const q = ((lt - 2.4) * 0.7 + rnd(i)) % 1; c.save(); c.translate(rnd(i * 3) * W, -40 + q * H); c.rotate(q * 8 + i); c.fillStyle = ['#ffd400', '#ff3ea5', '#1e6bff', '#16b84e'][i % 4]; c.fillRect(-12, -20, 24, 40); c.restore(); }
    },
    pages: P(15, ['QUER OS MEUS *PROMPTS DE COMANDO*?', 'DIGITA *PROMPT* NOS COMENTÁRIOS', 'QUE EU *TE MANDO*!']),
  },
];
SC.forEach((s, i) => { s.d = DURS[i] || 4; });
function fly(lt, t0, dur, from, to) {
  const p = clamp((lt - t0) / dur, 0, 1), e = easeOutBack(p);
  if (lt < t0) return null;
  let sx = 1, sy = 1;
  if (p < 0.6) { sx = 0.8; sy = 1.2; } else { const q = (lt - t0 - dur * 0.6) / 0.25; if (q < 1) { const k = Math.sin(q * Math.PI) * 0.25; sx = 1 + k; sy = 1 - k; } }
  return { x: lerp(from[0], to[0], e), y: lerp(from[1], to[1], e), sx, sy };
}
