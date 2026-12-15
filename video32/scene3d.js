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
const INK = new THREE.MeshLambertMaterial({ color: '#141414' }), HEADW = new THREE.MeshLambertMaterial({ color: '#ffffff' }), OUTL = new THREE.MeshBasicMaterial({ color: '#141414', side: THREE.BackSide });
const CYL = new THREE.CylinderGeometry(1, 1, 1, 10), SPH = new THREE.SphereGeometry(1, 20, 14);
function stick(len, r, par, y0 = 0, m = INK) { const o = new THREE.Mesh(CYL, m); o.scale.set(r, len, r); o.position.y = y0 - len / 2; par.add(o); const j = new THREE.Mesh(SPH, m); j.scale.setScalar(r * 1.05); j.position.y = y0 - len; par.add(j); return o; }
function person(o) {
  const outer = new THREE.Group(), piv = new THREE.Group(); piv.position.y = 1.5; outer.add(piv);
  const R = 0.075, shirt = mat(o.shirt || '#ffffff');
  const legs = [-1, 1].map(d => { const p = new THREE.Group(); p.position.set(d * 0.12, 0, 0); piv.add(p); stick(1.5, R, p); return p; });
  const torso = new THREE.Group(); piv.add(torso);
  { const sp = new THREE.Mesh(CYL, INK); sp.scale.set(R, 1.45, R); sp.position.y = 0.72; torso.add(sp); const hj = new THREE.Mesh(SPH, INK); hj.scale.setScalar(R * 1.1); torso.add(hj); }
  const jersey = new THREE.Group(); torso.add(jersey);
  if (o.shirt) { const sh2 = new THREE.Mesh(BOX, shirt); sh2.scale.set(0.62, 0.85, 0.32); sh2.position.y = 0.9; jersey.add(sh2);
    if (o.num) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.font = '44px Inter'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(o.num, 32, 34); const t = new THREE.CanvasTexture(c);
      const n = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.45), new THREE.MeshBasicMaterial({ map: t, transparent: true })); n.position.set(0, 0.95, -0.17); n.rotation.y = Math.PI; jersey.add(n); } }
  const head = new THREE.Group(); head.position.y = 1.85; torso.add(head);
  { const hw = new THREE.Mesh(SPH, HEADW); hw.scale.setScalar(0.42); head.add(hw); const ol = new THREE.Mesh(SPH, OUTL); ol.scale.setScalar(0.47); head.add(ol); }
  const eyeM = basic('#141414'); [-0.14, 0.14].forEach(dx => { const e = new THREE.Mesh(SPH, eyeM); e.scale.set(0.05, 0.065, 0.03); e.position.set(dx, 0.06, 0.4); head.add(e); });
  const mouth = new THREE.Mesh(BOX, basic(o.bigMouth ? '#5a0a10' : '#141414')); mouth.scale.set(o.bigMouth ? 0.5 : 0.18, o.bigMouth ? 0.3 : 0.035, 0.04); mouth.position.set(0, -0.16, 0.39); head.add(mouth);
  if (o.girl) { const pt = new THREE.Group(); pt.position.set(0, 0.25, -0.38); pt.rotation.x = -0.5; head.add(pt); stick(0.55, 0.07, pt); const bun = new THREE.Mesh(SPH, INK); bun.scale.setScalar(0.11); bun.position.set(0, 0.04, 0); pt.add(bun); }
  const arms = [-1, 1].map(d => { const p = new THREE.Group(); p.position.set(d * 0.06, 1.3, 0); torso.add(p); stick(1.15, R * 0.95, p); const sl = new THREE.Mesh(CYL, shirt); sl.scale.set(0.13, 0.32, 0.13); sl.position.y = -0.16; sl.visible = !!o.shirt; p.add(sl); p.rotation.z = d * 0.35; return { p, sl }; });
  let lb = null; if (o.name) { lb = label(o.name); lb.position.y = 4.0; outer.add(lb); }
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.45, 16), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.22, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.03; outer.add(sh);
  scene.add(outer);
  return { outer, piv, torso, jersey, head, mouth, arms, legs, lb, sh };
}
function pose(n, k = {}) {
  const r = k.run || 0, sw = r ? Math.sin(r) * 0.8 : 0;
  n.legs[0].rotation.x = sw + (k.kickL || 0); n.legs[1].rotation.x = -sw - (k.kick || 0); n.legs[0].rotation.z = -0.12; n.legs[1].rotation.z = 0.12;
  n.arms[0].p.rotation.x = -sw * 0.7 - (k.armsUp || 0) * 2.9; n.arms[1].p.rotation.x = sw * 0.7 - (k.armsUp || 0) * 2.9 - (k.armR || 0);
  n.arms[0].p.rotation.z = -0.35 - (k.spread || 0); n.arms[1].p.rotation.z = 0.35 + (k.spread || 0);
  n.torso.rotation.x = (r ? 0.18 : 0) + (k.lean || 0); n.piv.rotation.x = k.flip || 0; n.piv.rotation.z = k.tilt || 0;
  n.piv.position.y = 1.5 + (r ? Math.abs(Math.cos(r)) * 0.12 : 0) - (k.crouch || 0) * 0.3;
}
const at = (n, x, z, y = 0) => { n.outer.position.set(x, y, z); n.sh.position.y = 0.03 - y; n.sh.scale.setScalar(Math.max(0.3, 1 - y * 0.12)); };
const face = (n, x, z) => n.outer.rotation.y = Math.atan2(x - n.outer.position.x, z - n.outer.position.z);
const BLUE = '#2b6bd6', RED = '#d63a2b';
const ADELAN = person({ name: 'Adelan', shirt: BLUE, num: '10', skin: SKIN[1], hair: '#1a120a' });
const HENRIQUE = person({ name: 'Henrique', shirt: BLUE, num: '7', skin: SKIN[0], hair: '#5a3a1a' });
const DANIEL = person({ name: 'Daniel', shirt: BLUE, num: '9', skin: SKIN[1], hair: '#2a1a10' });
const OPP = [0, 1, 2].map(i => person({ shirt: RED, skin: SKIN[i % 4], hair: ['#111', '#6a4a2a', '#2a1a10'][i] }));
const KEEPER = person({ shirt: '#f2c21a', shorts: '#111', skin: SKIN[2] });
const CLARISSE = person({ name: 'Clarisse', girl: true, shirt: '#ff7ab0', shorts: '#3a3f7a', skin: SKIN[0], hair: '#3a2214' });
const PEDRO = person({ name: 'Pedro', shirt: '#2ec27e', skin: SKIN[1], hair: '#111' });
const DUDAO = person({ name: 'Dudão', shirt: '#ff9a2a', skin: SKIN[2], hair: '#111', bigMouth: true });
const FRIENDS = ['Bernardo', 'José Henrique', 'Luiz Otávio', 'Pedro'].map((n, i) => person({ name: n, shirt: ['#ffffff', '#ffd23f', '#9ad0ff', '#c79aff'][i], skin: SKIN[i % 4], hair: ['#5a3a1a', '#111', '#2a1a10', '#6a4a2a'][i] }));
const CROWD = []; for (let i = 0; i < 26; i++) { const r = i % 3, x = -17 + (i * 37 % 34) + hash(i) * 1.2; if (Math.abs(x - 8) < 2.2 || Math.abs(x - 4.2) < 2.2) continue;
  const p = person({ shirt: ['#ff7a7a', '#7ad0ff', '#ffe07a', '#9aff9a', '#d09aff', '#ffffff'][i % 6], skin: SKIN[i % 4], hair: ['#111', '#5a3a1a', '#2a1a10'][i % 3], girl: i % 2 === 0 }); CROWD.push({ p, x, r }); }
