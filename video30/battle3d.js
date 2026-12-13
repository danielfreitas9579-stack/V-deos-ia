// Pixel Ninja especial — o ataque do infiltrado (tudo em 3D pixelado).
import * as THREE from './lib/three.module.js';
const RW = 540, RH = 960;
const gl = document.createElement('canvas'); gl.width = RW; gl.height = RH;
const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: false, preserveDrawingBuffer: true });
renderer.setSize(RW, RH, false); renderer.setPixelRatio(1);
const scene = new THREE.Scene();
const NIGHT = new THREE.Color('#0b1430'), DAWN = new THREE.Color('#f0a070');
scene.background = NIGHT.clone(); scene.fog = new THREE.Fog('#0b1430', 60, 280);
const hemi = new THREE.HemisphereLight('#6a7ac0', '#1a1a2a', 1.1); scene.add(hemi);
const moonL = new THREE.DirectionalLight('#a8b8ff', 1.3); moonL.position.set(-60, 120, -80); scene.add(moonL);
const cam = new THREE.PerspectiveCamera(60, RW / RH, 0.2, 1500);
const M = window.MORADORES, LOTS = PIX.lots, NV = M.length;
const mat = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
const glow = c => new THREE.MeshBasicMaterial({ color: c });
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), L = (a, b, p) => a + (b - a) * p;
const ease = p => p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
const sg = (t, a, b) => ease(cl((t - a) / (b - a), 0, 1));
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
// ---------- tempos (das falas) ----------
const TM = window.TIMING, Dd = TM.durs, Cc = Dd.map((_, i) => Dd.slice(0, i).reduce((a, b) => a + b, 0)), KEYS = TM.narr.map(n => n[1]);
const S = k => Cc[KEYS.indexOf(k)], E = k => S(k) + Dd[KEYS.indexOf(k)];
const A = (k, m) => S(k) + TM.lead[KEYS.indexOf(k)] + TM.marks[k][m];
// ---------- lugares ----------
const SCH = window.SCH, HSP = window.HSP;
const TOWN = (() => { let x = 0, z = 0; for (let i = 0; i < NV; i++) { x += LOTS[i][0]; z += LOTS[i][1]; } return [x / NV, z / NV]; })();
const TRAIN = [112, 338];          // campo de treino do Roger (onde a raposa nasce)
const FOX1 = [112, 356];           // onde a raposa para, já na beira da aldeia
const DUEL = [106, 392];           // praça entre a escola e a raposa
window.PLACES = { TOWN, TRAIN, FOX1, DUEL };
// ---------- chão ----------
const tc = document.createElement('canvas'); tc.width = WW; tc.height = WH; const tx = tc.getContext('2d');
tx.putImageData(PIX.terrain(0), 0, 0);
tx.fillStyle = '#9a8058'; for (let i = 0; i < NV; i++) tx.fillRect(LOTS[i][0] - 5, LOTS[i][1] - 4, 11, 10);
tx.fillStyle = '#8a7350'; tx.beginPath(); tx.ellipse(TRAIN[0], TRAIN[1] + 6, 26, 22, 0, 0, 7); tx.fill(); tx.beginPath(); tx.ellipse(DUEL[0], DUEL[1], 16, 12, 0, 0, 7); tx.fill();
const tex = new THREE.CanvasTexture(tc); tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter; tex.colorSpace = THREE.SRGBColorSpace;
const ground = new THREE.Mesh(new THREE.PlaneGeometry(WW, WH), new THREE.MeshLambertMaterial({ map: tex }));
ground.rotation.x = -Math.PI / 2; ground.position.set(WW / 2, 0, WH / 2); scene.add(ground);
const sea = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), mat('#14305a')); sea.rotation.x = -Math.PI / 2; sea.position.set(WW / 2, -0.2, WH / 2); scene.add(sea);
// lua vermelha
const moon = new THREE.Mesh(new THREE.SphereGeometry(30, 16, 12), new THREE.MeshBasicMaterial({ color: '#ff5a4a', fog: false })); moon.position.set(TOWN[0] - 60, 260, TOWN[1] - 520); scene.add(moon);
// estrelas
{ const g = new THREE.BufferGeometry(), p = []; for (let i = 0; i < 500; i++) { const a = hash(i) * Math.PI * 2, b = 0.15 + hash(i + 9) * 1.2; p.push(TOWN[0] + Math.cos(a) * 700 * Math.cos(b), 700 * Math.sin(b), TOWN[1] + Math.sin(a) * 700 * Math.cos(b)); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); window._stars = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 2, sizeAttenuation: false, fog: false })); scene.add(window._stars); }
// árvores (sem as que ficam nos lugares da história)
const clear = (x, y) => LOTS.slice(0, NV).some(([lx, ly]) => Math.abs(x - lx) < 8 && Math.abs(y - ly) < 8) || Math.hypot(x - SCH[0], y - SCH[1]) < 16 || Math.hypot(x - HSP[0], y - HSP[1]) < 16
  || Math.hypot(x - TRAIN[0], y - TRAIN[1]) < 34 || Math.hypot(x - FOX1[0], y - FOX1[1]) < 26 || Math.hypot(x - DUEL[0], y - DUEL[1]) < 18 || (Math.abs(y - 458.5) < 6 && x > 70 && x < 160);
