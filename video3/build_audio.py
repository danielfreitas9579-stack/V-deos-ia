"""Trilha sonora sintetizada + narração grave + efeitos -> audio/mix.wav"""
import json, subprocess, os
import numpy as np
from scipy.signal import butter, sosfilt

D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, 'audio')
SR = 44100
info = json.load(open(os.path.join(D, 'info.json')))
TOTAL = info['total']; N = int(TOTAL * SR)
cuts = info['cuts']
rng = np.random.default_rng(7)
t = np.arange(N) / SR

def lp(x, f, order=2): return sosfilt(butter(order, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, order=2): return sosfilt(butter(order, f, 'high', fs=SR, output='sos'), x)
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def env_curve(points):
    """curva de intensidade por pontos (tempo, valor)"""
    xs, ys = zip(*points); return np.interp(t, xs, ys)

ch = {c['start']: c for c in cuts}
chap = [c['start'] for c in cuts if c['kind'] == 'chapter']
# intensidade geral da música por capítulo
inten = env_curve([(0, .55), (30, .8), (31.2, 1.0), (38, .5), (chap[0], .35), (chap[1], .45), (chap[2], .55), (chap[3], .6),
                   (chap[4] - 5, .8), (chap[4], .85), (chap[5], 1.0), (chap[6] - 2, 1.0), (chap[6], .45), (573, .4), (583, .5), (TOTAL, .3)])

# ---------- drone grave (Lá menor): serras desafinadas filtradas
def saw(f): return 2 * ((t * f) % 1) - 1
drone = sum(saw(f) for f in (55, 55.3, 82.4, 110.2, 54.7)) / 5
drone = lp(drone, 300) * (0.6 + 0.4 * np.sin(2 * np.pi * t / 23) ** 2)
# ---------- pads: acordes lentos que mudam a cada 16s
chords = [(220, 261.6, 329.6), (174.6, 220, 261.6), (196, 246.9, 293.7), (164.8, 207.7, 246.9)]
pad = np.zeros(N)
seg = 16 * SR
for i in range(0, N, seg):
    cset = chords[(i // seg) % 4]; n = min(seg + SR * 2, N - i); tt = np.arange(n) / SR
    w = np.minimum(1, tt / 3) * np.minimum(1, (n / SR - tt) / 3)
    tone = sum(np.sin(2 * np.pi * f * tt + np.sin(2 * np.pi * 0.2 * tt) * 0.5) + 0.3 * np.sin(2 * np.pi * f * 2.003 * tt) for f in cset) / 3
    pad[i:i + n] += tone * w
pad = lp(pad, 1800)
# ---------- ar cósmico (ruído filtrado)
air = bp(rng.standard_normal(N), 400, 3000) * 0.08
# ---------- rumble sub
rumble_amt = env_curve([(0, .3), (chap[3], .3), (chap[4], .9), (chap[5], 1.3), (chap[6], .2), (TOTAL, .1)])
rumble = lp(rng.standard_normal(N), 70, 4) * 6 * rumble_amt

music = (drone * 0.35 + pad * 0.22 + air) * inten + rumble * 0.25

# ---------- coração (capítulos 4 final e 5)
heart = np.zeros(N)
def thump(at, amp):
    i = int(at * SR); n = int(0.35 * SR)
    if i + n >= N: return
    tt = np.arange(n) / SR; f = 60 * np.exp(-tt * 6) + 35
    heart[i:i + n] += amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 12)
bt = chap[3] + 100
while bt < chap[5]:
    rate = 0.95 if bt < chap[4] else 0.72
    thump(bt, 0.9); thump(bt + 0.24, 0.6); bt += rate

# ---------- estrondos (boom) e risers
fx = np.zeros(N)
def boom(at, amp=1.0, dur=3.5):
    i = int(at * SR); n = int(dur * SR); n = min(n, N - i)
    if n <= 0: return
    tt = np.arange(n) / SR; f = 90 * np.exp(-tt * 2.5) + 28
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 1.6)
    s += lp(rng.standard_normal(n), 900) * np.exp(-tt * 3) * 0.6
    fx[i:i + n] += amp * s
def riser(end, dur=3.0, amp=0.5):
    i = int((end - dur) * SR); n = int(dur * SR)
    tt = np.arange(n) / SR; noise = rng.standard_normal(n)
    # varredura de filtro em blocos
    out = np.zeros(n); blk = SR // 20
    for k in range(0, n, blk):
        f = 200 + (k / n) ** 2 * 6000
        out[k:k + blk] = bp(noise[k:k + blk], f * 0.7, min(f * 1.3, 20000))
    tone = np.sin(2 * np.pi * np.cumsum(110 + (tt / dur) ** 2 * 330) / SR) * 0.3
    fx[i:i + n] += amp * (out * 0.8 + tone) * (tt / dur) ** 2
riser(31.2, 3.5, 0.6); boom(31.2, 1.3, 5)
for c in cuts:
    if c['kind'] == 'chapter': boom(c['start'], 0.8)
    elif c.get('cut') == 'flash' and c['start'] < 31: boom(c['start'], 0.45, 2.0)
    elif 'flashes' in c['fx']:
        for k in range(int(c['d'] * 0.7)): boom(c['start'] + k / 0.7, 0.5, 1.5)
riser(chap[5], 4, 0.6); riser(chap[4], 3, 0.4); riser(583.6, 2, 0.3)

# ---------- carrega efeitos prontos
def load(name):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', os.path.join(A, name), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
def place(buf, x, at, amp):
    i = int(at * SR); n = min(len(x), N - i)
    if n > 0: buf[i:i + n] += x[:n] * amp
whoosh = load('../../video/audio/whoosh.mp3'); suspense = load('../../video/audio/suspense.mp3')
for c in cuts:
    if c.get('cut') == 'warp' or c['kind'] == 'chapter': place(fx, whoosh, c['start'] - 0.1, 0.5)
place(fx, suspense, 0.3, 0.4)

# ---------- narração grave
narr = load('narr_deep.wav')
voice = np.zeros(N)
OFF = 0.4
hook_end = int(30.0 * SR)
place(voice, narr[:hook_end] * np.minimum(1, (hook_end - np.arange(hook_end)) / (0.05 * SR)), OFF, 1.0)
place(voice, narr[hook_end:], info['endNarrAt'] - 0.0, 1.0)
# ducking: abaixa a música onde há voz
venv = np.abs(voice); venv = lp(venv, 3); venv = venv / (venv.max() + 1e-9)
duck = 1 - 0.55 * np.clip(venv * 6, 0, 1)

mix_m = (music * duck + heart * 0.45 + fx * 0.55)
# estéreo: música levemente alargada
L = mix_m + 0.08 * np.roll(pad * inten, 441); R = mix_m - 0.08 * np.roll(pad * inten, 441)
L += voice; R += voice
# fade final
fade = np.minimum(1, (TOTAL - t) / 2.0); L *= fade; R *= fade
peak = max(np.abs(L).max(), np.abs(R).max()); L /= peak / 0.9; R /= peak / 0.9
st = np.stack([L, R], 1).astype(np.float32)
p = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', os.path.join(A, 'mix.wav')], input=st.tobytes())
print('ok', TOTAL)
