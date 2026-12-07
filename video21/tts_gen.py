"""Narração do vídeo 21 (promo pizza 4 sabores) — Kokoro pm_santa animada (voz exclusiva deste vídeo)"""
import json, os, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
LINES = [
    ('n0', 'Ei, você! Olha só que promoção!'),
    ('n1', 'Pizza quatro sabores!'),
    ('n2', 'Calabresa!'), ('n3', 'Mussarela!'), ('n4', 'Quatro queijos!'), ('n5', 'E presunto!'),
    ('n6', 'Ó o queijo esticando!'),
    ('n7', 'Tudo isso por apenas... quarenta e nove reais!'),
    ('n8', 'Corre! Peça já a sua!'),
]
CHAIN = "asetrate=24000*1.06,aresample=44100,atempo=0.9434,highpass=f=90,equalizer=f=3000:t=q:w=1:g=5,equalizer=f=180:t=q:w=1:g=2,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,volume=2.0"
k = Kokoro(os.path.join(D, 'tts', 'kokoro-v1.0.onnx'), os.path.join(D, 'tts', 'voices-v1.0.bin'))
res = {}
for key, text in LINES:
    out = os.path.join(OUT, key + '.wav'); raw = os.path.join(OUT, key + '_raw.wav')
    s, sr = k.create(text, voice='pm_santa', speed=1.22, lang='pt-br')
    thr = 0.01 * np.abs(s).max(); idx = np.where(np.abs(s) > thr)[0]; s = s[max(0, idx[0] - 400): idx[-1] + 800]
    sf.write(raw, s, sr); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', CHAIN, '-ac', '1', out], check=True)
    res[key] = round(sf.info(out).duration, 3)
json.dump(res, open(os.path.join(D, 'lines.json'), 'w'), indent=1); print(res, 'total', round(sum(res.values()), 1))
