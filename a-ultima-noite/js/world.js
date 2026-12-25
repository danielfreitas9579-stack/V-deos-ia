// Mundo: carrega a geometria, colisão 2D, alturas do piso, sondas de luz e visibilidade por portais.
import { gl, buffer } from './gl.js';
import { clamp, lerp } from './mat.js';
async function gunzip(u8) {
  if (u8[0] !== 0x1f || u8[1] !== 0x8b) return u8;
  if (typeof DecompressionStream !== 'undefined') return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const { gunzipSync } = await import('./lib/fflate.js'); return gunzipSync(u8);
}
export async function loadBlob(url) { // aceita binário (.gz) ou texto base64 (.txt)
  const r = await fetch(url); if (!r.ok) throw new Error('falha ao baixar ' + url + ' (' + r.status + ')'); if (!url.endsWith('.txt')) return gunzip(new Uint8Array(await r.arrayBuffer()));
  const s = (await r.text()).trim(), b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return gunzip(u);
}
export class World {
  constructor(meta, raw) {
    Object.assign(this, { meta, rooms: meta.rooms, open: meta.open, doorsDef: meta.doors, marks: meta.marks, glows: meta.glows, windows: meta.windows, waters: meta.waters, mats: meta.mats, chunksDef: meta.chunks, moon: meta.moon });
    this.ids = Object.keys(this.rooms); this.ids.forEach((k, i) => { const q = this.rooms[k]; q.id = k; q.i = i; q.links = []; q.glows = this.glows.filter(g => g.room === k); q.k = { sky: 1, pow: 0, em: 1 }; });
    for (const o of this.open) { o.A = this.rooms[o.a]; o.B = this.rooms[o.b]; o.A.links.push({ o, to: o.B }); o.B.links.push({ o, to: o.A }); const c = Math.cos(o.ry), s = Math.sin(o.ry), h = o.w / 2; o.p0 = [o.pos[0] - c * h, o.pos[2] + s * h]; o.p1 = [o.pos[0] + c * h, o.pos[2] - s * h]; o.free = o.door ? 0 : 1; }
    this.decode(raw); this.buildCollision();
  }
  decode(raw) {
    const m = this.meta, n = m.n, S = m.sec, sec = k => raw.subarray(S[k][0], S[k][0] + S[k][1]);
    const u16 = (k, c, cnt, T) => { const s = sec(k), N = cnt * c, o = new T(cnt * (c === 3 ? 4 : c)), st = c === 3 ? 4 : c; for (let e = 0; e < c; e++) { let a = 0; const b = e * cnt; for (let i = 0; i < cnt; i++) { a = (a + (s[b + i] | s[N + b + i] << 8)) & 65535; o[i * st + e] = a; } } return o; };
    const u8 = (k, c, st, T = Uint8Array) => { const s = sec(k), o = new T(n * st); for (let e = 0; e < c; e++) { let a = 0; const b = e * n; for (let i = 0; i < n; i++) { a = (a + s[b + i]) & 255; o[i * st + e] = a; } } return o; };
    this.pos = u16('pos', 3, n, Int16Array); this.nrm = u8('nrm', 3, 4, Int8Array); this.uv = u16('uv', 2, n, Int16Array); this.uv2 = u16('uv2', 2, m.narch, Uint16Array); this.mat = u8('mat', 4, 4); this.tint = u8('tint', 4, 4); this.light = u8('light', 6, 8);
    const s = sec('idx'), ni = m.ni, idx = new Uint32Array(ni), t = ni / 3; for (let e = 0; e < 3; e++) { let a = 0; const b = e * t; for (let i = 0; i < t; i++) { const z = s[b + i] | s[ni + b + i] << 8 | s[ni * 2 + b + i] << 16; a += (z >>> 1) ^ -(z & 1); idx[i * 3 + e] = a; } } this.idx = idx; this.probe = sec('probes').slice();
  }
  upload() { // um VBO por atributo; um VAO por bloco
    const B = { pos: buffer(this.pos), nrm: buffer(this.nrm), uv: buffer(this.uv), uv2: buffer(this.uv2), mat: buffer(this.mat), tint: buffer(this.tint), light: buffer(this.light) }; this.chunks = [];
    const i16 = [], off = []; let o16 = 0; const i32 = []; let o32 = 0; this.chunksDef.forEach((c, k) => { const s = this.idx.subarray(c.i[0], c.i[0] + c.i[1]); if (c.v[1] < 65536) { off[k] = [gl.UNSIGNED_SHORT, o16 * 2]; i16.push(Uint16Array.from(s)); o16 += s.length; } else { off[k] = [gl.UNSIGNED_INT, o32 * 4]; i32.push(s); o32 += s.length; } });
    const cat = (T, a, n) => { const r = new T(n); let p = 0; for (const x of a) { r.set(x, p); p += x.length; } return r; }; gl.bindVertexArray(null); const e16 = buffer(cat(Uint16Array, i16, Math.max(1, o16)), gl.ELEMENT_ARRAY_BUFFER), e32 = buffer(cat(Uint32Array, i32, Math.max(1, o32)), gl.ELEMENT_ARRAY_BUFFER);
    this.chunksDef.forEach((c, k) => { const v = gl.createVertexArray(), b = c.v[0]; gl.bindVertexArray(v); const at = (l, bf, n, t, nm, st, of) => { gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, t, nm, st, of); }; at(0, B.pos, 3, gl.SHORT, false, 8, b * 8); at(1, B.nrm, 3, gl.BYTE, true, 4, b * 4); at(2, B.uv, 2, gl.SHORT, false, 4, b * 4); at(3, B.mat, 4, gl.UNSIGNED_BYTE, false, 4, b * 4); at(4, B.tint, 4, gl.UNSIGNED_BYTE, false, 4, b * 4); if (c.kind === 'arch') at(7, B.uv2, 2, gl.UNSIGNED_SHORT, true, 4, b * 4); else { at(5, B.light, 4, gl.UNSIGNED_BYTE, true, 8, b * 8); at(6, B.light, 2, gl.UNSIGNED_BYTE, true, 8, b * 8 + 4); }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, off[k][0] === gl.UNSIGNED_SHORT ? e16 : e32); this.chunks.push({ vao: v, n: c.i[1], type: off[k][0], off: off[k][1], kind: c.kind, room: c.room, group: c.group, model: c.model, o: [c.o[0], c.o[1], c.o[2], 1 / c.q], bb: c.bb, k }); }); gl.bindVertexArray(null);
    for (const k of this.ids) this.rooms[k].ch = this.chunks.filter(c => c.room === k); this.models = {}; for (const k in this.meta.models) this.models[k] = this.meta.models[k].map(i => this.chunks[i]); this.pos = this.nrm = this.uv = this.uv2 = this.mat = this.tint = this.light = this.idx = null;
  }
  // --------- salas e pisos
  roomAt(x, z, hint) { if (hint && this.inRoom(hint, x, z, .1)) return hint; let best = null, bd = 1e9; for (const k of this.ids) { const r = this.rooms[k].r, dx = Math.max(r[0] - x, x - r[2], 0), dz = Math.max(r[1] - z, z - r[3], 0), d = dx + dz; if (d < bd) { bd = d; best = this.rooms[k]; if (!d) break; } } return best; }
  inRoom(q, x, z, m = 0) { const r = q.r; return x > r[0] - m && x < r[2] + m && z > r[1] - m && z < r[3] + m; }
  floor(x, z) { if (x > 36.1) { if (x < 37.2) return 0; if (x < 42.6 && z > 4 && z < 6.8) return -(x - 37.2) / 5.4 * 3.6; return -3.6; } if (z > 20.25 && x < 8.9 && z < 22.4) return .16 * clamp((z - 20.25) / .12); if (z > 27.3) return z < 29.8 ? 0 : z < 30.6 ? -.15 * (z - 29.8) / .8 : -.15; return 0; }
  surface(x, z, q) { if (q.surf === 'water' && this.waters.some(w => x > w.r[0] && x < w.r[2] && z > w.r[1] && z < w.r[3])) return 'water'; if (q.id === 'dir' && x > 5 && x < 7.8 && z > 7 && z < 9) return 'rug'; if (q.id === 'recep' && Math.abs(x - 18) < 1.1 && z > 16.8 && z < 21.2) return 'rug'; return q.surf === 'water' ? 'conc' : q.surf === 'wet' ? 'tile' : q.surf; }
  // --------- colisão: segmentos (paredes) + caixas giradas (móveis) + portas dinâmicas, em grade espacial
  buildCollision() {
    const G = this.G = { s: 1.5, x0: -3, z0: -12, nx: 56, nz: 50, c: [] }; for (let i = 0; i < G.nx * G.nz; i++) G.c.push([]); this.segs = this.meta.segs.map(s => ({ ...s, x0: Math.min(s.a[0], s.b[0]), x1: Math.max(s.a[0], s.b[0]), z0: Math.min(s.a[1], s.b[1]), z1: Math.max(s.a[1], s.b[1]) })); this.cols = this.meta.cols.map((c, i) => ({ ...c, i, on: true, c: Math.cos(c.ry), s: Math.sin(c.ry), rad: Math.hypot(c.hx, c.hz) }));
    const put = (o, x0, z0, x1, z1) => { for (let j = Math.floor((z0 - G.z0) / G.s); j <= Math.floor((z1 - G.z0) / G.s); j++) for (let i = Math.floor((x0 - G.x0) / G.s); i <= Math.floor((x1 - G.x0) / G.s); i++) if (i >= 0 && j >= 0 && i < G.nx && j < G.nz) G.c[j * G.nx + i].push(o); };
    for (const s of this.segs) put(s, s.x0 - .4, s.z0 - .4, s.x1 + .4, s.z1 + .4); for (const c of this.cols) put(c, c.x - c.rad - .4, c.z - c.rad - .4, c.x + c.rad + .4, c.z + c.rad + .4);
  }
  addCol(c) { const G = this.G; Object.assign(c, { on: true, c: Math.cos(c.ry), s: Math.sin(c.ry), rad: Math.hypot(c.hx, c.hz) }); for (let j = Math.floor((c.z - c.rad - .4 - G.z0) / G.s); j <= Math.floor((c.z + c.rad + .4 - G.z0) / G.s); j++) for (let i = Math.floor((c.x - c.rad - .4 - G.x0) / G.s); i <= Math.floor((c.x + c.rad + .4 - G.x0) / G.s); i++) if (i >= 0 && j >= 0 && i < G.nx && j < G.nz) G.c[j * G.nx + i].push(c); this.cols.push(c); return c; }
  cell(x, z) { const G = this.G, i = Math.floor((x - G.x0) / G.s), j = Math.floor((z - G.z0) / G.s); return i < 0 || j < 0 || i >= G.nx || j >= G.nz ? [] : G.c[j * G.nx + i]; }
  // empurra um círculo para fora dos obstáculos entre as alturas y0..y1
  slide(p, r, y0, y1, doors) {
    let x = p[0], z = p[1], hit = 0; for (let it = 0; it < 4; it++) { let mv = false; const fix = (dx, dz, d, rr) => { if (d < rr) { const k = d > 1e-5 ? (rr - d) / d : rr; x += (d > 1e-5 ? dx : 1) * k; z += (d > 1e-5 ? dz : 0) * k; mv = true; hit++; } };
      for (const o of this.cell(x, z)) { if (o.y1 <= y0 + .02 || o.y0 >= y1) continue; if (o.a) { const ex = o.b[0] - o.a[0], ez = o.b[1] - o.a[1], l = ex * ex + ez * ez || 1e-9, t = clamp(((x - o.a[0]) * ex + (z - o.a[1]) * ez) / l), dx = x - o.a[0] - ex * t, dz = z - o.a[1] - ez * t; fix(dx, dz, Math.hypot(dx, dz), r); } else if (o.on) boxFix(o, x, z, r, fix); }
      if (doors) for (const d of doors) for (const b of d.boxes) if (b.on) boxFix(b, x, z, r, fix); if (!mv) break; } p[0] = x; p[1] = z; return hit;
  }
  // raio 2D na altura y: devolve distância livre (paredes, móveis altos e portas)
  ray(x, z, dx, dz, max, y, doors, see, walls) {
    let best = max; const G = this.G; let seen = this._seen ??= new Set(); seen.clear(); const n = Math.ceil(max / (G.s * .5)); for (let i = 0; i <= n; i++) { const t = i * G.s * .5; if (t - G.s > best) break; for (const o of this.cell(x + dx * t, z + dz * t)) { if (seen.has(o)) continue; seen.add(o); if (o.y0 > y || o.y1 < y) continue; if (o.a) { if (see && o.g0 !== undefined && y > o.g0 && y < o.g1) continue; const h = segHit(x, z, dx, dz, o.a[0], o.a[1], o.b[0], o.b[1]); if (h >= 0 && h < best) best = h; } else if (o.on && !walls) { const h = boxHit(o, x, z, dx, dz); if (h >= 0 && h < best) best = h; } } }
    if (doors) for (const d of doors) for (const b of d.boxes) if (b.on && b.y0 <= y && b.y1 >= y) { const h = boxHit(b, x, z, dx, dz); if (h >= 0 && h < best) best = h; } return best;
  }
  // só paredes e portas (para alcançar objetos sobre móveis)
  clear(a, b, y, doors) { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); return l < .05 || this.ray(a[0], a[1], dx / l, dz / l, l, y, doors, true, true) >= l - .12; }
  los(a, b, y, doors) { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); return l < .05 || this.ray(a[0], a[1], dx / l, dz / l, l, y, doors, true) >= l - .02; }
  // --------- luz ambiente em um ponto: cubo de 6 direções já misturado pelas intensidades da sala
  ambient(x, y, z, L, out = new Float32Array(18), q) {
    q = q ?? this.roomAt(x, z); const g = this.meta.probes[q.id], P = this.probe, r = q.r; const fx = clamp((x - r[0]) / g.sx - .5, 0, g.nx - 1), fz = clamp((z - r[1]) / g.sz - .5, 0, g.nz - 1), hy = y - q.y; let y0 = 0; while (y0 < g.ny - 2 && hy > g.y[y0 + 1]) y0++; const fy = clamp((hy - g.y[y0]) / (g.y[y0 + 1] - g.y[y0])); const ix = Math.min(g.nx - 1, fx | 0), iz = Math.min(g.nz - 1, fz | 0), ax = fx - ix, az = fz - iz; out.fill(0); const ks = q.k.sky, kp = q.k.pow, ke = q.k.em;
    for (let c = 0; c < 8; c++) { const cx = c & 1, cz = c >> 1 & 1, cy = c >> 2, w = (cx ? ax : 1 - ax) * (cz ? az : 1 - az) * (cy ? fy : 1 - fy); if (w < .001) continue; const o = (g.i + (y0 + cy) * g.nx * g.nz + Math.min(g.nz - 1, iz + cz) * g.nx + Math.min(g.nx - 1, ix + cx)) * 30; for (let f = 0; f < 6; f++) { const b = o + f * 5, sk = P[b] * P[b] * (4 / 65025) * ks * w, pw = P[b + 1] * P[b + 1] * (2 / 65025) * kp * w, m = (4 / 65025) * ke * w; for (let e = 0; e < 3; e++) out[f * 3 + e] += sk * L.sky[e] + pw * L.pow[e] + P[b + 2 + e] * P[b + 2 + e] * m * L.em[e]; } } return out;
  }
  lum(x, y, z, L) { const a = this.ambient(x, y, z, L, this._la ??= new Float32Array(18)); let s = 0; for (let i = 0; i < 18; i++) s += a[i]; return s / 18; }
  // --------- salas visíveis a partir da câmera, recortando por aberturas (ângulo horizontal)
  visible(cam, room, yaw, half, doorsOpen, maxDepth = 9) {
    const out = new Map(), x = cam[0], z = cam[2]; const rel = (p) => { const dx = p[0] - x, dz = p[1] - z; let a = Math.atan2(-dx, -dz) - yaw; a = ((a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return a; };
    const go = (q, lo, hi, d, from) => { const e = out.get(q); if (e) { e[0] = Math.min(e[0], lo); e[1] = Math.max(e[1], hi); e[2] = Math.min(e[2], d); } else out.set(q, [lo, hi, d]); if (d >= maxDepth) return; for (const { o, to } of q.links) { if (to === from || !doorsOpen(o)) continue; const n = distSeg(x, z, o.p0, o.p1); let a, b; if (n < .55) { a = lo; b = hi; } else { let u = rel(o.p0), v = rel(o.p1); if (Math.abs(u - v) > Math.PI) { if (u < 0) u += Math.PI * 2; else v += Math.PI * 2; if (Math.min(u, v) > hi) { u -= Math.PI * 2; v -= Math.PI * 2; } } a = Math.max(lo, Math.min(u, v)); b = Math.min(hi, Math.max(u, v)); if (b <= a) continue; } const p = out.get(to); if (p && p[0] <= a && p[1] >= b && p[2] <= d + 1) continue; go(to, a, b, d + 1, q); } };
    go(room, -half, half, 0, null); return out;
  }
}
export function distSeg(x, z, a, b) { const ex = b[0] - a[0], ez = b[1] - a[1], t = clamp(((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1e-9)); return Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t); }
function segHit(x, z, dx, dz, ax, az, bx, bz) { const ex = bx - ax, ez = bz - az, d = dx * ez - dz * ex; if (Math.abs(d) < 1e-9) return -1; const t = ((ax - x) * ez - (az - z) * ex) / d, u = ((ax - x) * dz - (az - z) * dx) / d; return t >= 0 && u >= -.001 && u <= 1.001 ? t : -1; }
function boxFix(o, x, z, r, fix) { const px = x - o.x, pz = z - o.z; if (px * px + pz * pz > (o.rad + r) ** 2) return; const lx = o.c * px - o.s * pz, lz = o.s * px + o.c * pz; let cx = clamp(lx, -o.hx, o.hx), cz = clamp(lz, -o.hz, o.hz), dx = lx - cx, dz = lz - cz, d = Math.hypot(dx, dz), rr = r; if (d < 1e-6) { const ex = o.hx - Math.abs(lx), ez = o.hz - Math.abs(lz); if (ex < ez) { dx = Math.sign(lx) || 1; dz = 0; d = 1e-4; rr = r + ex; } else { dx = 0; dz = Math.sign(lz) || 1; d = 1e-4; rr = r + ez; } const wx0 = o.c * dx + o.s * dz, wz0 = -o.s * dx + o.c * dz; fix(wx0 * 1e-4, wz0 * 1e-4, 1e-4, rr); return; } fix(o.c * dx + o.s * dz, -o.s * dx + o.c * dz, d, rr); }
function boxHit(o, x, z, dx, dz) { const px = x - o.x, pz = z - o.z, lx = o.c * px - o.s * pz, lz = o.s * px + o.c * pz, ux = o.c * dx - o.s * dz, uz = o.s * dx + o.c * dz; const i = 1 / (Math.abs(ux) < 1e-9 ? 1e-9 : ux), k = 1 / (Math.abs(uz) < 1e-9 ? 1e-9 : uz); const a = (-o.hx - lx) * i, b = (o.hx - lx) * i, c = (-o.hz - lz) * k, d = (o.hz - lz) * k; const t0 = Math.max(Math.min(a, b), Math.min(c, d)), t1 = Math.min(Math.max(a, b), Math.max(c, d)); return t1 < Math.max(0, t0) ? -1 : Math.max(0, t0); }
