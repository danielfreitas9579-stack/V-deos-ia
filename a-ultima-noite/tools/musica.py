"""Ambiências e trilha original, geradas como sinais periódicos (laço sem emenda)."""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(H, '../assets/snd'); SR = 32000; R = np.random.default_rng(1408); META = {}
class Loop: # tudo circular: eventos, filtros e reverberação dão a volta
    def __init__(s, L, ch=2): s.L = L; s.n = int(round(L * SR)); s.b = np.zeros((ch, s.n)); s.ch = ch; s.fq = np.fft.rfftfreq(s.n, 1 / SR); s.t = np.arange(s.n) / SR
    def add(s, t, x, g=1., pan=0.): # soma com volta
        i = int(t * SR) % s.n; idx = (i + np.arange(len(x))) % s.n; pl, pr = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        for c in range(s.ch): np.add.at(s.b[c], idx, x * g * ((pl, pr)[c] if s.ch == 2 else 1))
    def filt(s, x, lo=None, hi=None, o=2): X = np.fft.rfft(x); f = np.maximum(s.fq, 1e-3); g = np.ones_like(f); g = g / np.sqrt(1 + (lo / f) ** (2 * o)) if lo else g; g = g / np.sqrt(1 + (f / hi) ** (2 * o)) if hi else g; return np.fft.irfft(X * g, s.n)
    def noise(s, lo=None, hi=None, o=2, pink=0.): x = R.normal(size=s.n); X = np.fft.rfft(x); X = X / np.maximum(s.fq, 20) ** pink * 20 ** pink; y = s.filt(np.fft.irfft(X, s.n), lo, hi, o); return y / (y.std() + 1e-9)
    def lfo(s, k, a=0., b=1.): # ruído lento periódico entre a e b
        y = np.zeros(s.n); [y.__iadd__(np.sin(2 * np.pi * q * s.t / s.L + R.random() * 6.28) / np.sqrt(q)) for q in range(1, k + 1)]; y = (y - y.min()) / (y.max() - y.min()); return a + (b - a) * y
    def q(s, f): return max(1, round(f * s.L)) / s.L # frequência que cabe exata no laço
    def rev(s, T=2.5, mix=.3, br=4000):
        n = min(s.n, int(T * SR)); 
        for c in range(s.ch): ir = np.zeros(s.n); ir[:n] = R.normal(size=n) * np.exp(-np.arange(n) / n * 6.9); I = np.fft.rfft(ir) / np.sqrt(1 + (s.fq / br) ** 4); I /= np.sqrt((np.fft.irfft(I, s.n) ** 2).sum()); w = np.fft.irfft(np.fft.rfft(s.b[c]) * I, s.n); s.b[c] = s.b[c] * (1 - mix) + w * mix * 1.4
    def save(s, name, p=.8, br='80k', loud=None):
        y = s.b - s.b.mean(1, keepdims=True); y = np.tanh(y / np.abs(y).max() * 1.5) / np.tanh(1.5); y = y * (loud / np.sqrt((y ** 2).mean()) if loud else p / np.abs(y).max()); y = np.clip(y, -.97, .97); k = int(.6 * SR); y = np.concatenate([y[:, -k:], y, y[:, :k]], 1); w = f'/tmp/{name}.wav'; sf.write(w, y.T, SR); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-ac', str(s.ch), '-b:a', br, f'{OUT}/{name}.mp3'], check=True); os.remove(w); META[name] = [round(s.L, 4)]; print(name, s.L, 's', os.path.getsize(f'{OUT}/{name}.mp3') // 1024, 'KB', flush=True)
mtof = lambda m: 440 * 2 ** ((m - 69) / 12); tt = lambda d: np.arange(int(d * SR)) / SR
def pad(d, m, a=2., r=3., br=1200, det=.004, tone=0): # cordas escuras
    t = tt(d); o = np.zeros_like(t); f0 = mtof(m)
    for k in range(5): f = f0 * (1 + R.normal() * det); ph = 2 * np.pi * f * t + .35 * np.sin(2 * np.pi * R.uniform(3.8, 5.4) * t + R.random() * 6) + R.random() * 6; o += sum(np.sin(ph * h) / h ** 1.25 * np.exp(-(f * h / br) ** 2) for h in range(1, 14))
    return o / 5 * np.clip(t / a, 0, 1) ** 1.4 * np.clip((d - t) / r, 0, 1) ** 1.4