// ---------- bola ----------
const ballTex = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 64); x.fillStyle = '#111'; [[16, 16], [48, 40], [80, 16], [112, 40], [16, 56], [80, 56]].forEach(([a, b]) => { x.beginPath(); for (let k = 0; k < 5; k++) { const an = k * 1.2566; x.lineTo(a + Math.cos(an) * 9, b + Math.sin(an) * 9); } x.fill(); }); return new THREE.CanvasTexture(c); })();
const BALL = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 14), new THREE.MeshLambertMaterial({ map: ballTex })); scene.add(BALL);
const bsh = new THREE.Mesh(new THREE.CircleGeometry(0.35, 16), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.3, depthWrite: false })); bsh.rotation.x = -Math.PI / 2; scene.add(bsh);
// camisa solta (quando ele tira)
const SHIRT = new THREE.Group(); bx(1.2, 1.0, 0.15, mat(BLUE), 0, 0, 0, SHIRT); scene.add(SHIRT);
// partículas
const NP = 1500, PART = new THREE.InstancedMesh(BOX, new THREE.MeshBasicMaterial({ color: '#fff' }), NP); PART.frustumCulled = false; scene.add(PART); PART.setColorAt(0, new THREE.Color());
let np = 0; const dm = new THREE.Object3D(), pc = new THREE.Color();
function P(x, y, z, s, c, rot = 0) { if (np >= NP) return; dm.position.set(x, y, z); dm.rotation.set(rot, rot * 1.3, 0); dm.scale.setScalar(s); dm.updateMatrix(); PART.setMatrixAt(np, dm.matrix); PART.setColorAt(np, pc.set(c)); np++; }
const heartSp = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#ff3b5c'; x.translate(32, 34); x.beginPath(); x.moveTo(0, 22); x.bezierCurveTo(-46, -8, -20, -44, 0, -18); x.bezierCurveTo(20, -44, 46, -8, 0, 22); x.fill(); return new THREE.CanvasTexture(c); })();
const HEARTS = [...Array(8)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartSp, transparent: true, depthWrite: false })); scene.add(s); return s; });
const auraL = new THREE.PointLight('#a07aff', 0, 12, 1.5); scene.add(auraL);
// ---------- linha do tempo ----------
const T = { pull: 2.6, fly: 3.4, land: 6.3, p1: 7.2, p1e: 8.0, p2: 9.2, p2e: 10.1, cross: 11.0, crossE: 12.6, kick: 13.2, goal: 14.1, up: 15.0, shirt: 15.4, shirtE: 16.4, run: 16.4, rail: 20.2, hug: 20.6, cut: 22.6, back: 24.4, end: 28 };
window.T = T;
const path = (t, pts) => { // pts: [[t,x,z],...]
  if (t <= pts[0][0]) return [pts[0][1], pts[0][2]]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const a = pts[i - 1], b = pts[i], p = ease(pr(t, a[0], b[0])); return [L(a[1], b[1], p), L(a[2], b[2], p)]; } const l = pts[pts.length - 1]; return [l[1], l[2]]; };
