"""Coro cantado sintetizado (ooh/aah com formantes) + piano suave — trilha 'cantada baixinha' do vídeo 17."""
import json, os, numpy as np, soundfile as sf
from scipy.signal import butter, lfilter
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, 'audio'); SR = 44100
TOTAL = json.loads(open(os.path.join(D, 'timing.js')).read().split('=', 1)[1].rstrip(';\n'))['total']
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
VOW = {'a': [(800, 80, 1.0), (1150, 90, 0.5), (2900, 120, 0.12)], 'o': [(350, 60, 1.0), (800, 80, 0.35), (2600, 120, 0.05)], 'u': [(320, 60, 1.0), (870, 80, 0.25), (2240, 120, 0.04)]}
def bp(x, f, bw):
    b, a = butter(2, [max(30, f - bw) / (SR / 2), (f + bw) / (SR / 2)], btype='band'); return lfilter(b, a, x)
def sing(note, dur, vow, amp, seed):
    t = np.arange(int(SR * dur)) / SR
    vib = 1 + 0.012 * np.sin(2 * np.pi * 5.2 * t + seed) * np.clip(t / 0.4, 0, 1)
    f0 = hz(note) * vib; ph = 2 * np.pi * np.cumsum(f0) / SR
    src = sum(np.sin(k * ph) / k for k in range(1, 30))  # dente de serra (pregas vocais)
    src += np.random.default_rng(seed).standard_normal(len(t)) * 0.05  # sopro
    out = sum(g * bp(src, f, bw) for f, bw, g in VOW[vow])
    env = np.minimum(1, t / 0.25) * np.minimum(1, (dur - t) / 0.35)
    return out * env * amp
def piano(f, dur, amp):
    t = np.arange(int(SR * dur)) / SR; env = np.exp(-t * 2.0) * np.minimum(1, t / 0.005)
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t) * np.exp(-t * 3)) * env * amp
mus = np.zeros(int(SR * (TOTAL + 6)))
def put(s, at):
    i = int(at * SR); j = min(len(mus), i + len(s)); mus[i:j] += s[:j - i]
bar = 3.2
prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
# melodia (nota midi, duração em tempos de 0,8s, vogal)
MEL = [[(69, 2, 'o'), (72, 1, 'o'), (71, 1, 'a')], [(69, 1.5, 'a'), (65, 2.5, 'u')], [(64, 1, 'o'), (67, 1, 'o'), (72, 2, 'a')], [(71, 2, 'a'), (67, 2, 'u')],
       [(69, 1, 'o'), (72, 1, 'o'), (76, 2, 'a')], [(74, 1, 'a'), (72, 1, 'o'), (69, 2, 'u')], [(67, 1.5, 'o'), (72, 2.5, 'a')], [(71, 3, 'a'), (69, 1, 'u')]]
b = 0; tm = 1.0; sd = 0
while tm < TOTAL:
    ch = prog[b % 4]
    for k, n in enumerate([ch[0], ch[1], ch[2], ch[1] + 12]):
        put(piano(hz(n), 2.5, 0.05), tm + k * 0.8)
    put(piano(hz(ch[0] - 12), 3.5, 0.06), tm)
    if b >= 1:  # a voz entra no 2º compasso
        at = tm
        for n, beats, v in MEL[(b - 1) % 8]:
            d = beats * 0.8; sd += 1
            put(sing(n, d + 0.15, v, 0.05, sd), at)
            put(sing(n - (3 if n % 12 in (9, 4, 11) else 4), d + 0.15, v, 0.03, sd + 99), at)  # 2ª voz (terça abaixo)
            at += d
    tm += bar; b += 1
rv = mus.copy()
for dl, g in [(0.071, .4), (0.113, .32), (0.167, .25), (0.241, .18), (0.333, .12), (0.47, .08)]:
    n = int(dl * SR); rv[n:] += mus[:-n] * g
rv = rv[:int(SR * TOTAL)]; tt = np.arange(len(rv)) / SR
rv *= np.clip(tt / 2.0, 0, 1) * np.clip((TOTAL - tt) / 3.0, 0, 1)
rv /= np.abs(rv).max() + 1e-9
sf.write(os.path.join(A, 'vocal.wav'), rv * 0.5, SR); print('ok', round(TOTAL, 2))
