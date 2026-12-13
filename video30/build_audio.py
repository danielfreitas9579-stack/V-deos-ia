"""Pixel Ninja especial (Kazer x Walla): tempos, trilha de batalha sintetizada, efeitos e mixagem."""
import json, os, subprocess
import numpy as np, soundfile as sf
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, 'audio')
L = json.load(open(os.path.join(D, 'lines.json'))); MK = json.load(open(os.path.join(D, 'marks.json')))
PLAN = [('s00', 3.0), ('s01', 2.5), ('s02', 3.5), ('s03', 3.0), ('s04', 3.5), ('s05', 5.0), ('s06', 6.0), ('s07', 8.0), ('s08', 6.0), ('s09', 2.0), ('wv1', 1.0), ('k1', 2.0),
        ('s12', 7.0), ('s13', 6.0), ('s14', 1.0), ('kc', 4.0), ('s15', 6.0), ('s16', 2.5), ('s17', 3.0), ('wv2', 2.0), ('s19', 1.5), ('s20', 2.0), ('s21', 2.0), ('s22', 3.0)]
LEAD = 0.32
durs, narr, leads, t = [], [], [], 0.0
for i, (key, gap) in enumerate(PLAN):
    lead = 1.2 if i == 0 else LEAD
    d = lead + L[key] + gap; narr.append([round(t + lead, 3), key]); durs.append(round(d, 3)); leads.append(lead); t += d
TOTAL = round(t, 3)
env = {}
for key in ('wv1', 'k1', 'kc', 'wv2'):
    a, sr = sf.read(os.path.join(A, 'lines', key + '.wav')); hop = sr // 30
    e = [float(np.sqrt(np.mean(a[i:i + hop] ** 2))) for i in range(0, len(a), hop)]; mx = max(e) or 1; env[key] = [round(min(1, v / mx * 1.7), 3) for v in e]
open(os.path.join(D, 'timing.js'), 'w').write('window.TIMING = ' + json.dumps({'durs': durs, 'total': TOTAL, 'narr': narr, 'lines': L, 'lead': leads, 'marks': MK, 'env': env}) + ';\n')
C = [sum(durs[:i]) for i in range(len(durs))]; S = {k: i for i, (k, _) in enumerate(PLAN)}
ST = lambda key: C[S[key]]
AT = lambda key, m: C[S[key]] + leads[S[key]] + MK[key][m]
print('cenas', len(durs), 'total %.2f' % TOTAL)

SR = 44100; rng = np.random.default_rng(7)
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
N = int(SR * (TOTAL + 2)); mus = np.zeros(N)
def put(buf, s, at):
    i = int(at * SR); j = min(len(buf), i + len(s));
    if j > i: buf[i:j] += s[:j - i]
def saw(f, dur, amp):
    tt = np.arange(int(SR * dur)) / SR; w = 2 * ((tt * f) % 1) - 1; env = np.minimum(1, tt / 0.01) * np.minimum(1, (dur - tt) / 0.05); return w * env * amp
def sq(f, dur, amp, duty=0.5):
    tt = np.arange(int(SR * dur)) / SR; w = np.where((tt * f) % 1 < duty, 1.0, -1.0); env = np.minimum(1, tt / 0.005) * np.exp(-tt * 3.0); return w * env * amp
def drum(dur=0.5, f0=90, amp=0.5):
    tt = np.arange(int(SR * dur)) / SR; f = f0 * np.exp(-tt * 6); ph = 2 * np.pi * np.cumsum(f) / SR; return np.sin(ph) * np.exp(-tt * 7) * amp
def lp(x, a=0.08):
    y = np.zeros_like(x); acc = 0.0
    for i in range(len(x)): acc += a * (x[i] - acc); y[i] = acc
    return y
# trilha macabra: drone grave, sino, cordas dissonantes, batida de coração
T_AT = ST('s06'); T_END = ST('s17'); T_RULE = ST('s19')
def sine(f, dur, amp, att=0.5, rel=1.0):
    tt = np.arange(int(SR * dur)) / SR; env = np.minimum(1, tt / att) * np.minimum(1, (dur - tt) / rel); return np.sin(2 * np.pi * f * tt) * env * amp
