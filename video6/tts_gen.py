"""Narração do vídeo 4 (Kokoro pm_alex, animada) — gera audio/lines/*.wav e lines.json"""
import json, os, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
LINES = [
    ('l00', 'E se você tivesse só vinte e quatro horas...', 1.0),
    ('l01', 'antes de uma bomba nuclear cair?', 1.0),
    ('l02', 'Seis da manhã. O celular apita: alerta nacional!', 1.08),
    ('l03', 'Em cinco minutos, o país inteiro entrou em pânico.', 1.08),
    ('l04', 'O supermercado virou um campo de batalha...', 1.08),
    ('l05', 'e o papel higiênico acabou em trinta segundos!', 1.1),
    ('l06', 'Meio-dia: você liga pra sua mãe... e ela manda você levar um casaco.', 1.12),
    ('l07', 'Três da tarde: você finalmente se declara pro crush...', 1.08),
    ('l08', 'e recebe um visualizou e não respondeu.', 1.08),
    ('l09', 'Mas o pior... ainda estava por vir.', 0.92),
    ('l10', 'Faltando dez segundos, todo mundo olhou pro céu...', 1.0),
    ('c5', 'Cinco!', 1.05), ('c4', 'Quatro!', 1.05), ('c3', 'Três!', 1.05), ('c2', 'Dois!', 1.05), ('c1', 'Um!', 1.05),
    ('l11', 'E então... a bomba caiu!', 0.95),
    ('l12', 'Era uma bomba... de chocolate!', 1.0),
    ('l13', 'Gigante, recheada... e dava pra alimentar o país inteiro!', 1.08),
    ('l14', 'Resultado: a maior festa da história!', 1.08),
    ('l15', 'E você? O que faria nas suas últimas vinte e quatro horas? Comenta aí!', 1.1),
]
k = Kokoro(os.path.join(D, 'tts', 'kokoro-v1.0.onnx'), os.path.join(D, 'tts', 'voices-v1.0.bin'))
CHAIN = "asetrate=24000*0.88,aresample=44100,atempo=1.1364,equalizer=f=120:t=q:w=1:g=4,equalizer=f=3200:t=q:w=1:g=3,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,aecho=0.85:0.55:40|80:0.14|0.07"
res = {}
for key, text, sp in LINES:
    out = os.path.join(OUT, key + '.wav'); raw = os.path.join(OUT, key + '_raw.wav')
    s, sr = k.create(text.lstrip('.'), voice='pm_santa', speed=min(1.45, sp * 1.27), lang='pt-br')
    thr = 0.01 * np.abs(s).max(); idx = np.where(np.abs(s) > thr)[0]
    s = s[max(0, idx[0] - 400): idx[-1] + 800]
    sf.write(raw, s, sr)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', CHAIN, '-ac', '1', out], check=True)
    res[key] = round(sf.info(out).duration, 3)
json.dump(res, open(os.path.join(D, 'lines.json'), 'w'), indent=1)
print(res); print('total', round(sum(res.values()), 1))
