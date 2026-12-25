// Núcleo do construtor: paredes com aberturas, tetos, molduras, luzes, colisão e decalques.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Builder, Mesh, V, rng } from './geo.mjs';
import * as P from './props.mjs';
import { ROOMS, OPEN, WINDOWS, STYLES, T } from './plan.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), L = P.L, PI = Math.PI;
export const mats = JSON.parse(fs.readFileSync(path.join(HERE, '../materials.json')));
export const scales = mats.map(m => m.scale);
export const DEC = ['dec0', 'dec1'].map(n => JSON.parse(fs.readFileSync(path.join(HERE, '../' + n + '.json'))));
export const R = ROOMS, geos = new Map(), charts = [], segs = [], cols = [], lights = [], glows = [], marks = {}, models = {}, doors = [], shafts = [], waters = [], windows = [];
export const rand = rng(1987);
export const MOON = { N: [-.28, .62, -.74], W: [-.76, .58, .30], E: [.76, .58, -.28], S: [.24, .56, .79] };
for (const k in MOON) MOON[k] = V.norm(MOON[k]);

export function geo(room, kind, group = '') { const k = room + '|' + kind + '|' + group; if (!geos.has(k)) geos.set(k, { room, kind, group, mesh: new Mesh() }); return geos.get(k).mesh; }
export function builder(room, kind = 'prop', group = '') { const b = new Builder(geo(room, kind, group), scales); b.rnd = rand; return b; }
export function model(name, fn) { const m = new Mesh(), b = new Builder(m, scales); b.rnd = rand; fn(b); models[name] = m; }

export function frame(room, side) {
  const [x0, z0, x1, z1] = room.r, y = room.y;
  if (side === 'N') return { side, o: [x0, y, z0], u: [1, 0, 0], n: [0, 0, 1], L: x1 - x0, s: w => w - x0, ry: PI };
  if (side === 'S') return { side, o: [x1, y, z1], u: [-1, 0, 0], n: [0, 0, -1], L: x1 - x0, s: w => x1 - w, ry: 0 };
  if (side === 'W') return { side, o: [x0, y, z1], u: [0, 0, -1], n: [1, 0, 0], L: z1 - z0, s: w => z1 - w, ry: -PI / 2 };
  return { side, o: [x1, y, z0], u: [0, 0, 1], n: [-1, 0, 0], L: z1 - z0, s: w => w - z0, ry: PI / 2 };
}
const cuts = {}; for (const k in R) cuts[k] = { N: [], S: [], W: [], E: [] };
const near = (a, b) => Math.abs(a - b) < .02;
for (const o of OPEN) {
  const A = R[o.a], B = R[o.b], [ax0, az0, ax1, az1] = A.r, [bx0, bz0, bx1, bz1] = B.r; let sa, sb, mid;
  if (near(ax1 + T, bx0)) { sa = 'E'; sb = 'W'; mid = (ax1 + bx0) / 2; } else if (near(bx1 + T, ax0)) { sa = 'W'; sb = 'E'; mid = (bx1 + ax0) / 2; }
  else if (near(az1 + T, bz0)) { sa = 'S'; sb = 'N'; mid = (az1 + bz0) / 2; } else if (near(bz1 + T, az0)) { sa = 'N'; sb = 'S'; mid = (bz1 + az0) / 2; } else throw new Error('abertura sem parede comum: ' + o.id);
  o.ax = sa === 'E' || sa === 'W' ? 'x' : 'z'; o.sa = sa; o.sb = sb; o.y = A.y + (o.y0 ?? 0);
  o.pos = o.ax === 'x' ? [mid, o.y, o.at] : [o.at, o.y, mid]; o.ry = o.ax === 'z' ? 0 : -PI / 2;
  o.bs = o.ax === 'z' ? Math.sign(B.r[1] - A.r[1]) : -Math.sign(B.r[0] - A.r[0]); // lado de B no z local
  for (const [q, s] of [[A, sa], [B, sb]]) { const f = frame(q, s), c = f.s(o.at); cuts[q.id][s].push({ s0: c - o.w / 2, s1: c + o.w / 2, t0: o.y - q.y, t1: o.y - q.y + o.h, op: o }); }
}
for (const [room, side, at, w, y0, y1, kind] of WINDOWS) { const q = R[room], f = frame(q, side), c = f.s(at); cuts[room][side].push({ s0: c - w / 2, s1: c + w / 2, t0: y0, t1: y1, win: kind }); windows.push({ room, side, at, w, y0: q.y + y0, y1: q.y + y1, kind, f }); }

