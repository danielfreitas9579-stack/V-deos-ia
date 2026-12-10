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

// ================= CENTRO DA ANBU (subsolo) =================
const U = new THREE.Scene(); U.background = new THREE.Color('#05060a'); U.fog = new THREE.Fog('#05060a', 18, 46);
U.add(new THREE.AmbientLight('#8090b0', 0.35));
const cam2 = new THREE.PerspectiveCamera(55, RW / RH, 0.1, 200);
const pxTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return t; };
const stoneTex = (a, b) => { const t = pxTex(16, 16, x => { for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { x.fillStyle = ((i >> 2) + (j >> 2)) % 2 ? a : b; x.fillRect(i, j, 1, 1); } x.fillStyle = 'rgba(0,0,0,0.35)'; for (let k = 0; k < 16; k += 4) { x.fillRect(0, k, 16, 1); x.fillRect(k, 0, 1, 16); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const floorT = stoneTex('#3a3d45', '#33363d'); floorT.repeat.set(10, 10);
const wallT = stoneTex('#4a4d55', '#42454d'); wallT.repeat.set(10, 2);
const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshLambertMaterial({ map: floorT })); fl.rotation.x = -Math.PI / 2; U.add(fl);
const ce = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), mat('#1a1c22')); ce.rotation.x = Math.PI / 2; ce.position.y = 9; U.add(ce);
const wm = new THREE.MeshLambertMaterial({ map: wallT });
[[0, -14, 0], [-14, 0, Math.PI / 2], [14, 0, -Math.PI / 2]].forEach(([x, z, r]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(40, 9), wm); m.position.set(x, 4.5, z); m.rotation.y = r; U.add(m); });
[[-10, -10], [10, -10], [-10, 8], [10, 8]].forEach(([x, z]) => { const p = new THREE.Mesh(new THREE.BoxGeometry(1.4, 9, 1.4), mat('#2c2f36')); p.position.set(x, 4.5, z); U.add(p); });
// escada de entrada (atrás da câmera) com luz vindo de cima
for (let k = 0; k < 10; k++) { const st = new THREE.Mesh(new THREE.BoxGeometry(5, 0.9, 1.4), mat('#2c2f36')); st.position.set(0, k * 0.9 + 0.45, 12 + k * 1.4); U.add(st); }
const shaft = new THREE.PointLight('#cfe6ff', 30, 30, 1.6); shaft.position.set(0, 10, 22); U.add(shaft);
// mesa com o mapa da ilha
const table = new THREE.Mesh(new THREE.BoxGeometry(9, 1.2, 6), mat('#4a2e1a')); table.position.set(0, 1.4, 0); U.add(table);
[[-4, -2.6], [4, -2.6], [-4, 2.6], [4, 2.6]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.4, 0.5), mat('#3a2414')); l.position.set(x, 0.4, z); U.add(l); });
const mapT = pxTex(WW, WH, x => { x.putImageData(PIX.terrain(0), 0, 0); x.fillStyle = '#ffd400'; LOTS.slice(0, 25).forEach(([a, b]) => x.fillRect(a - 3, b - 3, 6, 6)); x.fillStyle = '#e01a2e'; x.fillRect(window.ANB[0] - 5, window.ANB[1] - 5, 10, 10); });
const map = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 8.2), new THREE.MeshBasicMaterial({ map: mapT })); map.rotation.x = -Math.PI / 2; map.rotation.z = Math.PI / 2; map.position.set(0, 2.02, 0); U.add(map);
const marks = []; [[-1.6, -1.2], [1.8, 1.4], [2.6, -1.6]].forEach(([x, z]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.5, 0.35), new THREE.MeshBasicMaterial({ color: '#ff2030' })); m.position.set(x, 2.3, z); U.add(m); marks.push(m); });
const lamp = new THREE.PointLight('#ffcf8a', 26, 18, 1.4); lamp.position.set(0, 6.5, 0.5); U.add(lamp);
const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, 0.6), new THREE.MeshBasicMaterial({ color: '#ffe7b0' })); bulb.position.set(0, 8.6, 0.5); U.add(bulb);
// telão com a nuvem vermelha
const scrT = pxTex(64, 40, x => { x.fillStyle = '#1a0306'; x.fillRect(0, 0, 64, 40); const A = ['....rrrr.rrr....', '..rrwwwwrwwwrr..', '.rwwrrrrwrrrwwr.', 'rwrrrrrrrrrrrrwr', 'rwrrrrrrrrrrrrwr', '.rwwrrrrrrrrwwr.', '..rrwwwwwwwwrr..', '....rrrrrrrr....'];
  A.forEach((r, j) => [...r].forEach((k, i) => { if (k === '.') return; x.fillStyle = k === 'r' ? '#d01020' : '#ffffff'; x.fillRect(16 + i * 2, 8 + j * 2.5, 2, 3); })); x.fillStyle = '#ff3040'; x.font = 'bold 7px monospace'; x.fillText('ALERTA', 20, 36); });
