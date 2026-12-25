// Monta o hospital e exporta: geometria (geo.bin/json) e a entrada do cálculo de luz (bake.in).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as W from './world.mjs';
import { placeAll } from './place.mjs';
import { buildModels, subs } from './models.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = process.env.BUILD || path.join(HERE, '../../.build'); fs.mkdirSync(OUT, { recursive: true });
const { R, geos, charts, segs, cols, lights, glows, marks, models, doors, waters, windows, mats, MOON, OPEN, V } = W;
Object.assign(W.holes, { corrN: [[6, -1.8], [6.6, -1.8], [6, -1.2], [27.6, -1.2], [27.6, -1.8], [18.6, -1.2]], corrE: [[34.2, 3.6], [34.8, 3.6], [34.8, 4.2]], corrW: [[1.8, 6], [1.8, 6.6]], corrS: [[21, 12.6], [21.6, 12.6], [21, 13.2]], posto: [[30, -6], [30.6, -6]], farm: [[30.6, 17.4], [30.6, 18]], seg: [[4.2, 4.2]] });
for (const id in R) W.shell(id);
W.openings(); W.extWindows(); placeAll(); buildModels();

// ---------- empacotamento do lightmap
const SIZE = +(process.env.LM || 2048); let dens = +(process.env.DENS || 24);
function pack(d) {
  const it = charts.map((c, i) => { const k = R[c.room].open ? .16 : 1; return { i, w: Math.ceil(c.w * d * k) + 1, h: Math.ceil(c.h * d * k) + 1, d: d * k }; }), sky = [{ x: 0, y: 0, w: SIZE }]; it.sort((a, b) => b.h - a.h || b.w - a.w); const G = 4;
  for (const q of it) { const w = q.w + G, h = q.h + G; let best = null; for (let s = 0; s < sky.length; s++) { if (sky[s].x + w > SIZE) continue; let y = 0, rem = w, k = s; while (rem > 0) { y = Math.max(y, sky[k].y); rem -= sky[k].w; k++; } if (y + h > SIZE) continue; if (!best || y < best.y) best = { x: sky[s].x, y, s }; } if (!best) return null; q.x = best.x + 2; q.y = best.y + 2;
    const n = { x: best.x, y: best.y + h, w }; let i = best.s, rem = w; while (rem > 0) { if (sky[i].w <= rem) { rem -= sky[i].w; sky.splice(i, 1); } else { sky[i].x += rem; sky[i].w -= rem; rem = 0; } } sky.splice(best.s, 0, n); for (let j = 0; j + 1 < sky.length; j++) if (sky[j].y === sky[j + 1].y) { sky[j].w += sky[j + 1].w; sky.splice(j + 1, 1); j--; } }
  return it;
}
let atlas; while (!(atlas = pack(dens))) dens -= .25; atlas.sort((a, b) => a.i - b.i); console.log('lightmap', SIZE, 'densidade', dens);

