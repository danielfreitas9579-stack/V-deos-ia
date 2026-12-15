"""Stick da turma: trilha leve (pluck) + efeitos."""
import os, subprocess
import numpy as np, soundfile as sf
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, 'audio'); SR = 44100; TOTAL = 37.0
rng = np.random.default_rng(3)
def pluck(f, dur=1.2, amp=0.25):
    n = int(SR / f); buf = rng.uniform(-1, 1, n); out = np.zeros(int(SR * dur))
    for i in range(len(out)): out[i] = buf[i % n]; buf[i % n] = 0.996 * 0.5 * (buf[i % n] + buf[(i + 1) % n])
    return out * amp
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
mus = np.zeros(int(SR * (TOTAL + 2)))
def put(b, s, at):
    i = int(at * SR); j = min(len(b), i + len(s));
    if j > i: b[i:j] += s[:j - i]
bpm = 104; beat = 60 / bpm
PROG = [(60, [64, 67, 72]), (57, [60, 64, 69]), (53, [57, 60, 65]), (55, [59, 62, 67])]  # C Am F G
MEL = [76, 74, 72, 74, 76, 76, 76, 0, 74, 74, 74, 0, 76, 79, 79, 0]
cache = {}
def P(m, d=1.2, a=0.25):
    k = (m, d, a)
    if k not in cache: cache[k] = pluck(hz(m), d, a)
    return cache[k]
tm = 0; bar = 0
while tm < TOTAL:
    r, ch = PROG[bar % 4]
    put(mus, P(r - 12, 1.5, 0.3), tm); put(mus, P(r - 12, 1.5, 0.22), tm + 2 * beat)
    for k in range(8): put(mus, P(ch[k % 3], 0.8, 0.12), tm + k * beat / 2)
    if bar >= 2:
        for k in range(4):
            n = MEL[(bar * 4 + k) % 16]
            if n: put(mus, P(n + 12, 1.0, 0.13), tm + k * beat)
    tm += 4 * beat; bar += 1
mus = mus[:int(SR * TOTAL)]; tt = np.arange(len(mus)) / SR
mus *= np.clip(tt / 0.8, 0, 1) * np.clip((TOTAL - tt) / 1.5, 0, 1)
# trecho "isolado": música abaixa
mus *= 1 - 0.6 * np.clip((tt - 25.8) / 0.6, 0, 1) * np.clip((28.7 - tt) / 0.3, 0, 1)
mus = mus / np.abs(mus).max() * 0.5
sf.write(os.path.join(A, 'music.wav'), mus, SR)
fx = np.zeros(len(mus))
def chime(at, base=84, amp=0.12):
    for k, m in enumerate([0, 4, 7, 12, 16]): put(fx, P(base + m, 1.0, amp), at + k * 0.07)
def thud(at, amp=0.6):
    t2 = np.arange(int(SR * 0.6)) / SR; f = 90 * np.exp(-t2 * 5); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t2 * 6); put(fx, s * amp, at)
def bounce(at, amp=0.18):
    t2 = np.arange(int(SR * 0.12)) / SR; s = np.sin(2 * np.pi * 180 * t2) * np.exp(-t2 * 40); put(fx, s * amp, at)
# toquinhos na bola (até 30 s)
STEP = 1.5; t = 0.0
while t < 30:
    for k in (0, 0.45, 0.9): bounce(t + k)
    t += STEP
chime(17.0); chime(23.2, 86); thud(28.7); chime(31.0, 79, 0.14)
sf.write(os.path.join(A, 'fx.wav'), np.clip(fx, -1, 1) * 0.6, SR)
EVS = [('whoosh.mp3', 17.7, 0.25), ('whoosh.mp3', 23.9, 0.25), ('whoosh.mp3', 27.6, 0.2), ('pop.mp3', 19.8, 0.3), ('pop.mp3', 20.15, 0.3), ('ding.mp3', 31.2, 0.3)]
inp = ['-i', os.path.join(A, 'music.wav'), '-i', os.path.join(A, 'fx.wav')]; parts = []
for j, (f, at, v) in enumerate(EVS):
    inp += ['-i', os.path.join(A, f)]; ms = int(at * 1000); parts.append(f'[{j + 2}:a]adelay={ms}|{ms},volume={v}[e{j}]')
g = ';'.join(parts) + ';[0:a][1:a]' + ''.join(f'[e{j}]' for j in range(len(EVS))) + f'amix=inputs={2 + len(EVS)}:normalize=0,atrim=0:{TOTAL}[out]'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inp, '-filter_complex', g, '-map', '[out]', '-ar', '44100', '-ac', '2', os.path.join(A, 'mix.wav')], check=True)
print('mix ok')
