// A turma em 3D: Adelan puxado pra quadra, gol de bicicleta e comemoração.
import * as THREE from './lib/three.module.js';
const RW = 720, RH = 1280;
const gl = document.createElement('canvas'); gl.width = RW; gl.height = RH;
const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(RW, RH, false); renderer.setPixelRatio(1);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#9fd4ff'); scene.fog = new THREE.Fog('#9fd4ff', 80, 220);
scene.add(new THREE.HemisphereLight('#ffffff', '#7a9a6a', 1.6));
const sun = new THREE.DirectionalLight('#fff4e0', 2.0); sun.position.set(20, 40, 25); scene.add(sun);
const cam = new THREE.PerspectiveCamera(55, RW / RH, 0.1, 500);
const mat = c => new THREE.MeshLambertMaterial({ color: c }), basic = c => new THREE.MeshBasicMaterial({ color: c });
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), L = (a, b, p) => a + (b - a) * p;
const ease = p => p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
const sg = (t, a, b) => ease(cl((t - a) / (b - a), 0, 1)), pr = (t, a, b) => cl((t - a) / (b - a), 0, 1);
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const BOX = new THREE.BoxGeometry(1, 1, 1);
function bx(w, h, d, m, x = 0, y = 0, z = 0, par) { const o = new THREE.Mesh(BOX, m); o.scale.set(w, h, d); o.position.set(x, y, z); if (par) par.add(o); return o; }
// ---------- sala branca (início) ----------
const ROOM = new THREE.Group(); scene.add(ROOM); const RX = -200;
bx(60, 0.2, 60, mat('#f4f3ef'), RX, -0.1, 0, ROOM); bx(60, 30, 0.5, mat('#ffffff'), RX, 15, -12, ROOM);
// ---------- quadra ----------
const COURT = new THREE.Group(); scene.add(COURT);
bx(200, 0.2, 200, mat('#6aa84f'), 0, -0.15, 0, COURT);
bx(44, 0.1, 24, mat('#2f8a56'), 0, -0.02, 0, COURT);
const lineM = basic('#ffffff');
[[0, 0, 0.2, 22], [0, 11, 42, 0.2], [0, -11, 42, 0.2], [21, 0, 0.2, 22], [-21, 0, 0.2, 22]].forEach(([x, z, w, d]) => bx(w, 0.03, d, lineM, x, 0.05, z, COURT));
{ const c = new THREE.Mesh(new THREE.RingGeometry(3.4, 3.6, 40), lineM); c.rotation.x = -Math.PI / 2; c.position.y = 0.06; COURT.add(c);
  [-1, 1].forEach(d => { const a = new THREE.Mesh(new THREE.RingGeometry(5.8, 6.0, 30, 1, -Math.PI / 2, Math.PI), lineM); a.rotation.x = -Math.PI / 2; a.rotation.z = d > 0 ? Math.PI : 0; a.position.set(d * 21, 0.06, 0); COURT.add(a); }); }
// gols
const netTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.strokeStyle = '#fff'; x.lineWidth = 2; for (let i = 0; i <= 64; i += 8) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 64); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(64, i); x.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 3); return t; })();
const netM = new THREE.MeshBasicMaterial({ map: netTex, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false });
const NETS = [];
[-1, 1].forEach(d => { const g = new THREE.Group(); g.position.set(d * 21, 0, 0); COURT.add(g); const pm = mat('#ffffff');
  bx(0.25, 2.2, 0.25, pm, 0, 1.1, -1.6, g); bx(0.25, 2.2, 0.25, pm, 0, 1.1, 1.6, g); bx(0.25, 0.25, 3.45, pm, 0, 2.2, 0, g);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.2), netM); back.rotation.y = Math.PI / 2; back.position.set(d * 1.4, 1.1, 0); g.add(back);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 3.2), netM); top.rotation.x = -Math.PI / 2; top.rotation.z = Math.PI / 2; top.position.set(d * 0.7, 2.2, 0); g.add(top);
  [-1.6, 1.6].forEach(z => { const s = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.2), netM); s.position.set(d * 0.7, 1.1, z); g.add(s); });
  NETS.push({ g, back }); });
// arquibancada (lado norte)
const STANDS = new THREE.Group(); COURT.add(STANDS);
for (let r = 0; r < 4; r++) bx(40, 0.8 + r * 0.8, 1.6, mat(r % 2 ? '#c9ccd4' : '#b4b8c2'), 0, (0.8 + r * 0.8) / 2, -14 - r * 1.6, STANDS);
bx(40, 1.0, 0.15, mat('#e8e8e8'), 0, 0.5, -13.1, STANDS);
// ---------- bonecos 3D ----------
const SKIN = ['#f1c9a0', '#d9a87a', '#b9845a', '#8d5a3a'];
function label(text) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d');
  x.font = '56px Inter'; x.fillStyle = 'rgba(255,255,255,0.55)'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 256, 48);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false, transparent: true, opacity: 0.6, fog: false })); sp.scale.set(2.4, 2.4 * 96 / 512, 1); return sp;
}
// ================= ESQUELETO ARTICULADO (stick 3D) =================
const INK = new THREE.MeshLambertMaterial({ color: '#161616' }), HEADW = new THREE.MeshLambertMaterial({ color: '#ffffff' }), OUTL = new THREE.MeshBasicMaterial({ color: '#161616', side: THREE.BackSide });
const CYL = new THREE.CylinderGeometry(1, 1, 1, 10), SPH = new THREE.SphereGeometry(1, 18, 12);
const TH = 0.78, SH = 0.76, UA = 0.6, FA = 0.56, SP1 = 0.62, SP2 = 0.66, R0 = 0.07;
function bone(par, len, r, m = INK, up = false) { // grupo-junta + osso (pra baixo, ou pra cima se up)
  const g = new THREE.Group(); par.add(g); const c = new THREE.Mesh(CYL, m); c.scale.set(r, len, r); c.position.y = up ? len / 2 : -len / 2; g.add(c);
  const j = new THREE.Mesh(SPH, m); j.scale.setScalar(r * 1.12); g.add(j); return g; }
