// Pixel Ninja — aldeia em 3D (pixelada), construída a partir do mesmo mapa do 2D.
import * as THREE from './lib/three.module.js';
const RW = 360, RH = 640;
const gl = document.createElement('canvas'); gl.width = RW; gl.height = RH;
const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: false, preserveDrawingBuffer: true });
renderer.setSize(RW, RH, false); renderer.setPixelRatio(1);
const scene = new THREE.Scene();
const SKY = new THREE.Color('#8fcaf5'); scene.background = SKY; scene.fog = new THREE.Fog('#bfe0f7', 70, 300);
scene.add(new THREE.HemisphereLight('#dff1ff', '#5d7a3a', 1.6));
const sun = new THREE.DirectionalLight('#ffe2b8', 2.2); sun.position.set(-80, 120, 60); scene.add(sun);
const cam = new THREE.PerspectiveCamera(62, RW / RH, 0.3, 1200);
const M = window.MORADORES, LOTS = PIX.lots, NV = 20;   // só as casas que já existiam antes deste episódio
const mat = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
// chão = o próprio mapa em pixel art
const tc = document.createElement('canvas'); tc.width = WW; tc.height = WH; const tx = tc.getContext('2d');
tx.putImageData(PIX.terrain(0), 0, 0);
// terra batida embaixo das casas + trilhas
tx.fillStyle = '#b89a6a'; for (let i = 0; i < NV; i++) tx.fillRect(LOTS[i][0] - 5, LOTS[i][1] - 4, 11, 10);
const tex = new THREE.CanvasTexture(tc); tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter; tex.colorSpace = THREE.SRGBColorSpace;
const ground = new THREE.Mesh(new THREE.PlaneGeometry(WW, WH), new THREE.MeshLambertMaterial({ map: tex }));
ground.rotation.x = -Math.PI / 2; ground.position.set(WW / 2, 0, WH / 2); scene.add(ground);
const sea = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), mat('#1a4278')); sea.rotation.x = -Math.PI / 2; sea.position.set(WW / 2, -0.2, WH / 2); scene.add(sea);
// rua entre duas fileiras de casas
const rows = {}; LOTS.slice(0, NV).forEach(([x, y]) => (rows[y] = rows[y] || []).push(x));
const ys = Object.keys(rows).map(Number).sort((a, b) => a - b);
let best = ys[0], bc = -1; for (let k = 0; k < ys.length - 1; k++) { const c = rows[ys[k]].length + rows[ys[k + 1]].length; if (ys[k + 1] - ys[k] === 13 && c > bc) { bc = c; best = ys[k]; } }
const SZ = best + 6.5, xsAll = [...rows[best], ...(rows[best + 13] || [])], X0 = Math.min(...xsAll) - 10, X1 = Math.max(...xsAll) + 3;
window.STREET = { SZ, X0, X1 };
// árvores (instanciadas)
const used = LOTS.slice(0, NV), SCH = window.SCH, HSP = window.HSP;
const T = PIX.trees.filter(([x, y]) => !used.some(([lx, ly]) => Math.abs(x - lx) < 8 && Math.abs(y - ly) < 8) && !(Math.abs(x - SCH[0]) < 15 && Math.abs(y - SCH[1]) < 15) && !(Math.abs(x - HSP[0]) < 15 && Math.abs(y - HSP[1]) < 15) && !(Math.abs(y - SZ) < 6 && x > X0 - 30 && x < X1 + 12));
const box = new THREE.BoxGeometry(1, 1, 1), dummy = new THREE.Object3D();
const can = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial({ flatShading: true }), T.length), trk = new THREE.InstancedMesh(box, mat('#6b4428'), T.length);
const COLS = { 0: ['#2c6a2e', '#3a8238'], 1: ['#24572a', '#2f7034'], 3: ['#d9709a', '#f2a6c4'], 4: ['#7fbf3f', '#8fd04a'] }, col = new THREE.Color();
T.forEach(([x, y, k], i) => {
  const h = (x * 7 + y * 13) % 5 / 5, bam = k === 4, s = k === 3 ? 3.4 : bam ? 1.2 : 3.6 + h;
  dummy.position.set(x, bam ? 3.2 : 1.2, y); dummy.scale.set(bam ? 0.5 : 0.7, bam ? 6.4 : 2.4, bam ? 0.5 : 0.7); dummy.rotation.y = 0; dummy.updateMatrix(); trk.setMatrixAt(i, dummy.matrix);
  dummy.position.set(x, bam ? 6.8 : 2.4 + s / 2, y); dummy.scale.set(s, bam ? 1.2 : s * 0.85, s); dummy.rotation.y = h * 1.5; dummy.updateMatrix(); can.setMatrixAt(i, dummy.matrix);
  can.setColorAt(i, col.set(COLS[k] ? COLS[k][(x + y) % 2] : '#3a8238'));
});
scene.add(can, trk);
// casas
function label(text, bg = 'rgba(0,0,0,0.7)', fg = '#fff', gold = false) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 72; const x = c.getContext('2d');
  x.font = '40px Inter'; const w = Math.min(248, x.measureText(text).width + 34);
  x.fillStyle = gold ? '#ffd400' : bg; x.beginPath(); x.roundRect(128 - w / 2, 8, w, 56, 28); x.fill();
  x.fillStyle = gold ? '#111' : fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 128, 38);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearFilter;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false, fog: false })); sp.scale.set(6, 6 * 72 / 256, 1); return sp;
}
const wall = mat('#efe6d2'), wood = mat('#5a3a22'), dark = mat('#1e1e26'), skin = mat('#f1c27d'), win = mat('#9fd8ff');
function house(x, z, name, i) {
  const g = new THREE.Group(), hk = i === 0, sc = hk ? 1.25 : 1;
  const roofC = hk ? '#e0b020' : PIX.ROOFS[PIX.hashName(name) % PIX.ROOFS.length];
  const b = new THREE.Mesh(new THREE.BoxGeometry(7, 4, 5.5), wall); b.position.y = 2; g.add(b);
  [-3.5, 3.5].forEach(dx => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 4, 0.5), wood); p.position.set(dx, 2, 2.75); g.add(p); });
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.4, 0.2), wood); door.position.set(0, 1.2, 2.8); g.add(door);
  [-2.2, 2.2].forEach(dx => { const w = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1, 0.15), win); w.position.set(dx, 2.6, 2.8); g.add(w); });
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 3.2, 4), mat(roofC)); roof.rotation.y = Math.PI / 4; roof.scale.set(1.25, 1, 0.95); roof.position.y = 5.6; g.add(roof);
  const eave = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.4, 7), mat(roofC)); eave.position.y = 4.1; g.add(eave);
  // ninja na porta
  const ny = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.6, 0.6), dark); ny.position.set(2.2, 0.8, 4.2); g.add(ny);
  const hd = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), skin); hd.position.set(2.2, 2.0, 4.2); g.add(hd);
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.2, 0.85), mat('#5b6b80')); band.position.set(2.2, 2.25, 4.2); g.add(band);
  const lb = label(name, undefined, undefined, hk); lb.position.y = 9.2; g.add(lb);
  if (i < 10) { const cr = label(hk ? 'HOKAGE' : 'FUNDADOR', 'rgba(255,159,26,0.92)', '#111', hk); cr.scale.multiplyScalar(0.75); cr.position.y = 11.2; g.add(cr); }
  g.scale.setScalar(sc); g.position.set(x, 0, z); scene.add(g);
}
for (let i = 0; i < NV; i++) house(LOTS[i][0], LOTS[i][1], M[i].n, i);
// escola ninja
{ const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(18, 7, 12), wall); b.position.y = 3.5; g.add(b);
  const r = new THREE.Mesh(new THREE.ConeGeometry(14, 5, 4), mat('#c0392b')); r.rotation.y = Math.PI / 4; r.scale.set(1, 1, 0.72); r.position.y = 9.5; g.add(r);
  const e = new THREE.Mesh(new THREE.BoxGeometry(21, 0.6, 15), mat('#a33025')); e.position.y = 7.1; g.add(e);
  const d = new THREE.Mesh(new THREE.BoxGeometry(3, 4, 0.3), wood); d.position.set(0, 2, 6.1); g.add(d);
  [-6, -3.5, 3.5, 6].forEach(dx => { const w = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 0.2), win); w.position.set(dx, 4, 6.1); g.add(w); });
  const pole = new THREE.Mesh(new THREE.BoxGeometry(0.3, 8, 0.3), wood); pole.position.set(10.5, 4, 5); g.add(pole);
  const flag = new THREE.Mesh(new THREE.BoxGeometry(3, 1.8, 0.1), mat('#ff5a2a')); flag.position.set(12, 7, 5); g.add(flag); window._flag = flag;
  const lb = label('ESCOLA NINJA', 'rgba(192,57,43,0.95)'); lb.scale.multiplyScalar(1.6); lb.position.y = 15; g.add(lb);
  g.position.set(SCH[0], 0, SCH[1]); scene.add(g); }