function newChart(room, o, u, v, n, w, h) { const c = { room, o, u, v, n, w, h, rects: [] }; charts.push(c); return charts.length - 1; }
function archRect(room, ci, s0, t0, s1, t1, m, uvf) {
  if (s1 - s0 < 1e-4 || t1 - t0 < 1e-4) return; const c = charts[ci], M = geo(room, 'arch'), a = L[m[0]], b = L[m[1]], sc = 1 / scales[a], base = M.count; c.rects.push([s0, t0, s1, t1]);
  for (const [s, t] of [[s0, t0], [s1, t0], [s1, t1], [s0, t1]]) { const p = V.add(c.o, V.add(V.mul(c.u, s), V.mul(c.v, t))); M.p.push(...p); M.n.push(...c.n); const [u, v] = uvf(p, s, t); M.uv.push(u * sc, v * sc); M.mat.push(a, b, m[2], m[4] ?? 0); M.tint.push(...(m[3] ?? [1, 1, 1]), 0); M.ch.push(ci, s, t); }
  M.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
}
function cutRects(s0, s1, t0, t1, list) { // subtrai aberturas de um retângulo
  const xs = new Set([s0, s1]); for (const c of list) { if (c.t1 <= t0 || c.t0 >= t1) continue; for (const x of [c.s0, c.s1]) if (x > s0 && x < s1) xs.add(x); }
  const X = [...xs].sort((a, b) => a - b), out = [];
  for (let i = 0; i + 1 < X.length; i++) { const m = (X[i] + X[i + 1]) / 2; let v = [[t0, t1]]; for (const c of list) if (c.s0 < m && c.s1 > m) v = v.flatMap(([a, b]) => { const r = []; if (c.t0 > a) r.push([a, Math.min(b, c.t0)]); if (c.t1 < b) r.push([Math.max(a, c.t1), b]); if (c.t1 <= a || c.t0 >= b) return [[a, b]]; return r; }); for (const [a, b] of v) if (b - a > 1e-4) out.push([X[i], a, X[i + 1], b]); }
  return out;
}
export function runs(room, side, t0, t1, margin = 0) { const f = frame(R[room], side); return cutRects(0, f.L, t0, t1, cuts[room][side].map(c => ({ ...c, s0: c.s0 - margin, s1: c.s1 + margin, t0: c.t0 <= t0 ? -9 : c.t0, t1: c.t1 >= t1 ? 99 : c.t1 }))).filter(r => r[3] - r[1] > (t1 - t0) * .9).map(r => [r[0], r[2]]); }
export const holes = {}; // teto: lista de [x,z] (placas 0.6) removidas

