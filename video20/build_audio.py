"""Vídeo 20 (Aldeia Ninja): tempos, trilha chiptune sintetizada, efeitos e mixagem."""
import json, os, subprocess
import numpy as np, soundfile as sf
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, 'audio')
L = json.load(open(os.path.join(D, 'lines.json')))
PLAN = [('l00', 1.4), ('l01', .6), ('l02', 1.0), ('l03', .8), ('l04', 1.0), ('lc', 1.0), ('l05', 1.2), ('l06', 2.8)]
LEAD = 0.5
durs, narr, t = [], [], 0.0
for i, (key, gap) in enumerate(PLAN):
    lead = 1.2 if i == 0 else LEAD
    d = lead + L[key] + gap; narr.append([round(t + lead, 3), key]); durs.append(round(d, 3)); t += d
TOTAL = t
open(os.path.join(D, 'timing.js'), 'w').write('window.TIMING = ' + json.dumps({'durs': durs, 'total': TOTAL, 'narr': narr, 'lines': L, 'lead': [1.2] + [LEAD] * 7}) + ';\n')
C = [sum(durs[:i]) for i in range(len(durs))]
_cw = 'E aqui vão existir quatro clãs. Homura, do fogo. Mori, da floresta. Kaze, do vento. E Nami, da água. Comenta também em qual clã você quer entrar. Ah... e existe uma organização secreta. A Sombra Carmesim. Mas dessa... a gente fala depois.'.split()
def _at(word): return LEAD + L['lc'] * (_cw.index(word) / len(_cw))
CLAN_AT = [_at('Homura,'), _at('Mori,'), _at('Kaze,'), _at('Nami,'), _at('Sombra')]
json.dump(CLAN_AT, open(os.path.join(D, 'clan_at.json'), 'w'))
print('cenas', len(durs), 'total %.2f' % TOTAL)

SR = 44100
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
def sq(f, dur, amp, duty=0.5):
    tt = np.arange(int(SR * dur)) / SR; w = np.where((tt * f) % 1 < duty, 1.0, -1.0)
    env = np.minimum(1, tt / 0.005) * np.exp(-tt * 3.0); return w * env * amp
def tri(f, dur, amp):
    tt = np.arange(int(SR * dur)) / SR; w = 2 * np.abs(2 * ((tt * f) % 1) - 1) - 1
    env = np.minimum(1, tt / 0.005) * np.minimum(1, (dur - tt) / 0.02); return w * env * amp
mus = np.zeros(int(SR * (TOTAL + 2)))
def put(s, at):
    i = int(at * SR); j = min(len(mus), i + len(s)); mus[i:j] += s[:j - i]
bpm = 100; beat = 60 / bpm
prog = [(57, [60, 64, 69]), (53, [57, 60, 65]), (52, [59, 64, 71]), (57, [60, 64, 69])]  # Am F Em Am (escala oriental)
MEL = [76, 77, 76, 72, 71, 69, 71, 72, 76, 81, 77, 76, 72, 71, 69, 69]
tm = 0.0; bar = 0
while tm < TOTAL:
    root, ch = prog[bar % 4]
    for k in range(8):  # baixo em colcheias
        put(tri(hz(root - 12), beat / 2 * 0.9, 0.16), tm + k * beat / 2)
    for k in range(8):  # arpejo
        put(sq(hz(ch[k % 3] + 12), beat / 2 * 0.8, 0.035, 0.25), tm + k * beat / 2)
    if bar >= 1:
        for k in range(4):
            n = MEL[(bar * 4 + k) % 16]; put(sq(hz(n), beat * 0.9, 0.05, 0.5), tm + k * beat)
    tm += beat * 4; bar += 1
mus = mus[:int(SR * TOTAL)]; tt = np.arange(len(mus)) / SR
mus *= np.clip(tt / 1.0, 0, 1) * np.clip((TOTAL - tt) / 1.5, 0, 1)
sf.write(os.path.join(A, 'music.wav'), mus * 0.8, SR)

inputs = []; fil = []; labels = []
for i, (at, key) in enumerate(narr):
    inputs += ['-i', os.path.join(A, 'lines', key + '.wav')]; ms = int(at * 1000)
    fil.append(f'[{i}:a]adelay={ms}|{ms},aformat=channel_layouts=mono[v{i}]'); labels.append(f'[v{i}]')
g = ';'.join(fil) + ';' + ''.join(labels) + f'amix=inputs={len(labels)}:normalize=0,apad,atrim=0:{TOTAL:.3f}[o]'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', g, '-map', '[o]', '-ar', '44100', os.path.join(A, 'narr.wav')], check=True)

EVS = [('whoosh.mp3', 0.6, 0.3), ('pop.mp3', 0.9, 0.35)] + [('whoosh.mp3', c, 0.15) for c in C[1:]] + \
      [('ding.mp3', C[3] + 1.0, 0.3), ('pop.mp3', C[4] + 0.8, 0.35), ('coin.mp3', C[4] + 1.0, 0.25)] + \
      [('pop.mp3', C[5] + 0.6 + k * 0.28, 0.18) for k in range(10)]
inputs = ['-i', os.path.join(A, 'narr.wav'), '-i', os.path.join(A, 'music.wav'), '-i', os.path.join(A, 'narr.wav')]
fil = ['[0:a]volume=1.6,asplit=2[n][sc0]', '[sc0]aformat=channel_layouts=mono[sc]', '[1:a]volume=0.55[m0]', '[m0][sc]sidechaincompress=threshold=0.03:ratio=3:attack=20:release=300[m]']
labels = ['[n]', '[m]']
for k, (f, at, v) in enumerate(EVS):
    inputs += ['-i', os.path.join(A, f)]; ms = int(at * 1000)
    fil.append(f'[{k + 3}:a]volume={v},adelay={ms}|{ms}[e{k}]'); labels.append(f'[e{k}]')
graph = ';'.join(fil) + ';' + ''.join(labels) + f'amix=inputs={len(labels)}:normalize=0,alimiter=limit=0.95,atrim=0:{TOTAL:.3f}[out]'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', graph, '-map', '[out]', '-ar', '44100', '-ac', '2', os.path.join(A, 'mix.wav')], check=True)
print('mix ok')