// hospital
{ const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(16, 8, 11), mat('#f4f1ea')); b.position.y = 4; g.add(b);
  const r = new THREE.Mesh(new THREE.BoxGeometry(17, 0.8, 12), mat('#d8d2c4')); r.position.y = 8.4; g.add(r);
  const c1 = new THREE.Mesh(new THREE.BoxGeometry(5, 1.4, 0.4), mat('#e33b3b')), c2 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 5, 0.4), mat('#e33b3b')); c1.position.set(0, 6, 5.6); c2.position.set(0, 6, 5.6); g.add(c1, c2);
  [-5, 5].forEach(dx => { const w2 = new THREE.Mesh(new THREE.BoxGeometry(2, 1.6, 0.2), win); w2.position.set(dx, 3.5, 5.6); g.add(w2); });
  const lb = label('HOSPITAL', 'rgba(227,59,59,0.95)'); lb.scale.multiplyScalar(1.4); lb.position.y = 12; g.add(lb);
  g.position.set(HSP[0], 0, HSP[1]); scene.add(g); }
// torii
{ const red = mat('#c0392b'); [[147, 0], [156, 0]].forEach(([x]) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.8, 9, 0.8), red); p.position.set(x, 4.5, 492); scene.add(p); });
  const t1 = new THREE.Mesh(new THREE.BoxGeometry(14, 0.9, 1), red); t1.position.set(151.5, 9, 492); scene.add(t1);
  const t2 = new THREE.Mesh(new THREE.BoxGeometry(15, 0.6, 1.2), dark); t2.position.set(151.5, 9.7, 492); scene.add(t2);
  const t3 = new THREE.Mesh(new THREE.BoxGeometry(11, 0.6, 0.8), red); t3.position.set(151.5, 7.2, 492); scene.add(t3); }
