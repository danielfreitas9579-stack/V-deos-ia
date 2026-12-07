"""Vídeo 21 (promo pizza): tempos fixos, trilha italiana sintetizada, efeitos, mixagem e envelope p/ boca."""
import json, os, subprocess
import numpy as np, soundfile as sf
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, 'audio')
L = json.load(open(os.path.join(D, 'lines.json')))
TOTAL = 20.0
AT = {'n0': 0.6, 'n1': 2.35, 'n2': 3.9, 'n3': 5.0, 'n4': 6.1, 'n5': 7.3, 'n6': 9.7, 'n7': 12.4, 'n8': 16.2}
PRICE = AT['n7'] + 1.24
SR = 44100
inputs, fil, labels = [], [], []
for i, (k, at) in enumerate(AT.items()):
    inputs += ['-i', os.path.join(A, 'lines', k + '.wav')]; ms = int(at * 1000)
    fil.append(f'[{i}:a]adelay={ms}|{ms},aformat=channel_layouts=mono[v{i}]'); labels.append(f'[v{i}]')
g = ';'.join(fil) + ';' + ''.join(labels) + f'amix=inputs={len(labels)}:normalize=0,apad,atrim=0:{TOTAL:.3f}[o]'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', g, '-map', '[o]', '-ar', str(SR), os.path.join(A, 'narr.wav')], check=True)
nr, _ = sf.read(os.path.join(A, 'narr.wav')); nr = nr if nr.ndim == 1 else nr.mean(1)
hop = SR // 30; env = [float(np.sqrt((nr[i:i + hop] ** 2).mean())) for i in range(0, len(nr), hop)]
mx = max(env); env = [round(min(1, e / mx * 1.6), 3) for e in env]
open(os.path.join(D, 'timing.js'), 'w').write('window.TIMING = ' + json.dumps({'total': TOTAL, 'at': AT, 'lines': L, 'price': PRICE, 'env': env}) + ';\n')

# ---- trilha estilo tarantela (bandolim em trêmolo + baixo oom-pah + acordeão)
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
mus = np.zeros(int(SR * (TOTAL + 2)))
def put(s, at):
    i = int(at * SR); j = min(len(mus), i + len(s)); mus[i:j] += s[:j - i]
def mand(f, dur, amp):
    t = np.arange(int(SR * dur)) / SR; w = 2 * np.abs(2 * ((t * f) % 1) - 1) - 1
    w = w * 0.7 + 0.3 * np.sign(np.sin(2 * np.pi * f * t))
    trem = 0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 9 * t))
    return w * trem * np.minimum(1, t / 0.004) * np.exp(-t * 2.5) * amp
def bass(f, dur, amp):
    t = np.arange(int(SR * dur)) / SR; return np.sin(2 * np.pi * f * t) * np.exp(-t * 6) * np.minimum(1, t / 0.003) * amp
def acc(fs, dur, amp):
    t = np.arange(int(SR * dur)) / SR; w = sum(np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + np.sign(np.sin(2 * np.pi * f * 1.004 * t)) * 0.5 for f in fs)
    return w * np.minimum(1, t / 0.01) * np.minimum(1, (dur - t) / 0.03) * amp
e = 0.14  # colcheia (12/8 ligeiro)
prog = [(48, [60, 64, 67]), (43, [59, 62, 65, 67]), (48, [60, 64, 67]), (53, [60, 65, 69]), (48, [60, 64, 67]), (43, [59, 62, 67]), (48, [64, 67, 72]), (43, [62, 65, 71])]
MEL = [[76, 76, 76, 74, 72, 74], [74, 77, 76, 74, 72, 71], [72, 76, 79, 76, 72, 76], [77, 76, 74, 72, 74, 77],
       [76, 76, 76, 74, 72, 74], [74, 71, 74, 79, 77, 74], [72, 76, 79, 84, 79, 76], [74, 71, 67, 71, 74, 79]]
tm, bar = 0.15, 0
while tm < TOTAL:
    root, ch = prog[bar % 8]
    for k in range(2):  # oom-pah: baixo no tempo, acorde no contratempo
        put(bass(hz(root - 12 + (7 if k else 0)), e * 2.5, 0.35), tm + k * 3 * e)
        put(acc([hz(n) for n in ch[:3]], e * 0.9, 0.018), tm + k * 3 * e + e)
        put(acc([hz(n) for n in ch[:3]], e * 0.9, 0.018), tm + k * 3 * e + 2 * e)
    for k, n in enumerate(MEL[bar % 8]):
        put(mand(hz(n), e * 1.6, 0.075), tm + k * e)
    tm += 6 * e; bar += 1
mus = mus[:int(SR * TOTAL)]; tt = np.arange(len(mus)) / SR
mus *= np.clip(tt / 0.3, 0, 1) * np.clip((TOTAL - tt) / 1.2, 0, 1)
rv = mus.copy()
for dl, gg in [(0.07, .25), (0.11, .18), (0.17, .12)]:
    n = int(dl * SR); rv[n:] += mus[:-n] * gg
sf.write(os.path.join(A, 'music.wav'), rv * 0.9, SR)
# som de queijo esticando (glissando "elástico")
t = np.arange(int(SR * 1.6)) / SR; f = 180 + 260 * (t / 1.6) ** 1.5
st = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * t)) * np.minimum(1, t / 0.05) * np.minimum(1, (1.6 - t) / 0.3) * 0.25
sf.write(os.path.join(A, 'stretch.wav'), st, SR)

EVS = [('whoosh.mp3', 0.2, 0.25), ('whoosh.mp3', 2.3, 0.3), ('pop.mp3', 3.05, 0.45)] + \
      [('pop.mp3', AT[k] - 0.05, 0.35) for k in ('n2', 'n3', 'n4', 'n5')] + \
      [('whoosh.mp3', 8.3, 0.2), ('stretch.wav', 9.5, 0.8), ('whoosh.mp3', 12.1, 0.3),
       ('ding.mp3', PRICE, 0.45), ('coin.mp3', PRICE + 0.12, 0.35), ('pop.mp3', 15.6, 0.4), ('ding.mp3', 16.2, 0.3)]
inputs = ['-i', os.path.join(A, 'narr.wav'), '-i', os.path.join(A, 'music.wav')]
fil = ['[0:a]volume=1.7,asplit=2[n][sc0]', '[sc0]aformat=channel_layouts=mono[sc]', '[1:a]volume=0.6[m0]', '[m0][sc]sidechaincompress=threshold=0.03:ratio=3:attack=20:release=300[m]']
labels = ['[n]', '[m]']
for k, (f_, at, v) in enumerate(EVS):
    inputs += ['-i', os.path.join(A, f_)]; ms = int(at * 1000)
    fil.append(f'[{k + 2}:a]volume={v},adelay={ms}|{ms}[e{k}]'); labels.append(f'[e{k}]')
graph = ';'.join(fil) + ';' + ''.join(labels) + f'amix=inputs={len(labels)}:normalize=0,alimiter=limit=0.95,atrim=0:{TOTAL:.3f}[out]'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', graph, '-map', '[out]', '-ar', str(SR), '-ac', '2', os.path.join(A, 'mix.wav')], check=True)
print('mix ok', 'price', PRICE)
