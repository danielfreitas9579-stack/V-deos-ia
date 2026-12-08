"""Vídeo 22 (despedida): tempos, piano triste + pad sintetizados, sino da escola, mixagem e envelope p/ boca."""
import json, os, subprocess
import numpy as np, soundfile as sf
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, 'audio')
L = json.load(open(os.path.join(D, 'lines.json')))
INTRO = round(0.6 + L['lin'] + 1.0, 3)
PLAN = [('l00', 1.2, 1.0), ('l01', .5, 1.2), ('l02', .9, .9), ('l03', .5, 1.2), ('t00', .5, .8), ('t01', .5, .7), ('t02', .5, .7), ('t03', .5, .7), ('t04', .5, .7), ('t05', .5, .7), ('t06', .5, .7), ('t07', .5, .7), ('t08', .5, .7), ('t09', .5, .7), ('t10', .5, .7), ('t11', .5, .7), ('t12', .5, .7), ('t13', .5, .7), ('t14', .5, .7), ('t15', .5, 1.4), ('l04', .9, 1.2), ('l05', .9, 1.0), ('l06', .5, .9), ('l07', .4, 3.0)]
durs, narr, leads, t = [], [[0.6, 'lin']], [], INTRO
for key, lead, gap in PLAN:
    d = lead + L[key] + gap; narr.append([round(t + lead, 3), key]); durs.append(round(d, 3)); leads.append(lead); t += d
TOTAL = round(t, 3); SR = 44100
inputs, fil, labels = [], [], []
for i, (at, k) in enumerate(narr):
    inputs += ['-i', os.path.join(A, 'lines', k + '.wav')]; ms = int(at * 1000)
    fil.append(f'[{i}:a]adelay={ms}|{ms},aformat=channel_layouts=mono[v{i}]'); labels.append(f'[v{i}]')
g = ';'.join(fil) + ';' + ''.join(labels) + f'amix=inputs={len(labels)}:normalize=0,apad,atrim=0:{TOTAL:.3f}[o]'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', g, '-map', '[o]', '-ar', str(SR), os.path.join(A, 'narr.wav')], check=True)
nr, _ = sf.read(os.path.join(A, 'narr.wav')); nr = nr if nr.ndim == 1 else nr.mean(1)
hop = SR // 30; env = [float(np.sqrt((nr[i:i + hop] ** 2).mean())) for i in range(0, len(nr), hop)]
mx = max(env); env = [round(min(1, e / mx * 1.7), 3) for e in env]
open(os.path.join(D, 'timing.js'), 'w').write('window.TIMING = ' + json.dumps({'durs': durs, 'total': TOTAL, 'narr': narr, 'lines': L, 'lead': leads, 'env': env, 'intro': INTRO}) + ';\n')
C = [INTRO + sum(durs[:i]) for i in range(len(durs))]
print('cenas', len(durs), 'total', TOTAL)

hz = lambda n: 440 * 2 ** ((n - 69) / 12)
def tone(f, dur, amp, kind='piano'):
    tt = np.arange(int(SR * dur)) / SR
    if kind == 'piano':
        env = np.exp(-tt * 1.8) * np.minimum(1, tt / 0.006)
        w = np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(4 * np.pi * f * tt) * np.exp(-tt * 3) + 0.12 * np.sin(6 * np.pi * f * tt) * np.exp(-tt * 5)
    else:
        env = np.minimum(1, tt / 1.5) * np.minimum(1, (dur - tt) / 1.5)
        w = np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.003 * tt) + 0.3 * np.sin(2 * np.pi * f * 2.001 * tt) + 0.2 * np.sin(2 * np.pi * f * 0.998 * tt)
    return w * env * amp
mus = np.zeros(int(SR * (TOTAL + 5)))
def put(s, at):
    i = int(at * SR); j = min(len(mus), i + len(s)); mus[i:j] += s[:j - i]
# C - G/B - Am - F (lento, nostálgico), melodia simples a partir da 2ª volta
prog = [[48, 55, 64, 67], [47, 55, 62, 67], [45, 52, 60, 64], [41, 48, 57, 60]]
MEL = [[76, 74, 72, None], [74, 72, 71, 67], [72, 71, 69, None], [69, 67, 65, 64]]
bar = 3.4; b = 0; tm = 0.3
while tm < TOTAL:
    ch = prog[b % 4]
    put(tone(hz(ch[0] - 12), bar + 1.5, 0.11, 'pad'), tm); put(tone(hz(ch[2]), bar + 1.5, 0.045, 'pad'), tm)
    arp = [ch[0], ch[1], ch[2], ch[3], ch[2], ch[1]]
    for k, n in enumerate(arp): put(tone(hz(n + 12), 2.6, 0.06 * (1.25 if k == 0 else 1)), tm + k * bar / 6)
    if b >= 2:
        for k, n in enumerate(MEL[b % 4]):
            if n: put(tone(hz(n + 12), 2.2, 0.05), tm + k * bar / 4)
    tm += bar; b += 1
rv = mus.copy()
for dl, gg in [(0.089, .35), (0.131, .28), (0.197, .21), (0.271, .16), (0.383, .11), (0.52, .07)]:
    n = int(dl * SR); rv[n:] += mus[:-n] * gg
mus = rv[:int(SR * TOTAL)]; tt = np.arange(len(mus)) / SR
mus *= np.clip((tt - INTRO + 0.8) / 2.5, 0, 1) * np.clip((TOTAL - tt) / 3.5, 0, 1)
sf.write(os.path.join(A, 'music.wav'), mus * 0.9, SR)
# sino da escola (distante)
t2 = np.arange(int(SR * 2.6)) / SR
bell = sum(np.sin(2 * np.pi * f * t2) * a for f, a in [(880, 1), (1320, .5), (2210, .25)]) * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 22 * t2))) * np.minimum(1, (2.6 - t2) / 0.6) * np.minimum(1, t2 / 0.01) * 0.12
sf.write(os.path.join(A, 'bell_raw.wav'), bell, SR)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(A, 'bell_raw.wav'), '-af', 'lowpass=f=3500,aecho=0.8:0.6:120|240:0.35|0.2', os.path.join(A, 'bell.wav')], check=True)

EVS = [('bell.wav', INTRO + 0.1, 0.45)] + [('whoosh.mp3', c, 0.08) for c in C[1:]] + [('ding.mp3', C[6] + 0.3, 0.12)]
inputs = ['-i', os.path.join(A, 'narr.wav'), '-i', os.path.join(A, 'music.wav')]
fil = ['[0:a]volume=1.6,asplit=2[n][sc0]', '[sc0]aformat=channel_layouts=mono[sc]', '[1:a]volume=0.85[m0]', '[m0][sc]sidechaincompress=threshold=0.03:ratio=2.5:attack=30:release=500[m]']
labels = ['[n]', '[m]']
for k, (f_, at, v) in enumerate(EVS):
    inputs += ['-i', os.path.join(A, f_)]; ms = int(at * 1000)
    fil.append(f'[{k + 2}:a]volume={v},adelay={ms}|{ms}[e{k}]'); labels.append(f'[e{k}]')
graph = ';'.join(fil) + ';' + ''.join(labels) + f'amix=inputs={len(labels)}:normalize=0,alimiter=limit=0.95,atrim=0:{TOTAL:.3f}[out]'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', graph, '-map', '[out]', '-ar', str(SR), '-ac', '2', os.path.join(A, 'mix.wav')], check=True)
print('mix ok')