const scrM = new THREE.MeshBasicMaterial({ map: scrT }); const scr = new THREE.Mesh(new THREE.PlaneGeometry(10, 6.25), scrM); scr.position.set(0, 5.2, -13.9); U.add(scr);
const frame = new THREE.Mesh(new THREE.BoxGeometry(10.8, 7, 0.3), mat('#15161a')); frame.position.set(0, 5.2, -14.1); U.add(frame);
const scrL = new THREE.PointLight('#ff2030', 10, 16, 1.6); scrL.position.set(0, 5, -11); U.add(scrL);
const alarm = new THREE.PointLight('#ff0010', 0, 40, 1.2); alarm.position.set(0, 8, 2); U.add(alarm);
const torches = [[-13, 3.5, -6], [13, 3.5, -6], [-13, 3.5, 6], [13, 3.5, 6]].map(([x, y, z]) => { const L2 = new THREE.PointLight('#ff9a40', 7, 12, 1.6); L2.position.set(x * 0.95, y, z); U.add(L2); const f = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.6, 0.4), new THREE.MeshBasicMaterial({ color: '#ffb050' })); f.position.set(x * 0.97, y, z); U.add(f); return L2; });
// ninjas da ANBU (blocos), máscara em textura
const maskT = (red) => pxTex(16, 16, x => { x.fillStyle = '#000'; x.fillRect(0, 0, 16, 16); x.fillStyle = '#efece4'; x.fillRect(2, 1, 12, 14); x.fillRect(1, 3, 14, 10); x.fillStyle = '#111'; x.fillRect(4, 6, 3, 2); x.fillRect(9, 6, 3, 2); x.fillStyle = red; x.fillRect(7, 1, 2, 4); x.fillRect(3, 10, 3, 1); x.fillRect(10, 10, 3, 1); x.fillRect(5, 12, 6, 1); });
function anbuNinja(leader) {
  const g = new THREE.Group(), body = mat(leader ? '#1c1d24' : '#2a2c33'), vest = mat(leader ? '#8a8f99' : '#6d717a'), skin = mat('#e8b88a');
  [-0.32, 0.32].forEach(dx => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.5, 0.5), body); l.position.set(dx, 0.75, 0); g.add(l); });
  const t = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.5, 0.75), body); t.position.y = 2.25; g.add(t);
  const v = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.0, 0.8), vest); v.position.y = 2.45; g.add(v);
  const head = new THREE.Group(); head.position.y = 3.45; g.add(head);
  const hd = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), skin); head.add(hd);
  const mk = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.92), new THREE.MeshLambertMaterial({ map: maskT(leader ? '#d01020' : '#7a2a8a'), transparent: true })); mk.position.z = 0.49; head.add(mk);
  const hair = mat(leader ? '#0d0d12' : '#3a2a20'); [[0, 0.55, -0.05, 1.05, 0.3, 1.05], [-0.3, 0.75, -0.1, 0.3, 0.35, 0.5], [0.3, 0.75, -0.1, 0.3, 0.35, 0.5], [0, 0.8, -0.2, 0.35, 0.4, 0.5], [0, 0.1, -0.5, 1.0, 0.9, 0.2]].forEach(([x, y, z, a, b, c]) => { const h = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), hair); h.position.set(x, y, z); head.add(h); });
  const arms = [-1, 1].map(d => { const p = new THREE.Group(); p.position.set(d * 0.85, 2.9, 0); const a = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.45, 0.38), body); a.position.y = -0.65; p.add(a); const hnd = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.3, 0.36), skin); hnd.position.y = -1.45; p.add(hnd); g.add(p); return p; });
  if (leader) { const cape = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.4, 0.15), mat('#5a0c14')); cape.position.set(0, 1.9, -0.45); g.add(cape);
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.8, 0.15), mat('#9aa0aa')); sw.position.set(0.35, 2.6, -0.5); sw.rotation.z = 0.6; g.add(sw); }
  return { g, head, arms };
}
const KZ = anbuNinja(true); KZ.g.position.set(0, 0, -4.3); U.add(KZ.g);
const AG = [[-6.5, -2.5, 0.9], [6.5, -2.5, -0.9], [-8, 4, 1.9], [8, 4, -1.9]].map(([x, z, r]) => { const n = anbuNinja(false); n.g.position.set(x, 0, z); n.g.rotation.y = r; U.add(n.g); return n; });
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
window.renderBunker = function (lt, T, kt, env, mk) { // lt = tempo desde a entrada; kt = tempo da fala do Kazer (ou <0)
  const ease2 = p => p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2, seg = (a, b) => ease2(cl((kt - a) / (b - a), 0, 1));
  // câmera: desce a escada, chega na mesa, aproxima do líder; no alarme vai pro rosto
  let pos = V3(0, 11, 23), tg = V3(0, 3, 0);
  const d1 = ease2(cl(lt / 3.6, 0, 1)); pos.lerp(V3(0, 5.2, 10.5), d1);
  if (kt > 0) { pos.lerp(V3(2.4, 4.2, 6.2), seg(0, 3)); tg.lerp(V3(0, 3.2, -4.3), seg(0, 3)); }
  if (kt > mk.inf - 0.2) { const k = seg(mk.inf - 0.2, mk.inf + 1.2) * (1 - seg(mk.vg - 0.3, mk.vg + 0.8)); pos.lerp(V3(-3.5, 4.6, 5), k); tg.lerp(V3(-6, 3, -1), k); }
  if (kt > mk.ak - 0.3) { const k = seg(mk.ak - 0.3, mk.ak + 0.9) * (1 - seg(mk.inf - 0.4, mk.inf + 0.4)); pos.lerp(V3(1.2, 6.5, 3.8), k); tg.lerp(V3(0, 2, 0), k); }
  if (kt > mk.al - 0.4) { const k = seg(mk.al - 0.4, mk.al + 1.0); pos.lerp(V3(0.8, 3.6, 1.6), k); tg.lerp(V3(0, 3.0, -4.3), k); }
  pos.x += Math.sin(lt * 0.7) * 0.08; pos.y += Math.sin(lt * 0.9) * 0.05;
  cam2.position.copy(pos); cam2.lookAt(tg);
  // Kazer fala: cabeça mexe com a voz, braço aponta pro mapa, punho no final
  const e = env || 0; KZ.head.rotation.x = -0.05 + e * 0.12; KZ.head.rotation.y = Math.sin(lt * 1.3) * 0.12; KZ.head.position.y = 3.45 + e * 0.04;
  const point = kt > mk.ak - 0.5 && kt < mk.inf ? 1 : 0, fist = kt > mk.pr ? cl((kt - mk.pr) * 3, 0, 1) : 0;
  KZ.arms[1].rotation.x = -1.2 * point - 2.6 * fist + Math.sin(lt * 2) * 0.03; KZ.arms[1].rotation.z = 0.2 * point;
  KZ.arms[0].rotation.x = Math.sin(lt * 1.7) * 0.05 - e * 0.25 * (1 - point);
  AG.forEach((n, i) => { n.head.rotation.y = Math.sin(lt * 0.8 + i) * 0.15; n.g.position.y = Math.abs(Math.sin(lt * 1.1 + i)) * 0.02; });
  // luzes: tochas tremendo, telão pulsando, alarme vermelho
  torches.forEach((L2, i) => L2.intensity = 6 + Math.sin(lt * 13 + i * 2) * 1.2 + Math.sin(lt * 7.3 + i) * 0.8);
  const al = kt > mk.al ? cl((kt - mk.al) * 2, 0, 1) : 0, pulse = 0.5 + 0.5 * Math.sin(lt * 9);
  alarm.intensity = al * (8 + 14 * pulse); lamp.intensity = 26 * (1 - 0.6 * al);
  scrL.intensity = 8 + 6 * Math.sin(lt * 3) + al * 10; scrM.color.setScalar(0.75 + 0.25 * Math.sin(lt * 3));
  marks.forEach((m, i) => { m.position.y = 2.3 + Math.abs(Math.sin(lt * 3 + i)) * 0.25; });
  renderer.render(U, cam2); return gl;
};
window.READY3D = true;
