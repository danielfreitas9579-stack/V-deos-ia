"""Vídeo 26 (mundo pirata 3D): tempos, trilha de aventura pirata sintetizada, efeitos e mixagem."""
import json, os, subprocess
import numpy as np, soundfile as sf
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, 'audio')
L = json.load(open(os.path.join(D, 'lines.json')))
PLAN = [('s0', 1.0), ('s1', 0.8), ('s2', 1.0), ('s3', 1.7), ('s4', 1.1), ('s5', 1.1), ('s6', 1.3), ('s7', 1.8), ('s8', 1.4), ('s9', 2.4)]
LEAD = 0.3
durs, narr, t = [], [], 0.0
for i, (key, gap) in enumerate(PLAN):
    lead = 1.3 if i == 0 else LEAD
    d = lead + L[key] + gap; narr.append([round(t + lead, 3), key]); durs.append(round(d, 3)); t += d
TOTAL = round(t, 3)
C = [round(sum(durs[:i]), 3) for i in range(len(durs))]
S = {k: i for i, (k, _) in enumerate(PLAN)}
N = {k: narr[i][0] for i, (k, _) in enumerate(PLAN)}
open(os.path.join(D, 'timing.js'), 'w').write('window.TIMING = ' + json.dumps({'durs': durs, 'start': C, 'total': TOTAL, 'narr': narr, 'lines': L}) + ';\n')
print('total %.2f' % TOTAL, C)

SR = 44100
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
mus = np.zeros(int(SR * (TOTAL + 3)))
def put(buf, s, at):
    i = int(at * SR); j = min(len(buf), i + len(s)); buf[i:j] += s[:j - i]
def accord(fs, dur, amp):
    tt = np.arange(int(SR * dur)) / SR
    w = sum(np.sign(np.sin(2 * np.pi * f * tt)) * 0.4 + np.sin(2 * np.pi * f * 1.006 * tt) * 0.6 for f in fs)
    return w * np.minimum(1, tt / 0.015) * np.minimum(1, (dur - tt) / 0.04) * amp
def fiddle(f, dur, amp):
    tt = np.arange(int(SR * dur)) / SR; vib = 1 + 0.006 * np.sin(2 * np.pi * 5.5 * tt) * np.minimum(1, tt / 0.15)
    ph = np.cumsum(f * vib) / SR; w = 2 * (ph % 1) - 1
    return w * np.minimum(1, tt / 0.03) * np.minimum(1, (dur - tt) / 0.05) * amp
def bass(f, dur, amp):
    tt = np.arange(int(SR * dur)) / SR; return (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt)) * np.exp(-tt * 5) * np.minimum(1, tt / 0.003) * amp
def kick(amp):
    tt = np.arange(int(SR * 0.25)) / SR; f = 110 * np.exp(-tt * 18) + 45; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 14) * amp
rs = np.random.RandomState(4)
def clap(amp):
    tt = np.arange(int(SR * 0.12)) / SR; return rs.randn(len(tt)) * np.exp(-tt * 40) * amp
e = 0.19  # colcheia em 6/8 (~105 bpm na semínima pontuada)
prog = [(50, [62, 65, 69]), (48, [60, 64, 67]), (46, [58, 62, 65]), (45, [57, 61, 64]), (50, [62, 65, 69]), (48, [60, 64, 67]), (45, [57, 61, 64]), (50, [62, 65, 69])]
MEL = [[74, 74, 76, 77, 76, 74], [72, 72, 74, 76, 74, 72], [70, 72, 74, 77, 76, 74], [73, 76, 73, 69, 71, 73],
       [74, 77, 81, 79, 77, 76], [72, 76, 79, 77, 76, 74], [73, 74, 76, 77, 76, 73], [74, 74, 74, 69, 74, 74]]
