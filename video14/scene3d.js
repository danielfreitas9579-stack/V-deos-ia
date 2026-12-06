// Motor 3D (Three.js r128) renderizado num canvas WebGL e copiado pro canvas 2D a cada quadro
const R3 = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: false });
R3.setPixelRatio(1); R3.setSize(1080, 1920, false);
R3.outputEncoding = THREE.sRGBEncoding;
const M3 = {};
const m3 = (c, o = {}) => { const k = c + JSON.stringify(o); return M3[k] || (M3[k] = new THREE.MeshPhongMaterial(Object.assign({ color: c, flatShading: true, shininess: 12 }, o))); };
const emis = c => new THREE.MeshBasicMaterial({ color: c });
function bx(w, h, d, mat, x = 0, y = 0, z = 0, parent) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof mat === 'object' && mat.isMaterial ? mat : m3(mat)); m.position.set(x, y, z); if (parent) parent.add(m); return m; }
function sp(r, mat, x = 0, y = 0, z = 0, parent, seg = 14) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), typeof mat === 'object' && mat.isMaterial ? mat : m3(mat)); m.position.set(x, y, z); if (parent) parent.add(m); return m; }
function cy(rt, rb, h, mat, x = 0, y = 0, z = 0, parent, seg = 12) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof mat === 'object' && mat.isMaterial ? mat : m3(mat)); m.position.set(x, y, z); if (parent) parent.add(m); return m; }
function texCanvas(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); draw(g, 0); const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.redraw = (tt) => { draw(g, tt); t.needsUpdate = true; }; return t; }
function plane(w, h, tex, x, y, z, parent, basic = true) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic ? new THREE.MeshBasicMaterial({ map: tex, transparent: true }) : new THREE.MeshPhongMaterial({ map: tex })); m.position.set(x, y, z); if (parent) parent.add(m); return m; }
function baseScene(sky = 0xbfe3f5, fog) { const s = new THREE.Scene(); s.background = new THREE.Color(sky); if (fog) s.fog = new THREE.Fog(sky, fog[0], fog[1]);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x8a7a66, 0.75); s.add(hemi); const sun = new THREE.DirectionalLight(0xfff2dd, 0.75); sun.position.set(4, 8, 6); s.add(sun); s.userData = { hemi, sun }; return s; }
function cam3(fov = 45) { const c = new THREE.PerspectiveCamera(fov, 1080 / 1920, 0.05, 200); return c; }
function look(c, p, tgt) { c.position.set(...p); c.lookAt(...tgt); }
const lerp3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