def piano(m, d=3.2, v=1.): t = tt(d); f = mtof(m); return sum(np.sin(2 * np.pi * f * h * np.sqrt(1 + 4e-4 * h * h) * t) * np.exp(-t * (1.0 + h * .55 + f / 700)) / h ** (1.35 + .4 * (1 - v)) for h in range(1, 10)) * np.clip(t / .003, 0, 1) * v
def box(m, d=2.4, v=1.): t = tt(d); f = mtof(m); return (np.sin(2 * np.pi * f * t) * np.exp(-t / .8) + .45 * np.sin(2 * np.pi * f * 5.42 * t) * np.exp(-t / .10) + .25 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / .25)) * np.clip(t / .001, 0, 1) * v
def boom(d=2.2, f0=62, f1=30): t = tt(d); return np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t / .07)) / SR) * np.exp(-t / (d * .24)) * np.clip(t / .003, 0, 1)
def hit(d=.3, lo=300, hi=2500): from scipy import signal as g; return g.sosfilt(g.butter(2, [lo, hi], 'band', fs=SR, output='sos'), R.normal(size=int(d * SR))) * np.exp(-tt(d) / (d * .16))
def bow(d, m, br=2600): t = tt(d); f = mtof(m) * (1 + .012 * np.sin(2 * np.pi * 6.1 * t) * np.clip(t / .5, 0, 1)); ph = 2 * np.pi * np.cumsum(f) / SR; return sum(np.sin(ph * h + R.random() * 6) / h * np.exp(-(mtof(m) * h / br) ** 2) for h in range(1, 16)) * (1 + .5 * np.interp(t, np.arange(0, d + .03, .03), R.random(int(d / .03) + 2)[:len(np.arange(0, d + .03, .03))])) * np.clip(t / (d * .4), 0, 1) * np.clip((d - t) / (d * .35), 0, 1)
want = sys.argv[1:]; ON = lambda n: not want or n in want
if ON('l_vento'): s = Loop(18); [s.b.__setitem__(c, s.noise(60, 420, 2, .3) * s.lfo(9, .15, 1) + s.noise(500, 1100, 3) * s.lfo(13, 0, 1) ** 2 * .28 + s.noise(None, 70, 2) * s.lfo(6, .3, 1) * .8) for c in (0, 1)]; [s.add(R.uniform(0, 18), pad(R.uniform(2, 4), R.uniform(74, 82), .8, 1.4, 1600, .012), .05, R.uniform(-.8, .8)) for _ in range(5)]; s.rev(2.6, .3); s.save('l_vento', loud=.11, br='64k')
if ON('l_subsolo'):
    s = Loop(22); [s.b.__setitem__(c, s.noise(None, 90, 2, .2) * s.lfo(8, .5, 1) * 1.1 + s.noise(160, 340, 2) * s.lfo(11, .05, .4) * .5) for c in (0, 1)]; h = sum(np.sin(2 * np.pi * s.q(f) * s.t) * a for f, a in ((50, .5), (100, .28), (150.3, .12))); s.b += h * .5
    for _ in range(26): q = R.uniform(560, 1500); t = tt(.3); s.add(R.uniform(0, 22), np.sin(2 * np.pi * np.cumsum(q * (1 + np.clip(t - .01, 0, .05) * 20)) / SR) * np.exp(-t / .03), R.uniform(.2, 1.1), R.uniform(-1, 1))
    [s.add(R.uniform(0, 22), sum(np.sin(2 * np.pi * f * k * tt(2.5)) * np.exp(-tt(2.5) / (.9 / k)) for k in (1, 1.63, 2.41, 3.2)), .22, R.uniform(-1, 1)) for f in (71, 96, 84)]; s.rev(3.4, .5, 2600); s.save('l_subsolo', loud=.11, br='64k')
if ON('l_lab'): s = Loop(12, 1); s.b[0] = sum(np.sin(2 * np.pi * s.q(f) * s.t + i) * a for i, (f, a) in enumerate(((60, .7), (120, .4), (240.5, .12), (59.4, .5)))) + s.noise(None, 120) * .3; [s.add(R.uniform(0, 12), np.sin(2 * np.pi * np.cumsum(np.linspace(q, q * 2.1, int(.06 * SR))) / SR) * np.hanning(int(.06 * SR)), R.uniform(.3, 1)) for q in R.uniform(240, 620, 90)]; s.rev(1.2, .35, 2500); s.save('l_lab', loud=.13, br='48k')
if ON('l_gerador'):
    s = Loop(3, 1); f = s.q(14.67); ph = (s.t * f) % 1; p = np.exp(-ph * 9) * (1 + .3 * np.sin(2 * np.pi * s.t * f / 4)); s.b[0] = s.filt(p * R.normal(size=s.n), 60, 900) * 3 + s.filt(p - p.mean(), 30, 260) * 5 + np.sin(2 * np.pi * s.q(120) * s.t) * .5 + s.noise(700, 2600) * .10; s.save('l_gerador', loud=.17, br='64k')