// ---------- quantização
const chunks = [], bufs = { pos: [], nrm: [], uv: [], uv2: [], mat: [], tint: [] }, idx = []; let vtot = 0, itot = 0; const ptsP = [], ptsN = []; // pontos p/ luz por vértice
const enc = t => Math.max(0, Math.min(255, Math.round(Math.sqrt(Math.max(0, t) / 4) * 255)));
const encEm = e => e === 0 ? 0 : e < 0 ? Math.max(1, Math.min(127, Math.round(-e * 126) + 1)) : Math.max(128, Math.min(255, 128 + Math.round(e * 127)));
function emit(m, kind, origin, meta) {
  const n = m.count; if (!n) return null; const v0 = vtot, i0 = itot, mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; const uvk = kind === 'decal' ? 32767 : 1024;
  // deslocamento inteiro de uv por componente conexo (ilhas de índice contíguo): usa o primeiro vértice de cada bloco
  const off = new Float32Array(n * 2); if (kind !== 'decal') { const par = new Int32Array(n).map((_, i) => i); const find = a => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; }; for (let i = 0; i < m.idx.length; i += 3) { const a = find(m.idx[i]), b = find(m.idx[i + 1]), c = find(m.idx[i + 2]); par[b] = a; par[c] = a; } const lo = new Map(); for (let i = 0; i < n; i++) { const r = find(i), q = lo.get(r) ?? [1e9, 1e9, -1e9, -1e9]; q[0] = Math.min(q[0], m.uv[i * 2]); q[1] = Math.min(q[1], m.uv[i * 2 + 1]); q[2] = Math.max(q[2], m.uv[i * 2]); q[3] = Math.max(q[3], m.uv[i * 2 + 1]); lo.set(r, q); } for (let i = 0; i < n; i++) { const q = lo.get(find(i)); off[i * 2] = Math.round((q[0] + q[2]) / 2); off[i * 2 + 1] = Math.round((q[1] + q[3]) / 2); } }
  for (let i = 0; i < n; i++) {
    const p = [m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2]]; for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], p[k]); mx[k] = Math.max(mx[k], p[k]); const q = Math.round((p[k] - origin[k]) * meta.q); if (Math.abs(q) > 32767) throw new Error('pos fora do alcance ' + JSON.stringify(meta) + p); bufs.pos.push(q); } bufs.pos.push(0);
    const N = [m.n[i * 3], m.n[i * 3 + 1], m.n[i * 3 + 2]]; for (let k = 0; k < 3; k++) bufs.nrm.push(Math.round(N[k] * 127)); bufs.nrm.push(0);
    for (let k = 0; k < 2; k++) { const u = Math.round((m.uv[i * 2 + k] - off[i * 2 + k]) * uvk); if (Math.abs(u) > 32767) throw new Error('uv fora ' + kind + ' ' + JSON.stringify(meta) + u + ' uv ' + m.uv[i * 2 + k] + ' off ' + off[i * 2 + k] + ' mat ' + m.mat.slice(i * 4, i * 4 + 4) + ' p ' + p); bufs.uv.push(u); }
    const c = m.ch[i * 3]; if (c >= 0) { const a = atlas[c]; bufs.uv2.push(Math.round((a.x + .5 + m.ch[i * 3 + 1] * a.d) / SIZE * 65535), Math.round((a.y + .5 + m.ch[i * 3 + 2] * a.d) / SIZE * 65535)); } else bufs.uv2.push(0, 0);
    const M = m.mat; bufs.mat.push(M[i * 4], M[i * 4 + 1], Math.round(Math.min(1, M[i * 4 + 2]) * 255), Math.round(Math.min(1, M[i * 4 + 3]) * 255)); bufs.tint.push(enc(m.tint[i * 4]), enc(m.tint[i * 4 + 1]), enc(m.tint[i * 4 + 2]), encEm(m.tint[i * 4 + 3]));
    ptsP.push(...p); ptsN.push(...N);
  }
  for (const k of m.idx) idx.push(k); vtot += n; itot += m.idx.length; const c = { ...meta, kind, v: [v0, n], i: [i0, m.idx.length], o: origin, bb: [mn.map(x => +x.toFixed(3)), mx.map(x => +x.toFixed(3))] }; chunks.push(c); return c;
}
const cent = q => [Math.round((q.r[0] + q.r[2]) / 2 * 10) / 10, q.y, Math.round((q.r[1] + q.r[3]) / 2 * 10) / 10];
const stat = {}; const order = { arch: 0, prop: 1, decal: 2, glass: 3 };
for (const g of [...geos.values()].sort((a, b) => order[a.kind] - order[b.kind])) { const c = emit(g.mesh, g.kind, cent(R[g.room]), { room: g.room, group: g.group || undefined, q: 1000 }); if (c) { (stat[g.room] ??= {})[g.kind] = (stat[g.room][g.kind] ?? 0) + c.i[1] / 3; } }
const nStatic = vtot; const mdl = {};
for (const k in models) { mdl[k] = [chunks.length]; emit(models[k], 'model', [0, 0, 0], { model: k, q: 8000 }); for (const s in subs[k] ?? {}) { mdl[k].push(chunks.length); emit(subs[k][s], s, [0, 0, 0], { model: k, q: 8000 }); } }
console.log('vértices', vtot, '(estáticos', nStatic + ')', 'triângulos', itot / 3); console.log(Object.entries(stat).map(([k, v]) => k + ':' + Object.entries(v).map(([a, b]) => a[0] + Math.round(b / 100) / 10 + 'k').join(' ')).join('  '));

