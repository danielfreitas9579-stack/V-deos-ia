"""Vídeo 16: tempos, trilha emotiva sintetizada (piano/pad), efeitos e mixagem."""
import json, os, subprocess
import numpy as np, soundfile as sf
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, 'audio')
L = json.load(open(os.path.join(D, 'lines.json')))
PLAN = [('l00', .5), ('l01', .5), ('l02', .9), ('l03', .35), ('vo1', 1.0), ('l04', .8), ('l05', .8), ('l06', 1.0),
        ('l07', .6), ('l08', 1.0), ('l09', 1.8), ('l10', 1.0), ('l11', .8), ('l12', 3.0)]
LEAD = 0.25
durs, narr, t = [], [], 0.0
for key, gap in PLAN:
    d = LEAD + L[key] + gap; narr.append([round(t + LEAD, 3), key]); durs.append(round(d, 3)); t += d
TOTAL = t
open(os.path.join(D, 'timing.js'), 'w').write('window.TIMING = ' + json.dumps({'durs': durs, 'total': TOTAL, 'narr': narr, 'lines': L}) + ';\n')
C = [sum(durs[:i]) for i in range(len(durs))]
print('cenas', len(durs), 'total %.2f' % TOTAL)

SR = 44100
def tone(f, dur, amp, kind='piano'):
    tt = np.arange(int(SR * dur)) / SR
    if kind == 'piano':
        env = np.exp(-tt * 2.2) * np.minimum(1, tt / 0.005)
        w = np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(4 * np.pi * f * tt) * np.exp(-tt * 3) + 0.12 * np.sin(6 * np.pi * f * tt) * np.exp(-tt * 5)
    else:
        env = np.minimum(1, tt / 1.2) * np.minimum(1, (dur - tt) / 1.2)
        w = np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.003 * tt) + 0.3 * np.sin(2 * np.pi * f * 2.001 * tt)
    return w * env * amp
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
# Am - F - C - G (lento), arpejo de piano + pad
prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
bar = 3.2
mus = np.zeros(int(SR * (TOTAL + 4)))
def put(sig, at):
    i = int(at * SR); j = min(len(mus), i + len(sig)); mus[i:j] += sig[:j - i]
b = 0; tm = 0.4
while tm < TOTAL:
    ch = prog[b % 4]
    put(tone(hz(ch[0] - 12), bar + 1.2, 0.10, 'pad'), tm)
    put(tone(hz(ch[1]), bar + 1.2, 0.05, 'pad'), tm)
    arp = [ch[0], ch[1], ch[2], ch[1] + 12, ch[2], ch[1]]
    for k, n in enumerate(arp):
        # silêncio na hora do telefonema e do "último áudio"
        at = tm + k * bar / 6
        if C[8] - 0.2 < at < C[10] + 2.5: continue
        put(tone(hz(n + 12), 2.4, 0.07 * (1.0 if k else 1.3)), at)
    tm += bar; b += 1
# reverb simples
rv = mus.copy()
for dl, g in [(0.083, .35), (0.127, .28), (0.191, .2), (0.263, .15), (0.37, .1)]:
    n = int(dl * SR); rv[n:] += mus[:-n] * g
mus = rv[:int(SR * TOTAL)]
# volume: entra suave, cai no telefonema, volta no final
envm = np.ones_like(mus); tt = np.arange(len(mus)) / SR
envm *= np.clip(tt / 2.5, 0, 1)
envm *= np.where((tt > C[8]) & (tt < C[10] + 1.5), 0.35, 1.0)
envm *= np.clip((TOTAL - tt) / 3.0, 0, 1)
sf.write(os.path.join(A, 'music.wav'), mus * envm * 0.9, SR)
# toque de celular (vibração + dois tons)
ring = np.zeros(int(SR * 3.2))
for k in range(3):
    seg = tone(880, 0.35, 0.25, 'piano') + tone(660, 0.35, 0.2, 'piano'); i = int(k * 1.0 * SR); ring[i:i + len(seg)] += seg
    vt = np.arange(int(SR * 0.5)) / SR; vib = np.sin(2 * np.pi * 150 * vt) * 0.25 * (np.sin(2 * np.pi * 12 * vt) > 0); ring[i:i + len(vib)] += vib
sf.write(os.path.join(A, 'ring.wav'), ring, SR)
# batida de coração
hb = np.zeros(int(SR * 1.0)); tt2 = np.arange(int(SR * 0.15)) / SR
beat = np.sin(2 * np.pi * 55 * tt2) * np.exp(-tt2 * 30)
hb[:len(beat)] += beat * 0.9; hb[int(.25 * SR):int(.25 * SR) + len(beat)] += beat * 0.6
sf.write(os.path.join(A, 'heart.wav'), hb, SR)
# chuva (ruído filtrado)
rain = np.random.default_rng(1).standard_normal(int(SR * TOTAL)) * 0.06
sf.write(os.path.join(A, 'rain_raw.wav'), rain, SR)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(A, 'rain_raw.wav'), '-af', 'highpass=f=800,lowpass=f=6000', os.path.join(A, 'rain.wav')], check=True)

# narração
inputs = []; fil = []; labels = []
for i, (at, key) in enumerate(narr):
    inputs += ['-i', os.path.join(A, 'lines', key + '.wav')]; ms = int(at * 1000)
    fil.append(f'[{i}:a]adelay={ms}|{ms},aformat=channel_layouts=mono[v{i}]'); labels.append(f'[v{i}]')
g = ';'.join(fil) + ';' + ''.join(labels) + f'amix=inputs={len(labels)}:normalize=0,apad,atrim=0:{TOTAL:.3f}[o]'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', g, '-map', '[o]', '-ar', '44100', os.path.join(A, 'narr.wav')], check=True)

EVS = [('ding.mp3', C[2] + 0.5, 0.25), ('ding.mp3', C[3] + 0.2, 0.15), ('ring.wav', C[7] + 0.2, 0.6), ('heart.wav', C[8] + 0.6, 0.7),
       ('heart.wav', C[8] + 1.6, 0.7), ('heart.wav', C[8] + 2.6, 0.6), ('heart.wav', C[9] + 0.3, 0.5), ('heart.wav', C[9] + 1.6, 0.35), ('whoosh.mp3', C[5] + 0.1, 0.12)]
inputs = ['-i', os.path.join(A, 'narr.wav'), '-i', os.path.join(A, 'music.wav'), '-i', os.path.join(A, 'rain.wav')]
fil = ['[0:a]volume=1.6[n]', '[1:a]volume=0.8[m]',
       f"[2:a]volume='if(between(t,{C[8]:.2f},{C[11]:.2f}),0.5,0)':eval=frame,afade=t=in:st={C[8]:.2f}:d=1[r]"]
labels = ['[n]', '[m]', '[r]']
for k, (f, at, v) in enumerate(EVS):
    inputs += ['-i', os.path.join(A, f)]; ms = int(at * 1000)
    fil.append(f'[{k + 3}:a]volume={v},adelay={ms}|{ms}[e{k}]'); labels.append(f'[e{k}]')
graph = ';'.join(fil) + ';' + ''.join(labels) + f'amix=inputs={len(labels)}:normalize=0,alimiter=limit=0.95,atrim=0:{TOTAL:.3f}[out]'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', graph, '-map', '[out]', '-ar', '44100', '-ac', '2', os.path.join(A, 'mix.wav')], check=True)
print('mix ok')
