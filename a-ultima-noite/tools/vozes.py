"""Vozes das gravações: síntese (Kokoro, vozes genéricas pt-BR) + tratamento de fita, telefone, alto-falante e sussurro."""
import json, os, subprocess, sys
import numpy as np
from scipy import signal as sg
H = os.path.dirname(os.path.abspath(__file__)); TX = os.path.join(H, '../assets/data/textos.json'); OUT = os.path.join(H, '../assets/snd'); M = os.path.join(H, '../../video3/tts')
from kokoro_onnx import Kokoro
K = Kokoro(f'{M}/kokoro-v1.0.onnx', f'{M}/voices-v1.0.bin'); SR = 24000; rng = np.random.default_rng(87)
V = {'marta': ('pf_dora', .94, -.6), 'varga': ('pm_alex', .90, -2.2), 'tres': ('pm_santa', .86, .8), 'sussurro': ('pm_alex', .72, 0), 'pa': ('pf_dora', .92, -1.0), 'clara': ('pf_dora', .90, 4.6)}
bp = lambda x, a, b, o=4: sg.sosfiltfilt(sg.butter(o, [a, b], 'band', fs=SR, output='sos'), x)
lp = lambda x, a, o=4: sg.sosfiltfilt(sg.butter(o, a, 'low', fs=SR, output='sos'), x); hp = lambda x, a, o=4: sg.sosfiltfilt(sg.butter(o, a, 'high', fs=SR, output='sos'), x)
def pitch(x, st): # reamostra e corrige duração por sobreposição (WSOLA simples)
    if abs(st) < .05: return x
    r = 2 ** (st / 12); n = int(len(x) / r); y = np.interp(np.arange(n) * r, np.arange(len(x)), x); W = 1024; Hs = 256; Ha = Hs / r * 1.0; out = np.zeros(len(x) + W * 2); w = np.hanning(W); pos = 0.; prev = None; k = 0; norm = np.zeros_like(out)
    while True:
        a = int(k * Hs / r * 1.0 / 1.0 * (len(y) / len(x)) * r); 
        if a + W + 200 >= len(y) or k * Hs + W >= len(out): break
        best = 0
        if prev is not None:
            seg = y[max(0, a - 160):a + W + 160]; c = np.correlate(seg[:W + 320 - 256 + 0], prev[:256], 'valid') if len(seg) >= W else [0]; best = int(np.argmax(c)) - min(160, a); best = int(np.clip(best, -min(160, a), 160))
        fr = y[a + best:a + best + W]; out[k * Hs:k * Hs + W] += fr * w; norm[k * Hs:k * Hs + W] += w; prev = y[a + best + Hs:a + best + Hs + 512]; k += 1
    return (out / np.maximum(norm, .2))[:len(x)]
def whisper(x): # troca a excitação por ruído mantendo o envelope espectral
    f, t, Z = sg.stft(x, SR, nperseg=512, noverlap=384); A = np.abs(Z); A = sg.convolve2d(A, np.ones((5, 1)) / 5, 'same'); N = rng.normal(size=A.shape) + 1j * rng.normal(size=A.shape); e = np.clip((f - 200) / 1800, .12, 1.6)[:, None]; _, y = sg.istft(A * N * e, SR, nperseg=512, noverlap=384); return hp(y, 300)[:len(x)]
def reverb(x, t=1.2, mix=.3, bright=3500): n = int(SR * t); ir = rng.normal(size=n) * np.exp(-np.arange(n) / n * 6.5); ir = lp(ir, bright); ir /= np.sqrt((ir ** 2).sum()); w = sg.fftconvolve(x, ir); y = np.zeros(len(w)); y[:len(x)] = x; return y * (1 - mix) + w * mix
norm = lambda x, p=.9: x / (np.abs(x).max() + 1e-9) * p
def line(v, t):
    name, sp, st = V[v]; s, sr = K.create(t, voice=name, speed=sp, lang='pt-br'); s = np.asarray(s, float); assert sr == SR; a = np.nonzero(np.abs(s) > .008)[0]; s = s[max(0, a[0] - 600):a[-1] + 1800]; s = norm(pitch(s, st), .7)
    if v == 'tres': s = s * (1 + .18 * np.sin(np.arange(len(s)) / SR * 2 * np.pi * 6.1 + rng.random())); s += whisper(s) * .25
    if v == 'clara': s = s * .7 + whisper(s) * .5
    return s