// ---------- personagem low-poly
function person(o = {}) {
  const g = new THREE.Group(), P = {};
  const skin = o.skin || 0xe9b98f, shirt = o.shirt || 0xff6b35, pants = o.pants || 0x2b3a55;
  const hip = new THREE.Group(); hip.position.y = 0.82; g.add(hip);
  [-1, 1].forEach(k => { const lg = new THREE.Group(); lg.position.set(k * 0.11, 0, 0); hip.add(lg); bx(0.15, 0.8, 0.17, pants, 0, -0.4, 0, lg); bx(0.17, 0.08, 0.26, 0x222222, 0, -0.8, 0.04, lg); P[k < 0 ? 'legL' : 'legR'] = lg; });
  const body = bx(0.52, 0.62, 0.3, shirt, 0, 1.12, 0, g); P.body = body;
  if (o.coat) { bx(0.58, 0.95, 0.34, 0xf7f7f7, 0, 0.98, 0, g); bx(0.04, 0.9, 0.36, 0xdddddd, 0, 0.98, 0.001, g); }
  if (o.gown) bx(0.56, 0.9, 0.33, 0xb8d8f0, 0, 0.98, 0, g);
  [-1, 1].forEach(k => { const ar = new THREE.Group(); ar.position.set(k * 0.33, 1.4, 0); g.add(ar); bx(0.13, 0.6, 0.14, o.coat ? 0xf7f7f7 : o.gown ? 0xb8d8f0 : shirt, 0, -0.3, 0, ar); sp(0.07, skin, 0, -0.63, 0, ar, 8); P[k < 0 ? 'armL' : 'armR'] = ar; });
  const head = new THREE.Group(); head.position.y = 1.7; g.add(head); P.head = head;
  sp(0.21, skin, 0, 0, 0, head, 16); bx(0.12, 0.1, 0.12, skin, 0, -0.2, 0, head);
  P.eyes = [-1, 1].map(k => { const e = sp(0.03, 0x15151a, k * 0.075, 0.03, 0.185, head, 8); return e; });
  P.brows = [-1, 1].map(k => bx(0.07, 0.015, 0.02, o.hair || 0x3e2614, k * 0.075, 0.1, 0.19, head));
  P.mouth = bx(0.09, 0.025, 0.02, 0x5a0f14, 0, -0.08, 0.195, head);
  const hc = o.hair || 0x3e2614;
  if (o.style === 'bun') { const h = sp(0.225, hc, 0, 0.04, -0.02, head, 16); h.scale.set(1, 0.85, 1); h.position.y = 0.05; sp(0.1, hc, 0, 0.2, -0.12, head, 10); }
  else if (o.style === 'bald') { }
  else { const h = sp(0.222, hc, 0, 0.06, -0.015, head, 16); h.scale.set(1, 0.7, 1); [-1, 1, 0].forEach(k => bx(0.06, 0.06, 0.06, hc, k * 0.08, 0.2, 0.12, head)); }
  if (o.beard) { const b = sp(0.17, hc, 0, -0.12, 0.05, head, 10); b.scale.set(1, 0.7, 0.8); P.mouth.position.z = 0.215; P.mouth.position.y = -0.06; }
  if (o.glasses) { [-1, 1].forEach(k => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.008, 6, 14), m3(0x222222)); r.position.set(k * 0.075, 0.03, 0.2); head.add(r); }); }
  if (o.scale) g.scale.setScalar(o.scale);
  g.userData.P = P; return g;
}
function animPerson(g, mode, t, o = {}) {
  const P = g.userData.P; const a = Math.sin(t * 7 + (o.ph || 0));
  P.legL.rotation.x = P.legR.rotation.x = 0; P.armL.rotation.set(0, 0, 0.08); P.armR.rotation.set(0, 0, -0.08); P.head.rotation.set(0, 0, 0);
  if (mode === 'walk') { P.legL.rotation.x = a * 0.5; P.legR.rotation.x = -a * 0.5; P.armL.rotation.x = -a * 0.5; P.armR.rotation.x = a * 0.5; }
  if (mode === 'phone') { P.legL.rotation.x = a * 0.4; P.legR.rotation.x = -a * 0.4; P.armR.rotation.x = -1.3; P.head.rotation.x = 0.45; }
  if (mode === 'shock') { P.armL.rotation.z = 2.4; P.armR.rotation.z = -2.4; }
  if (mode === 'wave') { P.armR.rotation.z = -2.6 + Math.sin(t * 10) * 0.3; }
  if (mode === 'point') { P.armR.rotation.x = -1.4; }
  if (mode === 'cheer') { P.armL.rotation.z = 2.7; P.armR.rotation.z = -2.7; g.position.y = (o.baseY || 0) + Math.abs(Math.sin(t * 6)) * 0.12; }
  if (mode === 'hug') { P.armL.rotation.x = -1.4; P.armR.rotation.x = -1.4; P.armL.rotation.z = -0.4; P.armR.rotation.z = 0.4; }
  if (o.sync != null) { const m = MOUTH(t); P.mouth.scale.y = 1 + m * 4; } else P.mouth.scale.y = 1;
  const eye = o.eye || 'open'; P.eyes.forEach(e => { e.scale.set(1, eye === 'closed' ? 0.15 : eye === 'big' ? 1.6 : 1, 1); });
  if (o.shocked) { P.mouth.scale.set(0.8, 4, 1); }
}

