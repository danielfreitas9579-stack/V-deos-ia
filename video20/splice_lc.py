"""Monta a fala 'lc' em trechos (nomes dos clãs separados) e grava o instante de cada nome."""
import json, os, subprocess, soundfile as sf, numpy as np
from kokoro_onnx import Kokoro
D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'audio', 'lines')
CHAIN = "asetrate=24000*1.2,aresample=44100,atempo=0.8333,highpass=f=90,equalizer=f=3000:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,volume=2.0"
SEG = [('E escolhe o seu clã.', 0.25, None), ('Utirra.', 0.12, 0), ('Sendju.', 0.12, 1), ('Riúga.', 0.12, 2), ('Ou Uzumaki.', 0.35, 3),
       ('Ah... e existe a Akatsuki.', 0.25, 'ak'), ('Mas dessa... a gente fala depois.', 0, None)]
k = Kokoro(os.path.join(D, 'tts', 'kokoro-v1.0.onnx'), os.path.join(D, 'tts', 'voices-v1.0.bin'))
parts, marks, t, sr = [], [0] * 5, 0.0, 44100
for j, (text, gap, m) in enumerate(SEG):
    s, r = k.create(text, voice='pm_alex', speed=1.06 * 1.12, lang='pt-br')
    thr = 0.01 * np.abs(s).max(); idx = np.where(np.abs(s) > thr)[0]; s = s[max(0, idx[0] - 300): idx[-1] + 600]
    raw = os.path.join(OUT, f'lc_s{j}_raw.wav'); fx = os.path.join(OUT, f'lc_s{j}.wav'); sf.write(raw, s, r)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', CHAIN, '-ac', '1', fx], check=True)
    a, sr = sf.read(fx); d = len(a) / sr
    if m == 'ak': marks[4] = t + d * 0.62
    elif m is not None: marks[m] = t + (0.12 if m == 3 else 0)
    parts += [a, np.zeros(int(gap * sr))]; t += d + gap
out = np.concatenate(parts); sf.write(os.path.join(OUT, 'lc.wav'), out, sr)
L = json.load(open(os.path.join(D, 'lines.json'))); L['lc'] = round(len(out) / sr, 3)
json.dump(L, open(os.path.join(D, 'lines.json'), 'w'), indent=1)
json.dump([round(x, 3) for x in marks], open(os.path.join(D, 'clan_marks.json'), 'w')); print('lc', L['lc'], marks)