const T = PIX.trees.filter(([x, y]) => !clear(x, y));
const box = new THREE.BoxGeometry(1, 1, 1), dummy = new THREE.Object3D();
const can = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial({ flatShading: true }), T.length), trk = new THREE.InstancedMesh(box, mat('#4b3020'), T.length);
const COLS = { 0: ['#1f4f24', '#2a6230'], 1: ['#1a4220', '#235528'], 3: ['#b05a80', '#d08aa8'], 4: ['#5f9a30', '#6fae3a'] }, col = new THREE.Color();
T.forEach(([x, y, k], i) => {
  const h = (x * 7 + y * 13) % 5 / 5, bam = k === 4, s = k === 3 ? 3.4 : bam ? 1.2 : 3.6 + h;
  dummy.position.set(x, bam ? 3.2 : 1.2, y); dummy.scale.set(bam ? 0.5 : 0.7, bam ? 6.4 : 2.4, bam ? 0.5 : 0.7); dummy.rotation.y = 0; dummy.updateMatrix(); trk.setMatrixAt(i, dummy.matrix);
  dummy.position.set(x, bam ? 6.8 : 2.4 + s / 2, y); dummy.scale.set(s, bam ? 1.2 : s * 0.85, s); dummy.rotation.y = h * 1.5; dummy.updateMatrix(); can.setMatrixAt(i, dummy.matrix);
  can.setColorAt(i, col.set(COLS[k] ? COLS[k][(x + y) % 2] : '#2a6230'));
});
scene.add(can, trk);
// ---------- etiquetas ----------
function label(text, bg = 'rgba(0,0,0,0.72)', fg = '#fff', w0 = 6) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 72; const x = c.getContext('2d');
  x.font = '40px Inter'; const w = Math.min(248, x.measureText(text).width + 34);
  x.fillStyle = bg; x.beginPath(); x.roundRect(128 - w / 2, 8, w, 56, 28); x.fill();
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 128, 38);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearFilter;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false, fog: false })); sp.scale.set(w0, w0 * 72 / 256, 1); return sp;
}
// ---------- casas ----------
const wall = mat('#e6dcc6'), wood = mat('#4a3020'), win = mat('#ffd98a'), dark = mat('#1e1e26');
const HOUSES = [];
function house(x, z, name, i) {
  const g = new THREE.Group(), hk = i === 0;
  const roofC = hk ? '#e0b020' : PIX.ROOFS[PIX.hashName(name) % PIX.ROOFS.length];
  const b = new THREE.Mesh(new THREE.BoxGeometry(7, 4, 5.5), wall); b.position.y = 2; g.add(b);
  [-3.5, 3.5].forEach(dx => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 4, 0.5), wood); p.position.set(dx, 2, 2.75); g.add(p); });
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.4, 0.2), wood); door.position.set(0, 1.2, 2.8); g.add(door);
  [-2.2, 2.2].forEach(dx => { const w = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1, 0.15), glow('#ffcf7a')); w.position.set(dx, 2.6, 2.8); g.add(w); });
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 3.2, 4), mat(roofC)); roof.rotation.y = Math.PI / 4; roof.scale.set(1.25, 1, 0.95); roof.position.y = 5.6; g.add(roof);
  const eave = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.4, 7), mat(roofC)); eave.position.y = 4.1; g.add(eave);
  const lb = label(name === '???' ? '???' : name, undefined, undefined, 4); lb.position.y = 8.6; g.add(lb);
  g.scale.setScalar(hk ? 1.25 : 1); g.position.set(x, 0, z); scene.add(g);
  // ruína (aparece quando a casa é destruída)
  const r = new THREE.Group(); const ch = mat('#2a2420'), bw = mat('#6a5a48');
  [[-2.5, 0.8, 1, 2.5, 1.6, 2], [1.8, 0.6, -1, 3, 1.2, 2.6], [0, 0.4, 1.8, 5, 0.8, 1.4], [-1, 1.4, -1.6, 1.2, 2.8, 1.2], [2.6, 1.6, 1.6, 0.6, 3.2, 0.6]].forEach(([a, b2, c, w, h, d], k) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), k % 2 ? ch : bw); m.position.set(a, b2, c); m.rotation.y = k * 0.7; r.add(m); });
  r.position.set(x, 0, z); r.visible = false; scene.add(r);
  HOUSES[i] = { g, r, x, z, td: Infinity };
}
for (let i = 0; i < NV; i++) house(LOTS[i][0], LOTS[i][1], M[i].n, i);
// casas que a raposa destrói, em ordem (as do norte, mais perto dela)
const DEST = [22, 20, 24, 21, 19, 25, 18, 12, 15];
// escola ninja
{ const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(18, 7, 12), wall); b.position.y = 3.5; g.add(b);
  const r = new THREE.Mesh(new THREE.ConeGeometry(14, 5, 4), mat('#a83022')); r.rotation.y = Math.PI / 4; r.scale.set(1, 1, 0.72); r.position.y = 9.5; g.add(r);
  const e = new THREE.Mesh(new THREE.BoxGeometry(21, 0.6, 15), mat('#8a2a20')); e.position.y = 7.1; g.add(e);
  const d = new THREE.Mesh(new THREE.BoxGeometry(3, 4, 0.3), wood); d.position.set(0, 2, 6.1); g.add(d);
  [-6, -3.5, 3.5, 6].forEach(dx => { const w = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 0.2), glow('#ffcf7a')); w.position.set(dx, 4, 6.1); g.add(w); });
  const lb = label('ESCOLA NINJA', 'rgba(192,57,43,0.95)'); lb.scale.multiplyScalar(1.5); lb.position.y = 14.5; g.add(lb);
  g.position.set(SCH[0], 0, SCH[1]); scene.add(g); }
// hospital
{ const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(16, 8, 11), mat('#efece4')); b.position.y = 4; g.add(b);
  const r = new THREE.Mesh(new THREE.BoxGeometry(17, 0.8, 12), mat('#cfc8b8')); r.position.y = 8.4; g.add(r);
  const c1 = new THREE.Mesh(new THREE.BoxGeometry(5, 1.4, 0.4), glow('#e33b3b')), c2 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 5, 0.4), glow('#e33b3b')); c1.position.set(0, 6, 5.6); c2.position.set(0, 6, 5.6); g.add(c1, c2);
  g.position.set(HSP[0], 0, HSP[1]); scene.add(g); }