export function shell(id) {
  const q = R[id], st = STYLES[q.st], [x0, z0, x1, z1] = q.r, y = q.y, b = builder(id);
  // piso
  let ci = newChart(id, [x0, y, z1], [1, 0, 0], [0, 0, -1], [0, 1, 0], x1 - x0, z1 - z0); archRect(id, ci, 0, 0, x1 - x0, z1 - z0, st.floor, p => [p[0], -p[2]]);
  if (q.open) return;
  // teto
  ci = newChart(id, [x0, y + q.h, z0], [1, 0, 0], [0, 0, 1], [0, -1, 0], x1 - x0, z1 - z0);
  const hl = (holes[id] ?? []).map(([hx, hz]) => ({ s0: hx - x0, s1: hx - x0 + .6, t0: hz - z0, t1: hz - z0 + .6 }));
  for (const r of cutRects(0, x1 - x0, 0, z1 - z0, hl)) archRect(id, ci, ...r, st.ceil, p => [p[0], p[2]]);
  for (const [hx, hz] of holes[id] ?? []) { // cavidade escura com estrutura e cabo solto
    const Y = y + q.h; b.mt(L.conc, { tint: [.35, .34, .32] }); const D = .55; b.box(hx + .3, Y + D, hz + .3, .7, .02, .7, { c: 0 }); for (const s of [-1, 1]) { b.box(hx + .3 + s * .34, Y, hz + .3, .02, D, .7, { c: 0 }); b.box(hx + .3, Y, hz + .3 + s * .34, .7, D, .02, { c: 0 }); } b.mt(L.rust); b.box(hx + .3, Y + .25, hz + .12, .66, .10, .05, { c: .004 });
    if (rand() < .55) P.hangingCable(b, rand, hx + .2, hz + .1, hx + .4, hz + .5, Y + .1, rand.r(.2, .6)); if (rand() < .4) { b.mt(L.ceilT, { tint: [.9, .88, .8] }); b.push().t(hx + .05, Y - .02, hz + .3).rz(-rand.r(.8, 1.35)).box(.28, 0, 0, .56, .018, .56, { c: .003 }).pop(); }
  }
  // paredes
  for (const side of 'NSWE') {
    const f = frame(q, side), H = q.h, cl = cuts[id][side]; ci = newChart(id, f.o, f.u, [0, 1, 0], f.n, f.L, H); let t = 0; const wu = p => p[0] * f.u[0] + p[2] * f.u[2];
    for (const [top, a, bb, wear, tint] of st.bands) { const t1 = Math.min(H, top); if (t1 <= t) continue; for (const r of cutRects(0, f.L, t, t1, cl)) archRect(id, ci, ...r, [a, bb, wear * (q.wear ?? 1), tint], p => [wu(p), p[1] - y]); t = t1; }
    // rodapé, frisos, corrimão
    b.push().t(...f.o).ry(f.ry + PI); // x local = ao longo da parede, -z... (ry+PI: +x = u)
    const lay = (h, hh, d, set, mar = 0) => { for (const [s0, s1] of runs(id, side, h, h + hh, mar)) { if (s1 - s0 < .05) continue; set(); b.box((s0 + s1) / 2, h, d / 2, s1 - s0 - .002, hh, d, { c: Math.min(.006, d * .3), sub: .5 }); } };
    if (st.base === 1) lay(0, .10, .016, () => b.mt(L.plastic, { tint: [.20, .22, .20] })); if (st.base === 2) lay(0, .15, .022, () => b.mt(L.wdark, { tint: [1.05, .95, .85] }));
    if (st.trim) lay(st.trim - .02, .045, .014, () => b.mt(L.porc, { tint: [.20, .30, .25] })); if (st.trimw) lay(st.trimw - .02, .06, .03, () => b.mt(L.wdark, { tint: [1.1, 1, .9] })); if (st.line) lay(st.line - .012, .024, .004, () => b.mt(L.plastic, { tint: [.26, .22, .18] }));
    if (st.crown) lay(H - .12, .12, .07, () => b.mt(L.plaster, { tint: [.95, .9, .8] }));
    if (st.pad) for (const [s0, s1] of runs(id, side, .3, 2, .03)) { const n = Math.max(1, Math.round((s1 - s0) / .62)); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { if (rand() < .06) continue; b.mt(L.cloth, { b: L.concD, wear: .10, tint: rand.pick([[1.02, .96, .84], [.92, .86, .74], [.84, .78, .66]]) }); b.box(s0 + (i + .5) * (s1 - s0) / n, .04 + j * .78, .05, (s1 - s0) / n - .012, .765, .10, { c: .04, sub: .3 }); } }
    if (st.rail) { for (const [s0, s1] of runs(id, side, st.rail, st.rail + .1, .10)) { if (s1 - s0 < .5) continue; b.mt(L.wdark, { tint: [1.7, 1.45, 1.2] }); b.box((s0 + s1) / 2, st.rail, .075, s1 - s0, .115, .035, { c: .014, sub: .5 }); b.mt(L.steel); for (let s = s0 + .25; s < s1; s += 1.1) b.box(s, st.rail + .03, .035, .05, .05, .06, { c: .004 }); } }
    b.pop();
    // colisão: trechos cheios
    const pass = cl.filter(c => c.op && !c.win && (c.op.y0 ?? 0) < .2), see = cl.filter(c => c.op?.win); const W = s => [f.o[0] + f.u[0] * s, f.o[2] + f.u[2] * s];
    for (const [a, , bbb] of cutRects(0, f.L, 0, 1, pass.map(c => ({ s0: c.s0, s1: c.s1, t0: -9, t1: 9 })))) { const e = { a: W(a), b: W(bbb), y0: y, y1: y + H }; const g = see.find(c => c.s0 >= a - .01 && c.s1 <= bbb + .01); if (g) { segs.push({ a: W(a), b: W(g.s0), y0: y, y1: y + H }, { a: W(g.s0), b: W(g.s1), y0: y, y1: y + H, g0: y + g.t0, g1: y + g.t1 }, { a: W(g.s1), b: W(bbb), y0: y, y1: y + H }); } else segs.push(e); }
    for (const c of pass) if (c.op.hole) segs.push({ a: W(c.s0), b: W(c.s1), y0: y + c.t1, y1: y + H, hole: 1 }); else if (c.t1 < 2.6) segs.push({ a: W(c.s0), b: W(c.s1), y0: y + c.t1, y1: y + H, lintel: 1 });
  }
}
export function openings() {
  for (const o of OPEN) {
    const A = R[o.a], b = builder(o.a), w = o.w, h = o.h, E = T / 2; b.push().t(...o.pos).ry(o.ry);
    // colisão dos batentes
    if (!o.win) { const c = Math.cos(o.ry), s = Math.sin(o.ry), W = (x, z) => [o.pos[0] + c * x + s * z, o.pos[2] - s * x + c * z]; for (const k of [-1, 1]) segs.push({ a: W(k * w / 2, -E), b: W(k * w / 2, E), y0: A.y, y1: A.y + 3 }); }
    if (o.win) { // janela interna
      metalF(b); const D = T + .05; b.box(0, -.03, 0, w + .12, .05, D + .06, { c: .008 }); b.box(0, h - .01, 0, w + .12, .05, D, { c: .008 }); for (const k of [-1, 1]) b.box(k * (w / 2 + .01), 0, 0, .05, h, D, { c: .006 });
      if (o.win === 'counter') { b.mt(L.wdark, { tint: [1.4, 1.25, 1.1] }); b.box(0, -.035, -o.bs * .10, w + .2, .045, .62, { c: .012 }); metalF(b); b.box(0, h - .30, 0, w, .30, .06, { c: .01 }); for (let i = 0; i < 6; i++) b.box(0, h - .29 + i * .048, -o.bs * .04, w - .02, .036, .012, { c: .004 }); }
      else { const n = Math.max(1, Math.round(w / 1.2)); for (let i = 1; i < n; i++) b.box(-w / 2 + i * w / n, 0, 0, .04, h, .06, { c: .005 }); glass(o.a, o.pos, o.ry, w, h, .35); }
      b.pop(); continue;
    }
    if (o.hole) { // rombo na parede
      const r = rand; for (const k of [-1, 1]) for (let y = 0; y < h; y += .078) { b.mt(L.plastic, { tint: [r.r(.30, .46), r.r(.17, .25), r.r(.12, .18)] }); b.box(k * (w / 2 + .05 - r() * .13), y, 0, .22, .068, T + .015, { c: .008 }); } for (let x = -w / 2; x < w / 2; x += .23) { b.mt(L.plastic, { tint: [r.r(.30, .46), r.r(.17, .25), r.r(.12, .18)] }); b.box(x + .1, h - r() * .07, 0, .215, .12, T + .01, { c: .01 }); b.mt(L.conc, { tint: [1.2, 1.15, 1.05] }); b.box(x + .1, h + .07, 0, .26, .08, T + .012, { c: .012 }); }
      b.mt(L.concD); b.box(0, -.02, 0, w, .045, T, { c: .01 }); for (const k of [-1, 1]) b.at(r.s() * .2, 0, k * .42, 0, q => P.rubble(q, r, .62, 34, 'bbp')); b.pop(); continue;
    }
    const door = o.door, fw = .075, D = T + .03; const mk = () => door && /wood|nice|chapel/.test(door) ? b.mt(door === 'wood' ? L.wdoor : L.wdark, { tint: door === 'wood' ? [.86, .88, .80] : [1.05, .95, .85] }) : metalF(b);
    if (door === 'autoclave') { b.mt(L.steel); for (const k of [-1, 1]) b.box(k * (w / 2 + .02), 0, 0, .06, h + .04, T + .02, { c: .004 }); b.box(0, h, 0, w + .1, .06, T + .02, { c: .004 }); b.box(0, -.01, 0, w, .02, T, { c: .002 }); }
    else if (door) { mk(); for (const k of [-1, 1]) { b.box(k * (w / 2 - .012), 0, 0, .035, h, D, { c: .004 }); for (const z of [-1, 1]) b.box(k * (w / 2 + fw / 2 - .02), 0, z * (E + .008), fw, h + fw - .02, .018, { c: .005 }); } b.box(0, h - .025, 0, w, .035, D, { c: .004 }); for (const z of [-1, 1]) b.box(0, h - .02, z * (E + .008), w + fw * 2 - .04, fw, .018, { c: .005 }); }
    else { b.mt(A.y < -1 ? L.conc : L.plaster, { tint: A.y < -1 ? [.9, .88, .84] : [.95, .92, .82] }); for (const k of [-1, 1]) b.box(k * (w / 2 + .01), 0, 0, .05, h + .02, T + .02, { c: .010 }); b.box(0, h - .01, 0, w + .06, .05, T + .02, { c: .010 }); }
    b.mt(A.y < -1 ? L.conc : L.porc, { tint: A.y < -1 ? [.6, .6, .58] : [.34, .33, .30] }); b.box(0, -.03, 0, w, .036, T + .01, { c: .003 }); b.pop();
    if (door) doors.push({ id: o.id, a: o.a, b: o.b, pos: o.pos, ry: o.ry, w, h, type: door, two: /2$/.test(door), sg: -o.bs, lock: o.lock ?? null, open: o.open ?? 0 });
  }
}
export const metalF = (b, t = [.44, .48, .45], wear = .4) => b.mt(L.paint, { b: L.rust, wear, tint: t });
export function glass(room, pos, ry, w, h, dirt = .5, group = '') { const b = builder(room, 'glass', group); b.push().t(...pos).ry(ry); b.mt(L.porc, { wear: dirt, tint: [.6, .7, .68] }); b.grid(Math.max(1, Math.round(w / .6)), Math.max(1, Math.round(h / .6)), (u, v) => [(u - .5) * w, v * h, 0]); b.pop(); }
export function extWindows() {
  for (const w of windows) {
    const q = R[w.room], f = w.f, b = builder(w.room), h = w.y1 - w.y0, c = f.s(w.at), W = w.w; b.push().t(f.o[0] + f.u[0] * c, w.y0, f.o[2] + f.u[2] * c).ry(f.ry + PI); // +z local aponta para dentro
    const wood = w.kind === 'stained' || w.kind === 'tall'; const set = () => wood ? b.mt(L.wdark, { tint: [1.0, .9, .8] }) : metalF(b, [.50, .54, .50], .5);
    set(); b.box(0, -.03, -.06, W + .10, .045, .30, { c: .01 }); b.box(0, h - .02, -.10, W + .06, .05, .22, { c: .008 }); for (const k of [-1, 1]) b.box(k * (W / 2), 0, -.10, .05, h, .22, { c: .006 });
    set(); const nx = w.kind === 'small' ? 1 : w.kind === 'tall' ? 2 : w.kind === 'stained' ? 2 : 4, ny = w.kind === 'small' ? 1 : w.kind === 'tall' ? 4 : w.kind === 'stained' ? 5 : 2; for (let i = 1; i < nx; i++) b.box(-W / 2 + i * W / nx, 0, -.12, i === nx / 2 ? .055 : .035, h, .045, { c: .004 }); for (let j = 1; j < ny; j++) b.box(0, j * h / ny, -.12, W, .035, .045, { c: .004 });
    if (w.kind === 'bars') { b.mt(L.rust); for (let i = 1; i < 7; i++) b.cyl(-W / 2 + i * W / 7, 0, -.19, .011, h, { seg: 6, sub: 1.5 }); }
    if (w.kind === 'boards') { for (let i = 0; i < 4; i++) { b.mt(L.wdark, { tint: [1.9, 1.65, 1.35] }); b.push().t(rand.s() * .05, .06 + i * h / 4.1, .03 + (i % 2) * .02).rz(rand.s() * .10).box(0, 0, 0, W + .30, .19, .022, { c: .004, sub: .3 }).pop(); } }
    b.pop(); const gp = [f.o[0] + f.u[0] * c - f.n[0] * .12, w.y0, f.o[2] + f.u[2] * c - f.n[2] * .12]; glass(w.room, gp, f.ry + PI, W, h, w.kind === 'stained' ? .9 : .6, w.kind === 'stained' ? 'vitral' : '');
  }
}
// ---------- colocação de objetos
export function put(room, fn, x, z, ry = 0, args = [], o = {}) {
  const b = builder(room, 'prop', o.group ?? ''), y = R[room].y + (o.y ?? 0); b.push().t(x, y, z).ry(ry); if (o.rz) b.rz(o.rz); if (o.rx) b.rx(o.rx); const c = fn(b, rand, ...args) ?? []; b.pop();
  if (o.nocol) return; const C = Math.cos(ry), S = Math.sin(ry); for (const q of c) { const id = cols.length; cols.push({ x: x + C * q[0] + S * q[1], z: z - S * q[0] + C * q[1], hx: q[2], hz: q[3], ry, y0: y, y1: y + q[4], tag: q[5] ?? o.tag ?? null, g: o.group }); if (q[5] === 'locker') { (marks.lockers ??= []).push({ room, x, y, z, ry, col: id, kind: o.kind ?? 'locker' }); } }
}
export function col(room, x, z, hx, hz, h, o = {}) { cols.push({ x, z, hx, hz, ry: o.ry ?? 0, y0: R[room].y + (o.y ?? 0), y1: R[room].y + (o.y ?? 0) + h, tag: o.tag ?? null, g: o.g }); }
export function wallPos(room, side, w, depth) { const f = frame(R[room], side), s = f.s(w); return [f.o[0] + f.u[0] * s + f.n[0] * depth, f.o[2] + f.u[2] * s + f.n[2] * depth, f.ry]; }
export function putW(room, side, w, depth, fn, args = [], o = {}) { const [x, z, ry] = wallPos(room, side, w, depth); put(room, fn, x, z, ry + (o.dry ?? 0), args, o); }
export function wallB(room, side, w, y, fn, o = {}) { const f = frame(R[room], side), s = f.s(w), b = builder(room, o.kind ?? 'prop', o.group ?? ''); b.push().t(f.o[0] + f.u[0] * s + f.n[0] * (o.d ?? 0), R[room].y + y, f.o[2] + f.u[2] * s + f.n[2] * (o.d ?? 0)).ry(f.ry); fn(b); b.pop(); }
export function mark(name, room, x, y, z, ry = 0, extra = {}) { marks[name] = { room, x, y: R[room].y + y, z, ry, ...extra }; }
export function markW(name, room, side, w, y, d = 0, extra = {}) { const [x, z, ry] = wallPos(room, side, w, d); mark(name, room, x, y, z, ry, extra); }
// ---------- decalques
const find = n => { for (let i = 0; i < 2; i++) if (DEC[i].r[n]) return [i, DEC[i].r[n], DEC[i].size]; if (n === 'plan') return [1, DEC[1].r.sheet1, DEC[1].size]; throw new Error('decalque ' + n); };
export function decalQuad(b, name, w, h, o = {}) { // no plano XY local, voltado para +z
  const [ai, r, S] = find(name); h = h ?? w * r[3] / r[2]; const e = .5; b.mt(ai, { b: 0, wear: o.em ? 1 : 0, wet: o.rough ?? .75, tint: o.tint ?? [1, 1, 1], em: o.em ?? 0 });
  const M = b.mesh, n0 = M.count, nu = Math.max(1, Math.ceil(w / .4)), nv = Math.max(1, Math.ceil(h / .4)); b.grid(nu, nv, (u, v) => [(u - .5) * w, (v - .5) * h, 0], { raw: true });
  for (let i = n0; i < M.count; i++) { let u = M.uv[i * 2]; const v = M.uv[i * 2 + 1]; if (o.flip) u = 1 - u; M.uv[i * 2] = (r[0] + e + u * (r[2] - 2 * e)) / S; M.uv[i * 2 + 1] = 1 - (r[1] + e + (1 - v) * (r[3] - 2 * e)) / S; } return h;
}
let dz = 0; const lift = () => .003 + (dz = (dz + 1) % 7) * .0007;
export function wdec(room, side, name, w, y, width, o = {}) { const f = frame(R[room], side), s = f.s(w), b = builder(room, 'decal', o.group ?? ''), d = (o.d ?? 0) + lift(); b.push().t(f.o[0] + f.u[0] * s + f.n[0] * d, R[room].y + y, f.o[2] + f.u[2] * s + f.n[2] * d).ry(f.ry + PI); if (o.rot) b.rz(o.rot); decalQuad(b, name, width, o.h, o); b.pop(); }
export function fdec(room, name, x, z, width, rot = 0, o = {}) { const b = builder(room, 'decal', o.group ?? ''); b.push().t(x, R[room].y + (o.y ?? 0) + lift(), z).ry(rot).rx(-PI / 2); decalQuad(b, name, width, o.h, o); b.pop(); }
export function cdec(room, name, x, z, width, rot = 0, o = {}) { const b = builder(room, 'decal'); b.push().t(x, R[room].y + R[room].h - lift(), z).ry(rot).rx(PI / 2); decalQuad(b, name, width, o.h, o); b.pop(); }
// placa com espessura
export function sign(room, side, name, w, y, width, o = {}) { const [, r] = find(name), h = width * r[3] / r[2]; wallB(room, side, w, y - h / 2, b => { metalF(b, [.6, .6, .55], .2); b.box(0, 0, -.008, width + .01, h + .01, .014, { c: .002 }); }); wdec(room, side, name, w, y, width, { d: .017, rough: .5, ...o }); }
export function signHang(room, x, y, z, ry, names, width) { const [, r] = find(names[0]), h = width * r[3] / r[2], b = builder(room); b.push().t(x, R[room].y + y, z).ry(ry); metalF(b, [.6, .6, .55], .2); b.box(0, -h / 2 - .005, 0, width + .02, h + .01, .03, { c: .003 }); P.L; b.mt(L.steel); for (const s of [-1, 1]) b.cyl(s * width * .4, h / 2, 0, .005, R[room].h - y - h / 2, { seg: 5 }); b.pop(); names.forEach((n, i) => { if (!n) return; const d = builder(room, 'decal'); d.push().t(x, R[room].y + y, z).ry(ry + (i ? PI : 0)).t(0, 0, .0175); decalQuad(d, n, width, h, { rough: .5 }); d.pop(); }); }
// ---------- luzes (camadas: 1 emergência RGB, 2 energia)
export function troffer(room, x, z, alongX, o = {}) { const H = R[room].h, y = R[room].y + H; const b = builder(room); b.push().t(x, y, z); if (alongX) b.ry(PI / 2); if (o.hang) { b.t(0, -.25, 0).rz(.3).rx(.12); } P.troffer(b, rand, { dead: o.dead }); b.pop(); if (!o.dead) { lights.push({ k: 'rect', layer: 2, room, p: [x, y - .11, z], u: alongX ? [.6, 0, 0] : [.13, 0, 0], v: alongX ? [0, 0, .13] : [0, 0, .6], n: [0, -1, 0], c: V.mul([1, 1, 1], (o.i ?? 1) * 9) }); glows.push({ room, p: [x, y - .14, z], c: [.78, .95, .88], s: 1.1, layer: 2, i: .55, ax: alongX ? 1 : 2 }); } }
export function bulb(room, x, y, z, c, i, o = {}) { lights.push({ k: 'ball', layer: o.layer ?? 1, room, p: [x, R[room].y + y, z], r: o.r ?? .05, c: V.mul(c, i) }); if (o.glow !== 0) glows.push({ room, p: [x, R[room].y + y, z], c, s: o.gs ?? .8, layer: o.layer ?? 1, i: o.glow ?? .6 }); }
export function caged(room, x, z, c, i, o = {}) { const H = R[room].h; const b = builder(room); b.push().t(x, R[room].y + H, z); P.cagedBulb(b, rand, -.9, c); b.pop(); bulb(room, x, H - .14, z, c, i, o); }
export function cagedW(room, side, w, y, c, i, o = {}) { wallB(room, side, w, y, b => { b.push().rx(PI / 2); P.cagedBulb(b, rand, -.9, c); b.pop(); }, { d: 0 }); const [x, z] = wallPos(room, side, w, .14); bulb(room, x, y, z, c, i, o); }
export function emerg(room, side, w, y, c, i, o = {}) { wallB(room, side, w, y, b => P.emergBox(b, rand, -.95, c), { d: .05 }); const [x, z] = wallPos(room, side, w, .20); bulb(room, x, y + .16, z, c, i, { r: .06, ...o }); }
export function exitSign(room, side, w, y, width = .52, o = {}) { const h = width / 3; wallB(room, side, w, y - h / 2, b => { metalF(b, [.7, .7, .66], .15); b.box(0, -.01, -.03, width + .03, h + .02, .06, { c: .006 }); }); wdec(room, side, 'exit', w, y, width, { d: .062, em: -.85, rough: .4 }); const [x, z] = wallPos(room, side, w, .12); const f = frame(R[room], side); lights.push({ k: 'rect', layer: 1, room, p: [x, R[room].y + y, z], u: V.mul(f.u, width / 2), v: [0, h / 2, 0], n: f.n, c: V.mul([.06, 1, .42], (o.i ?? 1) * 4.2) }); glows.push({ room, p: [x, R[room].y + y, z], c: [.08, 1, .45], s: .9, layer: 1, i: .35 }); }
// planos soltos: papéis no chão
export function papers(room, x, z, rad, n) { for (let i = 0; i < n; i++) { const a = rand() * 7, d = Math.sqrt(rand()) * rad; fdec(room, rand.pick(['sheet0', 'sheet1', 'sheet2']), x + Math.cos(a) * d, z + Math.sin(a) * d, .21, rand() * 7, { rough: .9 }); } }
export { P, L, V, PI, OPEN, WINDOWS, STYLES, T, Mesh, Builder, rng };