function person(o) {
  const outer = new THREE.Group(), root = new THREE.Group(); outer.add(root); const shirt = o.shirt ? mat(o.shirt) : null;
  const legs = [-1, 1].map(d => { const hip = bone(root, TH, R0); hip.position.x = d * 0.13; const knee = bone(hip, SH, R0 * 0.95); knee.position.y = -TH;
    const ank = new THREE.Group(); ank.position.y = -SH; knee.add(ank); const ft = new THREE.Mesh(BOX, INK); ft.scale.set(0.16, 0.1, 0.36); ft.position.set(0, -0.03, 0.12); ank.add(ft);
    if (o.shorts !== false && shirt) { const s = new THREE.Mesh(CYL, mat(o.shorts || '#1d2230')); s.scale.set(0.15, 0.36, 0.15); s.position.y = -0.18; hip.add(s); }
    return { hip, knee, ank }; });
  const spine = bone(root, SP1, R0, INK, true); const chest = bone(spine, SP2, R0, INK, true); chest.position.y = SP1;
  const neck = new THREE.Group(); neck.position.y = SP2; chest.add(neck); { const n = new THREE.Mesh(CYL, INK); n.scale.set(0.05, 0.16, 0.05); n.position.y = 0.08; neck.add(n); }
  const head = new THREE.Group(); head.position.y = 0.48; neck.add(head);
  { const hw = new THREE.Mesh(SPH, HEADW); hw.scale.set(0.34, 0.38, 0.35); head.add(hw); const ol = new THREE.Mesh(SPH, OUTL); ol.scale.set(0.375, 0.415, 0.385); head.add(ol); }
  const eyeM = basic('#161616'); [-0.12, 0.12].forEach(dx => { const e = new THREE.Mesh(SPH, eyeM); e.scale.set(0.045, 0.06, 0.03); e.position.set(dx, 0.06, 0.33); head.add(e); });
  const mouth = new THREE.Mesh(BOX, basic(o.bigMouth ? '#5a0a10' : '#161616')); mouth.scale.set(o.bigMouth ? 0.42 : 0.14, o.bigMouth ? 0.26 : 0.03, 0.04); mouth.position.set(0, -0.15, 0.32); head.add(mouth);
  if (o.girl) { const pt = new THREE.Group(); pt.position.set(0, 0.2, -0.32); pt.rotation.x = -0.55; head.add(pt); const c = new THREE.Mesh(CYL, INK); c.scale.set(0.06, 0.5, 0.06); c.position.y = -0.25; pt.add(c); const b = new THREE.Mesh(SPH, INK); b.scale.setScalar(0.1); pt.add(b); }
  const jersey = new THREE.Group(); chest.add(jersey);
  if (shirt) { const a = new THREE.Mesh(BOX, shirt); a.scale.set(0.56, 0.72, 0.3); a.position.y = 0.3; jersey.add(a); const b2 = new THREE.Mesh(BOX, shirt); b2.scale.set(0.5, 0.5, 0.28); b2.position.y = -0.22; jersey.add(b2);
    if (o.num) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.font = '44px Inter'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(o.num, 32, 34);
      const n = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true })); n.position.set(0, 0.3, -0.16); n.rotation.y = Math.PI; jersey.add(n); } }
  const arms = [-1, 1].map(d => { const sh = bone(chest, UA, R0 * 0.9); sh.position.set(d * 0.2, SP2 - 0.08, 0); const el = bone(sh, FA, R0 * 0.85); el.position.y = -UA;
    const hand = new THREE.Mesh(SPH, o.gloves ? mat('#2ec27e') : INK); hand.scale.setScalar(o.gloves ? 0.13 : 0.085); hand.position.y = -FA; el.add(hand);
    let sl = null; if (shirt) { sl = new THREE.Mesh(CYL, shirt); sl.scale.set(0.12, 0.28, 0.12); sl.position.y = -0.14; sh.add(sl); } return { sh, el, sl }; });
  let lb = null; if (o.name) { lb = label(o.name); lb.position.y = 4.1; outer.add(lb); }
  const sdw = new THREE.Mesh(new THREE.CircleGeometry(0.5, 16), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.22, depthWrite: false })); sdw.rotation.x = -Math.PI / 2; sdw.position.y = 0.03; outer.add(sdw);
  scene.add(outer);
  return { o, outer, root, legs, spine, chest, neck, head, mouth, jersey, arms, lb, sdw };
}
// pose: ângulos (rad). hip>0 = perna pra frente; knee>=0 dobra; sh>0 = braço pra frente; el>=0 antebraço pra frente; shz>0 = braço pra fora
const P0 = () => ({ hipL: 0, hipR: 0, kneeL: 0.12, kneeR: 0.12, hzL: 0.06, hzR: 0.06, ankL: 0, ankR: 0, shL: 0, shR: 0, elL: 0.25, elR: 0.25, szL: 0.12, szR: 0.12, pitch: 0, roll: 0, twist: 0, spine: 0, headP: 0, headY: 0, flip: 0, broll: 0, lift: 0, py: null });
function mix(a, b, w) { if (w <= 0) return a; if (w >= 1) return b; const r = {}; for (const k in a) r[k] = k === 'py' ? (a.py == null && b.py == null ? null : L(a.py == null ? pyOf(a) : a.py, b.py == null ? pyOf(b) : b.py, w)) : L(a[k], b[k], w); return r; }
const legExt = (h, k) => TH * Math.cos(h) + SH * Math.cos(h - k) + 0.08;
const pyOf = p => Math.max(legExt(p.hipL, p.kneeL), legExt(p.hipR, p.kneeR));
function apply(n, p) {
  n.root.position.y = (p.py == null ? pyOf(p) : p.py) + p.lift; n.root.rotation.set(-p.flip, 0, p.broll);
  const [l, r] = n.legs; l.hip.rotation.set(-p.hipL, 0, -p.hzL); r.hip.rotation.set(-p.hipR, 0, p.hzR); l.knee.rotation.x = p.kneeL; r.knee.rotation.x = p.kneeR; l.ank.rotation.x = -p.ankL; r.ank.rotation.x = -p.ankR;
  n.spine.rotation.set(p.pitch * 0.6, p.twist * 0.5, p.roll); n.chest.rotation.set(p.pitch * 0.4 + p.spine, p.twist * 0.5, 0); n.neck.rotation.set(p.headP - p.pitch * 0.7, p.headY, 0);
  const [a, b] = n.arms; a.sh.rotation.set(-p.shL, 0, -p.szL); b.sh.rotation.set(-p.shR, 0, p.szR); a.el.rotation.x = -p.elL; b.el.rotation.x = -p.elR;
}
function runPose(ph, s, t) { const p = P0(), sL = Math.sin(ph), sR = Math.sin(ph + Math.PI), cL = Math.cos(ph), cR = Math.cos(ph + Math.PI);
  p.hipL = 0.62 * s * sL; p.hipR = 0.62 * s * sR; p.kneeL = 0.12 + s * (0.2 + 1.15 * Math.max(0, cL)); p.kneeR = 0.12 + s * (0.2 + 1.15 * Math.max(0, cR));
  p.ankL = -0.35 * s * Math.max(0, cL); p.ankR = -0.35 * s * Math.max(0, cR);
  p.shL = -0.75 * s * sL; p.shR = -0.75 * s * sR; p.elL = 0.35 + 0.9 * s; p.elR = 0.35 + 0.9 * s; p.szL = p.szR = 0.12 + 0.08 * s;
  p.pitch = 0.25 * s; p.twist = 0.22 * s * sL; p.headP = 0; p.py = pyOf(p) + s * 0.08 * Math.abs(Math.cos(ph));
  if (s < 0.05) { p.spine = 0.03 * Math.sin(t * 2); p.szL = p.szR = 0.14; }
  return p; }
// ================= ELENCO =================
const BLUE = '#2b6bd6', RED = '#d63a2b';
const ADELAN = person({ name: 'Adelan', shirt: BLUE, num: '10' });
const HENRIQUE = person({ name: 'Henrique', shirt: BLUE, num: '7' });
const DANIEL = person({ name: 'Daniel', shirt: BLUE, num: '9' });
const GKB = person({ shirt: '#1aa39a', num: '1', gloves: true });
const R1 = person({ shirt: RED, num: '5' }), R2 = person({ shirt: RED, num: '8' }), R3 = person({ shirt: RED, num: '11' });
const GKR = person({ shirt: '#f2c21a', num: '1', gloves: true });
const CLARISSE = person({ name: 'Clarisse', girl: true, shirt: '#ff7ab0', shorts: '#3a3f7a' });
const PEDRO = person({ name: 'Pedro', shirt: '#2ec27e' });
const DUDAO = person({ name: 'Dudão', shirt: '#ff9a2a', bigMouth: true });
const FRIENDS = ['Bernardo', 'José Henrique', 'Luiz Otávio', 'Pedro'].map((n, i) => person({ name: n, shirt: ['#ffffff', '#ffd23f', '#9ad0ff', '#c79aff'][i] }));
const CROWD = []; for (let i = 0; i < 30; i++) { const r = i % 3, x = -18 + (i * 37 % 36) + hash(i) * 1.2; if (Math.abs(x - 8.2) < 2.0 || Math.abs(x - 4.2) < 2.0) continue;
  CROWD.push({ p: person({ shirt: ['#ff7a7a', '#7ad0ff', '#ffe07a', '#9aff9a', '#d09aff', '#ffffff'][i % 6], girl: i % 2 === 0 }), x, r }); }