if ON('l_alarme'): s = Loop(3.2, 1); t = s.t; fq = np.where((t % 1.6) < .8, s.q(622), s.q(466)); s.b[0] = np.tanh(np.sin(2 * np.pi * np.cumsum(fq) / SR) * 3) * np.clip(np.minimum((t % .8) / .01, (.8 - t % .8) / .02), 0, 1); s.b[0] = s.filt(s.b[0], 380, 2300); s.rev(1.6, .4, 2200); s.save('l_alarme', loud=.16, br='56k')
if ON('l_zumbido'): s = Loop(2.5, 1); s.b[0] = sum(np.sin(2 * np.pi * 120 * k * s.t + k) / k ** .8 for k in range(1, 14)) * (1 + .08 * s.lfo(5)) + s.noise(3000, 9000) * .12; s.save('l_zumbido', loud=.12, br='56k')
if ON('l_arrasta'): s = Loop(3.0, 1); s.b[0] = s.noise(180, 1400) * (.35 + .65 * np.clip(np.sin(2 * np.pi * s.t / 1.5), 0, 1) ** .7) + s.noise(None, 140) * .5; s.save('l_arrasta', loud=.12, br='48k')
if ON('m_explora'): # clusters graves que mudam a cada 9 s
    s = Loop(45); C = [(33, 40, 45, 52), (32, 39, 44, 51.02), (29, 41, 44, 50), (33, 40, 46, 52), (31, 38, 45.03, 50)]
    for i, c in enumerate(C): [s.add(i * 9 + R.uniform(0, 1), pad(12.5, m, 4, 5, 700 if m < 42 else 1000), .8 if m < 42 else .33, R.uniform(-.7, .7)) for m in c]
    for t, m in ((4, 76), (13, 75), (15, 81), (24, 74), (31, 77), (33, 76), (41, 69)): s.add(t, piano(m, 4, .5), .14, R.uniform(-.5, .5))
    for t in (8, 21, 37): s.add(t, bow(5, R.choice([81, 82, 87]), 5000), .045, R.uniform(-.9, .9))
    [s.b.__setitem__(c, s.b[c] + s.noise(None, 60) * s.lfo(7, 0, .35)) for c in (0, 1)]; s.rev(4.5, .55, 3000); s.save('m_explora', loud=.10, br='80k')
if ON('m_tensao'): # pulso grave + cordas em semitom
    s = Loop(16); [s.add(i * 1.0, boom(1.0, 70, 38), .8 if i % 2 == 0 else .45) for i in range(16)]; [s.add(i * 4, bow(5.5, m, 1800), .16, p) for i in range(4) for m, p in ((57 + (i % 2), -.6), (58 + (i % 2), .6), (45, 0))]; [s.add(i * .5 + .25, hit(.12, 1800, 6000), .05, R.uniform(-1, 1)) for i in range(32)]; [s.add(t, pad(7, m, 3, 3, 1500), .25) for t, m in ((0, 33), (4, 34), (8, 33), (12, 32))]; s.rev(2.6, .32, 3000); s.save('m_tensao', loud=.13, br='72k')
