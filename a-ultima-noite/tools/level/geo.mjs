// Kit de geometria: acumula vértices com material, desgaste, umidade, cor e emissão.
export const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]), norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};
export function rng(seed) { let s = seed >>> 0 || 1; const f = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.r = (a, b) => a + (b - a) * f(); f.i = (a, b) => Math.floor(f.r(a, b + 1)); f.pick = a => a[Math.floor(f() * a.length)]; f.s = () => f() * 2 - 1; return f; }

export class Mesh {
  constructor() { this.p = []; this.n = []; this.uv = []; this.mat = []; this.tint = []; this.ch = []; this.idx = []; }
  get count() { return this.p.length / 3; }
}

const I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
const mm = (a, b) => { const o = new Array(12); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) o[r * 4 + c] = a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] + a[r * 4 + 2] * b[8 + c] + (c === 3 ? a[r * 4 + 3] : 0); return o; };

export class Builder {
  constructor(mesh, scales) { this.mesh = mesh; this.scales = scales; this.M = I.slice(); this.st = []; this.m = { a: 0, b: 0, wear: 0, wet: 0, tint: [1, 1, 1], em: 0, uvs: 1 }; this.off = [0, 0]; this.sub = .4; }
  push() { this.st.push(this.M); return this; } pop() { this.M = this.st.pop(); return this; }
  t(x, y, z) { this.M = mm(this.M, [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z]); return this; }
  ry(a) { const c = Math.cos(a), s = Math.sin(a); this.M = mm(this.M, [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0]); return this; }
  rx(a) { const c = Math.cos(a), s = Math.sin(a); this.M = mm(this.M, [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]); return this; }
  rz(a) { const c = Math.cos(a), s = Math.sin(a); this.M = mm(this.M, [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]); return this; }
  sc(x, y = x, z = x) { this.M = mm(this.M, [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0]); return this; }
  at(x, y, z, ry, fn) { this.push().t(x, y, z); if (ry) this.ry(ry); fn(this); this.pop(); return this; }
  pt(p) { const m = this.M; return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]]; }
  dir(p) { const m = this.M; // cofatores p/ escala não uniforme
    const c = [m[5] * m[10] - m[6] * m[9], m[6] * m[8] - m[4] * m[10], m[4] * m[9] - m[5] * m[8], m[2] * m[9] - m[1] * m[10], m[0] * m[10] - m[2] * m[8], m[1] * m[8] - m[0] * m[9], m[1] * m[6] - m[2] * m[5], m[2] * m[4] - m[0] * m[6], m[0] * m[5] - m[1] * m[4]];
    return V.norm([c[0] * p[0] + c[1] * p[1] + c[2] * p[2], c[3] * p[0] + c[4] * p[1] + c[5] * p[2], c[6] * p[0] + c[7] * p[1] + c[8] * p[2]]); }
  // material: camada A, opções {b, wear, wet, tint, em (emissão -1..1: <0 emergência, >0 energia), uvs}
  mt(a, o = {}) { this.m = { a, b: o.b ?? a, wear: o.wear ?? 0, wet: o.wet ?? 0, tint: o.tint ?? [1, 1, 1], em: o.em ?? 0, uvs: o.uvs ?? 1 }; return this; }
  v(p, n, u, w, raw) {
    const M = this.mesh, P = this.pt(p), N = this.dir(n), m = this.m, s = raw ? 1 : 1 / (this.scales[m.a] * m.uvs);
    M.p.push(P[0], P[1], P[2]); M.n.push(N[0], N[1], N[2]);
    M.uv.push(u * s + (raw ? 0 : this.off[0]), w * s + (raw ? 0 : this.off[1]));
    M.mat.push(m.a, m.b, m.wear, m.wet); M.tint.push(m.tint[0], m.tint[1], m.tint[2], m.em); M.ch.push(-1, 0, 0);
    return M.count - 1;
  }
  tri(a, b, c) { // orienta pela média das normais
    const p = this.mesh.p, n = this.mesh.n;
    const e1 = [p[b * 3] - p[a * 3], p[b * 3 + 1] - p[a * 3 + 1], p[b * 3 + 2] - p[a * 3 + 2]], e2 = [p[c * 3] - p[a * 3], p[c * 3 + 1] - p[a * 3 + 1], p[c * 3 + 2] - p[a * 3 + 2]];
    const g = V.cross(e1, e2); if (V.len(g) < 1e-10) return;
    const s = g[0] * (n[a * 3] + n[b * 3] + n[c * 3]) + g[1] * (n[a * 3 + 1] + n[b * 3 + 1] + n[c * 3 + 1]) + g[2] * (n[a * 3 + 2] + n[b * 3 + 2] + n[c * 3 + 2]);
    if (s >= 0) this.mesh.idx.push(a, b, c); else this.mesh.idx.push(a, c, b);
  }
  quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); }
  // caixa chanfrada: centro em x,z; base em y
  box(cx, y, cz, w, h, d, o = {}) {
    const c = Math.min(o.c ?? .008, w * .3, h * .3, d * .3), sub = o.sub ?? this.sub, H = [w / 2, h / 2, d / 2], C = [cx, y + h / 2, cz], skip = o.skip || '';
    const n = [w, h, d].map(q => Math.max(1, Math.ceil(q / sub))), R = this.rnd ? [this.rnd(), this.rnd()] : [0, 0];
    const names = ['x', 'y', 'z'], F = {};
    for (let a = 0; a < 3; a++) for (const s of [-1, 1]) {
      const u = a === 0 ? 2 : 0, v = a === 1 ? 2 : 1, key = names[a] + (s < 0 ? '-' : '+');
      const g = []; const N = [0, 0, 0]; N[a] = s;
      if (skip.includes(key)) { F[a + '' + s] = null; continue; }
      for (let j = 0; j <= n[v]; j++) for (let i = 0; i <= n[u]; i++) {
        const p = [0, 0, 0]; p[a] = C[a] + s * H[a]; p[u] = C[u] - H[u] + c + (2 * H[u] - 2 * c) * i / n[u]; p[v] = C[v] - H[v] + c + (2 * H[v] - 2 * c) * j / n[v];
        const uu = o.rot ? p[v] - C[v] : p[u] - C[u], vv = o.rot ? p[u] - C[u] : p[v] - C[v];
        g.push(this.v(p, N, uu + R[0] * 3, vv + R[1] * 3));
      }
      for (let j = 0; j < n[v]; j++) for (let i = 0; i < n[u]; i++) { const k = j * (n[u] + 1) + i; this.quad(g[k], g[k + 1], g[k + n[u] + 2], g[k + n[u] + 1]); }
      F[a + '' + s] = { g, u, v, at: (iu, iv) => g[iv * (n[u] + 1) + iu] };
    }
    if (c > 1e-5) {
      const get = (a, s, ax, i, bx, end) => { const f = F[a + '' + s]; if (!f) return -1; const co = {}; co[ax] = i; co[bx] = end; return f.at(co[f.u], co[f.v]); };
      for (let e = 0; e < 3; e++) { const a = (e + 1) % 3, b = (e + 2) % 3; for (const sa of [-1, 1]) for (const sb of [-1, 1]) for (let i = 0; i < n[e]; i++) {
        const A0 = get(a, sa, e, i, b, sb < 0 ? 0 : n[b]), A1 = get(a, sa, e, i + 1, b, sb < 0 ? 0 : n[b]), B0 = get(b, sb, e, i, a, sa < 0 ? 0 : n[a]), B1 = get(b, sb, e, i + 1, a, sa < 0 ? 0 : n[a]);
        if (A0 < 0 || B0 < 0) continue; this.quad(A0, A1, B1, B0);
      } }
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) { const f = [F['0' + sx], F['1' + sy], F['2' + sz]]; if (f.some(q => !q)) continue; const co = [sx < 0 ? 0 : n[0], sy < 0 ? 0 : n[1], sz < 0 ? 0 : n[2]]; this.tri(...f.map(q => q.at(co[q.u], co[q.v]))); }
    }
    return this;
  }
  // cilindro ao longo de +Y
  cyl(cx, y, cz, r, h, o = {}) {
    const seg = o.seg ?? Math.max(8, Math.min(24, Math.round(10 + r * 40))), r2 = o.r2 ?? r, n = Math.max(1, Math.ceil(h / (o.sub ?? this.sub))), c = Math.min(o.c ?? .006, h * .3, Math.min(r, r2) * .5), cap = o.cap ?? 'tb';
    const sl = (r - r2) / h, prof = [];
    if (cap.includes('b') && c) prof.push([r - c, 0, -.7, .7]);
    for (let i = 0; i <= n; i++) { const t = i / n; prof.push([r + (r2 - r) * t, (cap.includes('b') ? c : 0) + (h - (cap.includes('b') ? c : 0) - (cap.includes('t') ? c : 0)) * t, sl, 1]); }
    if (cap.includes('t') && c) prof.push([r2 - c, h, .7, .7]);
    this._ring(prof, seg, cx, y, cz, r);
    if (cap.includes('t')) this._cap(cx, y + h, cz, r2 - c, 1, seg); if (cap.includes('b')) this._cap(cx, y, cz, r - c, -1, seg);
    return this;
  }
  _ring(prof, seg, cx, y, cz, r) {
    const g = []; for (const [pr, py, ny, nr] of prof) { const row = []; for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); row.push(this.v([cx + ca * pr, y + py, cz + sa * pr], V.norm([ca * nr, ny, sa * nr]), a * r, py)); } g.push(row); }
    for (let j = 0; j + 1 < g.length; j++) for (let i = 0; i < seg; i++) this.quad(g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]);
  }
  _cap(cx, y, cz, r, s, seg) { if (r <= 0) return; const c = this.v([cx, y, cz], [0, s, 0], 0, 0); let pr = -1; for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, k = this.v([cx + Math.cos(a) * r, y, cz + Math.sin(a) * r], [0, s, 0], Math.cos(a) * r, Math.sin(a) * r); if (pr >= 0) this.tri(c, pr, k); pr = k; } }
  lathe(cx, y, cz, prof, o = {}) { // perfil [[r,y],...]
    const P = prof.map((p, i) => { const a = prof[Math.max(0, i - 1)], b = prof[Math.min(prof.length - 1, i + 1)]; const dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy) || 1; return [p[0], p[1], -dr / l, dy / l]; });
    this._ring(P, o.seg ?? 16, cx, y, cz, Math.max(...prof.map(p => p[0]))); return this;
  }
  ball(cx, cy, cz, rx, ry = rx, rz = rx, o = {}) {
    const S = o.seg ?? 14, R = o.rings ?? 8, g = []; for (let j = 0; j <= R; j++) { const t = j / R * Math.PI, row = []; for (let i = 0; i <= S; i++) { const a = i / S * Math.PI * 2, n = [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)]; row.push(this.v([cx + n[0] * rx, cy + n[1] * ry, cz + n[2] * rz], V.norm([n[0] / rx, n[1] / ry, n[2] / rz]), a * rx, t * ry)); } g.push(row); }
    for (let j = 0; j < R; j++) for (let i = 0; i < S; i++) this.quad(g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]); return this;
  }
  tube(pts, r, o = {}) {
    const seg = o.seg ?? 7, sub = o.sub ?? this.sub; if (o.round) pts = roundPath(pts, o.round, o.rn ?? 4);
    const P = [pts[0]]; for (let i = 1; i < pts.length; i++) { const n = Math.max(1, Math.ceil(V.len(V.sub(pts[i], pts[i - 1])) / sub)); for (let k = 1; k <= n; k++) P.push(V.lerp(pts[i - 1], pts[i], k / n)); }
    if (o.closed) P.push(P[0]);
    let up = Math.abs(V.norm(V.sub(P[1], P[0]))[1]) > .9 ? [1, 0, 0] : [0, 1, 0]; const g = []; let L = 0;
    for (let i = 0; i < P.length; i++) {
      const t = V.norm(V.sub(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)])); const s = V.norm(V.cross(t, up)); up = V.norm(V.cross(s, t));
      if (i) L += V.len(V.sub(P[i], P[i - 1])); const rr = typeof r === 'function' ? r(i / (P.length - 1)) : r, row = [];
      for (let k = 0; k <= seg; k++) { const a = k / seg * Math.PI * 2, n = V.add(V.mul(s, Math.cos(a)), V.mul(up, Math.sin(a))); row.push(this.v(V.add(P[i], V.mul(n, rr)), n, a * rr, L)); } g.push(row);
    }
    for (let j = 0; j + 1 < g.length; j++) for (let i = 0; i < seg; i++) this.quad(g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]);
    if (!o.closed && o.caps !== false) for (const e of [0, P.length - 1]) { const t = V.norm(e ? V.sub(P[e], P[e - 1]) : V.sub(P[0], P[1])), c = this.v(P[e], t, 0, 0); const q = []; for (let k = 0; k <= seg; k++) { const b = g[e][k] * 3, M = this.mesh; M.p.push(M.p[b], M.p[b + 1], M.p[b + 2]); const N = this.dir(t); M.n.push(N[0], N[1], N[2]); M.uv.push(0, 0); M.mat.push(...M.mat.slice(-4)); M.tint.push(...M.tint.slice(-4)); M.ch.push(-1, 0, 0); q.push(M.count - 1); } for (let k = 0; k < seg; k++) this.tri(c, q[k], q[k + 1]); }
    return this;
  }
  // malha paramétrica f(u,v)->[x,y,z] ; double cria verso
  grid(nu, nv, f, o = {}) {
    const P = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(f(i / nu, j / nv));
    const W = nu + 1, at = (i, j) => P[Math.max(0, Math.min(nv, j)) * W + Math.max(0, Math.min(nu, i))];
    const N = []; let lu = 0, lv = 0; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { let n = V.cross(V.sub(at(i + 1, j), at(i - 1, j)), V.sub(at(i, j + 1), at(i, j - 1))); if (V.len(n) < 1e-9) n = [0, 1, 0]; N.push(V.mul(V.norm(n), o.flip ? -1 : 1)); }
    for (let i = 0; i < nu; i++) lu += V.len(V.sub(at(i + 1, 0), at(i, 0))); for (let j = 0; j < nv; j++) lv += V.len(V.sub(at(0, j + 1), at(0, j)));
    const lay = (s, off) => { const g = P.map((p, k) => { const i = k % W, j = (k / W) | 0; return this.v(off ? V.add(p, V.mul(N[k], off)) : p, V.mul(N[k], s), o.raw ? i / nu : i / nu * lu, o.raw ? j / nv : j / nv * lv, o.raw); }); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * W + i; this.quad(g[k], g[k + 1], g[k + W + 1], g[k + W]); } };
    lay(1, 0); if (o.double) lay(-1, -(o.th ?? .004)); return this;
  }
  prism(poly, y0, y1, o = {}) { // polígono convexo no plano XZ extrudado
    const n = poly.length, cx = poly.reduce((s, p) => s + p[0], 0) / n, cz = poly.reduce((s, p) => s + p[1], 0) / n;
    for (const [y, s] of [[y1, 1], [y0, -1]]) { const c = this.v([cx, y, cz], [0, s, 0], cx, cz), q = poly.map(p => this.v([p[0], y, p[1]], [0, s, 0], p[0], p[1])); for (let i = 0; i < n; i++) this.tri(c, q[i], q[(i + 1) % n]); }
    for (let i = 0; i < n; i++) { const a = poly[i], b = poly[(i + 1) % n]; let N = V.norm([b[1] - a[1], 0, a[0] - b[0]]); if (N[0] * ((a[0] + b[0]) / 2 - cx) + N[2] * ((a[1] + b[1]) / 2 - cz) < 0) N = V.mul(N, -1); const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const q = [this.v([a[0], y0, a[1]], N, 0, y0), this.v([b[0], y0, b[1]], N, l, y0), this.v([b[0], y1, b[1]], N, l, y1), this.v([a[0], y1, a[1]], N, 0, y1)]; this.quad(...q); }
    return this;
  }
}
export function roundPath(p, r, n = 4) {
  const o = [p[0]]; for (let i = 1; i < p.length - 1; i++) { const a = V.sub(p[i - 1], p[i]), b = V.sub(p[i + 1], p[i]), k = Math.min(r, V.len(a) * .49, V.len(b) * .49), s = V.add(p[i], V.mul(V.norm(a), k)), e = V.add(p[i], V.mul(V.norm(b), k)); for (let j = 0; j <= n; j++) { const t = j / n; o.push(V.add(V.add(V.mul(s, (1 - t) ** 2), V.mul(p[i], 2 * t * (1 - t))), V.mul(e, t * t))); } } o.push(p[p.length - 1]); return o;
}