// campo de treino: postes de madeira
const POSTS = [[-6, -4], [6, -5], [0, -9]].map(([dx, dz]) => { const p = new THREE.Mesh(new THREE.BoxGeometry(1.2, 4.5, 1.2), mat('#7a5030')); p.position.set(TRAIN[0] + dx, 2.25, TRAIN[1] + dz); scene.add(p); return p; });
// ---------- ninjas ----------
const skinM = mat('#e8b88a');
const maskT = (red) => { const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 16, 16); x.fillStyle = '#efece4'; x.fillRect(2, 1, 12, 14); x.fillRect(1, 3, 14, 10); x.fillStyle = '#111'; x.fillRect(4, 6, 3, 2); x.fillRect(9, 6, 3, 2); x.fillStyle = red; x.fillRect(7, 1, 2, 4); x.fillRect(3, 10, 3, 1); x.fillRect(10, 10, 3, 1); x.fillRect(5, 12, 6, 1); const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return t; };
function ninja(o) {
  const g = new THREE.Group(), body = mat(o.shirt), pants = mat(o.pants || '#22232a');
  const legs = [-1, 1].map(d => { const p = new THREE.Group(); p.position.set(d * 0.32, 1.5, 0); const l = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.5, 0.5), pants); l.position.y = -0.75; p.add(l); g.add(p); return p; });
  const torso = new THREE.Group(); torso.position.y = 1.5; g.add(torso);
  const t = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.5, 0.75), body); t.position.y = 0.75; torso.add(t);
  if (o.vest) { const v = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.0, 0.8), mat(o.vest)); v.position.y = 0.95; torso.add(v); }
  const head = new THREE.Group(); head.position.y = 1.95; torso.add(head);
  head.add(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), skinM));
  const eyeM = new THREE.MeshBasicMaterial({ color: o.eye || '#111' });
  const eyes = [-0.22, 0.22].map(dx => { const e = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.05), eyeM); e.position.set(dx, 0.05, 0.49); head.add(e); return e; });
  if (o.mask) { const mk = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.92), new THREE.MeshLambertMaterial({ map: maskT(o.mask), transparent: true })); mk.position.z = 0.5; head.add(mk); eyes.forEach(e => e.visible = false); }
  const hair = mat(o.hair || '#111');
  [[0, 0.55, -0.05, 1.05, 0.3, 1.05], [-0.3, 0.75, -0.1, 0.3, 0.35, 0.5], [0.3, 0.75, -0.1, 0.3, 0.35, 0.5], [0, 0.8, -0.2, 0.35, 0.4, 0.5], [0, 0.1, -0.5, 1.0, 0.9, 0.2]].forEach(([x, y, z, a, b, c]) => { const h = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), hair); h.position.set(x, y, z); head.add(h); });
  if (o.band) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.18, 1.0), mat(o.band)); b.position.y = 0.36; head.add(b); const p = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.05), mat('#b8bcc6')); p.position.set(0, 0.36, 0.51); head.add(p); }
  if (o.hood) { const hd = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 1.15), mat(o.hood)); hd.position.set(0, 0.12, -0.12); head.add(hd);
    const cloak = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.9, 1.0), mat(o.hood)); cloak.position.set(0, 0.0, -0.05); torso.add(cloak); }
  const arms = [-1, 1].map(d => { const p = new THREE.Group(); p.position.set(d * 0.85, 1.4, 0); const a = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.45, 0.38), o.hood ? mat(o.hood) : body); a.position.y = -0.65; p.add(a); const h = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.3, 0.36), skinM); h.position.y = -1.45; p.add(h); torso.add(p); return p; });
  if (o.cape) { const c = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.4, 0.15), mat(o.cape)); c.position.set(0, 0.4, -0.45); torso.add(c); }
  if (o.sword) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.8, 0.15), mat('#9aa0aa')); s.position.set(0.35, 1.1, -0.5); s.rotation.z = 0.6; torso.add(s); }
  let lb = null; if (o.name) { lb = label(o.name, o.lbg || 'rgba(0,0,0,0.75)', '#fff', 2.6); lb.position.y = 5.0; lb.visible = false; g.add(lb); }
  scene.add(g);
  return { g, torso, head, arms, legs, eyes, lb };
}
function pose(n, k = {}) { // k: run (fase), armsF (0..1 braços pra frente), armUp (braço direito pra cima), crouch, fall (0..1 deitado)
  const r = k.run || 0, sw = r ? Math.sin(r) * 0.9 : 0;
  n.legs[0].rotation.x = sw; n.legs[1].rotation.x = -sw;
  n.arms[0].rotation.x = -sw * 0.8 - (k.armsF || 0) * 1.5 - (k.armL || 0); n.arms[1].rotation.x = sw * 0.8 - (k.armsF || 0) * 1.5 - (k.armUp || 0) * 2.8 - (k.armR || 0);
  n.arms[0].rotation.z = -(k.spread || 0) * 0.8; n.arms[1].rotation.z = (k.spread || 0) * 0.8;
  n.torso.rotation.x = (k.lean || 0) + (r ? 0.25 : 0); n.torso.position.y = 1.5 - (k.crouch || 0) * 0.5 + (r ? Math.abs(Math.cos(r)) * 0.15 : 0);
  n.g.rotation.x = -(k.fall || 0) * Math.PI / 2; n.g.rotation.z = k.roll || 0;
}
const face = (n, x, z) => { n.g.rotation.y = Math.atan2(x - n.g.position.x, z - n.g.position.z); };
const WALLA = ninja({ shirt: '#1c1424', hood: '#1c1424', eye: '#ff2030', name: 'WALLA', lbg: 'rgba(160,20,30,0.9)' });
const KAZER = ninja({ shirt: '#1c1d24', vest: '#8a8f99', hair: '#0d0d12', mask: '#d01020', cape: '#5a0c14', sword: true, name: 'KAZER', lbg: 'rgba(30,40,80,0.9)' });
const ROGER = ninja({ shirt: '#e8741c', pants: '#1a1a22', hair: '#111', band: '#2a3a5a', name: 'ROGER', lbg: 'rgba(200,100,20,0.9)' });
const FLEE = [0, 1, 2, 3, 4, 5, 6, 7].map(i => ninja({ shirt: ['#2a3a7a', '#7a2a2a', '#2a6a3a', '#6a5a2a', '#3a3a3a', '#5a2a6a', '#2a5a6a', '#7a4a2a'][i], hair: ['#111', '#5a3a20', '#222', '#8a6a30'][i % 4], band: '#2a3a5a' }));
const ANBU = [0, 1, 2, 3].map(i => ninja({ shirt: '#2a2c33', vest: '#6d717a', hair: '#3a2a20', mask: '#7a2a8a' }));
const hideAll = () => [WALLA, KAZER, ROGER, ...FLEE, ...ANBU].forEach(n => { n.g.visible = false; if (n.lb) n.lb.visible = false; pose(n); n.g.rotation.set(0, 0, 0); n.g.scale.setScalar(1); });
// ---------- a raposa de nove caudas ----------
const OR = mat('#e8741c'), ORD = mat('#b9520f'), CRM = mat('#ffd9a0'), BLK = mat('#1a0e08');
const FOX = new THREE.Group(); scene.add(FOX);
const fbody = new THREE.Group(); fbody.position.y = 13; FOX.add(fbody);
{ const b = new THREE.Mesh(new THREE.BoxGeometry(10, 9, 18), OR); fbody.add(b); const ch = new THREE.Mesh(new THREE.BoxGeometry(8, 6, 4), CRM); ch.position.set(0, -1.5, 8.2); fbody.add(ch);
  [[-3, 4.6, -2], [3, 4.6, 3]].forEach(([x, y, z]) => { const s = new THREE.Mesh(new THREE.BoxGeometry(10.2, 1, 1.5), ORD); s.position.set(0, y - 2 + (x > 0 ? 0 : 0), z); fbody.add(s); }); }
const flegs = [[-3.6, 6.5], [3.6, 6.5], [-3.6, -6.5], [3.6, -6.5]].map(([x, z]) => { const p = new THREE.Group(); p.position.set(x, 13, z); const l = new THREE.Mesh(new THREE.BoxGeometry(3.2, 13, 3.2), OR); l.position.y = -6.5; p.add(l); const paw = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.6, 4.4), ORD); paw.position.set(0, -12.4, 0.6); p.add(paw); const st = new THREE.Mesh(new THREE.BoxGeometry(3.3, 1.2, 3.3), BLK); st.position.y = -9; p.add(st); FOX.add(p); return p; });
const fhead = new THREE.Group(); fhead.position.set(0, 21, 9); FOX.add(fhead);
const neck = new THREE.Mesh(new THREE.BoxGeometry(6, 7, 6), OR); neck.position.set(0, 17.5, 7.5); neck.rotation.x = 0.5; FOX.add(neck);
{ const h = new THREE.Mesh(new THREE.BoxGeometry(9, 8, 8), OR); fhead.add(h); const sn = new THREE.Mesh(new THREE.BoxGeometry(5, 3.4, 5), CRM); sn.position.set(0, -1.6, 5.8); fhead.add(sn);
  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 1), BLK); nose.position.set(0, -0.4, 8.4); fhead.add(nose);
  [-1, 1].forEach(d => { const e = new THREE.Mesh(new THREE.BoxGeometry(2.6, 6, 2.2), OR); e.position.set(d * 3.2, 6, -1); e.rotation.z = -d * 0.25; fhead.add(e); const ei = new THREE.Mesh(new THREE.BoxGeometry(1.4, 4, 0.4), BLK); ei.position.set(d * 3.2, 5.6, 0.2); ei.rotation.z = -d * 0.25; fhead.add(ei);
    const m = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.6, 0.2), BLK); m.position.set(d * 2.6, 2.4, 4.05); m.rotation.z = d * 0.35; fhead.add(m); }); }
const feyeM = new THREE.MeshBasicMaterial({ color: '#ff1020' });
const feyes = [-1, 1].map(d => { const e = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.2, 0.3), feyeM); e.position.set(d * 2.3, 1.2, 4.05); fhead.add(e); const p = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.2, 0.32), BLK); p.position.set(d * 2.3, 1.2, 4.08); fhead.add(p); return e; });
const jaw = new THREE.Group(); jaw.position.set(0, -3.2, 3.5); fhead.add(jaw);
{ const j = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.4, 5), CRM); j.position.set(0, 0, 2); jaw.add(j); const mo = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.3, 4.6), glow('#5a0a0a')); mo.position.set(0, 0.75, 2); jaw.add(mo);
  [-1.6, -0.5, 0.5, 1.6].forEach(x => { const t = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.8, 0.4), glow('#fff4e0')); t.position.set(x, 1.0, 4.2); jaw.add(t); }); }