// ================= LINHA DO TEMPO =================
const T = { pull: 3.6, fly: 4.4, court: 5.6, land: 7.0, ko: 7.6, tackle: 10.0, post: 15.0, save: 19.6, cross: 25.9, kick: 27.1, goal: 27.7, up: 28.7, shirt: 29.0, slide: 31.0, slideE: 32.4, rail: 35.0, hug: 35.3, cut: 40.0, pile: 42.5, wide: 45.5, end: 49 };
window.T = T;
// caminhos (Catmull-Rom no tempo): [[t,x,z],...]
function cr(pts, t) {
  if (t <= pts[0][0]) return [pts[0][1], pts[0][2]]; const n = pts.length; if (t >= pts[n - 1][0]) return [pts[n - 1][1], pts[n - 1][2]];
  let i = 0; while (pts[i + 1][0] < t) i++; const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)], u = (t - p1[0]) / (p2[0] - p1[0]);
  const c = (a, b, c2, d) => 0.5 * ((2 * b) + (-a + c2) * u + (2 * a - 5 * b + 4 * c2 - d) * u * u + (-a + 3 * b - 3 * c2 + d) * u * u * u);
  const still = p1[1] === p2[1] && p1[2] === p2[2]; if (still) return [p1[1], p1[2]];
  return [c(p0[1], p1[1], p2[1], p3[1]), c(p0[2], p1[2], p2[2], p3[2])]; }
const PATH = new Map();
PATH.set(ADELAN, [[T.court, -6, 0], [T.land, -6, 0], [8.5, -5, 0.5], [11, 2, 3], [13.6, 9, 4], [14.6, 11, 3.6], [15.2, 12.5, 3.2], [16.4, 12.5, 3.2], [18, 6, 2], [20.4, -2, 2], [21.7, -3.6, 2], [22.8, 1, 1], [23.6, 4.5, -0.5], [24.0, 6, -1], [24.6, 8, -0.8], [26.6, 14.6, 0], [T.up + 0.3, 14.6, 0], [29.9, 14.6, 0], [30.9, 14.8, -3], [T.slideE, 12.2, -7.6], [33.0, 12, -8], [T.rail, 8.2, -12.2], [T.end, 8.2, -12.2]]);
PATH.set(HENRIQUE, [[0, -3, -7], [T.ko, -3, -7], [9.0, -5, -8], [T.tackle, -7.3, -5.6], [10.6, -8.2, -5.2], [11.6, -6, -5], [14, -2, -4], [17, -4, -2], [19.5, -11, 2], [20.4, -14.5, 4.6], [21.2, -12, 2], [22.9, 3, -5], [24, 5, -4.5], [26.5, 10, -4], [T.goal + 0.5, 11, -3.5], [T.slideE, 17, 4], [T.rail, 5.6, -9.4], [T.pile, 5.6, -9.4], [T.pile + 0.6, 8.9, -11.9], [T.end, 8.9, -11.9]]);
PATH.set(DANIEL, [[0, 1, 6], [T.ko, 1, 6], [9.5, -3, 2], [10.8, -5.2, -1.4], [12.0, 0, 0], [13.2, 5, 1.5], [14, 7, 2], [17, 1, 3], [20, -4, 6], [22, 2, 7], [24.6, 10.5, 6], [25.0, 11.2, 6], [25.8, 13.8, 7.6], [26.3, 14, 7.6], [T.goal + 0.5, 13, 6], [T.slideE, 16, 5.5], [T.rail, 4.4, -10.6], [T.pile, 4.4, -10.6], [T.pile + 0.6, 7.5, -11.9], [T.end, 7.5, -11.9]]);
PATH.set(GKB, [[0, -19.6, 0], [17, -19.6, 0], [19.2, -19.6, -0.6], [T.save + 0.6, -19.6, -1.8], [20.6, -18.8, -0.5], [T.end, -19.6, 0]]);
PATH.set(GKR, [[0, 19.6, 0], [14.0, 19.6, 1.0], [T.post + 0.6, 19.6, 1.4], [16, 19.6, 0.4], [26.8, 19.6, 0.2], [T.goal + 0.4, 19.4, -1.4], [T.end, 19.4, -1.4]]);
PATH.set(R1, [[0, 0, -1], [T.ko, 0, -1], [9, 4, -2], [12, 9, 2], [14.5, 13, 5], [15.8, 14.5, 6.2], [16.4, 14, 5], [20, 4, 0], [24, 9, 2], [26.4, 10, 2.5], [T.end, 10, 2.5]]);
PATH.set(R2, [[0, 2, -4], [7.9, 2, -4], [8.6, 0, -4.2], [T.tackle, -7.6, -5.2], [T.tackle + 0.15, -7.9, -5.2], [12, -7.9, -5.2], [13, -6, -4], [16, -2, -3], [20, -8, -2], [24, 2, -3], [26.5, 11.5, -2.5], [T.end, 11.5, -2.5]]);
PATH.set(R3, [[0, 6, 3], [11, 1, 1], [12.0, 1.2, 0.6], [12.6, 2, 2.5], [14, 4, 2], [16, -1, -3], [17.2, -2, -3], [19.2, -14, -1], [19.4, -14.4, -0.9], [21, -10, 0], [24, 4, 2], [26.5, 18.5, 3.8], [T.end, 18.5, 3.8]]);
// amostras de movimento (60 Hz): posição, velocidade, distância acumulada
const FPS2 = 60, NS = Math.ceil(T.end * FPS2) + 2, SAMP = new Map();
for (const [n, pts] of PATH) { const pos = [], dist = []; let d = 0, prev = null; for (let i = 0; i < NS; i++) { const q = cr(pts, i / FPS2); if (prev) d += Math.hypot(q[0] - prev[0], q[1] - prev[1]); pos.push(q); dist.push(d); prev = q; } SAMP.set(n, { pos, dist }); }
function mv(n, t) { const s = SAMP.get(n), i = cl(Math.floor(t * FPS2), 0, NS - 2), f = t * FPS2 - i, a = s.pos[i], b = s.pos[i + 1];
  const j0 = cl(i - 6, 0, NS - 1), j1 = cl(i + 6, 0, NS - 1), vx = (s.pos[j1][0] - s.pos[j0][0]) / ((j1 - j0) / FPS2 || 1), vz = (s.pos[j1][1] - s.pos[j0][1]) / ((j1 - j0) / FPS2 || 1);
  return { x: L(a[0], b[0], f), z: L(a[1], b[1], f), vx, vz, sp: Math.hypot(vx, vz), d: L(s.dist[i], s.dist[i + 1], f) }; }