if ON('m_caca'): # perseguição: 152 bpm, ostinato irregular
    b = 60 / 152; s = Loop(b * 48)
    for i in range(48): k = i % 8; s.add(i * b, boom(.55, 105, 46), (1., 0, .65, .9, 0, .8, .5, .7)[k]); s.add(i * b, hit(.22, 170, 1200), (.0, .8, .2, 0, .9, 0, .35, .5)[k] * .9, .15)
    for i in range(96): s.add(i * b / 2, hit(.07, 3500, 9000), .10 if i % 2 else .18, (-1) ** i * .5)
    pat = [33, 33, 45, 33, 34, 33, 46, 40]; [s.add(i * b / 2, bow(b * .62, pat[i % 8] + (12 if i % 16 > 11 else 0) + (1 if (i // 32) == 1 else 0), 1500), .55, .2 * (-1) ** i) for i in range(96)]
    for j in range(6): [s.add(j * 8 * b + d * b, bow(b * 3.4, m, 5200), .14, p) for d, m, p in ((0, 76, -.7), (0, 77, .7), (4, 82, -.5), (4, 83, .5))]
    [s.add(j * 16 * b + 14 * b, np.sin(2 * np.pi * np.cumsum(np.linspace(300, 1500, int(2 * b * SR))) / SR) * np.linspace(0, 1, int(2 * b * SR)) ** 2, .15) for j in range(3)]; s.rev(1.3, .2, 4000); s.save('m_caca', loud=.17, br='88k')
MEL = [(0, 69, 1), (1, 72, .5), (1.5, 71, .5), (2, 69, 1), (3, 64, 1.5), (4.5, 65, .5), (5, 67, .5), (5.5, 69, .5), (6, 65, 2), (8, 64, 1), (9, 69, .5), (9.5, 71, .5), (10, 72, 1), (11, 76, 1.5), (12.5, 74, .5), (13, 72, .5), (13.5, 71, .5), (14, 69, 2)] # cantiga de ninar original (lá menor)
if ON('m_capela'): b = .82; s = Loop(b * 32); [s.add((t + 16 * r) * b, box(m + 12, 2.6, .9), .5, .25 * np.sin(t)) for r in (0, 1) for t, m, d in MEL if not (r and t in (4.5, 9.5))]; [s.add((i * 4) * b, box(m, 3, .6), .35, -.2) for i, m in enumerate((57, 52, 53, 53, 57, 60, 52, 57))]; [s.add(i * 8 * b, pad(8 * b + 4, m, 3, 4, 900), .22, p) for i, c in enumerate(((45, 52, 57), (41, 48, 57), (45, 52, 60), (40, 47, 56))) for m, p in zip(c, (-.4, .3, .1))]; s.rev(3.6, .42, 4200); s.save('m_capela', loud=.085, br='72k')
if ON('m_titulo'): b = 1.02; s = Loop(b * 32); [s.add((t + 16 * r) * b, piano(m, 4.5, .75), .42 if r == 0 else .30, .2) for r in (0, 1) for t, m, d in MEL if r == 0 or t < 12]; [s.add(i * 4 * b, piano(m, 5, .6), .34, -.25) for i, m in enumerate((45, 40, 41, 41, 45, 44, 40, 33))]; [s.add(i * 8 * b, pad(8 * b + 5, m, 4, 5, 800), .30 if m < 45 else .15, p) for i, c in enumerate(((33, 40, 45), (29, 41, 48), (33, 40, 52), (32, 39, 44))) for m, p in zip(c, (0, -.5, .5))]; s.add(20 * b, bow(6, 82, 4800), .05, .7); [s.b.__setitem__(c, s.b[c] + s.noise(80, 380) * s.lfo(7, 0, .05)) for c in (0, 1)]; s.rev(4.2, .46, 3600); s.save('m_titulo', loud=.11, br='80k')
if ON('m_fim'): # amanhecer: mesma cantiga em maior
    b = .95; s = Loop(b * 48); mj = {69: 69, 72: 73, 71: 71, 64: 64, 65: 66, 67: 68, 76: 76, 74: 74}; [s.add((t + 16) * b, piano(mj[m] + 0, 5, .85), .40, .15) for t, m, d in MEL]; [s.add(i * 4 * b, pad(4 * b + 5, m, 2.2, 4, 1500), .28 if m < 50 else .20, p) for i, c in enumerate(((45, 52, 61), (42, 49, 57), (38, 50, 57), (40, 52, 56), (45, 52, 61), (42, 49, 57), (38, 50, 66), (40, 52, 59), (45, 57, 61), (45, 57, 64), (45, 52, 61))) for m, p in zip(c, (0, -.5, .5))]; [s.add((i * .5 + 16) * b, piano(m, 3, .4), .13, -.3) for i, m in enumerate([57, 61, 64, 61] * 4 + [54, 57, 61, 57] * 2 + [50, 57, 62, 57] * 2)]; s.rev(4, .42, 5000); s.save('m_fim', loud=.12, br='88k')
mp = os.path.join(H, '../assets/data/loops.json'); old = json.load(open(mp)) if os.path.exists(mp) else {}; old.update({k: v[0] for k, v in META.items()}); json.dump(old, open(mp, 'w')); print(old)