def bell(f, amp=0.12, dur=4.0):
    tt = np.arange(int(SR * dur)) / SR; s = sum(np.sin(2 * np.pi * f * r * tt) * g * np.exp(-tt * d) for r, g, d in ((1, 1, 0.9), (2.76, 0.5, 1.6), (5.4, 0.25, 2.6), (0.5, 0.6, 0.7))); return s * amp
def pad(f, dur, amp):  # cordas: saw desafinada + filtro
    tt = np.arange(int(SR * dur)) / SR; w = sum(2 * ((tt * f * d) % 1) - 1 for d in (1, 1.004, 0.996)) / 3
    env = np.minimum(1, tt / 1.5) * np.minimum(1, (dur - tt) / 1.5); return lp(w, 0.04) * env * amp * (1 + 0.3 * np.sin(tt * 3))
def heart(at, amp=0.45):
    put(mus, drum(0.35, 55, amp), at); put(mus, drum(0.35, 50, amp * 0.7), at + 0.22)
# drone contínuo em D grave com trítono (G#)
seglen = 8.0; tm = 0.0
while tm < TOTAL:
    put(mus, sine(hz(38), seglen + 1, 0.10, 1.5, 1.5) + sine(hz(38) * 1.003, seglen + 1, 0.08, 1.5, 1.5), tm)
    if tm >= T_AT and tm < T_RULE: put(mus, sine(hz(44), seglen + 1, 0.05, 2, 2), tm)  # trítono durante o ataque
    tm += seglen
# cordas dissonantes (Dm - Bb - Gm - A, com notas de passagem cromáticas)
CH = [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]]
tm = 0.0; k = 0
while tm < TOTAL:
    for n in CH[k % 4]: put(mus, pad(hz(n), 8.5, 0.035), tm)
    if tm > T_AT and tm < T_END: put(mus, pad(hz(CH[k % 4][2] + 13), 8.5, 0.018), tm)  # nona menor em cima, bem dissonante
    tm += 8.0; k += 1
# sino fúnebre
tm = 2.0
while tm < TOTAL - 3:
    put(mus, bell(hz(62), 0.10 if tm < T_AT else 0.07), tm); tm += 8.0 if tm < T_AT or tm > T_RULE else 4.0
# coração antes do ataque e na derrota; tambores lentos e pesados na batalha
tm = 1.0
while tm < TOTAL:
    if tm < T_AT or (T_END <= tm < T_RULE): heart(tm, 0.35); tm += 1.1
    elif tm < T_END:
        put(mus, drum(0.9, 48, 0.6), tm); put(mus, drum(0.6, 70, 0.3), tm + 0.45); put(mus, drum(0.9, 48, 0.5), tm + 0.9); tm += 1.8
    else: put(mus, drum(0.7, 52, 0.35), tm); tm += 0.9
# caixinha de música sombria nas regras/final (melodia menor lenta, desafinada)
MEL = [74, 77, 76, 73, 74, 70, 69, 73]
tm = T_RULE; i = 0
while tm < TOTAL - 1:
    put(mus, bell(hz(MEL[i % 8] + 12) * 1.004, 0.035, 2.0), tm); tm += 0.6; i += 1
mus = mus[:int(SR * TOTAL)]; tt = np.arange(len(mus)) / SR
mus *= np.clip(tt / 1.5, 0, 1) * np.clip((TOTAL - tt) / 2, 0, 1)
# efeitos sintetizados
fx = np.zeros(len(mus))
def noise(dur): return rng.standard_normal(int(SR * dur))
def boom(at, amp=0.9, dur=1.6):
    n = noise(dur); tt2 = np.arange(len(n)) / SR; s = lp(n, 0.05) * np.exp(-tt2 * 2.5) * 3 + drum(dur, 60, 1.0)[:len(n)]; put(fx, s * amp, at)
def roar(at, dur=2.2, amp=0.8):
    tt2 = np.arange(int(SR * dur)) / SR; f = 70 + 25 * np.sin(tt2 * 30) + 40 * np.exp(-tt2); ph = 2 * np.pi * np.cumsum(f) / SR
    s = (np.sign(np.sin(ph)) * 0.5 + lp(noise(dur), 0.15) * 2) * np.minimum(1, tt2 / 0.15) * np.minimum(1, (dur - tt2) / 0.6); put(fx, s * amp, at)