const AP = [[T.land, -8, 2], [T.p1, -8, 2], [T.p1 + 0.6, -6, 1.5], [T.crossE - 0.6, 13.2, 0.2], [T.crossE, 14.4, 0]];
const HP = [[T.land, -1, -5], [T.p1e, -1, -5], [T.p2, 6, -4], [T.p2 + 1.5, 9, -3], [T.up, 11, -5]];
const DP = [[T.land, 2, 6], [T.p2e, 10, 5], [T.cross, 13, 5.5], [T.up, 12, 6]];
const O1 = [[T.land, 3, -2], [T.p2 - 0.4, 4.5, -4.5], [T.p2 + 0.3, 3.5, -3], [T.up, 12, -2]];
const O2 = [[T.land, 8, 3], [T.p2e, 10.5, 3.5], [T.cross + 0.6, 12, 6.5], [T.up, 12, 6.5]];
const O3 = [[T.land, 12, -3], [T.cross, 14, -2.2], [T.kick, 15.5, -2.4], [T.up, 16, -2.6]];
function ballPos(t) {
  if (t < T.pull + 0.4) { const ph = (t * 1.6) % 1; return [RX + 0.6, 1.1 + Math.sin(ph * Math.PI) * 1.6, 0.4]; }
  if (t < T.p1) { const [x, z] = path(T.p1, AP); return [x + 0.5, 0.32, z]; }
  if (t < T.p1e) { const q = pr(t, T.p1, T.p1e), [ax, az] = path(T.p1, AP), [hx, hz] = path(T.p1e, HP); return [L(ax + 0.5, hx, q), 0.32 + Math.sin(q * Math.PI) * 0.4, L(az, hz, q)]; }
  if (t < T.p2) { const [hx, hz] = path(t, HP); return [hx + 0.6, 0.32 + Math.abs(Math.sin(t * 9)) * 0.15, hz + 0.2]; }
  if (t < T.p2e) { const q = pr(t, T.p2, T.p2e), [hx, hz] = path(T.p2, HP), [dx, dz] = path(T.p2e, DP); return [L(hx + 0.6, dx, q), 0.32 + Math.sin(q * Math.PI) * 0.6, L(hz, dz, q)]; }
  if (t < T.cross) { const [dx, dz] = path(t, DP); return [dx + 0.5, 0.32 + Math.abs(Math.sin(t * 9)) * 0.15, dz - 0.3]; }
  if (t < T.kick) { const q = pr(t, T.cross, T.kick), [dx, dz] = path(T.cross, DP); return [L(dx + 0.5, 14.4, q), 0.32 + Math.sin(q * Math.PI * 0.82) * 5.2, L(dz - 0.3, 0, q)]; }
  if (t < T.goal) { const q = pr(t, T.kick, T.goal); return [L(14.4, 21.6, q), L(2.3, 1.3, q), L(0, 0.9, q)]; }
  const q = pr(t, T.goal, T.goal + 1.2); return [21.9 - q * 0.3, Math.max(0.32, 1.3 - q * 2), 0.9];
}
function setCam(p, tg, fov = 55) { cam.position.copy(p); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(tg); }
let FX = {};
window.render3D = function (t) {
  np = 0; FX = { shake: 0 };
  const onCourt = t >= T.fly + 1.2;
  // sala branca no começo
  FRIENDS.forEach((f, i) => { const a = i / 4 * 6.283 + 0.6; at(f, RX + Math.cos(a) * 3.2, Math.sin(a) * 2.2 + 0.4); face(f, RX, 0.4); pose(f, { spread: 0.2 }); f.outer.visible = t < T.fly + 1.2; });
  // ---- Adelan ----
  const A = ADELAN; let ax, az, ay = 0, ak = {};
  if (t < T.pull) { ax = RX; az = 0.4; const ph = (t * 1.6) % 1; ak = { kick: ph > 0.85 || ph < 0.1 ? 0.9 : 0, spread: 0.3 }; face(A, RX + 1, 3); }
  else if (t < T.fly + 1.2) { ax = RX; az = 0.4; ay = sg(t, T.pull, T.fly) * 1.2 + sg(t, T.fly, T.fly + 1.2) * 30; ak = { armsUp: 0.8 }; }
  else if (t < T.land) { const q = pr(t, T.fly + 1.2, T.land); ax = -8; az = 2; ay = (1 - q) * (1 - q) * 30; ak = { armsUp: 0.8 }; A.outer.rotation.y = Math.PI / 2; }
  else if (t < T.crossE) { [ax, az] = path(t, AP); const moving = t > T.p1 + 0.3; ak = moving ? { run: t * 11 } : {}; if (t > T.p1 - 0.2 && t < T.p1 + 0.2) ak.kick = 1; A.outer.rotation.y = Math.PI / 2; }
  else if (t < T.up) { ax = 14.4; az = 0; const q = pr(t, T.crossE - 0.1, T.kick + 0.5); ay = Math.sin(cl(q, 0, 1) * Math.PI) * 1.9; A.outer.rotation.y = -Math.PI / 2;
    ak = { flip: -sg(t, T.crossE - 0.1, T.kick) * 2.6 + sg(t, T.kick + 0.2, T.kick + 0.9) * 1.2, kick: t < T.kick ? 0.4 : 1.6 * (1 - sg(t, T.kick + 0.1, T.kick + 0.6)), kickL: -0.6 * sg(t, T.crossE, T.kick), spread: 0.9 };
    if (t > T.kick + 0.7) { ay = 0.2; ak.flip = -1.45; ak.spread = 1.2; } }
  else if (t < T.run) { ax = 14.4; az = 0; A.outer.rotation.y = Math.PI; const q = pr(t, T.shirt, T.shirtE); ak = { armsUp: Math.sin(q * Math.PI) * 1 + (q >= 1 ? 1 : 0) * 0 }; ak.flip = -1.45 * (1 - sg(t, T.up, T.shirt)); }
  else { [ax, az] = path(t, [[T.run, 14.4, 0], [T.rail, 8.2, -12.2]]); const moving = t < T.rail; ak = moving ? { run: t * 12, armR: 2.6 } : { spread: 0.4 }; if (moving) face(A, 8.2, -12.2); else A.outer.rotation.y = Math.PI; }
  at(A, ax, az, ay); pose(A, ak);
  // tira a camisa
  const off = t > T.shirt + 0.5; A.jersey.visible = !off; A.arms.forEach(a => a.sl.visible = !off);
  SHIRT.visible = off && t < T.hug + 0.5;
  if (SHIRT.visible) { A.outer.updateMatrixWorld(true); const hp = V3(); A.arms[1].p.getWorldPosition(hp); const sp = t > T.run ? t * 14 : 0; SHIRT.position.set(hp.x + Math.cos(sp) * 0.7, hp.y + 1.2, hp.z + Math.sin(sp) * 0.7); SHIRT.rotation.set(0.3, sp, Math.sin(sp) * 0.5); }
  if (t > T.shirt && t < T.shirt + 0.6) { A.outer.updateMatrixWorld(true); const hp = V3(); A.head.getWorldPosition(hp); SHIRT.visible = true; const q = pr(t, T.shirt, T.shirt + 0.6); SHIRT.position.set(hp.x, hp.y - 0.4 + q * 1.4, hp.z); SHIRT.rotation.set(0, A.outer.rotation.y, 0); }
  // aura (puxado)
  auraL.intensity = 0; if (t > T.pull && t < T.land + 0.3) { const a = Math.min(1, (t - T.pull) * 2) * (t > T.land ? 1 - (t - T.land) / 0.3 : 1); auraL.position.set(ax, ay + 2, az); auraL.intensity = 30 * a;
    for (let i = 0; i < 40; i++) { const ph = (t * 1.4 + hash(i)) % 1, an = hash(i * 3) * 6.283; P(ax + Math.cos(an) * (0.9 + ph), ay + ph * 3.8, az + Math.sin(an) * (0.9 + ph), 0.16 * (1 - ph) * a, i % 2 ? '#a07aff' : '#ffd23f', t * 3 + i); } }
  if (t > T.land && t < T.land + 0.6) { const q = (t - T.land) / 0.6; for (let i = 0; i < 30; i++) { const an = i / 30 * 6.283; P(-8 + Math.cos(an) * q * 3, 0.2 + hash(i) * 0.5 * (1 - q), 2 + Math.sin(an) * q * 3, 0.3 * (1 - q), '#d8d2c0'); } if (q < 0.3) FX.shake = 0.6; }
  // ---- companheiros e adversários ----
  const H = HENRIQUE, D = DANIEL; [H, D, ...OPP, KEEPER].forEach(n => n.outer.visible = onCourt);
  { const [x, z] = path(t, HP); at(H, x, z); const mv = (t > T.p1e && t < T.p2 + 1.5) || t > T.kick + 0.6; pose(H, mv ? { run: t * 11 } : {}); if (t > T.p2 - 0.2 && t < T.p2 + 0.2) pose(H, { kick: 1 }); face(H, t < T.p1e ? -8 : t < T.p2 + 1.5 ? 12 : 16, t < T.p1e ? 2 : 0); if (t > T.goal) { pose(H, { armsUp: 1, run: t * 9 }); } }
  { const [x, z] = path(t, DP); at(D, x, z); const mv = t > T.p2e && t < T.cross; pose(D, mv ? { run: t * 11 } : {}); if (t > T.cross - 0.2 && t < T.cross + 0.25) pose(D, { kick: 1.3 }); face(D, t < T.cross ? 18 : 14, t < T.cross ? 5 : 0); if (t > T.goal) pose(D, { armsUp: 1, run: t * 9 }); }
  [O1, O2, O3].forEach((pp, i) => { const n = OPP[i], [x, z] = path(t, pp); at(n, x, z); const b = ballPos(t); face(n, b[0], b[2]); pose(n, { run: t * 10 + i, crouch: 0.3 }); if (t > T.goal) pose(n, { crouch: 0.6, lean: 0.4 }); });
  { const k = KEEPER; const dv = sg(t, T.kick + 0.2, T.goal); at(k, 19.8, -dv * 1.4, Math.sin(dv * Math.PI) * 0.8); k.outer.rotation.y = -Math.PI / 2; pose(k, { spread: 0.6 + dv, tilt: -dv * 1.3, crouch: 0.4 }); }
  // ---- bola ----
  const b = ballPos(t); BALL.position.set(b[0], b[1], b[2]); BALL.rotation.set(t * 9, t * 6, 0); bsh.position.set(b[0], 0.03, b[2]); bsh.scale.setScalar(Math.max(0.3, 1 - b[1] * 0.15));
  BALL.visible = t < T.pull + 0.5 || onCourt; bsh.visible = BALL.visible && onCourt;
  // rede estufando
  const bulge = Math.max(0, Math.sin(pr(t, T.goal - 0.05, T.goal + 0.7) * Math.PI)); NETS[1].back.position.x = 1.4 + bulge * 0.7;
  if (t > T.kick && t < T.kick + 0.2) FX.shake = 0.4;
  // ---- arquibancada ----
  const cheer = t > T.goal;
  CROWD.forEach(({ p, x, r }, i) => { at(p, x, -14.2 - r * 1.6, 0.8 + r * 0.8); p.outer.rotation.y = 0; const j = cheer ? Math.abs(Math.sin(t * 8 + i)) * 0.5 : 0; p.outer.position.y += j; pose(p, cheer ? { armsUp: 0.8 + 0.2 * Math.sin(t * 8 + i) } : { crouch: 0.6 }); p.outer.visible = onCourt; });
  // Pedro e Dudão grudados
  { const j = cheer ? Math.abs(Math.sin(t * 7)) * 0.5 : 0; [PEDRO, DUDAO].forEach((n, i) => { at(n, 3.7 + i * 0.95, -15.8, 1.6 + j); n.outer.rotation.y = 0; n.outer.visible = onCourt; });
    pose(PEDRO, { armR: 0.2, spread: -1.3, armsUp: cheer ? 0 : 0 }); PEDRO.arms[1].p.rotation.z = 1.9; PEDRO.arms[1].p.rotation.x = 0; PEDRO.piv.rotation.z = -0.12;
    pose(DUDAO, cheer ? { armsUp: 0.9 } : {}); DUDAO.arms[0].p.rotation.z = -1.9; DUDAO.arms[0].p.rotation.x = 0; DUDAO.piv.rotation.z = 0.12;
    DUDAO.mouth.scale.set(cheer ? 0.7 : 0.5, cheer ? 0.55 + 0.1 * Math.sin(t * 14) : 0.3, 0.04); }
  // Clarisse levanta, desce até a grade e abraça
  { const C = CLARISSE; C.outer.visible = onCourt; const st = sg(t, T.goal + 1.2, T.goal + 2.2), dn = sg(t, T.run + 2.2, T.rail);
    let cx = 8.2, cz = L(-14.2, -13.0, dn), cy = L(0.8, 0, dn); at(C, cx, cz, cy); C.outer.rotation.y = 0;
    pose(C, st < 1 ? { crouch: 0.6 * (1 - st) } : dn > 0 && dn < 1 ? { run: t * 10 } : { armsUp: cheer && t < T.hug ? 0.6 : 0 });
    if (t > T.hug) { const q = sg(t, T.hug, T.hug + 0.6); at(C, 8.2, L(-13.0, -12.75, q), 0); pose(C, { spread: -0.2, armR: 1.4 * q, lean: 0.15 * q }); C.arms[0].p.rotation.x = -1.4 * q;
      const kiss = sg(t, T.hug + 1.0, T.hug + 1.3) * (1 - sg(t, T.hug + 1.8, T.hug + 2.1)); C.head.rotation.y = kiss * 0.5; C.head.position.x = kiss * 0.18; C.head.position.z = kiss * 0.12; }
    if (t > T.rail) { at(A, 8.2, -12.2 + sg(t, T.hug, T.hug + 0.6) * 0.15, 0); A.outer.rotation.y = Math.PI; const q = sg(t, T.hug, T.hug + 0.6); pose(A, { armR: 1.4 * q }); A.arms[0].p.rotation.x = -1.4 * q; } }
  // corações
  HEARTS.forEach((h, i) => { h.visible = t > T.hug + 0.4; if (!h.visible) return; const ph = ((t - T.hug) * 0.4 + i / 8) % 1; h.position.set(8.2 + Math.sin(ph * 7 + i) * 0.8, 3.8 + ph * 3, -12.5); h.scale.setScalar(0.5 + 0.3 * Math.sin(ph * Math.PI)); h.material.opacity = 1 - ph; });
  // confete no gol
  if (t > T.goal) for (let i = 0; i < 300; i++) { const ph = ((t - T.goal) * 0.25 + hash(i)) % 1; P(-18 + hash(i * 3) * 40, 14 - ph * 14, -16 + hash(i * 7) * 16, 0.18, ['#ff3b5c', '#ffd23f', '#2b6bd6', '#2ec27e', '#ffffff'][i % 5], t * 4 + i); }
  // ---- câmera ----
  if (t < T.fly + 1.2) { const up = sg(t, T.fly - 0.3, T.fly + 1.2); setCam(V3(RX + 5, 4 + up * 4, 12), V3(RX, 2 + up * 14, 0.4)); }
  else if (t < T.land + 0.6) { const q = pr(t, T.fly + 1.2, T.land + 0.6); setCam(V3(-8 + 14 - q * 4, 30 - q * 20, 26 - q * 8), V3(-8, 2 + (1 - q) * 6, 2)); }
  else if (t < T.cross + 0.4) { const fx = cl(b[0], -6, 12); setCam(V3(fx, 8.5, 21), V3(fx + 1, 0.5, 0), 52); }
  else if (t < T.goal - 0.1) { const q = pr(t, T.cross + 0.4, T.goal); setCam(V3(L(13.5, 14.2, q), L(1.8, 2.4, q), L(7.5, 6.8, q)), V3(L(14.4, 16, q), 2.0, 0), 50); }
  else if (t < T.up + 0.2) setCam(V3(26.5, 2.4, 3.5), V3(19, 1.3, 0), 55);
  else if (t < T.run) setCam(V3(14.4 + 1.5, 2.8, -4.8), V3(14.4, 2.3, 0), 55);
  else if (t < T.rail) { setCam(V3(ax + 6, 6, az + 10), V3(ax, 2, az - 4), 55); }
  else if (t < T.cut) setCam(V3(13.6, 3.8, -8.6), V3(8.2, 3.0, -12.6), 50);
  else if (t < T.back) { const q = pr(t, T.cut, T.back); setCam(V3(4.2 + q * 0.4, 5.0, -10.0), V3(4.2, 4.9, -15.8), 50); }
  else { const q = pr(t, T.back, T.end); setCam(V3(8.2 + Math.sin(q * 2) * 6, 3 + q * 7, -4 + q * 8), V3(8.2, 3, -12.6), 55); }
  // nomes só onde faz sentido
  [A, H, D, CLARISSE, PEDRO, DUDAO, ...FRIENDS].forEach(n => n.lb && (n.lb.visible = n.outer.visible));
  PART.count = np; PART.instanceMatrix.needsUpdate = true; PART.instanceColor.needsUpdate = true;
  renderer.render(scene, cam);
  const pj = v => { const q = v.clone().project(cam); return [(q.x + 1) / 2, (1 - q.y) / 2, q.z]; };
  DUDAO.outer.updateMatrixWorld(true); const dh = V3(); DUDAO.head.getWorldPosition(dh); FX.dudao = pj(dh);
  return gl;
};
window.getFX = () => FX;
window.READY3D = true;