const yawOf = (n, t) => { const m = mv(n, t); return Math.atan2(m.vx, m.vz); };
// ações: [t0, dur, tipo, extra]
const ACT = new Map([
  [ADELAN, [[0.5, 0.5, 'jug'], [1.05, 0.5, 'jugL'], [1.6, 0.5, 'jug'], [2.15, 0.5, 'jugL'], [2.7, 0.5, 'jug'], [T.pull, 1.6, 'float'], [T.land - 0.05, 0.6, 'land'],
    [14.2, 0.55, 'kick'], [15.1, 1.4, 'head'], [21.75, 0.4, 'touch'], [22.4, 0.4, 'touch'], [22.85, 0.5, 'kick'], [24.05, 0.4, 'touch'], [24.25, 0.5, 'kick'],
    [26.5, 1.4, 'bike'], [27.9, 0.8, 'lieBack'], [28.7, 0.3, 'getUp'], [T.shirt, 1.0, 'shirt'], [T.slide, 1.4, 'kneeSlide'], [T.slideE, 0.6, 'getUp2'], [T.hug, 4.6, 'hug'], [T.pile + 0.6, 3, 'cheer']]],
  [HENRIQUE, [[T.tackle - 0.35, 0.9, 'tackle'], [T.tackle + 0.55, 0.5, 'getUp'], [20.45, 0.5, 'kick'], [23.35, 0.45, 'kick'], [T.goal, 2, 'cheer'], [T.pile + 0.6, 3, 'hug']]],
  [DANIEL, [[10.9, 0.4, 'touch'], [11.6, 0.6, 'step'], [12.3, 0.4, 'touch'], [12.9, 0.4, 'touch'], [13.35, 0.5, 'kick'], [25.0, 0.4, 'touch'], [25.4, 0.4, 'touch'], [25.75, 0.6, 'kick'], [T.goal, 2, 'cheer'], [T.pile + 0.6, 3, 'hug']]],
  [R1, [[7.55, 0.5, 'kick'], [15.95, 0.55, 'kick'], [T.goal, 3, 'sad']]],
  [R2, [[8.3, 0.4, 'touch'], [8.9, 0.4, 'touch'], [9.5, 0.4, 'touch'], [T.tackle + 0.05, 1.0, 'trip'], [11.05, 1.0, 'lieFront'], [12.0, 0.5, 'getUp'], [T.goal, 3, 'sad']]],
  [R3, [[11.75, 0.7, 'lunge'], [17.3, 0.4, 'touch'], [17.9, 0.4, 'touch'], [18.5, 0.4, 'touch'], [19.1, 0.55, 'kick'], [T.goal, 3, 'sad']]],
  [GKB, [[19.25, 0.9, 'diveL'], [20.15, 0.5, 'getUp']]],
  [GKR, [[14.65, 0.9, 'diveR'], [15.55, 0.5, 'getUp'], [27.35, 0.9, 'diveL'], [28.25, 1.4, 'lieSide']]],
]);
function actPose(kind, u, t, base) {
  const p = P0(); const E = x => ease(cl(x, 0, 1));
  if (kind === 'kick' || kind === 'touch' || kind === 'jug' || kind === 'jugL') {
    const big = kind === 'kick' ? 1 : kind === 'touch' ? 0.45 : 0.55; const left = kind === 'jugL';
    let h, k; if (u < 0.45) { h = L(0, -0.9 * big, E(u / 0.45)); k = L(0.2, 1.5 * big + 0.2, E(u / 0.45)); } else if (u < 0.62) { h = L(-0.9 * big, 1.35 * big, E((u - 0.45) / 0.17)); k = L(1.5 * big + 0.2, 0.08, E((u - 0.45) / 0.17)); } else { h = L(1.35 * big, 0.15, E((u - 0.62) / 0.38)); k = L(0.08, 0.25, E((u - 0.62) / 0.38)); }
    if (kind === 'jug' || kind === 'jugL') { h = 0.25 + Math.sin(u * Math.PI) * 0.75; k = 0.9 - Math.sin(u * Math.PI) * 0.5; }
    if (left) { p.hipL = h; p.kneeL = k; p.kneeR = 0.3; } else { p.hipR = h; p.kneeR = k; p.kneeL = 0.3; }
    p.szL = p.szR = 0.5 * big + 0.15; p.shL = left ? -0.3 : 0.5 * big; p.shR = left ? 0.5 * big : -0.3 * big; p.elL = p.elR = 0.5; p.pitch = u > 0.45 && u < 0.7 ? -0.12 * big : 0.12; p.twist = (left ? -1 : 1) * 0.2 * big * Math.sin(u * Math.PI); p.headP = 0.35; return p; }
  if (kind === 'step') { const s = Math.sin(u * Math.PI * 2); p.hipR = 0.6 * Math.max(0, s); p.hzR = 0.6 * Math.max(0, s); p.kneeR = 0.6; p.hipL = 0.6 * Math.max(0, -s); p.hzL = 0.6 * Math.max(0, -s); p.kneeL = 0.6; p.roll = -s * 0.25; p.szL = p.szR = 0.6; p.elL = p.elR = 0.8; p.pitch = 0.2; p.headP = 0.3; return p; }
  if (kind === 'lunge') { const s = Math.sin(u * Math.PI); p.hipL = 0.9 * s; p.kneeL = 0.9 * s; p.kneeR = 0.4; p.hzL = 0.5 * s; p.roll = 0.4 * s; p.pitch = 0.4 * s; p.szL = 0.8; p.szR = 0.5; p.py = pyOf(p) - 0.25 * s; return p; }
  if (kind === 'tackle') { const s = E(u / 0.3) * (1 - E((u - 0.75) / 0.25)); p.hipR = 1.45 * s; p.kneeR = 0.05; p.hipL = 0.6 * s; p.kneeL = 1.7 * s; p.hzL = 0.3 * s; p.pitch = -1.0 * s; p.shL = -0.5 * s; p.shR = -0.2; p.szL = 1.0 * s; p.szR = 0.7 * s; p.elL = 0.2; p.headP = 0.5 * s; p.py = L(pyOf(P0()), 0.42, s); return p; }
  if (kind === 'trip') { const s = E(u); p.flip = 1.45 * s; p.py = L(1.6, 0.42, E((u - 0.1) / 0.8)) + Math.sin(u * Math.PI) * 0.35; p.hipL = -0.4 * s; p.hipR = 0.2 * s; p.kneeR = 0.8 * s; p.shL = p.shR = 2.4 * s; p.elL = p.elR = 0.4; p.szL = p.szR = 0.4; return p; }
  if (kind === 'lieFront') { p.flip = 1.45; p.py = 0.42; p.shL = p.shR = 2.4; p.szL = p.szR = 0.4; p.kneeR = 0.6 + 0.3 * Math.sin(t * 4); p.headP = -0.6; return p; }
  if (kind === 'getUp' || kind === 'getUp2') { const s = E(u); const q = mix(P0(), base, 0); q.kneeL = q.kneeR = 1.4 * (1 - s) + 0.12; q.hipL = q.hipR = 0.9 * (1 - s); q.pitch = 0.6 * (1 - s); q.py = pyOf(q); q.szL = q.szR = 0.4; q.elL = q.elR = 1.2 * (1 - s) + 0.3; return q; }
  if (kind === 'diveL' || kind === 'diveR') { const d = kind === 'diveL' ? 1 : -1, s = E(u / 0.45), f = E((u - 0.55) / 0.45); p.broll = d * 1.35 * s; p.lift = Math.sin(cl(u / 0.8, 0, 1) * Math.PI) * 1.1; p.py = L(pyOf(P0()), 0.55, s); p.shL = p.shR = 0.3; p.szL = p.szR = 2.7 * s; p.elL = p.elR = 0.15; p.hipL = p.hipR = 0.1; p.kneeL = 0.3; p.kneeR = 0.5; p.headY = 0; return p; }
  if (kind === 'lieSide') { p.broll = 1.35; p.py = 0.55; p.szL = p.szR = 2.2; p.kneeL = 0.6; p.kneeR = 0.9; return p; }
  if (kind === 'float') { p.lift = 0; p.szL = p.szR = 1.25 + 0.15 * Math.sin(t * 3); p.elL = p.elR = 0.3; p.kneeL = 0.5 + 0.2 * Math.sin(t * 2); p.kneeR = 0.7 + 0.2 * Math.sin(t * 2 + 1); p.hipL = 0.2; p.hipR = -0.1; p.ankL = p.ankR = -0.5; p.headP = -0.3; p.py = pyOf(P0()); return p; }
  if (kind === 'land') { const s = Math.sin(cl(u / 0.9, 0, 1) * Math.PI); p.hipL = p.hipR = 1.0 * s; p.kneeL = p.kneeR = 0.12 + 1.8 * s; p.pitch = 0.7 * s; p.szL = p.szR = 0.4 + 0.9 * s; p.elL = p.elR = 0.4; p.ankL = p.ankR = 0.6 * s; return p; }
  if (kind === 'head') { const s = E(u / 0.2) * (1 - E((u - 0.85) / 0.15)); p.shL = p.shR = 2.5 * s; p.szL = p.szR = 0.5 * s + 0.12; p.elL = p.elR = 2.3 * s; p.headP = -0.35 * s; p.spine = -0.15 * s; p.pitch = -0.1 * s; return p; }
  if (kind === 'bike') { // gol de bicicleta: sobe de costas, gira, tesoura
    const c = 0.43; const fl = u < c ? E(u / c) * 2.5 : L(2.5, 2.9, E((u - c) / 0.4)); p.flip = -fl; p.lift = Math.sin(cl(u / 0.85, 0, 1) * Math.PI) * 1.6; p.py = pyOf(P0()) - 0.2;
    p.hipL = u < c ? L(0.2, 1.9, E(u / c)) : L(1.9, 0.6, E((u - c) / 0.4)); p.kneeL = 0.5; p.hipR = u < c ? L(0.0, 0.4, E(u / c)) : L(0.4, 2.5, E((u - c) / 0.18)) - (u > c + 0.18 ? 0.6 * E((u - c - 0.18) / 0.3) : 0); p.kneeR = u < c ? 1.2 : 0.05;
    p.szL = p.szR = 1.3; p.shL = p.shR = 0.3; p.elL = p.elR = 0.2; p.headP = 0.6; return p; }
  if (kind === 'lieBack') { p.flip = -1.5; p.py = 0.42; p.szL = p.szR = 1.6 + 0.3 * Math.sin(t * 6); p.kneeL = 0.9; p.kneeR = 0.4; p.hipL = 0.7; p.headP = 0.5; return p; }
  if (kind === 'shirt') { const s = E(u / 0.35), off = E((u - 0.35) / 0.45); p.shL = p.shR = L(0.4, 2.9, s); p.szL = p.szR = L(0.6, 0.15, s); p.elL = p.elR = L(1.6, 0.4, s); p.headP = -0.2 * off; p.spine = -0.15 * off; p.shR = L(p.shR, 2.6, off); p.szR = L(0.15, 0.35, off); return p; }
  if (kind === 'kneeSlide') { const s = E(u / 0.15); p.hipL = p.hipR = 0; p.kneeL = p.kneeR = 1.75 * s + 0.12 * (1 - s); p.ankL = p.ankR = 0.9 * s; p.pitch = -0.5 * s; p.headP = -0.5 * s; p.szL = 1.6 * s; p.szR = 2.4 * s; p.shL = 0.2; p.elL = 0.3; p.elR = 0.3; p.py = L(pyOf(P0()), SH + 0.12, s); return p; }
  if (kind === 'cheer') { const j = Math.abs(Math.sin(t * 7)); p.shL = p.shR = 0.3; p.szL = p.szR = 2.6 + 0.2 * Math.sin(t * 10); p.elL = p.elR = 0.3; p.lift = j * 0.35; p.kneeL = p.kneeR = 0.12 + (1 - j) * 0.5; p.hipL = p.hipR = (1 - j) * 0.25; p.headP = -0.2; return p; }
  if (kind === 'sad') { p.pitch = 0.35; p.headP = 0.6; p.shL = p.shR = 0; p.szL = p.szR = 0.1; p.elL = p.elR = 0.1; return p; }
  if (kind === 'hug') { const s = E(u / 0.12); p.shL = p.shR = 1.45 * s; p.szL = p.szR = L(0.12, -0.25, s); p.elL = p.elR = L(0.25, 1.15, s); p.pitch = 0.1 * s; p.headP = -0.05; return p; }
  if (kind === 'clap') { const c = Math.abs(Math.sin(t * 11)); p.shL = p.shR = 1.0; p.elL = p.elR = 1.2; p.szL = p.szR = 0.05 + 0.28 * c; return p; }
  return base;
}
function poseAt(n, t) {
  let p; if (PATH.has(n)) { const m = mv(n, t), s = cl(m.sp / 6.5, 0, 1); p = runPose(m.d * 2.4, s, t); } else p = runPose(0, 0, t);
  const acts = ACT.get(n) || []; for (const [t0, d, k] of acts) { if (t < t0 - 0.12 || t > t0 + d + 0.12) continue; const u = cl((t - t0) / d, 0, 1); const w = Math.min(cl((t - t0 + 0.12) / 0.12, 0, 1), cl((t0 + d + 0.12 - t) / 0.12, 0, 1)); p = mix(p, actPose(k, u, t, p), ['bike', 'lieBack', 'trip', 'lieFront', 'diveL', 'diveR', 'lieSide', 'kneeSlide', 'tackle'].includes(k) ? Math.max(w, u > 0 && u < 1 ? 1 : w) : w); }
  return p; }