// carroça do Guilherme com dois touros
{ const gl0 = LOTS[11], g = new THREE.Group(); const cart = new THREE.Mesh(new THREE.BoxGeometry(4, 2.2, 3), mat('#6b4428')); cart.position.set(2, 1.6, 0); g.add(cart);
  const anv = new THREE.Mesh(new THREE.BoxGeometry(2, 1, 1.2), mat('#55595f')); anv.position.set(2, 3.2, 0); g.add(anv);
  [-1, 1].forEach(dz => { const bull = new THREE.Mesh(new THREE.BoxGeometry(3, 1.6, 1.3), mat('#5a3418')); bull.position.set(-2.5, 1.3, dz); g.add(bull);
    const hd = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat('#4a2a12')); hd.position.set(-4.3, 1.8, dz); g.add(hd);
    const horn = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 1.8), mat('#f2efe8')); horn.position.set(-4.5, 2.4, dz); g.add(horn); });
  g.position.set(gl0[0] + 8, 0, gl0[1] + 4); scene.add(g); }
const ease = p => p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2, cl = (v, a, b) => Math.max(a, Math.min(b, v)), L = (a, b, p) => a + (b - a) * p;
// t0 = tempo local na cena do zoom (dur d0); t1 = tempo local na volta (dur d1)
window.render3D = function (phase, lt, dur, t) {
  if (window._flag) window._flag.position.y = 7 + Math.sin(t * 6) * 0.08, window._flag.rotation.y = Math.sin(t * 4) * 0.25;
  if (phase === 0) { // zoom do céu até a entrada da rua
    const p = ease(cl(lt / dur, 0, 1)), q = cl(lt / dur, 0, 1);
    const sx = WW / 2, sz = SZ + 90, ex = X0 - 6, ez = SZ;
    const x = L(sx, ex, p), z = L(sz, ez, p), y = L(470, 3.2, Math.pow(p, 0.8));
    const tx2 = L(sx, X0 + 20, p), tz = L(SZ - 10, SZ, p), ty = L(0, 3.0, Math.pow(p, 3));
    cam.position.set(x, y, z); cam.up.set(0, 1, 0);
    cam.lookAt(tx2, ty, tz); scene.fog.far = Math.max(300, y * 1.8); scene.fog.near = Math.max(70, y * 0.6);
  } else { // caminhando pela rua, olhando para os lados, no fim vira para a escola
    const p = cl(lt / dur, 0, 1), pp = cl(p / 0.85, 0, 1), w = 0.6 * pp + 0.4 * (1 - Math.cos(Math.PI * pp)) / 2;
    const x = L(X0 - 4, X1, w), bob = Math.abs(Math.sin(lt * 7)) * 0.18 * (p < 0.82 ? 1 : 0);
    const j = ease(cl((p - 0.74) / 0.26, 0, 1));
    cam.up.set(0, 1, 0); cam.position.set(x, 3.2 + bob + j * 46, SZ + j * 26);
    let yaw = Math.sin(lt * 1.1 + 0.6) * 0.55 * (1 - j);
    const look = new THREE.Vector3(x + Math.cos(yaw) * 10, 3.1, SZ + Math.sin(yaw) * 10);
    if (j > 0) look.lerp(new THREE.Vector3((X0 + X1) / 2 * 0.5 + SCH[0] * 0.5, 2, (SZ + SCH[1]) / 2), j);
    cam.lookAt(look); scene.fog.near = 70; scene.fog.far = 300;
  }
  renderer.render(scene, cam); return gl;
};
window.READY3D = true;