const TAILS = [];
for (let k = 0; k < 9; k++) {
  const root = new THREE.Group(); root.position.set(0, 16, -9); FOX.add(root); const a = (k - 4) / 4; root.rotation.set(-0.9 + Math.abs(a) * 0.3, a * 1.1, 0);
  let par = root; const segs = [];
  for (let s = 0; s < 8; s++) { const sz = 3.2 - s * 0.22, g = new THREE.Group(); g.position.z = s ? -2.6 : 0; par.add(g); const m = new THREE.Mesh(new THREE.BoxGeometry(sz, sz, 3), s === 7 ? CRM : OR); m.position.z = -1.3; g.add(m); segs.push(g); par = g; }
  TAILS.push({ root, segs, a });
}
const foxLight = new THREE.PointLight('#ff7a20', 0, 90, 1.2); foxLight.position.set(0, 18, 0); FOX.add(foxLight);
const FOXGHOST = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#ff2030', transparent: true, opacity: 0.0, depthWrite: false })); scene.add(FOXGHOST);
function foxPose(t, k = {}) {
  const w = k.walk || 0, ph = t * 5;
  flegs.forEach((l, i) => l.rotation.x = w * Math.sin(ph + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.45);
  fbody.position.y = 13 + w * Math.abs(Math.sin(ph)) * 0.6; fbody.rotation.z = (k.stag || 0) * 0.15;
  fhead.rotation.x = -(k.roar || 0) * 0.55 + Math.sin(t * 1.3) * 0.04 + (k.down || 0) * 0.35; fhead.rotation.y = (k.look || 0) + Math.sin(t * 0.7) * 0.06;
  jaw.rotation.x = (k.roar || 0) * 0.75 + (k.jaw || 0) * 0.7;
  TAILS.forEach((tl, i) => { const amp = 0.18 + (k.swipe || 0) * 0.5; tl.root.rotation.y = tl.a * 1.1 + Math.sin(t * 1.7 + i) * 0.15 + (k.swipe || 0) * Math.sin(t * 6) * 0.9;
    tl.segs.forEach((s, j) => { if (j) { s.rotation.x = Math.sin(t * 2.2 + i * 0.7 + j * 0.6) * amp * 0.6 - 0.12; s.rotation.y = Math.cos(t * 1.8 + i + j * 0.5) * amp; } }); });
  FOX.rotation.x = (k.fall || 0) * 0.0;
}
// ---------- partículas e raios (caixas instanciadas, sem luz) ----------
const NP = 4000, PART = new THREE.InstancedMesh(box, new THREE.MeshBasicMaterial({ color: '#fff' }), NP); PART.frustumCulled = false; scene.add(PART);
PART.setColorAt(0, col.set('#fff'));
let np = 0; const pc = new THREE.Color();
function P(x, y, z, s, c, sy) { if (np >= NP) return; dummy.position.set(x, y, z); dummy.rotation.set(0, 0, 0); dummy.scale.set(s, sy || s, s); dummy.updateMatrix(); PART.setMatrixAt(np, dummy.matrix); PART.setColorAt(np, pc.set(c)); np++; }
const _q = new THREE.Vector3();
function SEG(a, b, th, c) { if (np >= NP) return; _q.subVectors(b, a); const len = _q.length(); if (len < 1e-4) return; dummy.position.copy(a).addScaledVector(_q, 0.5); dummy.lookAt(b); dummy.scale.set(th, th, len); dummy.updateMatrix(); PART.setMatrixAt(np, dummy.matrix); PART.setColorAt(np, pc.set(c)); np++; }
function bolt(a, b, n, jit, th, c, seed) { let p = a.clone(); for (let i = 1; i <= n; i++) { const q = a.clone().lerp(b, i / n); if (i < n) q.add(V3((hash(seed + i) - 0.5) * jit, (hash(seed + i + 50) - 0.5) * jit, (hash(seed + i + 99) - 0.5) * jit)); SEG(p, q, th, c); p = q; } }
const FIRE = ['#fff2a0', '#ffd23f', '#ff9a20', '#ff5a1a', '#d02a10'];
function burst(cx, cy, cz, age, n, sp, seed, cols = FIRE, life = 1.2, size = 1.4, grav = 6) { if (age < 0 || age > life) return; const p = age / life;
  for (let i = 0; i < n; i++) { const a = hash(seed + i) * 6.283, b = hash(seed + i * 3) * 1.4 - 0.2, v = sp * (0.4 + hash(seed + i * 7) * 0.8);
    P(cx + Math.cos(a) * Math.cos(b) * v * age, cy + Math.sin(b) * v * age - grav * age * age * 0.5, cz + Math.sin(a) * Math.cos(b) * v * age, size * (1 - p * 0.8), cols[Math.min(cols.length - 1, Math.floor(p * cols.length + hash(i) * 1.5))]); } }
function flames(x, z, t, n, seed, h = 6, w = 3) { for (let i = 0; i < n; i++) { const ph = (t * (0.9 + hash(seed + i) * 0.6) + hash(seed + i * 5)) % 1; P(x + (hash(seed + i * 2) - 0.5) * w * 2 * (1 - ph * 0.5), 0.5 + ph * h, z + (hash(seed + i * 3) - 0.5) * w * 2 * (1 - ph * 0.5), 1.3 * (1 - ph), FIRE[Math.min(4, Math.floor(ph * 5))]); } }
function smoke(x, y, z, t, n, seed, h = 10, c = ['#555', '#444', '#333']) { for (let i = 0; i < n; i++) { const ph = (t * 0.35 + hash(seed + i)) % 1; P(x + (hash(seed + i * 2) - 0.5) * 4 + ph * 3, y + ph * h, z + (hash(seed + i * 3) - 0.5) * 4, 1.2 + ph * 2.5, c[i % 3]); } }
function puffAt(x, y, z, age, seed) { if (age < 0 || age > 1) return; for (let i = 0; i < 40; i++) { const a = hash(seed + i) * 6.283, b = hash(seed + i * 3) * 3, r = (1 - Math.pow(1 - age, 3)) * (2 + hash(i) * 2.5); P(x + Math.cos(a) * r, y + b * (0.4 + age), z + Math.sin(a) * r, 1.6 * (1 - age * 0.7), ['#d8d8e0', '#b8b8c4', '#9a9aa8'][i % 3]); } }
// luzes de efeito
const fireL = [0, 1, 2, 3].map(() => { const l = new THREE.PointLight('#ff8a30', 0, 60, 1.3); scene.add(l); return l; });
const redL = new THREE.PointLight('#ff1020', 0, 30, 1.4); scene.add(redL);
const blueL = new THREE.PointLight('#7fc8ff', 0, 40, 1.3); scene.add(blueL);
// ---------- linha do tempo ----------
const T_GROW = S('s06'), T_ATK = S('s07');
const DTIME = DEST.map((i, k) => k < 6 ? T_ATK + 1.2 + k * 1.3 : S('s08') + 0.8 + (k - 6) * 1.8);
DEST.forEach((i, k) => HOUSES[i].td = DTIME[k]);
function foxPos(t) { // posição da raposa no mundo
  if (t < S('s07')) return [TRAIN[0], TRAIN[1]];
  const p = sg(t, S('s07'), S('s07') + 7); return [L(TRAIN[0], FOX1[0], p), L(TRAIN[1], FOX1[1], p)];
}
function foxScale(t) { if (t < A('s05', 'ex')) return 0; if (t < S('s06')) return 0.06 * sg(t, A('s05', 'ex'), S('s06')); return L(0.06, 1, Math.pow(sg(t, S('s06'), S('s06') + 3.2), 1.2)); }
function setCam(p, tg, fov = 60) { cam.position.copy(p); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(tg); }
let SHAKE = 0;
window.render3D = function (t) {
  np = 0; SHAKE = 0; hideAll();
  const key = KEYS[Math.max(0, Cc.findIndex((c, i) => t >= c && t < c + Dd[i]))] || KEYS[KEYS.length - 1], lt = t - S(key), dur = Dd[KEYS.indexOf(key)];
  // amanhecer depois da luta
  const dawn = sg(t, S('s19'), S('s19') + 4); scene.background.copy(NIGHT).lerp(DAWN, dawn * 0.75); scene.fog.color.copy(scene.background);
  hemi.intensity = 1.1 + dawn * 0.8; moonL.color.set(dawn > 0.5 ? '#ffd0a0' : '#a8b8ff'); moonL.intensity = 1.3 + dawn; moon.material.color.set('#ff5a4a').lerp(new THREE.Color('#ffe8b0'), dawn); moon.position.y = 260 - dawn * 200;
  window._stars.visible = dawn < 0.5;
  // raposa
  const fs = foxScale(t), [fx, fz] = foxPos(t); FOX.visible = fs > 0.001; FOX.scale.setScalar(Math.max(0.001, fs)); FOX.position.set(fx, 0, fz); FOX.rotation.set(0, 0, 0);
  const walking = t > S('s07') && t < S('s07') + 7, swipe = (t > S('s07') + 1 && t < S('s08') + 6) ? 0.6 + 0.4 * Math.sin(t * 2) : 0;
  const roar = Math.max(sg(t, S('s06') + 2.5, S('s06') + 3.2) * (1 - sg(t, S('s06') + 5, S('s06') + 5.6)), sg(t, S('s07') + 0.5, S('s07') + 0.9) * (1 - sg(t, S('s07') + 2.2, S('s07') + 2.7)), sg(t, S('s13') + 0.9, S('s13') + 1.3) * (1 - sg(t, S('s13') + 2.4, S('s13') + 2.9)));
  const rel = sg(t, A('s15', 'cl') - 0.3, A('s15', 'cl') + 0.6) * (1 - sg(t, S('s17'), S('s17') + 1));
  let look = 0; if (t > S('s09')) look = Math.atan2(DUEL[0] - fx, DUEL[1] - fz) * 0.6;
  foxPose(t, { walk: walking ? 1 : 0, swipe, roar, look, jaw: rel * 0.3 });
  feyeM.color.set(t > S('s19') ? '#ffd23f' : '#ff1020');
  foxLight.intensity = fs > 0.3 ? 30 : 0;
  // sumiço da raposa no fim (Walla foge com ela)
  if (t > S('wv2')) { const p = sg(t, S('wv2') + 0.4, S('wv2') + 1.6); FOX.scale.setScalar(Math.max(0.001, fs * (1 - p))); if (p >= 1) FOX.visible = false; if (p > 0 && p < 1) puffAt(fx, 14, fz, p, 444); }
  // casas destruídas, fogo e explosões
  let fl = 0;
  DEST.forEach((i, k) => { const h = HOUSES[i], td = h.td; const gone = t > td; h.g.visible = !gone; h.r.visible = gone;
    if (gone) { burst(h.x, 3, h.z, t - td, 70, 14, 100 + k * 31, FIRE, 1.3, 1.6, 8); burst(h.x, 3, h.z, t - td, 24, 11, 900 + k * 17, ['#e6dcc6', '#6a5a48', '#2a2420'], 1.6, 0.9, 18);
      if (t - td < 0.25) SHAKE = Math.max(SHAKE, 1 - (t - td) / 0.25);
      if (dawn < 1) flames(h.x, h.z, t, Math.round(26 * (1 - dawn * 0.7)), 300 + k * 13); smoke(h.x, 5, h.z, t, 10, 700 + k * 9, 14);
      if (fl < 4 && dawn < 0.8) { fireL[fl].position.set(h.x, 5, h.z); fireL[fl].intensity = 18 + Math.sin(t * 17 + k) * 4; fl++; } } });
  for (; fl < 4; fl++) fireL[fl].intensity = 0;
  redL.intensity = 0; blueL.intensity = 0;
  const cx = (a, b, p) => a.clone().lerp(b, p);
  // ================= cenas =================
  if (key === 's00') { // do céu, aldeia à noite com lua vermelha
    const p = sg(lt, 0, dur); setCam(V3(TOWN[0] + 40 - p * 30, L(260, 38, p), TOWN[1] + L(240, 70, p)), V3(TOWN[0], 0, TOWN[1] - 30 - p * 20));
  }
  if (key === 's01') { // Walla andando pela rua, encapuzado
    const n = WALLA; n.g.visible = true; const p = lt / dur, x = L(82, 128, p), z = 458.5; n.g.position.set(x, 0, z); n.g.rotation.y = Math.PI / 2; pose(n, { run: lt * 5 });
    const w = A('s01', 'w') - S('s01'); const sw = sg(lt, w - 0.6, w + 0.6);
    const back = V3(x - 7, 3.6, z + 2.5), front = V3(x + 4.5, 2.8, z + 1.2); setCam(cx(back, front, sw), V3(x + 1 - sw, 2.6 + sw * 1, z));
    if (sw > 0.5) { n.lb.visible = true; } n.eyes.forEach(e => e.scale.setScalar(1 + sw));
  }
  if (key === 's02') { // close no rosto: olhos ficam vermelhos
    const n = WALLA; n.g.visible = true; n.g.position.set(110, 0, 458.5); n.g.rotation.y = Math.PI / 2 - 0.3; pose(n);
    const sh = A('s02', 'sh') - S('s02'), p = sg(lt, 0, sh + 0.6);
    setCam(V3(110 + L(6, 1.9, p), 3.75, 458.5 + L(2.5, 0.6, p)), V3(110, 3.55, 458.5 + 0.1), L(60, 40, p));
    const on = sg(lt, sh - 0.2, sh + 0.3); n.eyes.forEach(e => e.scale.set(1 + on * 0.6, 1 + on * 0.8, 1)); redL.position.set(112, 4, 459); redL.intensity = on * 20;
  }
  if (key === 's03') { // Walla no telhado, raposa fantasma no céu
    const h = HOUSES[20]; const n = WALLA; n.g.visible = true; n.lb.visible = true; n.g.position.set(h.x, 6.7, h.z); face(n, h.x, h.z + 10); pose(n, { spread: 0.4 });
    const a = lt * 0.25; setCam(V3(h.x + Math.sin(a) * 12, 3, h.z + Math.cos(a) * 12 + 4), V3(h.x, 10, h.z - 6));
    redL.position.set(h.x, 9, h.z + 1); redL.intensity = 25;
    const fxm = A('s03', 'fx') - S('s03'), gp = sg(lt, fxm - 0.4, fxm + 1.2);
    if (gp > 0) { FOX.visible = true; FOX.scale.setScalar(1.5); FOX.position.set(h.x, 10, h.z - 70); foxPose(t, { roar: gp }); feyeM.color.set('#ff1020'); }
  }
  if (key === 's04' || key === 's05') { // Roger treinando; Walla aparece; genjutsu; extração
    const r = ROGER, w = WALLA; r.g.visible = true; w.g.visible = true; r.lb.visible = key === 's04';
    const gj = A('s04', 'gj'), app = gj - 1.4, ex = A('s05', 'ex');
    r.g.position.set(TRAIN[0], 0, TRAIN[1]); r.g.rotation.y = Math.PI; pose(r, t < gj ? { armR: Math.max(0, Math.sin(t * 8)) * 1.4, armL: Math.max(0, -Math.sin(t * 8)) * 1.4, crouch: 0.3 } : { spread: 0.2 });
    POSTS[0].rotation.z = 0;
    if (t < gj) for (let i = 0; i < 18; i++) { const ph = (t * 1.2 + hash(i)) % 1; P(TRAIN[0] + (hash(i * 3) - 0.5) * 2.4, 0.5 + ph * 4.5, TRAIN[1] + (hash(i * 5) - 0.5) * 2.4, 0.35 * (1 - ph), '#ffa030'); }
    if (t > app) { w.g.position.set(TRAIN[0] + 2, 0, TRAIN[1] + 4.5); face(w, TRAIN[0], TRAIN[1]); w.lb.visible = true; puffAt(TRAIN[0] + 2, 1, TRAIN[1] + 4.5, (t - app) / 0.9, 77); pose(w, { armR: t > gj ? 1.4 : 0 }); } else w.g.visible = false;
    if (t > gj) { redL.position.set(TRAIN[0], 4, TRAIN[1] + 2); redL.intensity = 30;
      const lift = sg(t, gj + 0.5, ex), st = t - gj; r.g.position.y = lift * 4; r.g.rotation.x = lift * 0.3;
      for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283 * 3 + st * 3, rr = 2.5 + i / 60 * 2; P(TRAIN[0] + Math.cos(a) * rr, 0.3 + r.g.position.y + (i % 20) * 0.12, TRAIN[1] + Math.sin(a) * rr, 0.35, i % 2 ? '#ff1020' : '#600010'); }
      if (t > ex - 1) { const k = t - (ex - 1); for (let i = 0; i < 160; i++) { const ph = (k * 0.8 + hash(i)) % 1, a = ph * 9 + i; P(TRAIN[0] + Math.cos(a) * (1.5 + ph * 2) * (1 - ph * 0.6), 5 + r.g.position.y * 0.5 + ph * 16, TRAIN[1] + Math.sin(a) * (1.5 + ph * 2) * (1 - ph * 0.6), 0.5 + ph * 0.6, FIRE[1 + (i % 3)]); }
        const ball = sg(t, ex - 0.5, ex + 1.2); for (let i = 0; i < 80 * ball; i++) { const a = hash(i) * 6.283, b = hash(i + 7) * 3.14, rr = 2 + ball * 2.5 * hash(i + 3); P(TRAIN[0] + Math.cos(a) * Math.sin(b) * rr, 22 + Math.cos(b) * rr, TRAIN[1] + Math.sin(a) * Math.sin(b) * rr, 0.8, FIRE[i % 4]); }
        SHAKE = Math.max(SHAKE, 0.3 * sg(t, ex - 0.5, ex)); }
      if (t > gj && t < gj + 0.3) SHAKE = 0.6; }
    if (key === 's04') { const p = sg(lt, 0, dur); setCam(V3(TRAIN[0] - 9 + p * 2, 3.2, TRAIN[1] + 7 + p * 2), V3(TRAIN[0] + 0.8, 2.6, TRAIN[1] + 1.5)); }
    else { const p = sg(lt, 0, dur); setCam(V3(TRAIN[0] - 12 - p * 6, 2.5, TRAIN[1] + 12 + p * 6), V3(TRAIN[0], 6 + p * 12, TRAIN[1])); }
  }
  if (key === 's06') { // a raposa cresce e ruge
    const p = sg(lt, 0, dur); setCam(V3(TRAIN[0] - 30 - p * 22, 4 + p * 4, TRAIN[1] + 46 + p * 22), V3(TRAIN[0], 10 + p * 12, TRAIN[1]));
    const r = ROGER; r.g.visible = true; r.g.position.set(TRAIN[0] - 4, 0.3, TRAIN[1] + 8); pose(r, { fall: 1 });
    if (roar > 0.5) SHAKE = Math.max(SHAKE, 0.8);
    if (lt < 1.5) burst(TRAIN[0], 12, TRAIN[1], lt, 80, 12, 31, FIRE, 1.5, 1.2, 2);
  }
  if (key === 's07') { // ataque à aldeia
    const W2 = WALLA; W2.g.visible = true; W2.g.scale.setScalar(1); const hp = new THREE.Vector3(0, 27, 6).multiplyScalar(fs).add(V3(fx, 0, fz)); W2.g.position.copy(hp); W2.g.rotation.y = 0;
    const p = sg(lt, 0, dur);
    if (lt < 3.5) setCam(V3(TOWN[0] + 50, 26, TOWN[1] - 10), V3(fx, 16, fz + 10));
    else setCam(V3(TOWN[0] - 30 + p * 10, 4, 402), V3(fx, 14, fz));
    if (roar > 0.5) SHAKE = Math.max(SHAKE, 0.7);
  }
  if (key === 's08') { // aldeões fugindo
    FLEE.forEach((n, i) => { n.g.visible = true; const ph = lt * (5 + i * 0.3); const x0 = 84 + i * 8, z0 = 444 + (i % 2) * 15; n.g.position.set(x0 + Math.sin(i) * 2, 0, z0 + lt * 3.2); n.g.rotation.y = 0; pose(n, { run: ph, armsF: 0 }); });
    const p = sg(lt, 0, dur); setCam(V3(TOWN[0] - 4 + p * 8, 3.5, 482 - p * 2), V3(TOWN[0], 6 + p * 10, 430 - p * 30));
  }
  // duelo: Walla desce da raposa na praça; Kazer chega
  const inDuel = ['s09', 'wv1', 'k1', 's12', 's13', 's14', 'kc', 's15', 's16', 's17', 'wv2'].includes(key);
  if (inDuel) {
    const w = WALLA, k = KAZER; w.g.visible = true; k.g.visible = true; w.lb.visible = true; k.lb.visible = key !== 's17' && key !== 'wv2';
    const WP = V3(DUEL[0], 0, DUEL[1] - 7), KP = V3(DUEL[0], 0, DUEL[1] + 7);
    w.g.position.copy(WP); k.g.position.copy(KP); face(w, KP.x, KP.z); face(k, WP.x, WP.z); pose(w); pose(k, { crouch: 0.3 });
    const kz2 = A('s09', 'kz2');
    if (key === 's09') { k.g.visible = t > kz2 - 0.3; puffAt(KP.x, 1, KP.z, (t - kz2 + 0.3) / 0.9, 91);
      const p = sg(lt, 0, kz2 - S('s09') - 0.3); setCam(cx(V3(DUEL[0] + 14, 6, DUEL[1] + 18), V3(DUEL[0] + 3, 2.8, DUEL[1] + 14), p), cx(V3(fx, 18, fz), V3(KP.x, 2.4, KP.z), sg(lt, kz2 - S('s09') - 1, kz2 - S('s09'))));
      ANBU.forEach((n, i) => { n.g.visible = t > kz2; n.g.position.set(KP.x + (i - 1.5) * 3.2, 0, KP.z + 4 + (i % 2) * 2); face(n, WP.x, WP.z); pose(n, { crouch: 0.4 }); }); }
    if (key === 'wv1') { const e = TM.env.wv1[Math.min(TM.env.wv1.length - 1, Math.floor(lt * 30))] || 0; w.head.rotation.x = -0.1 + e * 0.15; pose(w, { armR: 0.5 });
      setCam(V3(WP.x + 2.4, 3.6, WP.z + 4.2), V3(WP.x, 3.4, WP.z)); redL.position.set(WP.x, 4, WP.z + 1); redL.intensity = 14; }
    if (key === 'k1') { const e = TM.env.k1[Math.min(TM.env.k1.length - 1, Math.floor(lt * 30))] || 0; k.head.rotation.x = -0.05 + e * 0.12; pose(k, { armR: 0.2 });
      setCam(V3(KP.x - 2.6, 3.6, KP.z - 4.2), V3(KP.x, 3.4, KP.z)); }
    if (key === 's12') { // troca de golpes: os dois correm e se cruzam
      const ku = A('s12', 'ku') - S('s12'), swm = A('s12', 'sw') - S('s12');
      const c1 = Math.sin(lt * 2.4); const mid = V3(DUEL[0], 0, DUEL[1]);
      w.g.position.copy(cx(WP, mid.clone().add(V3(0, 0, -1.2)), 0.5 + 0.5 * c1)); k.g.position.copy(cx(KP, mid.clone().add(V3(0, 0, 1.2)), 0.5 + 0.5 * c1));
      const jump = Math.max(0, Math.sin(lt * 2.4 * 2)) * 2.2; w.g.position.y = jump; k.g.position.y = jump;
      pose(w, { run: lt * 9, armR: 1.2 + Math.sin(lt * 14) * 0.6 }); pose(k, { run: lt * 9, armR: 1.3 + Math.cos(lt * 14) * 0.6 });
      if (c1 > 0.85) { const hp = w.g.position.clone().lerp(k.g.position, 0.5).add(V3(0, 3, 0)); for (let i = 0; i < 16; i++) P(hp.x + (hash(i + Math.floor(lt * 10)) - 0.5) * 2, hp.y + (hash(i * 2) - 0.5) * 2, hp.z + (hash(i * 3) - 0.5), 0.25, i % 2 ? '#fff' : '#ffd23f'); SHAKE = Math.max(SHAKE, 0.25); }
      if (lt > swm) { const a = (lt - swm) * 7; const hp = k.g.position.clone().add(V3(0, 3, 0)); for (let i = 0; i < 14; i++) { const b = a + i * 0.12; P(hp.x + Math.sin(b) * 2.2, hp.y + Math.cos(b) * 1.4, hp.z - 0.8, 0.3, '#e8f4ff'); } }
      const p = lt / dur; setCam(V3(DUEL[0] + 12 * Math.cos(p * 2 + 0.3), 4 + Math.sin(p * 3), DUEL[1] + 12 * Math.sin(p * 2 + 0.3)), V3(DUEL[0], 2.5, DUEL[1]));
      ANBU.forEach((n, i) => { n.g.visible = true; n.g.position.set(KP.x + (i - 1.5) * 3.2 + 6, 0, KP.z + 6 + (i % 2) * 2); face(n, DUEL[0], DUEL[1]); pose(n, { crouch: 0.4 }); });
    }
    if (key === 's13') { // a raposa ataca o Kazer; ele desvia (pulos)
      const dv = A('s13', 'dv') - S('s13');
      const hops = [[0.4, -6], [2.4, 7], [4.2, -3]]; let kx = KP.x, ky = 0, kz = KP.z;
      hops.forEach(([h0, dx], i) => { const q = cl((lt - h0) / 0.8, 0, 1); kx += dx * ease(q); ky += Math.sin(q * Math.PI) * 6; });
      k.g.position.set(kx, ky, kz); pose(k, ky > 0.3 ? { crouch: 0.6, armsF: 0.3 } : { crouch: 0.3 });
      // as caudas/patas batem onde ele estava
      hops.forEach(([h0, dx], i) => { const hx = KP.x + hops.slice(0, i).reduce((a, b) => a + b[1], 0); burst(hx, 0.5, kz, lt - h0 - 0.35, 60, 12, 600 + i * 40, ['#fff2a0', '#c8a878', '#8a7350', '#5a4a38'], 1.1, 1.3, 14); if (lt - h0 - 0.35 > 0 && lt - h0 - 0.35 < 0.25) SHAKE = 0.9; });
      const tl = TAILS[4]; const p = lt / dur;
      setCam(V3(DUEL[0] - 20, 9, DUEL[1] + 22), V3(DUEL[0] - 2, 7, DUEL[1] - 2), 64);
      w.g.position.set(WP.x - 6, 0, WP.z - 4); pose(w, { spread: 0.6 });
    }
    if (key === 's14' || key === 'kc' || key === 's15') { // Chidori
      const t0 = S('s14') + 0.6, ch = sg(t, t0, S('kc') + 0.6), cl2 = A('s15', 'cl');
      let run = 0; if (key === 's15') run = sg(t, S('s15') + 0.2, cl2);
      k.g.position.copy(cx(KP, V3(DUEL[0], 0, DUEL[1] + 1.2), run)); w.g.position.copy(cx(WP, V3(DUEL[0], 0, DUEL[1] - 1.2), run * 0.7));
      pose(k, run > 0 && run < 1 ? { run: t * 12, armR: 0.2, lean: 0.4, crouch: 0.5 } : { armR: 0.9, crouch: 0.5, lean: 0.2 });
      pose(w, run > 0 ? { run: t * 10, armR: 1.4, lean: 0.3 } : { spread: 0.3, armR: 0.6 });
      // a mão do Kazer
      k.g.updateMatrixWorld(true); const hand = V3(0, -1.45, 0); k.arms[1].children[1].getWorldPosition(hand);
      const R = 0.25 + ch * 0.55; // Chidori pequeno
      if (ch > 0) { for (let i = 0; i < 10; i++) { const fr = Math.floor(t * 20); const d = V3(hash(fr + i) - 0.5, hash(fr + i * 3) - 0.5, hash(fr + i * 7) - 0.5).normalize().multiplyScalar(R * (1.6 + hash(fr * 2 + i) * 1.6)); bolt(hand, hand.clone().add(d), 3, R * 0.8, 0.07, i % 3 ? '#9fd8ff' : '#ffffff', fr * 13 + i); }
        for (let i = 0; i < 26; i++) { const a = hash(i) * 6.283, b = hash(i + 3) * 3.14; P(hand.x + Math.cos(a) * Math.sin(b) * R, hand.y + Math.cos(b) * R, hand.z + Math.sin(a) * Math.sin(b) * R, 0.22, i % 2 ? '#e8f8ff' : '#5ab8ff'); }
        P(hand.x, hand.y, hand.z, R * 1.1, '#ffffff'); blueL.position.copy(hand); blueL.intensity = 20 + Math.sin(t * 40) * 6;
        if (run > 0 && run < 1) for (let i = 0; i < 20; i++) P(hand.x + (hash(i) - 0.5) * 0.6, 0.4, hand.z + i * 0.5, 0.18, '#9fd8ff'); }
      // Walla: esfera de chakra vermelho-escura (bem maior)
      w.g.updateMatrixWorld(true); const wh = V3(); w.arms[1].children[1].getWorldPosition(wh);
      if (key === 's15') { const wr = 0.6 + sg(t, S('s15'), cl2) * 1.3; for (let i = 0; i < 50; i++) { const a = hash(i) * 6.283 + t * 3, b = hash(i + 3) * 3.14; P(wh.x + Math.cos(a) * Math.sin(b) * wr, wh.y + Math.cos(b) * wr, wh.z + Math.sin(a) * Math.sin(b) * wr, 0.35, i % 3 ? '#a01020' : '#ff4040'); } P(wh.x, wh.y, wh.z, wr * 0.9, '#2a0008'); redL.position.copy(wh); redL.intensity = 22; }
      if (key === 's15' && t > cl2) { const age = t - cl2; burst(DUEL[0], 3, DUEL[1], age, 160, 8, 1234, ['#ffffff', '#9fd8ff', '#ff4040', '#a01020', '#555'], 1.6, 0.9, 3); if (age < 0.6) SHAKE = 1;
        k.g.position.copy(cx(V3(DUEL[0], 0, DUEL[1] + 1.2), V3(DUEL[0], 0, DUEL[1] + 13), sg(age, 0, 0.8))); k.g.position.y = Math.sin(cl(age / 0.8, 0, 1) * Math.PI) * 3; pose(k, { fall: sg(age, 0.2, 0.9), roll: 0.3 }); pose(w, { armR: 0.4 }); }
      if (key === 's14') { const p = sg(lt, 0, dur); setCam(V3(KP.x + 4.2 - p, 3.0, KP.z - 4.5 + p), V3(KP.x, 2.4, KP.z), L(55, 48, p)); }
      if (key === 'kc') { const p = sg(lt, 0, dur); setCam(V3(KP.x + 3.4 - p * 0.8, 2.8, KP.z - 3.0 + p * 0.6), V3(KP.x + 0.3, 2.3, KP.z), 50); }
      if (key === 's15') { if (t < cl2) setCam(V3(DUEL[0] + 13, 3.5, DUEL[1] + 2), V3(DUEL[0], 2.6, DUEL[1])); else setCam(V3(DUEL[0] + 16, 6, DUEL[1] + 8), V3(DUEL[0], 2, DUEL[1] + 4)); }
    }
    if (key === 's16' || key === 's17' || key === 'wv2') { // Kazer no chão; Walla de pé
      k.g.position.set(DUEL[0], 0.35, DUEL[1] + 13); pose(k, { fall: 1, roll: 0.3 }); w.g.position.set(DUEL[0], 0, DUEL[1] - 1.2); face(w, k.g.position.x, k.g.position.z); pose(w);
      if (key !== 'wv2') smoke(DUEL[0] - 6, 0, DUEL[1] - 4, t, 8, 55, 8, ['#666', '#555', '#444']);
      if (key === 's16') { // replay: o Chidori pequeno contra a esfera gigante
        const p = sg(lt, 0, dur); setCam(V3(DUEL[0] + 8, 2 + p, DUEL[1] + 18), V3(DUEL[0], 1.5, DUEL[1] + 11));
        if (t > A('s16', 'pq')) { k.g.updateMatrixWorld(true); const hand = V3(); k.arms[1].children[1].getWorldPosition(hand); const fr = Math.floor(t * 20); for (let i = 0; i < 4; i++) bolt(hand, hand.clone().add(V3(hash(fr + i) - 0.5, hash(fr * 3 + i), hash(fr * 7 + i) - 0.5).multiplyScalar(0.7)), 2, 0.2, 0.05, '#9fd8ff', fr + i); P(hand.x, hand.y, hand.z, 0.12 * (1 + Math.sin(t * 30)), '#ffffff'); blueL.position.copy(hand); blueL.intensity = 6; }
      }
      if (key === 's17') { const p = sg(lt, 0, dur); setCam(V3(DUEL[0] - 3, 1.2, DUEL[1] + 17), V3(DUEL[0], 3 + p, DUEL[1] + 2), 55);
        ANBU.forEach((n, i) => { n.g.visible = true; const ag = sg(t, S('s17') + 0.5 + i * 0.2, S('s17') + 1.5 + i * 0.2); n.g.position.set(DUEL[0] + (i - 1.5) * 3 + 10 * (1 - ag), 0, DUEL[1] + 16 + (i % 2) * 2); face(n, DUEL[0], DUEL[1] + 13); pose(n, ag < 1 ? { run: t * 10 } : { crouch: 0.6 }); }); }
      if (key === 'wv2') { const e = TM.env.wv2[Math.min(TM.env.wv2.length - 1, Math.floor(lt * 30))] || 0; w.head.rotation.x = -0.1 + e * 0.15;
        const gone = S('wv2') + 2.4; if (t > gone - 0.2) { puffAt(w.g.position.x, 0.5, w.g.position.z, (t - gone + 0.2) / 1, 512); if (t > gone) w.g.visible = false; }
        setCam(V3(DUEL[0] + 4.5, 3.6, DUEL[1] + 5.5), V3(DUEL[0], 2.8, DUEL[1] - 1.2)); redL.position.set(DUEL[0], 4, DUEL[1]); redL.intensity = t < gone ? 14 : 0; }
    }
  }
  if (['s19', 's20', 's21', 's22'].includes(key)) { // amanhecer: aldeia sobreviveu; Kazer de pé de novo, olhando a mão
    const k = KAZER; k.g.visible = true; k.g.position.set(DUEL[0], 0, DUEL[1] + 6); k.g.rotation.y = Math.PI; pose(k, { armR: 0.9 });
    k.g.updateMatrixWorld(true); const hand = V3(); k.arms[1].children[1].getWorldPosition(hand);
    const lvl = key === 's19' ? 0.3 : key === 's20' ? 0.3 + 0.7 * sg(t, A('s20', 'seg'), A('s20', 'com2') + 0.8) : 1; const R = 0.2 + lvl * 0.55, fr = Math.floor(t * 20);
    for (let i = 0; i < 5 + lvl * 7; i++) { const d = V3(hash(fr + i) - 0.5, hash(fr + i * 3) - 0.5, hash(fr + i * 7) - 0.5).normalize().multiplyScalar(R * (1.6 + hash(fr * 2 + i) * 1.6)); bolt(hand, hand.clone().add(d), 3, R * 0.8, 0.06 + lvl * 0.05, i % 3 ? '#9fd8ff' : '#ffffff', fr * 13 + i); }
    P(hand.x, hand.y, hand.z, R * 0.5, '#ffffff'); blueL.position.copy(hand); blueL.intensity = 10 + lvl * 30;
    const a = (t - S('s19')) * 0.12; if (key === 's19') setCam(V3(TOWN[0] + Math.sin(a) * 60, 34, TOWN[1] + Math.cos(a) * 60 - 20), V3(TOWN[0], 0, TOWN[1] - 30));
    else setCam(V3(DUEL[0] - 4 + Math.sin(t * 0.3) * 0.8, 3.2, DUEL[1] - 2.5), V3(DUEL[0], 2.4, DUEL[1] + 6), 55);
  }
  if (['s01', 's02', 'wv1', 'k1', 's14', 'kc', 'wv2', 's19', 's20', 's21', 's22'].includes(key) || (key === 's04' && false)) [WALLA, KAZER, ROGER].forEach(n => n.lb && (n.lb.visible = false));
  PART.count = np; PART.instanceMatrix.needsUpdate = true; if (PART.instanceColor) PART.instanceColor.needsUpdate = true;
  renderer.render(scene, cam); window.SHAKE = SHAKE; return gl;
};
window.READY3D = true;