const FIXYAW = new Map(); // direção forçada: [t0, t1, yaw ou função]
FIXYAW.set(ADELAN, [[0, T.court, () => Math.PI / 2 + 0.6], [T.land - 0.5, T.land + 1, () => Math.PI / 2], [15.0, 16.5, () => Math.PI / 2], [26.2, T.up + 0.3, () => -Math.PI / 2], [T.up + 0.3, 29.9, () => Math.PI], [T.rail - 0.2, T.end, () => Math.PI]]);
FIXYAW.set(GKB, [[0, T.end, () => Math.PI / 2]]); FIXYAW.set(GKR, [[0, T.end, () => -Math.PI / 2]]);
FIXYAW.set(HENRIQUE, [[T.pile + 0.6, T.end, () => Math.PI * 0.85]]); FIXYAW.set(DANIEL, [[T.pile + 0.6, T.end, () => -Math.PI * 0.85]]);
FIXYAW.set(R2, [[T.tackle, 12.2, () => -Math.PI / 2]]);
const yawState = new Map();
function placeFig(n, t, look) {
  const m = mv(n, t); let yaw; const fx = (FIXYAW.get(n) || []).find(([a, b]) => t >= a && t < b);
  if (fx) yaw = fx[2](); else if (m.sp > 0.6) yaw = Math.atan2(m.vx, m.vz); else yaw = Math.atan2(look[0] - m.x, look[2] - m.z);
  n.outer.position.set(m.x, 0, m.z); if (n === ADELAN && t < T.court) n.outer.position.set(RX, 0, 0.4); n.outer.rotation.y = yaw; const p = poseAt(n, t); apply(n, p);
  n.sdw.scale.setScalar(Math.max(0.3, 1 - p.lift * 0.3)); return p; }
