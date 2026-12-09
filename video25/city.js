// ALDEIA NINJA — ilha em pixel art (vista aérea), gerada de forma determinística.
// Mundo em "pixels de mundo" (WW x WH); cada morador vira uma casinha num lote.
const WW = 320, WH = 568;
const PIX = (() => {
  // ---------- ruído
  function h2(x, y, s) { let n = x * 374761393 + y * 668265263 + s * 982451653; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return (n >>> 0) / 4294967295; }
  function vnoise(x, y, s) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = h2(xi, yi, s), b = h2(xi + 1, yi, s), c = h2(xi, yi + 1, s), d = h2(xi + 1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, s, o = 5) { let v = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < o; i++) { v += a * vnoise(x * f, y * f, s + i * 17); n += a; a *= 0.5; f *= 2; } return v / n; }

  // ---------- terreno
  // tipos: 0 fundo, 1 mar, 2 raso, 3 espuma, 4 areia, 5 grama, 6 grama2, 7 floresta, 8 morro, 9 rocha, 10 lago
  const T = new Uint8Array(WW * WH), Hm = new Float32Array(WW * WH), FOR = new Float32Array(WW * WH);
  const cx = WW / 2, cy = WH * 0.5;
  for (let y = 0; y < WH; y++) for (let x = 0; x < WW; x++) {
    const dx = (x - cx) / (WW * 0.46), dy = (y - cy) / (WH * 0.44), d = Math.sqrt(dx * dx + dy * dy);
    let h = fbm(x / 70, y / 70, 3) * 0.7 + fbm(x / 22, y / 22, 9, 3) * 0.3;
    h = h + 0.62 - d * 0.78;
    // baía ao sudeste
    const bx = (x - WW * 0.78) / 60, by = (y - WH * 0.66) / 70; h -= Math.max(0, 0.32 - (bx * bx + by * by) * 0.32);
    Hm[y * WW + x] = h; FOR[y * WW + x] = fbm(x / 34, y / 34, 51, 4);
  }
  for (let i = 0; i < WW * WH; i++) {
    const h = Hm[i], f = FOR[i];
    let t;
    if (h < 0.28) t = 0; else if (h < 0.37) t = 1; else if (h < 0.42) t = 2; else if (h < 0.432) t = 3; else if (h < 0.47) t = 4;
    else if (h > 1.12) t = 9; else if (h > 0.92) t = 8; else if (f > 0.56) t = 7; else t = ((i % WW + Math.floor(i / WW)) % 7 === 0 || h2(i % WW, Math.floor(i / WW), 77) > 0.86) ? 6 : 5;
    T[i] = t;
  }
  // lago no interior
  const lx = WW * 0.36, ly = WH * 0.33;
  for (let y = 0; y < WH; y++) for (let x = 0; x < WW; x++) {
    const i = y * WW + x; if (T[i] < 5) continue;
    const r = Math.hypot((x - lx) / 1.3, y - ly) + (fbm(x / 9, y / 9, 101, 2) - 0.5) * 10;
    if (r < 13) T[i] = 10; else if (r < 15) T[i] = 4;
  }
  // árvores (posições fixas, só na floresta e espalhadas na grama)
  const trees = [];
  for (let y = 4; y < WH - 4; y += 4) for (let x = 4; x < WW - 4; x += 4) {
    const jx = x + Math.floor(h2(x, y, 5) * 3) - 1, jy = y + Math.floor(h2(x, y, 6) * 3) - 1, i = jy * WW + jx, t = T[i];
    if (t === 7 && h2(x, y, 7) > 0.18) trees.push([jx, jy, FOR[i] < 0.6 ? 4 : (h2(x, y, 8) > 0.5 ? 1 : 0)]);
    else if ((t === 5 || t === 6) && h2(x, y, 9) > 0.95) trees.push([jx, jy, 3]);
    else if (t === 8 && h2(x, y, 10) > 0.6) trees.push([jx, jy, 1]);
  }
  // lotes para moradores: perto do centro da ilha, em grama aberta, do centro para fora
  const isOpen = (x0, y0, r) => { for (let y = y0 - r; y <= y0 + r; y++) for (let x = x0 - r; x <= x0 + r; x++) { if (x < 0 || y < 0 || x >= WW || y >= WH) return false; const t = T[y * WW + x]; if (t !== 5 && t !== 6) return false; } return true; };
  const town = [118, 452]; const lots = [];
  for (let y = 10; y < WH - 10; y += 13) for (let x = 10 + (Math.floor((y - 10) / 13) % 2) * 6; x < WW - 10; x += 13) if (isOpen(x, y, 5)) lots.push([x, y, Math.hypot(x - town[0], (y - town[1]) * 0.8)]);
  lots.sort((a, b) => a[2] - b[2]);
  const lotSet = lots.map(l => [l[0], l[1]]);
  // árvores que caem dentro de um lote ocupado são removidas na hora de desenhar

  // ---------- cores
  const COL = { 0: [26, 66, 122], 1: [36, 96, 165], 2: [58, 146, 206], 3: [196, 233, 246], 4: [234, 214, 156], 5: [104, 176, 74], 6: [90, 160, 64], 7: [66, 128, 52], 8: [74, 132, 60], 9: [150, 146, 136], 10: [70, 150, 210] };
  const img = new ImageData(WW, WH);
  function terrain(t) {
    const d = img.data;
    for (let y = 0; y < WH; y++) for (let x = 0; x < WW; x++) {
      const i = y * WW + x, k = T[i]; let c = COL[k], r = c[0], g = c[1], b = c[2];
      if (k <= 2 || k === 10) { // água animada
        const w = Math.sin(t * 1.6 + x * 0.35 + y * 0.18) + Math.sin(t * 1.1 - x * 0.12 + y * 0.4);
        if (w > 1.55 && h2(x, y, 3) > 0.5) { r += 30; g += 35; b += 30; }
        if (k === 0 && h2(x, y, 4) > 0.985) { r += 14; g += 18; b += 22; }
      } else if (k === 3) { // espuma pulsando
        const w = Math.sin(t * 2.2 + (x + y) * 0.25); if (w < -0.2) { r = 120; g = 196; b = 232; }
      } else if (k === 4) { if (h2(x, y, 12) > 0.9) { r -= 14; g -= 14; b -= 12; } }
      else if (k >= 5 && k <= 8) { const n = h2(x, y, 13); if (n > 0.92) { r += 10; g += 12; b += 6; } else if (n < 0.06) { r -= 10; g -= 12; b -= 8; } }
      const o = i * 4; d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = 255;
    }
    return img;
  }
  function px(c, x, y, col, w = 1, h = 1) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function tree(c, x, y, kind) {
    if (kind === 3) { // cerejeira
      px(c, x - 1, y + 1, 'rgba(60,20,40,0.35)', 5, 4);
      px(c, x - 2, y - 1, '#d9709a', 5, 3); px(c, x - 1, y - 2, '#d9709a', 3, 5); px(c, x - 1, y - 1, '#f2a6c4', 3, 2); px(c, x, y - 2, '#f2a6c4'); px(c, x - 1, y - 1, '#ffd6e6'); return;
    }
    if (kind === 4) { // bambu
      px(c, x, y + 1, 'rgba(15,40,15,0.4)', 3, 2); px(c, x - 1, y - 2, '#7fbf3f', 1, 4); px(c, x + 1, y - 3, '#8fd04a', 1, 5); px(c, x, y - 1, '#5e9e2e', 1, 3); px(c, x - 2, y - 2, '#a6e05a'); px(c, x + 2, y - 3, '#a6e05a'); return;
    }
    px(c, x - 1, y + 1, 'rgba(15,40,15,0.5)', 5, 4);
    const dark = kind ? '#24572a' : '#2c6a2e', mid = kind ? '#2f7034' : '#3a8238', hi = '#5aa84e';
    px(c, x - 2, y - 1, dark, 5, 3); px(c, x - 1, y - 2, dark, 3, 5); px(c, x - 1, y - 1, mid, 3, 2); px(c, x, y - 2, mid); px(c, x - 1, y - 1, hi);
  }
  const ROOFS = ['#3d4a6b', '#8a2e2e', '#2f4f4f', '#5a3d6b', '#6b4a2e', '#a33c2c', '#2e5a7a', '#4a4a4a'];
  function hashName(s) { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }
  function house(c, x, y, name, s = 1, t = 0) {
    const roof = ROOFS[hashName(name) % ROOFS.length];
    c.save(); c.translate(x, y); if (s !== 1) c.scale(s, s);
    px(c, -5, -4, '#b89a6a', 11, 10); // terreninho de terra batida
    px(c, -3, -1, 'rgba(0,0,0,0.3)', 8, 6);
    px(c, -4, -2, '#efe6d2', 7, 5); px(c, -4, -2, '#5a3a22', 1, 5); px(c, 2, -2, '#5a3a22', 1, 5); px(c, -1, 1, '#5a3a22', 2, 2); px(c, -3, 0, '#f7f0dc'); px(c, 1, 0, '#f7f0dc');
    px(c, -5, -4, roof, 9, 2); px(c, -6, -4, roof); px(c, 3, -4, roof); px(c, -6, -5, roof); px(c, 4, -5, roof); px(c, -3, -5, roof, 5, 1); px(c, -5, -2, 'rgba(0,0,0,0.3)', 9, 1);
    const wx = Math.round(Math.sin(t * 1.5 + hashName(name)) * 2);
    px(c, 2 + wx, 3, '#1e1e26'); px(c, 2 + wx, 2, '#1e1e26'); px(c, 2 + wx, 2, '#f1c27d'); // ninja de roupa escura
    c.restore();
  }
  function torii(c, x, y) { px(c, x - 1, y - 8, '#c0392b', 1, 9); px(c, x + 6, y - 8, '#c0392b', 1, 9); px(c, x - 3, y - 9, '#c0392b', 12, 1); px(c, x - 2, y - 10, '#1e1e26', 10, 1); px(c, x - 1, y - 6, '#c0392b', 8, 1); px(c, x - 1, y + 1, 'rgba(0,0,0,0.3)', 9, 1); }
  function boat(c, x, y) { px(c, x - 3, y, '#7a4a2a', 7, 2); px(c, x - 2, y + 2, '#5a3820', 5, 1); px(c, x, y - 4, '#f4f4f4', 1, 4); px(c, x + 1, y - 3, '#f4f4f4', 2, 2); px(c, x - 5, y + 1, '#c4e9f6', 2, 1); }
  function bird(c, x, y, t) { const f = Math.floor(t * 6) % 2; px(c, x, y, '#222'); px(c, x - 1, y - f, '#222'); px(c, x + 1, y - f, '#222'); }
  function cloud(c, x, y, s) { c.fillStyle = 'rgba(10,30,40,0.18)'; c.beginPath(); c.ellipse(x + 10, y + 16, 22 * s, 9 * s, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,0.55)'; [[0, 0, 14], [12, -4, 12], [24, 0, 11], [10, 4, 14]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, 7); c.fill(); }); }

  // ---------- desenha o mundo inteiro num canvas WWxWH
  function drawWorld(c, t, residents = [], opts = {}) {
    c.putImageData(terrain(t), 0, 0);
    const used = residents.map((_, i) => lotSet[i]).filter(Boolean);
    // cais na praia sul
    px(c, 150, 500, '#8a5a34', 4, 18); for (let k = 0; k < 6; k++) px(c, 149, 502 + k * 3, '#6b4428', 6, 1);
    torii(c, 149, 496);
    const clr = opts.clear || []; trees.forEach(([x, y, k]) => { if (used.some(([lx, ly]) => Math.abs(x - lx) < 8 && Math.abs(y - ly) < 8)) return; if (clr.some(([cx2, cy2, r]) => Math.abs(x - cx2) < r && Math.abs(y - cy2) < r)) return; tree(c, x, y, k); });
    if (opts.pre) opts.pre(c, t);
    residents.forEach((n, i) => { const l = lotSet[i]; if (!l) return; const born = opts.born ? opts.born(i) : 1; if (born <= 0) return; house(c, l[0], l[1], n, born, t); });
    if (opts.post) opts.post(c, t);
    // barco, pássaros e nuvens
    const bt = t * 4; boat(c, Math.round(250 - (bt % 200)), 520 + Math.round(Math.sin(t) * 1));
    for (let k = 0; k < 4; k++) bird(c, Math.round((t * 14 + k * 70) % (WW + 40)) - 20, 120 + k * 9 + Math.round(Math.sin(t * 2 + k) * 2), t + k);
    for (let k = 0; k < 4; k++) cloud(c, ((t * 6 + k * 110) % (WW + 120)) - 60, 60 + k * 130, 0.9 + (k % 2) * 0.3);
    c.fillStyle = 'rgba(255,150,90,0.07)'; c.fillRect(0, 0, WW, WH); // luz de fim de tarde
  }
  return { drawWorld, lots: lotSet, T, house, hashName, px, isOpen, terrain, trees, ROOFS };
})();
