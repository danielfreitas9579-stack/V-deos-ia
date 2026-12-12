"""Vídeo 28 (despedida da turma): tempos, trilha de piano nostálgica, efeitos e mixagem."""
import json, os, subprocess
import numpy as np, soundfile as sf
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, 'audio')
J = json.load(open(os.path.join(D, 'lines.json'))); L = J['lines']; NM = J['names']
STEP = 1.45
AT = {'i0': 1.2, 'i1': 3.4}
NS = 10.2
for k in range(len(NM)): AT[f'n{k:02d}'] = NS + k * STEP + 0.15
NE = NS + len(NM) * STEP
AT['o1'] = NE + 1.4; AT['o2'] = AT['o1'] + L['o1'] + 0.8; AT['o3'] = AT['o2'] + L['o2'] + 1.0
TOTAL = round(AT['o3'] + L['o3'] + 3.4, 3)
open(os.path.join(D, 'timing.js'), 'w').write('window.TIMING = ' + json.dumps({'at': AT, 'lines': L, 'names': NM, 'ns': NS, 'step': STEP, 'ne': NE, 'total': TOTAL}, ensure_ascii=False) + ';\n')
print('total', TOTAL)
SR = 44100; hz = lambda n: 440 * 2 ** ((n - 69) / 12)
mus = np.zeros(int(SR * (TOTAL + 4)))
def put(s, at):
    i = int(at * SR); j = min(len(mus), i + len(s))
    if j > i: mus[i:j] += s[:j - i]
def piano(f, dur, amp):
    tt = np.arange(int(SR * dur)) / SR
    w = np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(4 * np.pi * f * tt) * np.exp(-tt * 3) + 0.12 * np.sin(6 * np.pi * f * tt) * np.exp(-tt * 5)
    return w * np.minimum(1, tt / 0.005) * np.exp(-tt * 1.6) * amp
def pad(fs, dur, amp):
    tt = np.arange(int(SR * dur)) / SR; w = sum(np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.003 * tt) for f in fs)
    return w * np.minimum(1, tt / 0.8) * np.minimum(1, (dur - tt) / 0.8) * amp
b = 60 / 74
prog = [(48, [60, 64, 67, 72]), (43, [59, 62, 67, 71]), (45, [60, 64, 69, 72]), (41, [60, 65, 69, 72])]
MEL = [[76, 74, 72, 74], [74, 71, 67, 71], [72, 76, 79, 76], [77, 76, 74, 72]]
tm, bar = 0.2, 0
while tm < TOTAL + 2:
    root, ch = prog[bar % 4]
    put(piano(hz(root - 12), b * 4, 0.16), tm); put(pad([hz(n) for n in ch[:3]], b * 4 + 0.6, 0.012), tm)
    for k in range(8): put(piano(hz(ch[[0, 1, 2, 3, 2, 1, 2, 1][k]]), b * 2, 0.05), tm + k * b / 2)
    if bar >= 2:
        for k, n in enumerate(MEL[bar % 4]): put(piano(hz(n + 12), b * 2, 0.045), tm + k * b)
    tm += b * 4; bar += 1
mus = mus[:int(SR * TOTAL)]; tt = np.arange(len(mus)) / SR
mus *= np.clip(tt / 1.5, 0, 1) * np.clip((TOTAL - tt) / 3.0, 0, 1)
rv = mus.copy()
for dl, g in [(0.09, .3), (0.17, .22), (0.29, .15), (0.43, .1)]:
    n = int(dl * SR); rv[n:] += mus[:-n] * g
sf.write(os.path.join(A, 'music.wav'), rv * 0.8, SR)
t1 = np.arange(int(SR * 0.6)) / SR; chime = sum(np.sin(2 * np.pi * hz(n) * t1) * np.exp(-t1 * 6) for n in (96, 100)) * 0.05; sf.write(os.path.join(A, 'chime.wav'), chime, SR)
EVS = [('chime.wav', NS + k * STEP, 0.6) for k in range(len(NM))] + [('whoosh.mp3', NS - 0.4, 0.15), ('ding.mp3', AT['o3'] - 0.2, 0.25)]
keys = list(AT.keys())
inputs = []; fil = []; labels = []
for i, kk in enumerate(keys):
    inputs += ['-i', os.path.join(A, 'lines', kk + '.wav')]; ms = int(AT[kk] * 1000)
    fil.append(f'[{i}:a]adelay={ms}|{ms},aformat=channel_layouts=mono[v{i}]'); labels.append(f'[v{i}]')
g = ';'.join(fil) + ';' + ''.join(labels) + f'amix=inputs={len(labels)}:normalize=0,apad,atrim=0:{TOTAL:.3f}[o]'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', g, '-map', '[o]', '-ar', '44100', os.path.join(A, 'narr.wav')], check=True)
inputs = ['-i', os.path.join(A, 'narr.wav'), '-i', os.path.join(A, 'music.wav')]
fil = ['[0:a]volume=1.6,asplit=2[n][sc0]', '[sc0]aformat=channel_layouts=mono[sc]', '[1:a]volume=0.7[m0]', '[m0][sc]sidechaincompress=threshold=0.04:ratio=2.5:attack=30:release=400[m]']
labels = ['[n]', '[m]']
for k, (f, at, v) in enumerate(EVS):
    inputs += ['-i', os.path.join(A, f)]; ms = int(at * 1000)
    fil.append(f'[{k + 2}:a]volume={v},adelay={ms}|{ms}[e{k}]'); labels.append(f'[e{k}]')
graph = ';'.join(fil) + ';' + ''.join(labels) + f'amix=inputs={len(labels)}:normalize=0,alimiter=limit=0.95,atrim=0:{TOTAL:.3f}[out]'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', graph, '-map', '[out]', '-ar', '44100', '-ac', '2', os.path.join(A, 'mix.wav')], check=True)
print('mix ok')
