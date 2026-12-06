// Vídeo 14: "E SE VOCÊ FICASSE EM COMA POR 10 ANOS?" — animação 3D (Three.js)
const DURS = (window.TIMING && TIMING.durs) || [];
const EV = {};
const PP = (lt, i, a = 0, b = 1) => clamp((lt / (DURS[i] || 3) - a) / (b - a), 0, 1);
const sm = p => p * p * (3 - 2 * p);
const shout = (amp = 1) => () => amp;
const YOU = { shirt: 0xff6b35 }, GOWN = { gown: true, shirt: 0xb8d8f0 };
function lie(g) { g.rotation.x = -Math.PI / 2; g.position.set(0, 0.8, 0.95); }
function buttonX(c, text, x, y, s, color) { if (!s) return; c.save(); c.translate(x, y); c.scale(s, s); c.font = '54px Luckiest'; const w = Math.max(380, c.measureText(text).width + 70); c.fillStyle = INK; rr(c, -w / 2 + 10, -64 + 14, w, 128, 64); c.fill(); rr(c, -w / 2, -64, w, 128, 64); fillStroke(c, color, 16); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(text, 0, 6); c.restore(); }

const BUILD = {
  hookBed: () => { const s = hospital(); const me = person(GOWN); lie(me); s.add(me); const cam = cam3(42);
    return { scene: s, cam, update: (lt, t) => { s.userData.ecg.redraw(t); animPerson(me, 'idle', t, { eye: 'closed' }); const a = 0.6 + lt * 0.18; look(cam, [Math.sin(a) * 3.6, 2.9, Math.cos(a) * 3.6], [0, 0.7, 0]); } }; },
  street: (i) => { const s = streetNight(); const me = person(YOU); s.add(me); const ph = bx(0.08, 0.15, 0.02, emis(0x7fd4ff)); me.userData.P.armR.add(ph); ph.position.set(0, -0.62, 0.08); const cam = cam3(50);
    const glow = new THREE.PointLight(0x7fd4ff, 1.2, 1.5); me.add(glow); glow.position.set(0, 1.5, 0.4);
    return { scene: s, cam, update: (lt, t) => { const p = PP(lt, i); me.position.set(-2.2 + p * 2.4, 0, 0.6); me.rotation.y = Math.PI / 2; animPerson(me, 'phone', t); s.userData.car.position.set(9 - p * 8.5, 0, -0.4); look(cam, [-1.5 + p * 1.2, 1.5, 5.2], [me.position.x + 0.8, 1.1, 0]); } }; },
  wake: (i) => { const s = hospital(); const me = person(GOWN); lie(me); s.add(me); const cam = cam3(40);
    return { scene: s, cam, update: (lt, t) => { s.userData.ecg.redraw(t); const p = PP(lt, i); animPerson(me, 'idle', t, { eye: p < 0.35 ? 'closed' : p < 0.45 ? 'half' : 'open' }); look(cam, lerp3([2.4, 2.4, 2.6], [0.7, 1.35, 0.25], sm(p)), lerp3([0, 0.7, 0], [0, 0.9, -0.75], sm(p))); } }; },
  doctor: (i) => { const s = hospital(); calendar2036(s); const me = person(GOWN); lie(me); s.add(me); const doc = person({ coat: true, shirt: 0x3a8ad0, hair: 0x9a9a9a, glasses: true, skin: 0xd8a27a }); doc.position.set(-0.95, 0, 0.1); doc.rotation.y = Math.PI / 2 - 0.4; s.add(doc); const cam = cam3(44);
    return { scene: s, cam, update: (lt, t) => { s.userData.ecg.redraw(t); animPerson(me, 'idle', t, { eye: 'open' }); animPerson(doc, PP(lt, i) > 0.55 ? 'point' : 'idle', t, { sync: true }); look(cam, [1.6 - PP(lt, i) * 0.4, 1.8, 3.4], [-0.9, 1.5, -1.0]); } }; },
  shock: (i) => { const s = hospital(); const me = person(GOWN); lie(me); s.add(me); const cam = cam3(38);
    return { scene: s, cam, update: (lt, t) => { s.userData.ecg.redraw(t * 3); animPerson(me, 'idle', t, { eye: 'big', shocked: true }); const z = sm(PP(lt, i, 0, 0.6)); look(cam, lerp3([0.25, 1.9, 0.6], [0.08, 1.35, 0.2], z), [0, 0.85, -0.78]); } }; },
  mom: (i) => { const s = hospital(); const me = person(GOWN); lie(me); s.add(me); const mom = person({ shirt: 0xff8fb8, pants: 0x6a4a8a, hair: 0xf2f2f2, style: 'bun', skin: 0xf0c49e }); s.add(mom); const cam = cam3(46);
    return { scene: s, cam, update: (lt, t) => { s.userData.ecg.redraw(t); const p = sm(PP(lt, i, 0, 0.7)); mom.position.set(-2.4 + p * 1.4, 0, 1.6 - p * 1.0); mom.rotation.y = Math.PI / 2 - 0.5; animPerson(mom, p < 0.99 ? 'walk' : 'hug', t); animPerson(me, 'idle', t, { eye: 'big' }); look(cam, [2.2, 2.0, 3.6], [-0.8, 1.2, 0.3]); } }; },
  brother: (i) => { const s = hospital(); const me = person(GOWN); me.position.set(0.55, 0, 1.7); s.add(me); const bro = person({ shirt: 0x2db84b, pants: 0x333344, hair: 0x2a1a0c, beard: true, scale: 1.2, skin: 0xe2b089 }); bro.position.set(-0.45, 0, 1.75); s.add(bro); const cam = cam3(44);
    return { scene: s, cam, update: (lt, t) => { s.userData.ecg.redraw(t); animPerson(me, PP(lt, i) > 0.4 ? 'shock' : 'idle', t, { eye: 'big', shocked: PP(lt, i) > 0.4 }); animPerson(bro, 'wave', t); look(cam, [0.2, 1.7, 5.2 - PP(lt, i) * 0.8], [0, 1.5, 1.7]); } }; },
  museum: (i) => { const s = museum(); const me = person(YOU); me.position.set(-1.0, 0, 0.9); me.rotation.y = Math.PI / 2 + 0.5; s.add(me); const cam = cam3(44);
    return { scene: s, cam, update: (lt, t) => { s.userData.phone.rotation.y = t * 0.8; animPerson(me, PP(lt, i) > 0.3 ? 'point' : 'idle', t, { eye: 'big' }); const a = -0.15 + lt * 0.12; look(cam, [Math.sin(a) * 4.2, 1.6, Math.cos(a) * 4.2], [-0.4, 1.2, 0.3]); } }; },
  car: (i) => { const s = streetDay(); const me = person(YOU); me.position.set(0.4, 0.15, 2.5); s.add(me); const cam = cam3(46);
    return { scene: s, cam, update: (lt, t) => { const p = PP(lt, i); s.userData.car.position.set(-7 + p * 12, 0, 0); s.userData.lidar.rotation.y = t * 8; me.rotation.y = Math.atan2(s.userData.car.position.x - me.position.x, -2.5) * 0.6 + Math.PI; animPerson(me, 'shock', t, { eye: 'big', shocked: true }); look(cam, [1.5, 1.6, 6.5], [0.3, 1.0, 0.5]); } }; },
  rehook: (i) => { const s = hospital(); const me = person(GOWN); me.position.set(0, 0, 1.8); s.add(me); const cam = cam3(44); const red = new THREE.PointLight(0xff2020, 0, 12); red.position.set(0, 2.8, 2); s.add(red);
    return { scene: s, cam, update: (lt, t) => { s.userData.ecg.redraw(t * 4); red.intensity = Math.floor(lt * 6) % 2 ? 2.5 : 0.6; s.userData.hemi.intensity = 0.35; animPerson(me, 'shock', t, { eye: 'big', shocked: true }); look(cam, [0, 1.6, 5.4 - lt * 0.5], [0, 1.4, 1.8]); } }; },
  social: (i) => { let val = 0; const s = screenRoom((g, tt) => {
      g.fillStyle = '#f4f6fa'; g.fillRect(0, 0, 360, 680); g.fillStyle = '#ff3ea5'; g.fillRect(0, 0, 360, 90); g.fillStyle = '#fff'; g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.fillText('REDES', 180, 60);
      faceDraw(g, 180, 200, 70, 'happy'); g.fillStyle = '#111'; g.font = 'bold 30px sans-serif'; g.fillText('@VOCÊ', 180, 310);
      g.save(); g.translate(180, 470); g.rotate(tt * 6); g.strokeStyle = '#ff3ea5'; g.lineWidth = 12; g.beginPath(); g.arc(0, 0, 50, 0, 4.5); g.stroke(); g.restore(); g.fillStyle = '#555'; g.font = 'bold 26px sans-serif'; g.fillText('CARREGANDO...', 180, 590); });
    const me = person(YOU); me.position.set(1.0, 0, 0.8); me.rotation.y = -0.6; s.add(me); const cam = cam3(44);
    return { scene: s, cam, update: (lt, t) => { s.userData.tex.redraw(t); animPerson(me, 'point', t, { eye: 'open' }); look(cam, [0.6, 1.7, 4.0 - PP(lt, i) * 0.6], [0.2, 1.5, -0.4]); } }; },
  notif: (i) => { const s = screenRoom((g, tt) => {
      const v = Math.floor(sm(clamp(tt, 0, 1)) * 180000); g.fillStyle = '#f4f6fa'; g.fillRect(0, 0, 360, 680); g.fillStyle = '#ff3ea5'; g.fillRect(0, 0, 360, 90); g.fillStyle = '#fff'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.fillText('NOTIFICAÇÕES', 180, 58);
      for (let k = 0; k < 7; k++) { g.fillStyle = '#fff'; g.fillRect(16, 110 + k * 64, 328, 54); g.fillStyle = ['#ff3ea5', '#1e6bff', '#16b84e', '#ffb000'][k % 4]; g.beginPath(); g.arc(46, 137 + k * 64, 18, 0, 7); g.fill(); g.fillStyle = '#555'; g.fillRect(76, 126 + k * 64, 200, 10); g.fillRect(76, 144 + k * 64, 140, 8); }
      g.fillStyle = '#e0262b'; g.beginPath(); g.arc(180, 590, 76, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 34px sans-serif'; g.fillText(v.toLocaleString('pt-BR'), 180, 602); });
    const me = person(YOU); me.position.set(1.05, 0, 0.8); me.rotation.y = -0.6; s.add(me); const cam = cam3(42);
    return { scene: s, cam, update: (lt, t) => { s.userData.tex.redraw(PP(lt, i, 0.05, 0.85)); s.userData.phone.position.x = Math.sin(t * 40) * (PP(lt, i) > 0.2 ? 0.02 : 0); animPerson(me, 'shock', t, { eye: 'big', shocked: true }); look(cam, [0.4, 1.7, 3.6], [0.1, 1.5, -0.4]); } }; },
  meme: (i) => { const s = screenRoom((g, tt) => {
      g.fillStyle = '#111'; g.fillRect(0, 0, 360, 680); g.fillStyle = '#cfe9ef'; g.fillRect(20, 150, 320, 340); faceDraw(g, 180, 320, 110, 'sleep');
      g.font = 'bold 34px Impact, sans-serif'; g.textAlign = 'center'; g.lineWidth = 6; g.strokeStyle = '#000'; g.fillStyle = '#fff';
      [['EU DEPOIS DE', 70], ['"SÓ MAIS 5 MINUTINHOS"', 120], ['10 ANOS DEPOIS:', 560]].forEach(([tx, y]) => { g.strokeText(tx, 180, y); g.fillText(tx, 180, y); });
      g.fillStyle = '#ff3366'; g.font = 'bold 30px sans-serif'; g.fillText('♥ 2,4 MI', 180, 630); }, 0x2a1030);
    const me = person(YOU); me.position.set(1.05, 0, 0.9); me.rotation.y = -0.6; s.add(me); const cam = cam3(44);
    return { scene: s, cam, update: (lt, t) => { animPerson(me, 'shock', t, { eye: 'big', shocked: true }); const a = Math.sin(t * 0.8) * 0.3; look(cam, [a, 1.7, 3.8], [0.1, 1.5, -0.4]); } }; },
  famous: (i) => { const s = billboardCity(g => { g.fillStyle = '#ffd400'; g.fillRect(0, 0, 640, 400); faceDraw(g, 150, 200, 120, 'cool'); g.fillStyle = '#111'; g.font = 'bold 52px Impact, sans-serif'; g.textAlign = 'left'; ['O CARA QUE', 'DORMIU', '10 ANOS'].forEach((tx, k) => g.fillText(tx, 300, 120 + k * 80)); });
    const me = person(YOU); me.position.set(0, 0, 0.5); s.add(me); const crowd = [];
    for (let k = 0; k < 6; k++) { const p = person({ shirt: [0x1e6bff, 0x16b84e, 0x8a3ffc, 0xff3ea5, 0xffb000, 0x00b8b0][k], hair: [0x111111, 0x6a3418, 0xf2d16b, 0x2a1a0c][k % 4], skin: [0xf5c9a3, 0xc98a5a, 0x8d5a3b, 0xe9a877][k % 4] }); const a = -1.1 + k * 0.44; p.position.set(Math.sin(a) * 2.2, 0, 0.5 + Math.cos(a) * 2.2); p.rotation.y = a + Math.PI; s.add(p); const fl = bx(0.08, 0.14, 0.02, emis(0xffffff)); p.userData.P.armR.add(fl); fl.position.set(0, -0.62, 0.08); crowd.push([p, fl]); }
    const cam = cam3(46);
    return { scene: s, cam, update: (lt, t) => { animPerson(me, 'cheer', t, { eye: 'open' }); crowd.forEach(([p, fl], k) => { animPerson(p, 'point', t + k); fl.material = emis(Math.floor(t * 6 + k * 1.7) % 4 === 0 ? 0xffffff : 0x333333); }); look(cam, [0, 2.2, 6.4 - PP(lt, i) * 0.8], [0, 2.4, -3]); } }; },
  stickers: (i) => { const s = baseScene(0x8a3ffc); s.userData.hemi.intensity = 0.8; bx(14, 0.05, 14, 0x6a2fcf, 0, -0.025, 0, s); const me = person(YOU); s.add(me);
    const stk = ['happy', 'cool', 'sleep', 'shock', 'happy', 'cool'].map((mode, k) => { const tex = texCanvas(256, 256, g => { g.clearRect(0, 0, 256, 256); g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); faceDraw(g, 128, 128, 96, mode); }); const p = plane(0.8, 0.8, tex, 0, 0, 0, s); return p; });
    const cam = cam3(46);
    return { scene: s, cam, update: (lt, t) => { animPerson(me, 'cheer', t, { eye: 'open' }); stk.forEach((p, k) => { const a = t * 0.9 + k * Math.PI / 3; p.position.set(Math.cos(a) * 1.6, 1.3 + Math.sin(t * 2 + k) * 0.4 + (k % 2) * 0.6, Math.sin(a) * 1.6); p.lookAt(cam.position); }); look(cam, [0, 1.6, 5.2], [0, 1.4, 0]); } }; },
  cta: (i) => { const s = streetDay(); s.userData.car.position.set(-20, 0, 0); const me = person(YOU); me.position.set(0, 0.15, 2.3); s.add(me); const cam = cam3(44);
    return { scene: s, cam, update: (lt, t) => { animPerson(me, 'wave', t, { eye: 'open' }); look(cam, [0, 1.6, 6.2], [0, 1.3, 2.3]); } }; },
};
const OBJ = {}; const get = (k, i) => OBJ[k + i] || (OBJ[k + i] = BUILD[k](i));
const sc = (k, i, extra) => Object.assign({ draw: (c, lt, t) => draw3d(c, get(k, i), lt, t) }, extra);

const SCENES = [
  sc('hookBed', 0, { over: (c, lt) => seal(c, 'E SE...?', 540, 230, pop(lt - 0.05), '#ffd400', -0.08, 150), cap: [['Em coma por', 0], ['DEZ ANOS?', 1]] }),
  sc('street', 1, { over: (c, lt) => { const d = DURS[1] || 3.5; const k = clamp((lt - (d - 1.0)) / 0.4, 0, 1); if (k > 0) { c.fillStyle = `rgba(255,255,255,${k})`; c.fillRect(0, 0, W, H); } if (lt > d - 0.4) { c.fillStyle = `rgba(0,0,0,${clamp((lt - (d - 0.4)) / 0.3, 0, 1)})`; c.fillRect(0, 0, W, H); } }, cap: [['Um segundo olhando o celular...', 0], ['E TUDO APAGOU.', 1, 1.8]] }),
  sc('wake', 2, { cap: [['Você acorda num', 0], ['QUARTO DE HOSPITAL.', 1]] }),
  sc('doctor', 3, { over: (c, lt) => seal(c, '2036', 540, 240, pop(lt - 2.6), '#e0262b', -0.05, 150, '#fff'), cap: [['Hoje é primeiro de março...', 0], ['DE 2036.', 1, 2.6]] }),
  sc('shock', 4, { shake: lt => lt < 0.6 ? 1.0 : 0, over: (c, lt) => seal(c, '10 ANOS!', 540, 250, pop(lt - 0.2), '#ffd400', -0.05, 150), cap: [['Você perdeu', 0], ['DEZ ANOS.', 1]] }),
  sc('mom', 5, { over: (c, lt) => seal(c, 'MÃE?!', 540, 250, pop(lt - 1.6), '#fff', -0.05, 140, '#ff3ea5'), cap: [['Sua mãe... com o', 0], ['CABELO BRANQUINHO.', 1, 1.8]] }),
  sc('brother', 6, { over: (c, lt) => seal(c, 'COM BARBA?!', 540, 250, pop(lt - 2.0), '#2db84b', -0.05, 120, '#fff'), cap: [['Seu irmão mais novo... agora', 0], ['TEM BARBA!', 1, 2.2]] }),
  sc('museum', 7, { over: (c, lt) => seal(c, 'PEÇA DE MUSEU', 540, 250, pop(lt - 1.0), '#ffd400', -0.05, 110), cap: [['O seu celular virou', 0], ['PEÇA DE MUSEU.', 1]] }),
  sc('car', 8, { over: (c, lt) => seal(c, 'SEM MOTORISTA!', 540, 250, pop(lt - 1.0), '#1e6bff', -0.05, 110, '#fff'), cap: [['E os carros...', 0], ['ANDAM SOZINHOS.', 1, 1.2]] }),
  sc('rehook', 9, { shake: shout(0.6), over: (c, lt) => { const s = pop(lt - 0.05); c.save(); c.translate(540, 360); c.scale(s, s); outlined(c, 'MAS O PIOR...', 0, 0, 150, '#fff', INK, 34); c.restore(); }, cap: [] }),
  sc('rehook', 10, { shake: shout(0.8), over: (c, lt) => { const s = pop(lt - 0.05); c.save(); c.translate(540, 330); c.scale(s, s); outlined(c, 'AINDA ESTAVA', 0, -90, 120, '#fff', INK, 30); outlined(c, 'POR VIR...', 0, 60, 150, '#ffd400', INK, 34); c.restore(); }, cap: [] }),
  sc('social', 11, { cap: [['Você abre as suas', 0], ['REDES SOCIAIS...', 1]] }),
  sc('notif', 12, { shake: lt => lt > 0.5 ? 0.4 : 0, over: (c, lt) => seal(c, 'NÃO LIDAS', 540, 250, pop(lt - 0.4), '#e0262b', -0.05, 120, '#fff'), cap: [['180 MIL', 1], ['mensagens não lidas.', 0]] }),
  sc('meme', 13, { over: (c, lt) => seal(c, 'VIROU MEME!', 540, 250, pop(lt - 1.6), '#ffd400', -0.05, 130), cap: [['Sua última foto virou', 0], ['MEME NO MUNDO INTEIRO.', 1, 1.6]] }),
  sc('famous', 14, { over: (c, lt) => seal(c, 'FAMOSO!', 540, 250, pop(lt - 1.8), '#ff3ea5', -0.05, 140, '#fff'), cap: [['O famoso...', 0], ['CARA QUE DORMIU 10 ANOS.', 1, 1.6]] }),
  sc('stickers', 15, { over: (c, lt) => seal(c, 'FIGURINHA!', 540, 250, pop(lt - 0.6), '#3dff6e', -0.05, 130, '#111'), cap: [['Tem até', 0], ['FIGURINHA SUA', 1], ['no celular de todo mundo.', 0]] }),
  sc('cta', 16, { over: (c, lt, d, t) => { const p1 = 1 + 0.07 * Math.sin(t * 9), p2 = 1 + 0.07 * Math.sin(t * 9 + Math.PI);
      buttonX(c, 'COMER TUDO', 285, 760, pop(lt - 0.2) * p1, '#ff6b35'); buttonX(c, 'VER AS REDES', 795, 760, pop(lt - 0.35) * p2, '#ff3ea5'); seal(c, 'E VOCÊ?', 540, 260, pop(lt - 0.05), '#ffd400', -0.05, 150); },
    cap: [['O que faria primeiro depois de 10 anos?', 0], ['COMENTA!', 1]] }),
];
const SC = SCENES.slice();
if (window.TIMING) { if (TIMING.durs.length !== SC.length) throw new Error('timing ' + TIMING.durs.length + ' vs ' + SC.length); SC.forEach((s, i) => s.d = TIMING.durs[i]); }
else SC.forEach(s => s.d = 2);