// ================= BOLA (física) =================
const ballTex = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 64); x.fillStyle = '#111'; [[16, 16], [48, 40], [80, 16], [112, 40], [16, 56], [80, 56]].forEach(([a, b]) => { x.beginPath(); for (let k = 0; k < 5; k++) { const an = k * 1.2566; x.lineTo(a + Math.cos(an) * 9, b + Math.sin(an) * 9); } x.fill(); }); return new THREE.CanvasTexture(c); })();
const BALL = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14), new THREE.MeshLambertMaterial({ map: ballTex })); scene.add(BALL);
const bsh = new THREE.Mesh(new THREE.CircleGeometry(0.33, 16), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.3, depthWrite: false })); bsh.rotation.x = -Math.PI / 2; scene.add(bsh);
const G = 9.8, BR = 0.3;
const foot = (n, t, ahead = 0.45) => { const m = mv(n, t); let yaw = Math.atan2(m.vx, m.vz); const fx = (FIXYAW.get(n) || []).find(([a, b]) => t >= a && t < b); if (fx) yaw = fx[2](); else if (m.sp < 0.6) yaw = 0; return [m.x + Math.sin(yaw) * ahead, BR, m.z + Math.cos(yaw) * ahead]; };
// eventos da bola: [t, tipo, ...]. 'set' pos; 'air' alvo [x,y,z] e tempo; 'roll' alvo e tempo; 'stop'; 'vel' [vx,vy,vz]
const EV = [
  [0.0, 'set', [RX + 0.45, 0.6, 0.65]], [0.0, 'vel', [0, 3.2, 0]],
  ...[0.75, 1.3, 1.85, 2.4, 2.95].map(t => [t, 'velF', ADELAN, 4.6]),
  [T.court, 'set', [0, BR, 0]],
  [7.85, 'roll', () => foot(R2, 8.4), 0.55],
  [8.4, 'roll', () => foot(R2, 8.95, 0.7), 0.55], [8.95, 'roll', () => foot(R2, 9.55, 0.7), 0.6], [9.55, 'roll', () => foot(R2, T.tackle, 0.8), 0.45],
  [T.tackle, 'roll', () => foot(DANIEL, 10.95, 0.5), 0.95],
  [10.95, 'roll', () => foot(DANIEL, 11.55, 0.6), 0.6], [11.6, 'roll', () => foot(DANIEL, 12.35, 0.6), 0.75], [12.35, 'roll', () => foot(DANIEL, 12.95, 0.6), 0.6], [12.95, 'roll', () => foot(DANIEL, 13.55, 0.5), 0.6],
  [13.6, 'air', () => foot(ADELAN, 14.25, 0.5), 0.65], [14.25, 'roll', () => foot(ADELAN, 14.45, 0.45), 0.2], [14.45, 'air', [21.0, 1.85, 1.7], 0.5],
  [T.post - 0.05, 'vel', [-7, 2.5, 2.8]],
  [15.6, 'roll', () => foot(R1, 16.2), 0.6], [16.25, 'air', () => foot(R3, 17.3, 0.5), 1.05],
  [17.35, 'roll', () => foot(R3, 17.95, 0.7), 0.6], [17.95, 'roll', () => foot(R3, 18.55, 0.7), 0.6], [18.55, 'roll', () => foot(R3, 19.15, 0.6), 0.6],
  [19.35, 'air', [-20.6, 1.2, -1.7], 0.4], [T.save + 0.12, 'vel', [4.5, 3.2, 5.5]],
  [20.7, 'roll', () => foot(ADELAN, 21.75, 0.5), 1.05],
  [21.8, 'roll', () => foot(ADELAN, 22.45, 0.6), 0.65], [22.45, 'roll', () => foot(ADELAN, 23.05, 0.5), 0.6],
  [23.1, 'roll', () => foot(HENRIQUE, 23.55, 0.45), 0.45], [23.6, 'roll', () => foot(ADELAN, 24.1, 0.5), 0.5],
  [24.1, 'roll', () => foot(ADELAN, 24.45, 0.5), 0.35], [24.5, 'air', () => foot(DANIEL, 25.05, 0.5), 0.55],
  [25.05, 'roll', () => foot(DANIEL, 25.45, 0.6), 0.4], [25.45, 'roll', () => foot(DANIEL, 26.0, 0.55), 0.55],
  [26.0, 'air', [14.6, 2.35, 0.0], T.kick - 26.0], [T.kick, 'air', [21.7, 1.35, 0.8], T.goal - T.kick],
];
const BS = []; { // simulação a 240 Hz
  const dt = 1 / 240, N = Math.ceil(T.end / dt) + 2; let p = [0, BR, 0], v = [0, 0, 0], e = 0, rolling = false, inNet = false;
  for (let i = 0; i < N; i++) { const t = i * dt;
    while (e < EV.length && EV[e][0] <= t + 1e-9) { const ev = EV[e]; const k = ev[1];
      if (k === 'set') { p = ev[2].slice(); v = [0, 0, 0]; inNet = false; }
      if (k === 'vel') v = ev[2].slice();
      if (k === 'velF') { const f = foot(ev[2], t, 0.35); v = [(f[0] - p[0]) * 1.2, ev[3], (f[2] - p[2]) * 1.2]; }
      if (k === 'stop') v = [0, 0, 0];
      if (k === 'air' || k === 'roll') { const tg = typeof ev[2] === 'function' ? ev[2]() : ev[2], Tt = ev[3];
        if (k === 'air') { v = [(tg[0] - p[0]) / Tt, (tg[1] - p[1] + 0.5 * G * Tt * Tt) / Tt, (tg[2] - p[2]) / Tt]; }
        else { const dx = tg[0] - p[0], dz = tg[2] - p[2], d = Math.hypot(dx, dz) || 1e-6, a = 2.5, v0 = d / Tt + 0.5 * a * Tt; v = [dx / d * v0, 0, dz / d * v0]; p[1] = BR; } }
      e++; }
    // integra
    v[1] -= G * dt; p[0] += v[0] * dt; p[1] += v[1] * dt; p[2] += v[2] * dt;
    if (p[1] <= BR) { p[1] = BR; if (v[1] < -1.2) v[1] = -v[1] * 0.55; else v[1] = 0; }
    if (p[1] <= BR + 1e-4 && v[1] === 0) { const h = Math.hypot(v[0], v[2]); if (h > 0) { const nh = Math.max(0, h - 2.5 * dt); v[0] *= nh / h; v[2] *= nh / h; } }
    if (!inNet && Math.abs(p[0]) > 21 && Math.abs(p[2]) < 1.6 && p[1] < 2.2 && Math.abs(p[0]) < 23) { inNet = true; v[0] *= 0.12; v[2] *= 0.3; }
    if (inNet && Math.abs(p[0]) > 22.2) { p[0] = Math.sign(p[0]) * 22.2; v[0] = 0; }
    BS.push([p[0], p[1], p[2], Math.hypot(v[0], v[2])]); }
}
const ballAt = t => BS[cl(Math.round(t * 240), 0, BS.length - 1)];
const ballSmooth = (t, w = 0.25) => { let x = 0, y = 0, z = 0, n = 0; for (let k = -4; k <= 4; k++) { const b = ballAt(t + k * w / 4); x += b[0]; y += b[1]; z += b[2]; n++; } return V3(x / n, y / n, z / n); };
let ballRot = 0;
// camisa solta, partículas, corações
const SHIRT = new THREE.Group(); { const s = new THREE.Mesh(BOX, mat(BLUE)); s.scale.set(0.9, 0.75, 0.08); SHIRT.add(s); } scene.add(SHIRT);
const NP = 2000, PART = new THREE.InstancedMesh(BOX, new THREE.MeshBasicMaterial({ color: '#fff' }), NP); PART.frustumCulled = false; scene.add(PART); PART.setColorAt(0, new THREE.Color());
let np = 0; const dm = new THREE.Object3D(), pc = new THREE.Color();
function Pt(x, y, z, s, c, rot = 0) { if (np >= NP) return; dm.position.set(x, y, z); dm.rotation.set(rot, rot * 1.3, 0); dm.scale.setScalar(s); dm.updateMatrix(); PART.setMatrixAt(np, dm.matrix); PART.setColorAt(np, pc.set(c)); np++; }
const heartSp = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#ff3b5c'; x.translate(32, 34); x.beginPath(); x.moveTo(0, 22); x.bezierCurveTo(-46, -8, -20, -44, 0, -18); x.bezierCurveTo(20, -44, 46, -8, 0, 22); x.fill(); return new THREE.CanvasTexture(c); })();
const HEARTS = [...Array(8)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartSp, transparent: true, depthWrite: false })); scene.add(s); return s; });
const auraL = new THREE.PointLight('#a07aff', 0, 12, 1.5); scene.add(auraL);
// ================= CÂMERA =================
let camP = null, camT = null;
function setCam(p, tg, fov = 55) { cam.position.copy(p); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(tg); }
function shot(t) {
  const b = ballSmooth(t, 0.5), A = mv(ADELAN, t);
  if (t < T.fly + 1.2) { const a = t * 0.25, up = sg(t, T.fly - 0.3, T.fly + 1.2); return [V3(RX + Math.sin(a) * 6, 3.6 + up * 5, 0.4 + Math.cos(a) * 3 + 7.5), V3(RX, 1.8 + up * 14, 0.4), 55]; }
  if (t < T.land + 0.6) { const q = pr(t, T.court, T.land + 0.6); return [V3(-6 + 10 - q * 4, 26 - q * 20, 22 - q * 10), V3(-6, 1.8 + (1 - q) * 6, 0), 55]; }
  if (t < T.tackle - 0.6) return [V3(b.x * 0.9 + 2, 8, 19), V3(b.x, 0.8, b.z * 0.5), 50];
  if (t < 10.9) return [V3(-2.6, 2.2, -1.6), V3(-7.8, 0.8, -5.4), 52];
  if (t < 13.4) { const d = mv(DANIEL, t); return [V3(d.x - 1.5, 3.6, d.z - 7), V3(d.x + 1, 1.2, d.z), 55]; }
  if (t < T.post + 0.25) { return [V3(A.x - 6, 4.2, A.z + 6.5), V3(18, 1.2, 1), 52]; }
  if (t < 16.4) return [V3(12.5 + 1.4, 2.6, 3.2 + 3.4), V3(12.5, 2.6, 3.2), 50];
  if (t < 19.0) return [V3(b.x * 0.9, 8, 18), V3(b.x, 0.8, b.z * 0.5), 50];
  if (t < 20.3) return [V3(-24.5, 3.4, 6.5), V3(-18, 1.0, -1), 55];
  if (t < 24.4) return [V3(b.x * 0.9 + 1, 8, 18), V3(b.x + 1, 0.8, b.z * 0.5), 50];
  if (t < 26.0) { const d = mv(DANIEL, t); return [V3(d.x + 5, 3.8, d.z + 9), V3(d.x, 1.2, d.z - 2), 55]; }
  if (t < T.goal - 0.05) { const q = pr(t, 26.0, T.goal); return [V3(L(11.6, 12.2, q), L(1.8, 2.4, q), L(-9.6, -9.0, q)), V3(L(14.8, 15.8, q), 2.0, 0), 50]; }
  if (t < T.up + 0.2) return [V3(26.5, 2.2, 3.0), V3(19, 1.2, 0), 55];
  if (t < T.slide) return [V3(A.x + 2.2, 3.4, A.z - 7.5), V3(A.x, 2.4, A.z), 55];
  if (t < T.slideE + 0.6) return [V3(A.x + 4.5, 1.8, A.z + 4.5), V3(A.x, 1.2, A.z), 55];
  if (t < T.rail) return [V3(A.x + 6, 5.5, A.z + 8), V3(A.x, 2, A.z - 4), 55];
  if (t < T.cut) return [V3(13.6, 3.8, -8.6), V3(8.2, 3.0, -12.6), 50];
  if (t < T.pile) { const q = pr(t, T.cut, T.pile); return [V3(4.2 + q * 0.4, 5.0, -10.0), V3(4.2, 4.9, -15.8), 50]; }
  if (t < T.wide) return [V3(8.4, 3.6, -6.5), V3(8.3, 2.2, -11.8), 55];
  const q = pr(t, T.wide, T.end); return [V3(8.2 + Math.sin(q * 2) * 8, 3 + q * 8, -3 + q * 9), V3(8.2, 3, -12.6), 55];
}
// ================= QUADRO =================
let FX = {};
window.render3D = function (t) {
  np = 0; FX = { shake: 0 };
  const onCourt = t >= T.court, b = ballAt(t);
  ROOM.visible = !onCourt; COURT.visible = onCourt;
  // sala: amigos olhando e batendo palma
  FRIENDS.forEach((f, i) => { f.outer.visible = !onCourt; if (!onCourt) { const a = i / 4 * 6.283 + 0.6; f.outer.position.set(RX + Math.cos(a) * 3.4, 0, Math.sin(a) * 2.4 + 0.4); f.outer.rotation.y = Math.atan2(RX - f.outer.position.x, 0.4 - f.outer.position.z); apply(f, t > T.pull ? actPose('cheer', 0.5, t + i, P0()) : actPose('clap', 0.5, t + i * 0.3, P0())); } });
  // campo
  const playing = [ADELAN, HENRIQUE, DANIEL, GKB, R1, R2, R3, GKR];
  playing.forEach(n => { n.outer.visible = n === ADELAN || onCourt; if (n.outer.visible) placeFig(n, t, b); });
  // Adelan voando (aura)
  const A = ADELAN; let ay = 0;
  if (t > T.pull && t < T.court) ay = sg(t, T.pull, T.fly) * 1.4 + sg(t, T.fly, T.court) * 30;
  if (t >= T.court && t < T.land) { const q = pr(t, T.court, T.land); ay = (1 - q) * (1 - q) * 28; }
  if (ay > 0) { A.root.position.y += ay; }
  auraL.intensity = 0;
  if (t > T.pull && t < T.land + 0.3) { const a = Math.min(1, (t - T.pull) * 2) * (t > T.land ? 1 - (t - T.land) / 0.3 : 1), x = A.outer.position.x, z = A.outer.position.z; auraL.position.set(x, ay + 2, z); auraL.intensity = 30 * a;
    for (let i = 0; i < 50; i++) { const ph = (t * 1.4 + hash(i)) % 1, an = hash(i * 3) * 6.283; Pt(x + Math.cos(an) * (0.8 + ph), ay + ph * 3.8, z + Math.sin(an) * (0.8 + ph), 0.15 * (1 - ph) * a, i % 2 ? '#a07aff' : '#ffd23f', t * 3 + i); } }
  if (t > T.land && t < T.land + 0.7) { const q = (t - T.land) / 0.7; for (let i = 0; i < 36; i++) { const an = i / 36 * 6.283; Pt(-6 + Math.cos(an) * q * 3.2, 0.2 + hash(i) * 0.6 * (1 - q), Math.sin(an) * q * 3.2, 0.3 * (1 - q), '#d8d2c0'); } if (q < 0.3) FX.shake = 0.7; }
  // camisa
  const off = t > T.shirt + 0.6; A.jersey.visible = !off; A.arms.forEach(a => a.sl && (a.sl.visible = !off));
  SHIRT.visible = false;
  if (t > T.shirt + 0.25 && t < T.hug + 0.3) { A.outer.updateMatrixWorld(true); const hp = V3(); A.arms[1].el.children[2].getWorldPosition(hp); SHIRT.visible = true;
    const sp = t > T.shirt + 1 ? t * 13 : 0; SHIRT.position.set(hp.x + Math.cos(sp) * 0.45, hp.y + 0.35, hp.z + Math.sin(sp) * 0.45); SHIRT.rotation.set(0.2 + Math.sin(sp) * 0.4, sp, Math.sin(sp * 0.7) * 0.4); }
  // poeira do carrinho e da joelhada
  if (t > T.tackle - 0.3 && t < T.tackle + 0.6) { const h = mv(HENRIQUE, t); for (let i = 0; i < 20; i++) { const ph = (t * 3 + hash(i)) % 1; Pt(h.x - h.vx * 0.05 * ph + (hash(i * 2) - 0.5), 0.15 + ph * 0.5, h.z + (hash(i * 3) - 0.5), 0.18 * (1 - ph), '#cfe0b0'); } }
  if (t > T.slide && t < T.slideE) { const m = mv(ADELAN, t); for (let i = 0; i < 26; i++) { const ph = (t * 3 + hash(i)) % 1; Pt(m.x + (hash(i * 2) - 0.5) * 0.8, 0.12 + ph * 0.7, m.z + (hash(i * 3) - 0.5) * 0.8, 0.16 * (1 - ph), i % 2 ? '#9fd08a' : '#cfe0b0'); } }
  if (t > T.post - 0.05 && t < T.post + 0.3) FX.shake = 0.5;
  // bola
  BALL.visible = true; BALL.position.set(b[0], b[1], b[2]); ballRot = 0; { const w = b[3] / BR; BALL.rotation.set(t * w * 0.6, t * 2, 0); }
  bsh.visible = true; bsh.position.set(b[0], 0.03, b[2]); bsh.scale.setScalar(Math.max(0.3, 1 - (b[1] - BR) * 0.2));
  // rede (estufa)
  const bulge = Math.max(0, Math.sin(pr(t, T.goal - 0.05, T.goal + 0.8) * Math.PI)); NETS[1].back.position.x = 1.4 + bulge * 0.7;
  if (t > T.kick - 0.02 && t < T.kick + 0.2) FX.shake = 0.4;
  // arquibancada
  const cheer = t > T.goal, ohh = t > T.post && t < T.post + 1.4;
  CROWD.forEach(({ p, x, r }, i) => { p.outer.visible = onCourt; if (!onCourt) return; p.outer.position.set(x, 0.8 + r * 0.8, -14.2 - r * 1.6); p.outer.rotation.y = 0;
    apply(p, cheer ? actPose('cheer', 0.5, t + i * 0.37, P0()) : ohh ? actPose('head', 0.5, t, P0()) : (i % 4 === 0 ? actPose('clap', 0.5, t + i, P0()) : runPose(0, 0, t + i))); });
  [PEDRO, DUDAO].forEach((n, i) => { n.outer.visible = onCourt; n.outer.position.set(3.75 + i * 0.85, 1.6, -15.8); n.outer.rotation.y = 0; });
  { const pp = cheer ? actPose('cheer', 0.5, t, P0()) : runPose(0, 0, t), dd = cheer ? actPose('cheer', 0.5, t, P0()) : runPose(0, 0, t + 1);
    pp.szR = -0.9; pp.shR = 0.25; pp.elR = 0.6; pp.roll = -0.1; dd.szL = -0.9; dd.shL = 0.25; dd.elL = 0.6; dd.roll = 0.1; apply(PEDRO, pp); apply(DUDAO, dd);
    PEDRO.root.position.y += cheer ? pp.lift : 0; DUDAO.mouth.scale.set(cheer ? 0.55 : 0.42, cheer ? 0.42 + 0.08 * Math.sin(t * 14) : 0.26, 0.04); }
  // Clarisse
  { const C = CLARISSE; C.outer.visible = onCourt; const st = sg(t, T.goal + 1.2, T.goal + 2.0), dn = sg(t, 33.0, T.rail);
    C.outer.position.set(8.2, L(0.8, 0, dn), L(-14.2, -13.0, dn)); C.outer.rotation.y = 0;
    let p = st < 1 ? (() => { const q = P0(); q.hipL = q.hipR = 1.4 * (1 - st); q.kneeL = q.kneeR = 1.5 * (1 - st) + 0.12; q.pitch = 0.3 * (1 - st); q.py = pyOf(q); q.shL = q.shR = 0.6; q.elL = q.elR = 1.3; return q; })() : dn > 0 && dn < 1 ? runPose(t * 9, 0.7, t) : cheer && t < T.hug ? actPose('cheer', 0.5, t, P0()) : runPose(0, 0, t);
    if (t > T.hug) { p = actPose('hug', pr(t, T.hug, T.hug + 4.6), t, p); C.outer.position.z = L(-13.0, -12.75, sg(t, T.hug, T.hug + 0.6)); }
    apply(C, p);
    const kiss = sg(t, T.hug + 1.2, T.hug + 1.5) * (1 - sg(t, T.hug + 2.1, T.hug + 2.4)); C.neck.rotation.y = kiss * 0.55; C.head.position.x = kiss * 0.16; }
  HEARTS.forEach((h, i) => { h.visible = t > T.hug + 0.4 && t < T.pile + 3; if (!h.visible) return; const ph = ((t - T.hug) * 0.4 + i / 8) % 1; h.position.set(8.2 + Math.sin(ph * 7 + i) * 0.8, 3.8 + ph * 3, -12.5); h.scale.setScalar(0.5 + 0.3 * Math.sin(ph * Math.PI)); h.material.opacity = 1 - ph; });
  if (cheer) for (let i = 0; i < 320; i++) { const ph = ((t - T.goal) * 0.25 + hash(i)) % 1; Pt(-18 + hash(i * 3) * 40, 14 - ph * 14, -16 + hash(i * 7) * 16, 0.16, ['#ff3b5c', '#ffd23f', '#2b6bd6', '#2ec27e', '#ffffff'][i % 5], t * 4 + i); }
  // câmera (suavizada)
  const [cp, ct, fov] = shot(t); setCam(cp, ct, fov);
  [ADELAN, HENRIQUE, DANIEL, CLARISSE, PEDRO, DUDAO, ...FRIENDS].forEach(n => n.lb && (n.lb.visible = n.outer.visible));
  PART.count = np; PART.instanceMatrix.needsUpdate = true; PART.instanceColor.needsUpdate = true;
  renderer.render(scene, cam);
  const pj = v => { const q = v.clone().project(cam); return [(q.x + 1) / 2, (1 - q.y) / 2, q.z]; };
  DUDAO.outer.updateMatrixWorld(true); const dh = V3(); DUDAO.head.getWorldPosition(dh); FX.dudao = pj(dh);
  return gl;
};
window.getFX = () => FX;
window.READY3D = true;