def tape(x):
    n = len(x); t = np.arange(n) / SR; w = (np.sin(2 * np.pi * .55 * t) * .0011 + np.sin(2 * np.pi * 6.3 * t + 1) * .00010) * SR; y = np.interp(np.arange(n) + w, np.arange(n), x); y = bp(y, 170, 4200); y = np.tanh(y * 2.4) * .55; h = rng.normal(size=n) * .010; h = bp(h, 900, 7000, 2) * (1 + .4 * lp(rng.normal(size=n), 3) * 40); y += h + np.sin(2 * np.pi * 60 * t) * .006 + np.sin(2 * np.pi * 120 * t) * .003
    for _ in range(int(n / SR * 1.2)): k = rng.integers(200, n - 400); y[k:k + 40] += rng.normal(size=40) * np.exp(-np.arange(40) / 8) * rng.uniform(.03, .10)
    c = np.zeros(int(.35 * SR)); 
    for q, a in ((.03, .8), (.09, .4)): i = int(q * SR); m = len(c) - i; c[i:] += rng.normal(size=m) * np.exp(-np.arange(m) / 90) * a; c[i:] += np.sin(np.arange(m) / SR * 2 * np.pi * 190) * np.exp(-np.arange(m) / 500) * a * .5
    c = lp(c, 5000); return np.concatenate([c * .55, y, c[::1] * .5])
J = json.load(open(TX)); only = sys.argv[1:]
for k, q in J['fitas'].items():
    if only and k not in only: continue
    parts, marks, T0 = [np.zeros(int(.45 * SR))], [], 0.35 + .45; L = len(parts[0])
    for v, t, pz in q['l']: s = line(v, t); marks.append([round(L / SR + .35, 2), round((L + len(s)) / SR + .35, 2)]); parts += [s, np.zeros(int(pz * SR))]; L += len(s) + len(parts[-1])
    x = np.concatenate(parts + [np.zeros(int(.35 * SR))])
    if k.startswith('fita'): y = tape(x)
    elif k == 'telefone': y = whisper(x) * 1.0 + bp(x, 300, 900) * .12; y = bp(y, 380, 3100); y = np.tanh(norm(y) * 2.2) * .6; n = len(y); y += bp(rng.normal(size=n), 500, 2800) * .012 * (1 + 3 * (lp(rng.normal(size=n), 2) * 60 > .8)); y = np.concatenate([np.zeros(int(.35 * SR)), y])
    elif k == 'pa': y = bp(x, 420, 3200); y = np.tanh(norm(y) * 3) * .5; y = reverb(y, 2.2, .42, 2600); y = np.concatenate([np.zeros(int(.35 * SR)), y])
    else: y = reverb(hp(x, 260), 2.0, .5); y = np.concatenate([np.zeros(int(.35 * SR)), y])
    y = norm(y, .92); import soundfile as sf; w = f'/tmp/voz_{k}.wav'; sf.write(w, y, SR); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-ac', '1', '-ar', '32000', '-b:a', '64k', f'{OUT}/v_{k}.mp3'], check=True); os.remove(w)
    q['m'] = marks; q['d'] = round(len(y) / SR, 2); print(k, q['d'], 's', flush=True)
json.dump(J, open(TX, 'w'), ensure_ascii=False, indent=0)
# sussurros soltos (usados pelo banco de efeitos)
if not only:
    os.makedirs(os.path.join(H, '../.build/voz'), exist_ok=True)
    for i, (v, t) in enumerate([('sussurro', 'Sete...'), ('sussurro', 'Acordado...'), ('sussurro', 'Não durma...'), ('sussurro', 'Olhe para mim...'), ('sussurro', 'Atrás de você.')]): s = line(v, t); y = whisper(s) + bp(s, 200, 700) * .10; y = norm(reverb(y, 1.4, .35, 5000), .9); np.save(os.path.join(H, f'../.build/voz/w{i}.npy'), y.astype(np.float32)); print('sussurro', i, round(len(y) / SR, 2))
