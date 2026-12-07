"""Narração do vídeo 19 (Pixelândia ep. 1) — Kokoro pm_alex, voz fina aprovada"""
import json, os, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
LINES = [
    ('l00', 'Essa é Pixelândia.', 0.95),
    ('l01', 'Uma cidade que ainda não tem ninguém. Nenhuma casa. Nenhum morador.', 1.02),
    ('l02', 'Só árvores, praia... e mar.', 0.95),
    ('l03', 'Mas isso vai mudar. Porque quem vai construir essa cidade... é você.', 1.0),
    ('l04', 'Pra virar morador, é simples: segue o perfil, e comenta o seu nome... e com o que você quer trabalhar na cidade.', 1.05),
    ('l05', 'E os dez primeiros que seguirem e comentarem... vão ser os fundadores de Pixelândia!', 1.03),
    ('l06', 'E tem mais: vocês decidem a primeira construção. Escola... ou prefeitura? Vota aqui nos comentários!', 1.03),
]
CHAIN = "asetrate=24000*1.2,aresample=44100,atempo=0.8333,highpass=f=90,equalizer=f=3000:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,volume=2.0"
k = Kokoro(os.path.join(D, 'tts', 'kokoro-v1.0.onnx'), os.path.join(D, 'tts', 'voices-v1.0.bin'))
res = {}
for key, text, sp in LINES:
    out = os.path.join(OUT, key + '.wav'); raw = os.path.join(OUT, key + '_raw.wav')
    s, sr = k.create(text, voice='pm_alex', speed=sp * 1.08, lang='pt-br')
    thr = 0.01 * np.abs(s).max(); idx = np.where(np.abs(s) > thr)[0]; s = s[max(0, idx[0] - 400): idx[-1] + 800]
    sf.write(raw, s, sr); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', CHAIN, '-ac', '1', out], check=True)
    res[key] = round(sf.info(out).duration, 3)
json.dump(res, open(os.path.join(D, 'lines.json'), 'w'), indent=1); print(res, 'total', round(sum(res.values()), 1))
