// Vídeo 11: "E SE VOCÊ GANHASSE 1 CENTAVO A CADA MILISSEGUNDO?" — palitinhos com cenário
const DURS = (window.TIMING && TIMING.durs) || [];
const EV = {};
const ME = { cap: '#ff6b35' };
const me = (o = {}) => Object.assign({}, ME, o);
const P = (lt, i, a = 0, b = 1) => clamp((lt / (DURS[i] || 3) - a) / (b - a), 0, 1);
const shout = (amp = 1) => () => amp;
function fly(lt, t0, dur, from, to) {
  const p = clamp((lt - t0) / dur, 0, 1), e = easeOutBack(p); if (lt < t0) return null;
  let sx = 1, sy = 1; if (p < 0.6) { sx = 0.8; sy = 1.25; } else { const q = (lt - t0 - dur * 0.6) / 0.25; if (q < 1) { const k = Math.sin(q * Math.PI) * 0.3; sx = 1 + k; sy = 1 - k; } }
  return { x: lerp(from[0], to[0], e), y: lerp(from[1], to[1], e), sx, sy };
}

const SCENES = [
  // 0 gancho
  { draw: (c, lt, t) => { city(c, t); tree(c, 120, 1); tree(c, 980, 0.9); coinRain(c, t, 50, 1, 0.9); stick(c, 540, GY + 80, 1.6, 'cheer', t, me({ expr: 'happy' })); },
    over: (c, lt) => { seal(c, 'E SE...?', 540, 230, pop(lt - 0.05), '#ffd400', -0.08, 150); counter(c, lt * 10, 470, 0.85 * pop(lt - 0.2)); },
    cap: [['1 CENTAVO', 1], ['a cada', 0], ['MILISSEGUNDO?', 1]] },
  // 1 um centavinho
  { draw: (c, lt, t) => { city(c, t); tree(c, 160, 1.1); stick(c, 420, GY + 80, 1.6, 'hold', t, me({ expr: 'sad' })); cent(c, 760, 900, 110 * pop(lt - 0.2, 0.3), Math.sin(t * 2) * 0.2, Math.cos(t * 3)); },
    over: (c, lt) => seal(c, 'SÓ 1 CENTAVO?', 540, 250, pop(lt - 0.6), '#fff', -0.05, 110, '#e0262b'),
    cap: [['Parece pouco, né?', 0], ['UM CENTAVINHO.', 1]] },
  // 2 mil milissegundos
  { draw: (c, lt, t) => { room(c, '#e9e1d4', '#c9a77a'); windowFrame(c, 640, 260, 340, 300, 'day', t); stick(c, 260, GY + 60, 1.4, 'point', t, me({ expr: 'shocked' })); stopwatch(c, 680, 1000, 1.1, t); },
    over: (c, lt) => { const v = Math.min(1000, Math.floor(lt * 450)); seal(c, v + ' ms', 540, 250, pop(lt - 0.05), '#111', -0.04, 130, '#3dff6e'); },
    cap: [['Um segundo tem', 0], ['MIL MILISSEGUNDOS.', 1]] },
  // 3 dez reais por segundo
  { draw: (c, lt, t) => { city(c, t); bills(c, t, 22); stick(c, 540, GY + 80, 1.7, 'cheer', t, me({ expr: 'happy' })); },
    over: (c, lt) => { seal(c, 'R$ 10 POR SEGUNDO', 540, 260, pop(lt - 0.4), '#16b84e', -0.04, 100, '#fff'); },
    cap: [['Ou seja:', 0], ['DEZ REAIS POR SEGUNDO!', 1]] },
  // 4 enquanto lê essa frase
  { draw: (c, lt, t) => { room(c, '#d9e6f2', '#a8774a'); windowFrame(c, 640, 240, 340, 300, 'day', t); rr(c, 120, GY - 260, 600, 260, 50); fillStroke(c, '#4f6d8f', 12); stick(c, 360, GY - 120, 1.3, 'sit', t, me({ expr: 'happy' })); phoneIcon(c, 470, GY - 420, 0.9); coinRain(c, t, 18, 4, 0.8, [100, 900, -100, GY - 200]); },
    over: (c, lt) => counter(c, lt * 10, 560, 0.9),
    cap: [['Enquanto você lê essa frase, já ganhou uns', 0], ['TRINTA REAIS.', 1]] },
  // 5 pastel em menos de 1 segundo
  { draw: (c, lt, t) => { sky(c, 'day', t); ground(c, '#9a8b74'); pastelStand(c, 640, 1.0); stick(c, 220, GY + 60, 1.5, lt > 1.2 ? 'cheer' : 'walk', t, me({ expr: 'happy' })); const f = fly(lt, 1.0, 0.35, [640, 1000], [260, 820]); if (f) pastelIcon(c, f.x, f.y, 0.8 * f.sx); },
    over: (c, lt) => timerBox(c, '0,8 s', 820, 300, pop(lt - 0.9)),
    cap: [['Um pastel? Pago em', 0], ['MENOS DE UM SEGUNDO.', 1]] },
  // 6 um minuto: 600
  { draw: (c, lt, t) => { city(c, t, 'day'); bigClock(c, 540, 820, 1.0, t, 6); stick(c, 220, GY + 80, 1.3, 'dance', t, me({ expr: 'happy' })); stick(c, 880, GY + 80, 1.3, 'dance', t, { seed: 2, expr: 'happy' }); },
    over: (c, lt) => counter(c, Math.min(600, Math.round(P(lt, 6, 0.1, 0.8) * 600)), 300, 0.9, '1 MINUTO'),
    cap: [['Um minuto:', 0], ['SEISCENTOS REAIS.', 1]] },
  // 7 13 min: celular
  { draw: (c, lt, t) => { room(c, '#ffffff', '#d6dde3'); shelf(c, 80, 700, 920, 5, '#222'); shelf(c, 80, 1050, 920, 5, '#ddd'); rr(c, 300, GY - 260, 480, 260, 20); fillStroke(c, '#1e6bff', 12); stick(c, 540, GY + 60, 1.4, 'hold', t, me({ expr: 'happy', hand: (cx) => phoneIcon(cx, 0, -60, 0.8) })); },
    over: (c, lt) => timerBox(c, '13 MIN', 540, 260, pop(lt - 0.3)),
    cap: [['Em treze minutos:', 0], ['UM CELULAR NOVINHO.', 1]] },
  // 8 menos de 3h: carro zero
  { draw: (c, lt, t) => { city(c, t); const x = lerp(-300, 640, easeOut(P(lt, 8, 0.15, 0.7))); car(c, x, GY + 150, 1.3, '#e0262b', t, t * 8); c.save(); c.beginPath(); c.rect(0, 0, W, GY + 40); c.clip(); stick(c, x + 20, GY - 20, 0.7, 'cheer', t, me({ expr: 'cool' })); c.restore(); car(c, x, GY + 150, 1.3, 'rgba(0,0,0,0)', t, t * 8); },
    over: (c, lt) => { timerBox(c, '2h47', 540, 260, pop(lt - 0.3)); seal(c, 'ZERO KM', 540, 440, pop(lt - 1.6), '#fff', 0.05, 100, '#e0262b'); },
    cap: [['Em menos de três horas:', 0], ['UM CARRO ZERO.', 1]] },
  // 9 uma noite de sono
  { draw: (c, lt, t) => { room(c, '#1f2a55', '#3a2a22'); windowFrame(c, 620, 220, 360, 320, 'night', t); bed(c, 520, 1.0); lying(c, 760, GY - 230, 1.0, t, me({ expr: 'sleep' })); rr(c, 140, GY - 250, 600, 120, 40); fillStroke(c, '#2f7f9a', 12);
      c.font = '90px Luckiest'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('z', 860 + Math.sin(t * 2) * 20, 760 - (t * 60 % 120)); coinRain(c, t, 16, 9, 0.5, [100, 900, -100, GY - 300]); },
    over: (c, lt) => counter(c, Math.round(easeOut(P(lt, 9, 0.05, 0.85)) * 288000), 300, 0.9, '8 HORAS DORMINDO'),
    cap: [['Uma noite de sono...', 0], ['R$ 288 MIL!', 1]] },
  // 10 compra uma casa
  { draw: (c, lt, t) => { sky(c, 'day', t); ground(c, '#5fbf4e'); tree(c, 100, 1); tree(c, 980, 1.1); house(c, 560, 1.15); stick(c, 220, GY + 90, 1.4, 'cheer', t, me({ expr: 'happy' })); const s = pop(lt - 1.0); if (s) sign(c, 'VENDIDA!', 860, GY - 40, 300 * s, 140 * s, '#ffd400', -0.1, 56 * s); },
    over: (c, lt) => seal(c, 'BOM DIA!', 540, 250, pop(lt - 0.2), '#fff', -0.05, 110, '#ff6b35'),
    cap: [['Você acorda... e', 0], ['COMPRA UMA CASA.', 1]] },
  // 11 um mês
  { draw: (c, lt, t) => { city(c, t, 'sunset'); const h = 200 + easeOut(P(lt, 11, 0, 0.8)) * 380; coinPile(c, 540, GY + 60, 900, h); stick(c, 540, GY + 60 - h * 1.0, 1.1, 'cheer', t, me({ expr: 'happy' })); bills(c, t, 14, 5); },
    over: (c, lt) => counter(c, Math.round(easeOut(P(lt, 11, 0.05, 0.85)) * 25920000), 300, 0.85, '1 MÊS'),
    cap: [['Em um mês: quase', 0], ['26 MILHÕES.', 1]] },
  // 12 um ano: mansão
  { draw: (c, lt, t) => { sky(c, 'day', t); ground(c, '#5fbf4e'); mansion(c, t); stick(c, 260, GY + 220, 1.1, 'dance', t, me({ expr: 'cool' })); confetti(c, t, 40, 3); },
    over: (c, lt) => counter(c, Math.round(easeOut(P(lt, 12, 0.05, 0.85)) * 315360000), 300, 0.75, '1 ANO'),
    cap: [['Em um ano:', 0], ['315 MILHÕES DE REAIS!', 1]] },
  // 13 bilionário
  { draw: (c, lt, t) => { rays(c, 540, 900, 'gold', t); throne(c, 540, 1.1); stick(c, 540, GY - 160, 1.3, 'cheer', t, me({ expr: 'cool', crown: true })); for (let i = 0; i < 5; i++) firework(c, [200, 880, 540, 180, 900][i], [500, 480, 420, 1000, 980][i], i * 0.4, lt, ['#fff', '#ffd400', '#ff3ea5', '#4dcfff', '#fff'][i], i); },
    over: (c, lt) => { seal(c, 'BILIONÁRIO', 540, 250, pop(lt - 1.4), '#ffd400', -0.05, 130); timerBox(c, '3,2 ANOS', 540, 440, pop(lt - 0.6), '#3dff6e'); },
    cap: [['Pouco mais de três anos...', 0], ['VOCÊ VIRA BILIONÁRIO.', 1, 1.4]] },
  // 14 rehook
  { shake: shout(0.6),
    draw: (c, lt, t) => { city(c, t, 'storm'); c.fillStyle = Math.floor(lt * 6) % 2 ? 'rgba(200,0,0,0.25)' : 'rgba(0,0,0,0)'; c.fillRect(0, 0, W, H); stick(c, 540, GY + 80, 1.6, 'shocked', t, me({ expr: 'shocked' })); },
    over: (c, lt) => { const s = pop(lt - 0.05); c.save(); c.translate(540, 360); c.scale(s, s); outlined(c, 'MAS O PIOR...', 0, 0, 150, '#fff', INK, 34); c.restore(); }, cap: [] },
  // 15
  { shake: shout(0.8),
    draw: (c, lt, t) => { city(c, t, 'storm'); c.fillStyle = Math.floor(lt * 6) % 2 ? 'rgba(0,0,0,0)' : 'rgba(200,0,0,0.25)'; c.fillRect(0, 0, W, H); coinRain(c, t, 10, 7, 0.5, [0, W, -100, 600]); stick(c, 540, GY + 80, 1.6, 'shocked', t, me({ expr: 'sweat' })); },
    over: (c, lt) => { const s = pop(lt - 0.05); c.save(); c.translate(540, 330); c.scale(s, s); outlined(c, 'AINDA ESTAVA', 0, -90, 120, '#fff', INK, 30); outlined(c, 'POR VIR...', 0, 60, 150, '#ffd400', INK, 34); c.restore(); }, cap: [] },
  // 16 moedinhas
  { draw: (c, lt, t) => { city(c, t); coinRain(c, t, 70, 11, 1.2); stick(c, 540, GY + 80, 1.6, 'shocked', t, me({ expr: 'shocked' })); },
    over: (c, lt) => seal(c, 'EM MOEDINHAS!', 540, 260, pop(lt - 1.4), '#f2b632', -0.05, 110, '#5a3a08'),
    cap: [['O dinheiro caía em', 0], ['MOEDINHAS DE 1 CENTAVO!', 1, 1.4]] },
  // 17 na cabeça
  { shake: shout(0.5),
    draw: (c, lt, t) => { city(c, t); const lv = GY + 80 - easeOut(P(lt, 17)) * 260; stick(c, 540, GY + 80, 1.6, 'shocked', t, me({ expr: 'sweat' })); coinRain(c, t, 90, 12, 1.6, [300, 780, -100, GY]); coinSea(c, lv, t); },
    over: (c, lt) => seal(c, '1.000 MOEDAS/S', 540, 260, pop(lt - 0.3), '#fff', -0.05, 100, '#e0262b'),
    cap: [['Mil moedas por segundo...', 0], ['NA SUA CABEÇA!', 1]] },
  // 18 9 toneladas
  { draw: (c, lt, t) => { sky(c, 'day', t); ground(c, '#9a8b74'); const tilt = 0.6 * easeOut(P(lt, 18, 0.3, 0.7)); truck(c, 600, 1.1, t, tilt); coinPile(c, 160, GY + 40, 400, 120 + tilt * 300); stick(c, 900, GY + 80, 1.1, 'shocked', t, me({ expr: 'shocked' })); },
    over: (c, lt) => seal(c, '8,7 TONELADAS', 540, 260, pop(lt - 0.6), '#ffd400', -0.05, 110),
    cap: [['Em uma hora: quase', 0], ['NOVE TONELADAS!', 1]] },
  // 19 casa e rua enchendo
  { draw: (c, lt, t) => { city(c, t); house(c, 540, 1.15); const lv = GY + 100 - easeOut(P(lt, 19, 0, 0.9)) * 700; coinRain(c, t, 40, 13, 1.2); coinSea(c, lv, t); stick(c, 540, lv + 40, 1.0, 'shocked', t, me({ expr: 'shocked' })); },
    over: (c, lt) => seal(c, 'A RUA ENCHEU!', 540, 260, pop(lt - 2.0), '#fff', -0.05, 110, '#e0262b'),
    cap: [['O quarto... a casa...', 0], ['A RUA INTEIRA ENCHEU!', 1, 2.0]] },
  // 20 vizinhos nadando
  { draw: (c, lt, t) => { city(c, t); coinSea(c, 900, t); for (let i = 0; i < 4; i++) swimmer(c, ((t * 80 + i * 300) % 1400) - 150, 960 + (i % 2) * 220, 0.9, t, i); stick(c, 540, 1050, 0.9, 'cheer', t, me({ expr: 'happy' })); },
    over: (c, lt) => seal(c, 'PISCINA DE MOEDA', 540, 260, pop(lt - 0.4), '#3ec1f0', -0.05, 100, '#fff'),
    cap: [['Os vizinhos começaram a', 0], ['NADAR EM MOEDA.', 1]] },
  // 21 800 moedas pro pastel
  { draw: (c, lt, t) => { sky(c, 'day', t); ground(c, '#9a8b74'); pastelStand(c, 640, 1.0); stick(c, 640, GY - 280, 0.9, 'hold', t, { expr: 'sweat', seed: 3 }); coinPile(c, 640, GY - 330, 300, 60 + P(lt, 21) * 80); stick(c, 200, GY + 60, 1.4, 'hold', t, me({ expr: 'sweat' })); for (let i = 0; i < 4; i++) stick(c, 40 - i * 120, GY + 80, 1.1, 'stand', t, { seed: i, expr: 'sad' }); },
    over: (c, lt) => { const v = Math.min(800, Math.floor(P(lt, 21, 0.1, 0.9) * 800)); timerBox(c, v + '/800', 540, 300, pop(lt - 0.2), '#ffd400'); },
    cap: [['Pra pagar um pastel?', 0], ['OITOCENTAS MOEDINHAS.', 1, 1.2]] },
  // 22 ideia genial
  { draw: (c, lt, t) => { room(c, '#e9e1d4', '#c9a77a'); coinSea(c, GY - 60, t); stick(c, 540, GY + 40, 1.6, 'idea', t, me({ expr: 'happy' })); bulb(c, 540, 380, 1.3 * pop(lt - 0.6), t); },
    cap: [['Até que você teve uma', 0], ['IDEIA GENIAL...', 1]] },
  // 23 escorregador pro banco
  { draw: (c, lt, t) => { sky(c, 'day', t); ground(c, '#5fbf4e'); house(c, 170, 0.8); bankBuilding(c, 860, 0.8, false, t); slide(c, t);
      for (let i = 0; i < 14; i++) { const p = ((t * 0.35 + i / 14) % 1); const [x, y] = slidePoint(p); cent(c, x, y - 30, 24, t * 4 + i, Math.cos(t * 8 + i)); }
      const pm = (P(lt, 23, 0.2, 0.9)); const [mx, my] = slidePoint(pm); stick(c, mx, my - 20, 0.6, 'cheer', t, me({ expr: 'happy' })); },
    over: (c, lt) => seal(c, 'ESCORREGADOR DE MOEDAS', 540, 260, pop(lt - 1.4), '#ff3ea5', -0.04, 76, '#fff'),
    cap: [['O maior escorregador de moedas...', 0], ['DIRETO PRO BANCO!', 1, 2.0]] },
  // 24 rico, famoso, banco feliz
  { draw: (c, lt, t) => { sky(c, 'sunset', t); ground(c, '#5fbf4e'); bankBuilding(c, 640, 1.0, true, t); stick(c, 200, GY + 80, 1.3, 'dance', t, me({ expr: 'cool', crown: true })); for (let i = 0; i < 5; i++) firework(c, [220, 860, 540, 180, 900][i], [300, 280, 200, 700, 680][i], i * 0.35, lt, ['#fff', '#ffd400', '#ff3ea5', '#4dcfff', '#fff'][i], i); confetti(c, t, 50, 8); },
    over: (c, lt) => seal(c, 'RICO E FAMOSO', 540, 250, pop(lt - 0.6), '#ffd400', -0.05, 120),
    cap: [['Rico, famoso... e o', 0], ['BANCO MAIS FELIZ DA HISTÓRIA.', 1, 1.6]] },
  // 25 CTA
  { draw: (c, lt, t) => { city(c, t, 'sunset'); coinRain(c, t, 20, 21, 0.6); stick(c, 540, GY + 80, 1.6, 'point', t, me({ expr: 'happy' })); },
    over: (c, lt, d, t) => {
      const p1 = 1 + 0.07 * Math.sin(t * 9), p2 = 1 + 0.07 * Math.sin(t * 9 + Math.PI);
      buttonX(c, 'GASTAR TUDO', 285, 760, pop(lt - 0.2) * p1, '#e0262b');
      buttonX(c, 'GUARDAR TUDO', 795, 760, pop(lt - 0.35) * p2, '#16b84e');
      seal(c, 'E VOCÊ?', 540, 260, pop(lt - 0.05), '#ffd400', -0.05, 150);
    },
    cap: [['Gastaria tudo em quê?', 0], ['COMENTA AÍ!', 1]] },
];
const SC = SCENES.slice();
if (window.TIMING) { if (TIMING.durs.length !== SC.length) throw new Error('timing ' + TIMING.durs.length + ' vs ' + SC.length); SC.forEach((s, i) => s.d = TIMING.durs[i]); }
else SC.forEach(s => s.d = 2);
