"""Narração do vídeo 4 (Kokoro pm_alex, animada) — gera audio/lines/*.wav e lines.json"""
import json, os, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
LINES = [
    ('l00', 'E se um ninja de anime viesse pro Brasil...', 1.1),
    ('l01', 'junto com a organização mais perigosa do mundo ninja?', 1.1),
    ('l02', 'Um portal se abriu no meio da praia...', 1.08),
    ('l03', 'e de lá saíram o Kazu... e os vilões da Nuvem Negra!', 1.1),
    ('l04', 'O plano deles? Dominar o Brasil em um dia!', 1.08),
    ('l05', 'Problema número um: quarenta graus à sombra.', 1.08),
    ('l06', 'De capa preta, eles derreteram em cinco minutos!', 1.1),
    ('l07', 'O Kazu fez cem clones... e todos pegaram o mesmo ônibus lotado!', 1.15),
    ('l08', 'E o ataque especial dos vilões... ficou preso no trânsito!', 1.12),
    ('l09', 'Mas o pior... ainda estava por vir.', 0.95),
    ('l10', 'Eles descobriram a feira de domingo.', 1.05),
    ('l11', 'E começou a batalha mais difícil do Brasil!', 1.1),
    ('p0', 'Pastel!', 1.15), ('p1', 'Coxinha!', 1.15),
    ('l12', 'No fim, os vilões desistiram de dominar o mundo...', 1.1),
    ('l13', 'e abriram uma pastelaria!', 1.05),
    ('l14', 'Em uma semana, a fila dava a volta no quarteirão!', 1.12),
    ('l15', 'E aí? Quem venceu: os ninjas... ou o Brasil? Comenta aí!', 1.12),
]
k = Kokoro(os.path.join(D, 'tts', 'kokoro-v1.0.onnx'), os.path.join(D, 'tts', 'voices-v1.0.bin'))
CHAIN = "aresample=44100,equalizer=f=150:t=q:w=1:g=2,equalizer=f=3500:t=q:w=1:g=3,acompressor=threshold=-18dB:ratio=3:attack=5:release=80"
res = {}
for key, text, sp in LINES:
    out = os.path.join(OUT, key + '.wav'); raw = os.path.join(OUT, key + '_raw.wav')
    s, sr = k.create(text.lstrip('.'), voice='pm_alex', speed=min(1.45, sp * 1.22), lang='pt-br')
    thr = 0.01 * np.abs(s).max(); idx = np.where(np.abs(s) > thr)[0]
    s = s[max(0, idx[0] - 400): idx[-1] + 800]
    sf.write(raw, s, sr)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', CHAIN, '-ac', '1', out], check=True)
    res[key] = round(sf.info(out).duration, 3)
json.dump(res, open(os.path.join(D, 'lines.json'), 'w'), indent=1)
print(res); print('total', round(sum(res.values()), 1))
