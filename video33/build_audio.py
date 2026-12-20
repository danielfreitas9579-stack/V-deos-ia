"""Vídeo 33: tempos, trilha sombria de piano, efeitos (moscas, risada, prato, coração) e mixagem."""
import json, os
import numpy as np, soundfile as sf
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, 'audio'); SR = 44100
J = json.load(open(os.path.join(D, 'lines.json'))); L = J['lines']; META = J['meta']
LEAD = 1.2; GAP = 0.45; SCGAP = 1.1; TAIL = 3.2
t = LEAD; lines = []; scenes = {}; prev = None
for sc, key, who, cap in META:
    if prev is not None and sc != prev: t += SCGAP
    scenes.setdefault(sc, [t, t]); lines.append(dict(key=key, who=who, cap=cap, start=round(t, 3), dur=L[key])); t += L[key]; scenes[sc][1] = t; t += GAP; prev = sc
TOTAL = round(t - GAP + TAIL, 2)
sc_list = []; ks = sorted(scenes)
for i, s in enumerate(ks):
    a = 0 if i == 0 else (scenes[ks[i - 1]][1] + scenes[s][0]) / 2; b = TOTAL if i == len(ks) - 1 else (scenes[s][1] + scenes[ks[i + 1]][0]) / 2
    sc_list.append([round(a, 3), round(b, 3)])
open(os.path.join(D, 'timing.js'), 'w').write('window.TIMING = ' + json.dumps(dict(total=TOTAL, lines=lines, scenes=sc_list), ensure_ascii=False) + ';\n')
print('TOTAL', TOTAL, sc_list)
N = int(SR * TOTAL); tt = np.arange(N) / SR; rng = np.random.default_rng(3)
def put(b, s, at):
    i = int(at * SR); j = min(len(b), i + len(s))
    if j > i: b[i:j] += s[:j - i]
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def piano(f, d, a):
    x = np.arange(int(SR * d)) / SR; env = np.exp(-x * 2.2) * np.minimum(1, x / 0.005)
    return (np.sin(2 * np.pi * f * x) + 0.4 * np.sin(4 * np.pi * f * x) * np.exp(-x * 3) + 0.15 * np.sin(6 * np.pi * f * x) * np.exp(-x * 5)) * env * a
# trilha: piano lento em lá menor; na cena do espelho em diante, sobe para acordes mais esperançosos
mus = np.zeros(N); beat = 60 / 70
SAD = [(45, [57, 60, 64]), (41, [57, 60, 65]), (48, [55, 60, 64]), (43, [55, 59, 62])]
HOPE = [(41, [57, 60, 65, 69]), (48, [55, 60, 64, 67]), (43, [55, 59, 62, 67]), (45, [57, 60, 64, 69])]
hope_at = sc_list[3][0]; tm = 0.3; bar = 0
while tm < TOTAL:
    prog = HOPE if tm >= hope_at else SAD; r, ch = prog[bar % 4]
    put(mus, piano(hz(r), beat * 4, 0.3), tm)
    for k in range(8):
        n = ch[[0, 1, 2, 1, len(ch) - 1, 1, 2, 1][k] % len(ch)] + 12
        put(mus, piano(hz(n), beat * 2, 0.11 if tm < hope_at else 0.13), tm + k * beat / 2)
    tm += 4 * beat; bar += 1
drone = np.sin(2 * np.pi * hz(33) * tt) * 0.06 + np.sin(2 * np.pi * hz(40) * tt) * 0.03
vinyl = rng.standard_normal(N) * 0.004; cr = rng.random(N) < 0.00012; vinyl[cr] += rng.standard_normal(cr.sum()) * 0.25
mus = mus + drone + vinyl
mus *= np.clip(tt / 1.5, 0, 1) * np.clip((TOTAL - tt) / 2, 0, 1)
fx = np.zeros(N)
def tone(f, d, a, dec=6):
    x = np.arange(int(SR * d)) / SR; return np.sin(2 * np.pi * f * x) * np.exp(-x * dec) * a
def buzz(at, d=2.5, a=0.05):
    x = np.arange(int(SR * d)) / SR; f = 210 + 30 * np.sin(2 * np.pi * 3.1 * x) + 15 * np.sin(2 * np.pi * 7.3 * x)
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (0.6 + 0.4 * np.sin(2 * np.pi * 1.3 * x)) * np.minimum(1, x / 0.2) * np.minimum(1, (d - x) / 0.3); put(fx, s * a, at)
def clank(at, a=0.25):
    for f in (1900, 2700, 3900): put(fx, tone(f, 0.5, a / 3, 9), at)
def laugh(at, a=0.2):
    for k in range(5):
        x = np.arange(int(SR * 0.13)) / SR; f = 300 - k * 12; s = np.sin(2 * np.pi * f * x) * np.sin(np.pi * x / 0.13) * (1 + 0.5 * rng.standard_normal(len(x)) * 0.3); put(fx, s * a, at + k * 0.17)
def heart(at, a=0.5):
    for o in (0, 0.22):
        x = np.arange(int(SR * 0.18)) / SR; put(fx, np.sin(2 * np.pi * (60 - 20 * x) * x) * np.exp(-x * 20) * a, at + o)
def whoosh(at, a=0.2):
    n = rng.standard_normal(int(SR * 0.6)); y = np.zeros_like(n); acc = 0
    for i in range(len(n)): acc += 0.08 * (n[i] - acc); y[i] = acc
    x = np.arange(len(n)) / SR; put(fx, y * np.sin(np.pi * x / 0.6) * a * 6, at)
def ding(at, a=0.15):
    for k, m in enumerate([76, 81, 84, 88]): put(fx, tone(hz(m), 1.0, a, 3), at + k * 0.08)
LN = {l['key']: l for l in lines}
buzz(LN['b2']['start'] - 0.4, 3.0); clank(LN['c2']['start'] + 0.1); laugh(LN['c2']['start'] + LN['c2']['dur'] + 0.05)
for k in range(5): heart(LN['c3']['start'] + LN['c3']['dur'] + 0.2 + k * 0.9, 0.45)
for s in sc_list[1:]: whoosh(s[0] - 0.25)
ding(LN['e0']['start'] + 1.2); ding(LN['f1']['start'] + 0.2, 0.1)
narr = np.zeros(N)
for l in lines:
    s, sr = sf.read(os.path.join(A, 'lines', l['key'] + '.wav')); s = s if s.ndim == 1 else s.mean(1); put(narr, s, l['start'])
env = np.convolve((np.abs(narr) > 0.02).astype(float), np.ones(int(SR * 0.25)) / int(SR * 0.25), 'same')
mus = mus * (1 - 0.45 * np.clip(env * 3, 0, 1))
mus = mus / (np.abs(mus).max() or 1) * 0.32
mix = narr + mus + np.clip(fx, -1, 1) * 0.5
mix = mix / np.abs(mix).max() * 0.92
sf.write(os.path.join(A, 'mix.wav'), np.stack([mix, mix], 1), SR); print('mix ok')