tm, bar = 0.1, 0
while tm < TOTAL + 1:
    root, ch = prog[bar % 8]
    for k in (0, 3):
        put(mus, bass(hz(root - 12), e * 2.6, 0.32), tm + k * e); put(mus, kick(0.35), tm + k * e)
        put(mus, accord([hz(n) for n in ch], e * 0.85, 0.022), tm + (k + 1) * e); put(mus, accord([hz(n) for n in ch], e * 0.85, 0.022), tm + (k + 2) * e)
    put(mus, clap(0.12), tm + 3 * e)
    if bar >= 1:
        for k, n in enumerate(MEL[bar % 8]): put(mus, fiddle(hz(n), e * 0.95, 0.06), tm + k * e)
    tm += 6 * e; bar += 1
mus = mus[:int(SR * TOTAL)]; tt = np.arange(len(mus)) / SR
# festa: mais animado no s8; calmo no s5
gain = np.ones_like(mus)
a5, b5 = C[S['s5']], C[S['s6']]; gain[(tt > a5) & (tt < b5)] = 0.45
mus *= gain * np.clip(tt / 0.6, 0, 1) * np.clip((TOTAL - tt) / 1.5, 0, 1)
rv = mus.copy()
for dl, gg in [(0.06, .22), (0.13, .15), (0.21, .1)]:
    n = int(dl * SR); rv[n:] += mus[:-n] * gg
sf.write(os.path.join(A, 'music.wav'), rv * 0.9, SR)

# ---- efeitos sintetizados
def lp(x, a):  # passa-baixa simples
    y = np.zeros_like(x); acc = 0.0
    for i in range(len(x)): acc += a * (x[i] - acc); y[i] = acc
    return y
waves = np.zeros(int(SR * TOTAL)); tt2 = np.arange(len(waves)) / SR
nz = rs.randn(len(waves)); from numpy.fft import rfft, irfft
F = rfft(nz); fr = np.fft.rfftfreq(len(nz), 1 / SR); F *= np.exp(-fr / 500) * (fr > 60); nz = irfft(F, len(nz)); nz /= np.abs(nz).max()
waves = nz * (0.55 + 0.45 * np.sin(2 * np.pi * 0.22 * tt2) ** 2) * 0.35
night = (tt2 > C[S['s8']]) & (tt2 < C[S['s9']]); waves[night] *= 0.5
sf.write(os.path.join(A, 'waves.wav'), waves, SR)
def save(name, x): sf.write(os.path.join(A, name), x, SR)
t1 = np.arange(int(SR * 1.8)) / SR; f = 70 + 40 * np.sin(2 * np.pi * 3 * t1) * np.exp(-t1); roar = (np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5 + rs.randn(len(t1)) * 0.5)
roar = lp(roar, 0.08) * np.minimum(1, t1 / 0.15) * np.exp(-t1 * 1.2) * 1.6; save('roar.wav', roar)
t2 = np.arange(int(SR * 1.2)) / SR; boom = lp(rs.randn(len(t2)), 0.05) * np.exp(-t2 * 5) * 2.4 + np.sin(2 * np.pi * (60 * np.exp(-t2 * 3) + 30) * t2) * np.exp(-t2 * 4) * 0.9; save('boom.wav', boom)
t3 = np.arange(int(SR * 0.9)) / SR; splash = lp(rs.randn(len(t3)), 0.3) * np.minimum(1, t3 / 0.02) * np.exp(-t3 * 4.5) * 0.9; save('splash.wav', splash)
t4 = np.arange(int(SR * 1.3)) / SR; sp = sum(np.sin(2 * np.pi * hz(84 + n) * t4) * np.exp(-((t4 - k * 0.09) % 1.3) * 9) * (t4 > k * 0.09) for k, n in enumerate([0, 4, 7, 12, 16, 19, 24])) * 0.12; save('sparkle.wav', sp)
t5 = np.arange(int(SR * 0.35)) / SR; bite = lp(rs.randn(len(t5)), 0.5) * np.exp(-t5 * 18) * 0.8; save('bite.wav', bite)
t6 = np.arange(int(SR * 1.4)) / SR; sink = np.sin(2 * np.pi * np.cumsum(500 * np.exp(-t6 * 1.5) + 80) / SR) * np.minimum(1, t6 / 0.05) * np.exp(-t6 * 1.5) * 0.25; save('sink.wav', sink)
t7 = np.arange(int(SR * 0.6)) / SR; stamp = lp(rs.randn(len(t7)), 0.15) * np.exp(-t7 * 14) * 1.5 + np.sin(2 * np.pi * 90 * t7) * np.exp(-t7 * 12) * 0.8; save('stamp.wav', stamp)

