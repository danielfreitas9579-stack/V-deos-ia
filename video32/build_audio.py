"""Quadra 3D: torcida, chutes, apito, explosão do gol e trilha animada."""
import os, subprocess
import numpy as np, soundfile as sf
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, 'audio'); SR = 44100; TOTAL = 28.0
rng = np.random.default_rng(5)
T = dict(pull=2.6, fly=3.4, land=6.3, p1=7.2, p2=9.2, cross=11.0, kick=13.2, goal=14.1, shirt=15.4, run=16.4, rail=20.2, hug=20.6, cut=22.6, back=24.4)
N = int(SR * TOTAL); tt = np.arange(N) / SR
def put(b, s, at):
    i = int(at * SR); j = min(len(b), i + len(s))
    if j > i: b[i:j] += s[:j - i]
def lp(x, a):
    y = np.zeros_like(x); acc = 0.0
    for i in range(len(x)): acc += a * (x[i] - acc); y[i] = acc
    return y
# trilha: batida + baixo + acordes (pluck simples)
mus = np.zeros(N); bpm = 120; beat = 60 / bpm
def tone(f, d, a, dec=6):
    x = np.arange(int(SR * d)) / SR; return np.sin(2 * np.pi * f * x) * np.exp(-x * dec) * a
def kickd(a=0.5):
    x = np.arange(int(SR * 0.3)) / SR; f = 110 * np.exp(-x * 18) + 45; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 9) * a
def hat(a=0.08):
    n = rng.standard_normal(int(SR * 0.05)); n = n - lp(n, 0.3); return n * np.exp(-np.arange(len(n)) / SR * 60) * a
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
PROG = [(57, [60, 64, 69]), (53, [57, 60, 65]), (48, [55, 60, 64]), (55, [59, 62, 67])]
tm = 0; bar = 0
while tm < TOTAL:
    r, ch = PROG[bar % 4]
    for k in range(4):
        put(mus, kickd(0.45 if tm > 6 else 0.2), tm + k * beat); put(mus, hat(), tm + k * beat + beat / 2)
        put(mus, tone(hz(r - 12), beat * 0.9, 0.22, 3), tm + k * beat)
    for k in range(8): put(mus, tone(hz(ch[k % 3] + 12), 0.3, 0.06, 8), tm + k * beat / 2)
    tm += 4 * beat; bar += 1
mus *= np.clip(tt / 1.0, 0, 1) * np.clip((TOTAL - tt) / 1.5, 0, 1)
# câmera lenta da bicicleta: música abafa
duck = 1 - 0.7 * np.clip((tt - (T['cross'] + 0.4)) / 0.3, 0, 1) * np.clip((T['goal'] - tt) / 0.1, 0, 1)
mus = mus * duck
mus = mus / np.abs(mus).max() * 0.45
# torcida
crowd = lp(rng.standard_normal(N), 0.06) * 2.5
lvl = np.where(tt < T['fly'] + 1.2, 0, 0.12) + 0.6 * np.clip((tt - T['goal']) / 0.3, 0, 1) * np.exp(-np.clip(tt - T['goal'] - 2, 0, None) * 0.4)
crowd *= lvl
fx = np.zeros(N)
def thump(at, a=0.5):
    x = np.arange(int(SR * 0.15)) / SR; s = (np.sin(2 * np.pi * 140 * x) + lp(rng.standard_normal(len(x)), 0.4) * 2) * np.exp(-x * 35); put(fx, s * a, at)
def whistle(at, d=0.6, a=0.2):
    x = np.arange(int(SR * d)) / SR; s = np.sin(2 * np.pi * (2800 + 120 * np.sin(2 * np.pi * 30 * x)) * x) * np.minimum(1, x / 0.02) * np.minimum(1, (d - x) / 0.05); put(fx, s * a, at)
def chime(at, a=0.12):
    for k, m in enumerate([84, 88, 91, 96]): put(fx, tone(hz(m), 0.8, a, 4), at + k * 0.07)
def swish(at, a=0.25):
    n = lp(rng.standard_normal(int(SR * 0.5)), 0.2); x = np.arange(len(n)) / SR; put(fx, n * np.sin(np.pi * x / 0.5) * a * 3, at)
for k in range(4): thump(0.62 * k + 0.5, 0.25)
chime(T['pull']); swish(T['fly'] + 0.8, 0.4); thump(T['land'], 0.7)
whistle(T['land'] + 0.4)
for at in (T['p1'], T['p2'], T['cross']): thump(at, 0.55)
thump(T['kick'], 0.9); swish(T['kick'] + 0.05, 0.35); thump(T['goal'], 0.5)
whistle(T['goal'] + 0.1, 0.9)
chime(T['hug'] + 0.4, 0.1)
fx = np.clip(fx, -1, 1) * 0.6
mix = mus + crowd * 0.35 + fx
mix = mix / np.abs(mix).max() * 0.9
sf.write(os.path.join(A, 'mix.wav'), np.stack([mix, mix], 1), SR); print('mix ok')