def crackle(at, dur, amp=0.35):
    n = noise(dur); tt2 = np.arange(len(n)) / SR; hp = n - lp(n, 0.3); g = (rng.random(len(n)) < 0.004).astype(float); g = np.convolve(g, np.ones(300), 'same')
    chirp = np.sin(2 * np.pi * np.cumsum(3000 + 1500 * np.sin(tt2 * 50)) / SR) * 0.3
    s = (hp * (0.4 + g) + chirp) * np.minimum(1, tt2 / 0.2) * np.minimum(1, (dur - tt2) / 0.2); put(fx, s * amp, at)
def clink(at, amp=0.35):
    tt2 = np.arange(int(SR * 0.4)) / SR; s = (np.sin(2 * np.pi * 2400 * tt2) + np.sin(2 * np.pi * 3700 * tt2) * 0.6) * np.exp(-tt2 * 14); put(fx, s * amp, at)
def puff(at, amp=0.4):
    n = lp(noise(0.6), 0.2); tt2 = np.arange(len(n)) / SR; put(fx, n * np.exp(-tt2 * 6) * 4 * amp, at)
roar(ST('s06') + 2.6, 2.6, 0.9); roar(ST('s07') + 0.6, 1.8, 0.6); roar(ST('s13') + 1.0, 1.8, 0.6)
for k, o in enumerate([1.2, 2.6, 3.9, 5.2, 6.6, 8.5]): boom(ST('s07') + o, 0.7)
for o in (0.8, 2.5, 4.5): boom(ST('s08') + o, 0.45)
puff(AT('s04', 'gj') - 1.2); puff(AT('s09', 'kz2') - 0.3); puff(ST('wv2') + 0.6, 0.6)
for k in range(6): clink(AT('s12', 'ku') + k * 0.45)
for k in range(4): clink(AT('s12', 'sw') + 0.2 + k * 0.5, 0.5)
boom(ST('s13') + 2.4, 0.6); boom(ST('s13') + 4.2, 0.6)
crackle(ST('kc'), (ST('s16') - ST('kc')), 0.4)
boom(AT('s15', 'cl'), 1.0, 2.5)
mus = mus / (np.abs(mus).max() or 1) * 0.3
sf.write(os.path.join(A, 'music.wav'), mus, SR); sf.write(os.path.join(A, 'fx.wav'), np.clip(fx, -1, 1) * 0.28, SR)
inputs = []; fil = []; labels = []
for i, (at, key) in enumerate(narr):
    inputs += ['-i', os.path.join(A, 'lines', key + '.wav')]; ms = int(at * 1000)
    fil.append(f'[{i}:a]adelay={ms}|{ms},aformat=channel_layouts=mono[v{i}]'); labels.append(f'[v{i}]')
g = ';'.join(fil) + ';' + ''.join(labels) + f'amix=inputs={len(labels)}:normalize=0,apad,atrim=0:{TOTAL:.3f}[o]'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', g, '-map', '[o]', '-ar', '44100', os.path.join(A, 'narr.wav')], check=True)
EVS = [('whoosh.mp3', c, 0.06) for c in C[1:]] + [('ding.mp3', AT('s20', m), 0.25) for m in ('seg', 'cur', 'sal', 'com2')] + [('coin.mp3', AT('s20', m) + 0.05, 0.15) for m in ('seg', 'cur', 'sal', 'com2')]
inp = ['-i', os.path.join(A, 'narr.wav'), '-i', os.path.join(A, 'music.wav'), '-i', os.path.join(A, 'fx.wav')]; parts = []
for j, (f, at, v) in enumerate(EVS):
    inp += ['-i', os.path.join(A, f)]; ms = int(at * 1000); parts.append(f'[{j + 3}:a]adelay={ms}|{ms},volume={v}[e{j}]')
graph = ';'.join(parts) + ';[1:a]volume=1.0[m];[m][0:a]sidechaincompress=threshold=0.04:ratio=6:attack=20:release=300[md];[0:a]asplit=1[n];' + \
        '[n][md][2:a]' + ''.join(f'[e{j}]' for j in range(len(EVS))) + f'amix=inputs={3 + len(EVS)}:normalize=0[out]'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inp, '-filter_complex', graph, '-map', '[out]', '-ar', '44100', '-ac', '2', os.path.join(A, 'mix.wav')], check=True)
print('mix ok')
