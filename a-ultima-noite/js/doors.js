// Portas: folhas giratórias com colisão, trancas, som e oclusão.
import { clamp, m4 } from './mat.js'; import { sfx } from './audio.js';
export const TRAVAS = { bloqueada: 'Algo pesado trava a porta por fora', corrente: 'Presa com corrente e cadeado', ch_ala: 'Trancada. Ala B', ch_seg: 'Trancada. Segurança', cartao: 'O leitor pede um cartão', volante: 'Falta o volante', dentro: 'Só abre pelo outro lado', senha: 'Trancada. Teclado sem energia', final: 'Porta da rua', ch_subsolo: 'Trancada. Subsolo', ch_nec: 'Trancada. Necrotério' };
const NOME = { fire2: 'porta corta-fogo', swing2: 'porta vaivém', autoclave: 'autoclave', exit2: 'saída', chapel2: 'porta da capela', cold: 'câmara fria', cell: 'porta da cela', steel2: 'porta de aço' };
const SND = { wood: ['porta_abre', 'porta_fecha'], nice: ['porta_abre', 'porta_fecha'], chapel2: ['porta_abre', 'porta_fecha'], swing2: ['vaivem', 'vaivem'], autoclave: ['autoclave', 'metal_fecha'] };
export class Door {
  constructor(d, i, w) { Object.assign(this, d); this.i = i; this.o = w.open.find(o => o.id === d.id); this.A = w.rooms[d.a]; this.B = w.rooms[d.b]; this.n = d.two ? 2 : 1; if (d.id === 'q08') this.sg = -1; /* a cama fica perto: abre para o corredor */ this.ang = d.open; this.goal = d.open; this.spd = 1.5; this.locked = !!d.lock; this.boxes = []; for (let k = 0; k < this.n; k++) this.boxes.push({ x: 0, z: 0, hx: d.w / this.n / 2 - .015, hz: .032, c: 1, s: 0, rad: d.w / this.n / 2, y0: d.pos[1], y1: d.pos[1] + d.h, on: true }); this.dyn = this.boxes.map((b, k) => ({ model: `p_${d.id}_${k}`, m: m4.id(), q: this.A, q2: this.B, ac: new Float32Array(18), r: 1.7, cy: 1.1, wide: true })); this.place(); }
  get name() { return NOME[this.type] ?? 'porta'; } get cx() { return this.pos[0]; } get cz() { return this.pos[2]; } get isOpen() { return this.goal > .1; }
  place() { const d = this, a = this.ang, C = Math.cos(d.ry), Sn = Math.sin(d.ry), L = d.w / d.n; for (let k = 0; k < d.n; k++) { const sd = k ? 1 : -1, turn = (k ? 1 : -1) * -a * 1.75 * d.sg, m = this.dyn[k].m; m.set(ID); m4.translate(m, d.pos); m4.rotY(m, d.ry); m4.translate(m, [sd * d.w / 2, 0, 0]); m4.rotY(m, turn); const hx = d.pos[0] + C * sd * d.w / 2, hz = d.pos[2] - Sn * sd * d.w / 2, t = d.ry + turn, b = this.boxes[k]; b.on = a < .42; b.c = Math.cos(t); b.s = Math.sin(t); b.ry = t; b.x = hx - sd * b.c * L / 2; b.z = hz + sd * b.s * L / 2; } this.o.free = this.ang > .035 ? 1 : 0; }
  passable() { return !this.locked; } // a criatura abre o que não está trancado
  update(dt, S) { if (this.ang === this.goal) return false; const d = this.goal - this.ang, st = this.spd * dt * (this.slam ? 1 : .35 + .65 * Math.min(1, Math.abs(d) * 3 + .15)); if (Math.abs(d) <= st) { this.ang = this.goal; if (this.goal === 0) { sfx(this.slam ? 'bate' : (SND[this.type] ?? ['metal_abre', 'metal_fecha'])[1], { p: [this.cx, this.pos[1] + 1.2, this.cz], v: this.slam ? 1 : this.quiet ? .25 : .75, s: this.slam ? 0 : .3, dry: 1, ref: this.slam ? 4 : 1.6 }); this.slam = false; } } else this.ang += Math.sign(d) * st; this.place(); return true; }
  set(v, o = {}) { this.quiet = o.quiet; this.slam = o.slam; this.spd = o.spd ?? (o.slam ? 9 : o.quiet ? .8 : this.type === 'autoclave' || this.type === 'cold' ? .62 : 1.55); if (v > this.ang + .02 && !o.mute) sfx((SND[this.type] ?? ['metal_abre', 'metal_fecha'])[0], { p: [this.cx, this.pos[1] + 1.2, this.cz], v: o.quiet ? .28 : .8, r: o.quiet ? .9 : 1, dry: 1, ref: 1.6 }); this.goal = v; if (o.now) { this.ang = v; this.place(); } }
  unlock() { this.locked = false; }
}
const ID = m4.id();
export class Doors {
  constructor(w) { this.w = w; this.list = w.doorsDef.map((d, i) => new Door(d, i, w)); this.byId = {}; for (const d of this.list) this.byId[d.id] = d; }
  near(x, z, r = 3) { return this.list.filter(d => Math.abs(d.cx - x) < r + d.w && Math.abs(d.cz - z) < r + d.w); }
  update(dt) { let mv = false; for (const d of this.list) mv = d.update(dt) || mv; return mv; }
  isOpen(o) { const d = this.byId[o.id]; return !d || d.ang > .02; }
  state() { const r = {}; for (const d of this.list) r[d.id] = [+(d.goal.toFixed(2)), d.locked ? 1 : 0]; return r; }
  restore(s) { for (const d of this.list) { const q = s?.[d.id] ?? [d.open, d.lock ? 1 : 0]; d.locked = !!q[1]; d.slam = false; d.set(q[0], { now: true, mute: true }); } }
}