// ---------- entrada do baker
const F = [], put = (...a) => { for (const x of a) F.push(x); }; const roomIds = Object.keys(R), rid = Object.fromEntries(roomIds.map((k, i) => [k, i]));
const tri = []; const addMesh = (m, xf) => { const pt = i => { const p = [m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2]]; return xf ? xf(p) : p; }; for (let i = 0; i < m.idx.length; i += 3) { const [a, b, c] = [m.idx[i], m.idx[i + 1], m.idx[i + 2]], A = mats[m.mat[a * 4]].albedo, B = mats[m.mat[a * 4 + 1]].albedo, w = m.mat[a * 4 + 2] * .6, t = m.tint; const met = mats[m.mat[a * 4]].metal ? .8 : 1; tri.push(...pt(a), ...pt(b), ...pt(c), ...[0, 1, 2].map(k => Math.min(.85, (A[k] * (1 - w) + B[k] * w) * t[a * 4 + k] * met))); } };
for (const g of geos.values()) if (g.kind === 'arch' || g.kind === 'prop') addMesh(g.mesh);
for (const d of doors) { const n = d.two ? 2 : 1; for (let i = 0; i < n; i++) { const sg = i ? -1 : 1, hx = -sg * d.w / 2, ang = d.open * 1.5 * sg * -d.sg; const c = Math.cos(ang), s = Math.sin(ang), C = Math.cos(d.ry), S = Math.sin(d.ry); addMesh(models['p_' + d.id + '_' + i], p => { const x = c * p[0] + s * p[2] + hx, z = -s * p[0] + c * p[2]; return [d.pos[0] + C * x + S * z, d.pos[1] + p[1], d.pos[2] - S * x + C * z]; }); } }
{ const M = marks.gavetas; for (let i = 0; i < M.nx; i++) for (let j = 0; j < M.ny; j++) { const x = M.x - ((-M.nx / 2 + i + .5) * M.cw), y = M.y + j * M.ch; addMesh(models.gaveta, p => [x - p[0], y + p[1], M.z - p[2]]); } }
const LG = lights.map(l => [l.k === 'rect' ? 0 : 1, l.layer, rid[l.room], ...l.p, ...(l.u ?? [0, 0, 0]), ...(l.v ?? [0, 0, 0]), ...(l.n ?? [0, 0, 0]), l.r ?? 0, ...l.c]);
const TR = { bars: .72, boards: .25, small: .55, tall: .7, stained: .30 }; const WN = windows.map(w => { const f = w.f, c = f.s(w.at), h = w.y1 - w.y0; return [rid[w.room], f.o[0] + f.u[0] * c - f.n[0] * .16, w.y0 + h / 2, f.o[2] + f.u[2] * c - f.n[2] * .16, ...V.mul(f.u, w.w / 2), 0, h / 2, 0, ...f.n, TR[w.kind] ?? .7]; });
const RM = roomIds.map(k => { const q = R[k], m = q.moon ? MOON[q.moon] : [0, 0, 0]; return [q.r[0], q.y, q.r[1], q.r[2], q.y + q.h, q.r[3], ...m, q.open ? 1 : 0]; });
const CH = charts.map((c, i) => { const a = atlas[i]; return [rid[c.room], ...c.o, ...c.u, ...c.v, ...c.n, c.w, c.h, a.x, a.y, a.w, a.h, a.d]; });
// sondas: grade por sala
const PG = 1.2, probes = [], pgrid = {}; for (const k of roomIds) { const q = R[k], s = q.open ? 6 : PG, nx = Math.max(1, Math.round((q.r[2] - q.r[0]) / s)), nz = Math.max(1, Math.round((q.r[3] - q.r[1]) / s)); const ys = q.h > 5.5 && !q.open ? [.5, 1.7, 3.0, 4.4] : [.5, 1.7]; pgrid[k] = { i: probes.length / 3, nx, nz, ny: ys.length, y: ys, sx: +((q.r[2] - q.r[0]) / nx).toFixed(4), sz: +((q.r[3] - q.r[1]) / nz).toFixed(4) }; for (const y of ys) for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) probes.push(q.r[0] + (i + .5) * (q.r[2] - q.r[0]) / nx, q.y + y, q.r[1] + (j + .5) * (q.r[3] - q.r[1]) / nz); }
// conectividade entre salas (até 2 aberturas livres) para escolher luzes relevantes
const NR = roomIds.length, adj = Array.from({ length: NR }, (_, i) => Array.from({ length: NR }, (_, j) => i === j ? 0 : 9)); for (const o of OPEN) { if (o.door && !(o.open > 0)) continue; const a = rid[o.a], b2 = rid[o.b]; adj[a][b2] = adj[b2][a] = 1; } for (let k = 0; k < NR; k++) for (let i = 0; i < NR; i++) for (let j = 0; j < NR; j++) adj[i][j] = Math.min(adj[i][j], adj[i][k] + adj[k][j]);
const CN = adj.map(r => r.map(x => x <= 3 ? 1 : 0));
const head = Int32Array.of(0x424b4531, tri.length / 12, LG.length, WN.length, RM.length, CH.length, nStatic, probes.length / 3, SIZE);
const fl = a => Buffer.from(Float32Array.from(a.flat()).buffer); fs.writeFileSync(path.join(OUT, 'bake.in'), Buffer.concat([Buffer.from(head.buffer), fl(tri), fl(LG), fl(WN), fl(RM), fl(CN), fl(CH), fl(ptsP.slice(0, nStatic * 3)), fl(ptsN.slice(0, nStatic * 3)), fl(probes)]));
console.log('baker: tris', tri.length / 12, 'luzes', LG.length, 'janelas', WN.length, 'cartas', CH.length, 'sondas', probes.length / 3);
// ---------- geometria crua para o empacotador final
const u32 = Uint32Array.from(idx); const parts = { pos: Int16Array.from(bufs.pos), nrm: Int8Array.from(bufs.nrm), uv: Int16Array.from(bufs.uv), uv2: Uint16Array.from(bufs.uv2), mat: Uint8Array.from(bufs.mat), tint: Uint8Array.from(bufs.tint), idx: u32 };
for (const k in parts) fs.writeFileSync(path.join(OUT, 'geo_' + k + '.bin'), Buffer.from(parts[k].buffer));
const rnd3 = x => typeof x === 'number' ? Math.round(x * 1000) / 1000 : Array.isArray(x) ? x.map(rnd3) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([a, b]) => [a, rnd3(b)])) : x;
const meta = rnd3({ size: SIZE, dens, nStatic, vtot, itot, rooms: R, open: OPEN.map(({ id, a, b, w, h, y0, pos, ry, ax, sa, sb, door, win, hole, lock, bs }) => ({ id, a, b, w, h, y0, pos, ry, ax, sa, sb, door: door ? 1 : undefined, win, hole, bs })), doors, windows: windows.map(({ room, side, at, w, y0, y1, kind }) => ({ room, side, at, w, y0, y1, kind })), segs, cols, glows, marks, waters, moon: MOON, probes: pgrid, mats: mats.map(({ name, metal, rough, scale, albedo }) => ({ name, metal, rough, scale, albedo })), chunks, models: mdl, xray: 1 });
fs.writeFileSync(path.join(OUT, 'geo.json'), JSON.stringify(meta)); console.log('ok json', (JSON.stringify(meta).length / 1024) | 0, 'KB', 'colisores', cols.length, 'segs', segs.length);