AT = lambda k, x: N[k] + x
EVS = [('whoosh.mp3', 0.1, 0.35), ('ding.mp3', N['s0'] + 0.9, 0.25)] + [('whoosh.mp3', c - 0.05, 0.22) for c in C[1:]] + \
      [('splash.wav', C[S['s2']] + 0.8, 0.5), ('roar.wav', AT('s3', 1.6), 0.9), ('splash.wav', AT('s3', 1.0), 0.6), ('splash.wav', AT('s3', 3.2), 0.4),
       ('sparkle.wav', C[S['s4']] + 0.4, 0.6), ('bite.wav', AT('s4', 1.95), 0.9), ('sparkle.wav', AT('s4', 2.6), 0.9), ('ding.mp3', AT('s4', 2.7), 0.4),
       ('splash.wav', AT('s5', 0.6), 0.5), ('sink.wav', AT('s5', 0.8), 0.7),
       ('stamp.wav', AT('s6', 1.9), 0.9), ('coin.mp3', AT('s6', 2.9), 0.45), ('coin.mp3', AT('s6', 3.15), 0.35), ('ding.mp3', AT('s6', 3.0), 0.35)] + \
      [('boom.wav', AT('s7', x), 0.8) for x in (1.0, 1.7, 2.4, 3.3)] + [('splash.wav', AT('s7', x + 0.4), 0.35) for x in (1.0, 1.7, 2.4, 3.3)] + \
      [('pop.mp3', AT('s8', 0.2 + k * 0.38), 0.18) for k in range(10)] + [('ding.mp3', N['s9'] + 1.2, 0.3), ('pop.mp3', N['s9'] + 0.4, 0.4), ('pop.mp3', N['s9'] + 1.3, 0.4)]

inputs = []; fil = []; labels = []
for i, (at, key) in enumerate(narr):
    inputs += ['-i', os.path.join(A, 'lines', key + '.wav')]; ms = int(at * 1000)
    fil.append(f'[{i}:a]adelay={ms}|{ms},aformat=channel_layouts=mono[v{i}]'); labels.append(f'[v{i}]')
g = ';'.join(fil) + ';' + ''.join(labels) + f'amix=inputs={len(labels)}:normalize=0,apad,atrim=0:{TOTAL:.3f}[o]'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', g, '-map', '[o]', '-ar', '44100', os.path.join(A, 'narr.wav')], check=True)
inputs = ['-i', os.path.join(A, 'narr.wav'), '-i', os.path.join(A, 'music.wav'), '-i', os.path.join(A, 'waves.wav')]
fil = ['[0:a]volume=1.6,asplit=2[n][sc0]', '[sc0]aformat=channel_layouts=mono[sc]', '[1:a]volume=0.55[m0]', '[m0][sc]sidechaincompress=threshold=0.03:ratio=3:attack=20:release=300[m]', '[2:a]volume=0.5[w]']
labels = ['[n]', '[m]', '[w]']
for k, (f_, at, v) in enumerate(EVS):
    inputs += ['-i', os.path.join(A, f_)]; ms = int(at * 1000)
    fil.append(f'[{k + 3}:a]volume={v},adelay={ms}|{ms}[e{k}]'); labels.append(f'[e{k}]')
graph = ';'.join(fil) + ';' + ''.join(labels) + f'amix=inputs={len(labels)}:normalize=0,alimiter=limit=0.95,atrim=0:{TOTAL:.3f}[out]'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', graph, '-map', '[out]', '-ar', '44100', '-ac', '2', os.path.join(A, 'mix.wav')], check=True)
print('mix ok')