// ---------- cenários
function hospital(o = {}) {
  const s = baseScene(0xdfe9ee);
  bx(8, 0.05, 8, 0xd9d5cc, 0, -0.025, 0, s); bx(8, 3.2, 0.1, 0xcfe3e8, 0, 1.6, -3, s); bx(0.1, 3.2, 8, 0xd6e8ec, -3, 1.6, 0, s);
  const win = plane(1.6, 1.2, texCanvas(256, 192, g => { const gr = g.createLinearGradient(0, 0, 0, 192); gr.addColorStop(0, '#6cc6ff'); gr.addColorStop(1, '#d6f2ff'); g.fillStyle = gr; g.fillRect(0, 0, 256, 192); g.fillStyle = '#fff'; g.beginPath(); g.arc(70, 60, 26, 0, 7); g.arc(100, 55, 32, 0, 7); g.fill(); g.fillStyle = '#7fb46a'; g.fillRect(0, 150, 256, 42); }), 1.2, 1.7, -2.94, s);
  bx(1.7, 0.08, 0.12, 0xffffff, 1.2, 1.1, -2.9, s); bx(1.7, 0.08, 0.12, 0xffffff, 1.2, 2.3, -2.9, s); bx(0.08, 1.3, 0.12, 0xffffff, 1.2, 1.7, -2.9, s);
  // cama
  const bed = new THREE.Group(); s.add(bed); bx(1.1, 0.5, 2.2, 0xe8e8e8, 0, 0.25, 0, bed); bx(1.0, 0.18, 2.1, 0xffffff, 0, 0.59, 0, bed); bx(0.9, 0.12, 0.4, 0xffffff, 0, 0.72, -0.8, bed); bx(1.12, 0.9, 0.08, 0xbfc8cc, 0, 0.7, -1.1, bed);
  const blanket = bx(1.04, 0.08, 1.25, 0x7fb2d6, 0, 0.72, 0.4, bed); s.userData.blanket = blanket;
  // monitor
  cy(0.03, 0.03, 1.4, 0x9aa3a8, 1.0, 0.7, -0.9, s); bx(0.6, 0.42, 0.08, 0x222222, 1.0, 1.55, -0.9, s);
  const ecg = texCanvas(256, 180, (g, tt) => { g.fillStyle = '#05140a'; g.fillRect(0, 0, 256, 180); g.strokeStyle = '#3dff6e'; g.lineWidth = 4; g.beginPath(); for (let x = 0; x < 256; x++) { const ph = (x / 256 * 3 + tt * 1.2) % 1; const y = 100 - (ph > 0.45 && ph < 0.5 ? 60 : ph > 0.5 && ph < 0.53 ? -30 : 0); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.fillStyle = '#3dff6e'; g.font = 'bold 30px sans-serif'; g.fillText('72 ♥', 160, 40); });
  const scr = plane(0.52, 0.34, ecg, 1.0, 1.55, -0.855, s); s.userData.ecg = ecg;
  // soro
  cy(0.02, 0.02, 1.9, 0x9aa3a8, -0.9, 0.95, -0.7, s); bx(0.16, 0.24, 0.06, 0xcfefff, -0.9, 1.85, -0.7, s);
  // porta
  bx(0.06, 2.1, 1.0, 0x9b6b43, -2.95, 1.05, 1.4, s); cy(0.03, 0.03, 0.1, 0xcccccc, -2.9, 1.05, 1.05, s);
  const lamp = bx(1.2, 0.05, 0.4, emis(0xfffbe8), 0, 3.15, 0, s);
  return s;
}
function calendar2036(s) { const tex = texCanvas(256, 300, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 300); g.fillStyle = '#e0262b'; g.fillRect(0, 0, 256, 80); g.fillStyle = '#fff'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.fillText('MARÇO', 128, 56); g.fillStyle = '#111'; g.font = 'bold 120px sans-serif'; g.fillText('01', 128, 190); g.font = 'bold 56px sans-serif'; g.fillStyle = '#e0262b'; g.fillText('2036', 128, 270); }); return plane(0.7, 0.82, tex, -1.2, 1.8, -2.94, s); }
function streetNight() {
  const s = baseScene(0x0b1030, [8, 40]); s.userData.hemi.intensity = 0.35; s.userData.sun.intensity = 0.25; s.userData.sun.color.set(0x8899ff);
  bx(40, 0.05, 40, 0x2c2c33, 0, -0.025, 0, s); for (let i = -3; i <= 3; i++) bx(0.5, 0.02, 3.2, 0xeeeeee, i * 0.9, 0.01, 0, s);
  bx(40, 0.15, 3, 0x777777, 0, 0.07, -3.5, s); bx(40, 0.15, 3, 0x777777, 0, 0.07, 3.5, s);
  const wtex = texCanvas(128, 256, g => { g.fillStyle = '#1b2246'; g.fillRect(0, 0, 128, 256); for (let y = 10; y < 256; y += 30) for (let x = 10; x < 128; x += 28) { g.fillStyle = Math.random() > 0.5 ? '#ffd86b' : '#2a3460'; g.fillRect(x, y, 16, 20); } });
  for (let i = -4; i <= 4; i++) { const h = 4 + (i * 37 % 5 + 5) % 5 * 1.5; const b = new THREE.Mesh(new THREE.BoxGeometry(3, h, 3), new THREE.MeshBasicMaterial({ map: wtex })); b.position.set(i * 3.4, h / 2, -7); s.add(b); }
  [-4, 4].forEach(x => { cy(0.06, 0.06, 4, 0x555555, x, 2, -2.3, s); sp(0.2, emis(0xfff0b0), x, 4, -2.3, s); const pl = new THREE.PointLight(0xfff0b0, 0.8, 8); pl.position.set(x, 3.8, -2.3); s.add(pl); });
  const car = new THREE.Group(); s.add(car); bx(2.2, 0.6, 1.1, 0x334466, 0, 0.55, 0, car); bx(1.2, 0.5, 1.0, 0x334466, -0.1, 1.05, 0, car); [-0.7, 0.7].forEach(x => [-0.55, 0.55].forEach(z => { const w = cy(0.28, 0.28, 0.2, 0x111111, x, 0.28, z, car); w.rotation.x = Math.PI / 2; }));
  const hl = [sp(0.12, emis(0xffffff), 1.12, 0.6, -0.35, car), sp(0.12, emis(0xffffff), 1.12, 0.6, 0.35, car)]; const spot = new THREE.PointLight(0xffffff, 2.5, 10); spot.position.set(1.6, 0.8, 0); car.add(spot);
  s.userData.car = car; return s;
}
function museum() {
  const s = baseScene(0x2a2238); s.userData.hemi.intensity = 0.5;
  const fl = texCanvas(256, 256, g => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#e8e2d6' : '#cfc6b6'; g.fillRect(i * 32, j * 32, 32, 32); } }); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(4, 4);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshPhongMaterial({ map: fl })); f.rotation.x = -Math.PI / 2; s.add(f);
  bx(14, 4, 0.1, 0x5a4a6a, 0, 2, -3, s);
  bx(0.9, 1.0, 0.9, 0xf4efe6, 0, 0.5, 0, s); const glass = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.7, 0.8), new THREE.MeshPhongMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.25 })); glass.position.set(0, 1.35, 0); s.add(glass);
  const ph = new THREE.Group(); ph.position.set(0, 1.35, 0); ph.scale.setScalar(1.6); s.add(ph); bx(0.2, 0.4, 0.03, 0x222222, 0, 0, 0, ph); plane(0.17, 0.35, texCanvas(64, 128, g => { g.fillStyle = '#7fd4ff'; g.fillRect(0, 0, 64, 128); g.fillStyle = '#ffd400'; g.fillRect(10, 20, 18, 18); g.fillStyle = '#ff3ea5'; g.fillRect(36, 20, 18, 18); }), 0, 0, 0.017, ph); s.userData.phone = ph;
  plane(0.7, 0.3, texCanvas(256, 110, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 110); g.fillStyle = '#111'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.fillText('CELULAR', 128, 45); g.font = '24px sans-serif'; g.fillText('ANO: 2026', 128, 85); }), 0, 0.6, 0.46, s);
  const sl = new THREE.SpotLight(0xfff2cc, 2.2, 8, 0.4, 0.5); sl.position.set(0, 3.8, 0.5); sl.target.position.set(0, 1.2, 0); s.add(sl); s.add(sl.target);
  return s;
}
function streetDay() {
  const s = baseScene(0x9fdcff, [12, 50]);
  bx(40, 0.05, 40, 0x6fbf5a, 0, -0.03, 0, s); bx(40, 0.04, 3.2, 0x44444c, 0, 0, 0, s); for (let i = -10; i <= 10; i++) bx(0.9, 0.02, 0.12, 0xffffff, i * 2, 0.025, 0, s);
  bx(40, 0.15, 1.6, 0xbbbbbb, 0, 0.07, -2.4, s); bx(40, 0.15, 1.6, 0xbbbbbb, 0, 0.07, 2.4, s);
  const cols = [0xff9fc4, 0x9fd3ff, 0xffe08a, 0xb6f0a8, 0xd9b8ff];
  for (let i = -5; i <= 5; i++) { const h = 3 + Math.abs(i * 7 % 4); bx(2.6, h, 2.6, cols[(i + 5) % 5], i * 3, h / 2, -5, s); for (let y = 0.8; y < h - 0.4; y += 1) bx(1.8, 0.5, 0.05, 0xd9f2ff, i * 3, y, -3.68, s); }
  const car = new THREE.Group(); s.add(car); bx(2.3, 0.55, 1.15, 0xffffff, 0, 0.55, 0, car); const cab = bx(1.3, 0.5, 1.05, 0x9fd3ff, -0.1, 1.05, 0, car); cab.material = new THREE.MeshPhongMaterial({ color: 0x9fd3ff, transparent: true, opacity: 0.6 });
  [-0.75, 0.75].forEach(x => [-0.58, 0.58].forEach(z => { const w = cy(0.28, 0.28, 0.2, 0x111111, x, 0.28, z, car); w.rotation.x = Math.PI / 2; }));
  const lidar = cy(0.15, 0.15, 0.15, 0x222222, -0.1, 1.38, 0, car); bx(0.32, 0.06, 0.06, 0x3dff6e, -0.1, 1.42, 0, lidar.parent).name = 'scan';
  s.userData.car = car; s.userData.lidar = lidar; return s;
}
function screenRoom(texFn, sky = 0x1a1a2e) {
  const s = baseScene(sky); s.userData.hemi.intensity = 0.6;
  bx(14, 0.05, 14, 0x2a2a3e, 0, -0.025, 0, s);
  const ph = new THREE.Group(); ph.position.set(0, 1.6, -0.6); s.add(ph); bx(1.4, 2.6, 0.1, 0x111111, 0, 0, 0, ph);
  const tex = texCanvas(360, 680, texFn); plane(1.28, 2.42, tex, 0, 0, 0.055, ph); s.userData.tex = tex; s.userData.phone = ph;
  return s;
}
function billboardCity(texFn) {
  const s = baseScene(0xff9a6b, [12, 50]); s.userData.sun.color.set(0xffd2a0);
  bx(40, 0.05, 40, 0x55555e, 0, -0.03, 0, s);
  const cols = [0x6a5a8a, 0x8a6a8a, 0x5a6a8a];
  for (let i = -5; i <= 5; i++) { const h = 5 + Math.abs(i * 5 % 4); bx(2.8, h, 2.8, cols[(i + 5) % 3], i * 3.1, h / 2, -8, s); }
  const tex = texCanvas(640, 400, texFn); bx(5.2, 3.4, 0.2, 0x222222, 0, 4.2, -6.4, s); plane(5, 3.2, tex, 0, 4.2, -6.28, s); cy(0.15, 0.15, 2.6, 0x444444, -1.8, 1.3, -6.5, s); cy(0.15, 0.15, 2.6, 0x444444, 1.8, 1.3, -6.5, s);
  s.userData.tex = tex; return s;
}
// rosto do personagem desenhado em 2D (para meme, outdoor e figurinhas)
function faceDraw(g, cx, cy, r, mode) {
  g.fillStyle = '#e9b98f'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.lineWidth = r * 0.06; g.strokeStyle = '#111'; g.stroke();
  g.fillStyle = '#3e2614'; g.beginPath(); g.ellipse(cx, cy - r * 0.55, r * 0.95, r * 0.55, 0, Math.PI, 0); g.fill();
  g.strokeStyle = '#111'; g.fillStyle = '#111'; g.lineWidth = r * 0.07;
  if (mode === 'sleep') { [-1, 1].forEach(k => { g.beginPath(); g.arc(cx + k * r * 0.35, cy - r * 0.05, r * 0.14, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke(); }); g.beginPath(); g.ellipse(cx, cy + r * 0.4, r * 0.12, r * 0.16, 0, 0, 7); g.fill(); g.fillStyle = '#7fd6ff'; g.beginPath(); g.ellipse(cx + r * 0.2, cy + r * 0.62, r * 0.07, r * 0.13, 0, 0, 7); g.fill(); }
  else if (mode === 'shock') { [-1, 1].forEach(k => { g.beginPath(); g.arc(cx + k * r * 0.35, cy - r * 0.08, r * 0.1, 0, 7); g.fill(); }); g.beginPath(); g.ellipse(cx, cy + r * 0.42, r * 0.15, r * 0.22, 0, 0, 7); g.fill(); }
  else if (mode === 'cool') { g.fillRect(cx - r * 0.6, cy - r * 0.2, r * 0.5, r * 0.25); g.fillRect(cx + r * 0.1, cy - r * 0.2, r * 0.5, r * 0.25); g.beginPath(); g.arc(cx, cy + r * 0.2, r * 0.35, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
  else { [-1, 1].forEach(k => { g.beginPath(); g.arc(cx + k * r * 0.35, cy - r * 0.08, r * 0.08, 0, 7); g.fill(); }); g.beginPath(); g.arc(cx, cy + r * 0.15, r * 0.4, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
}
function draw3d(c, obj, lt, t) { obj.update(lt, t); R3.render(obj.scene, obj.cam); c.drawImage(R3.domElement, 0, 0, W, H); }
