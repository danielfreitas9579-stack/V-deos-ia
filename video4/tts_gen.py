"""Narração do vídeo 4 (Kokoro pm_alex, animada) — gera audio/lines/*.wav e lines.json"""
import json, os, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
LINES = [
    ('l00', 'E se o Lula e o Bolsonaro...', 1.12),
    ('l01', 'virassem uma pessoa só?', 1.12),
    ('l02', 'Depois de mais uma briga daquelas...', 1.12),
    ('l03', 'um raio misterioso atingiu os dois...', 1.08),
    ('l04', 'e eles se fundiram!', 1.05),
    ('l05', 'Nasceu o Lulonaro!', 1.0),
    ('l06', 'O bordão dele? Companheiro... tá ok?', 1.08),
    ('l07', 'No almoço: churrasco... na garupa da moto!', 1.12),
    ('l08', 'Discurso de seis horas... só fazendo joinha!', 1.12),
    ('l09', 'Metade dele queria ir pra um lado... a outra metade, pro outro!', 1.15),
    ('l10', 'Mas o pior... ainda estava por vir.', 0.95),
    ('l11', 'Ele começou a discutir... com ele mesmo!', 1.1),
    ('p0', 'Sim!', 1.15), ('p1', 'Não!', 1.15),
    ('l12', 'Pra resolver, fez uma eleição... contra ele mesmo.', 1.1),
    ('l13', 'E o resultado? Empate. De novo!', 1.08),
    ('l14', 'Mas pela primeira vez na história...', 1.08),
    ('l15', 'o Brasil inteiro votou no mesmo cara!', 1.12),
    ('l16', 'E aí? Essa fusão deu certo... ou foi um desastre? Comenta aí!', 1.12),
]
k = Kokoro(os.path.join(D, 'tts', 'kokoro-v1.0.onnx'), os.path.join(D, 'tts', 'voices-v1.0.bin'))
CHAIN = "aresample=44100,equalizer=f=150:t=q:w=1:g=2,equalizer=f=3500:t=q:w=1:g=3,acompressor=threshold=-18dB:ratio=3:attack=5:release=80"
res = {}
for key, text, sp in LINES:
    out = os.path.join(OUT, key + '.wav'); raw = os.path.join(OUT, key + '_raw.wav')
    s, sr = k.create(text.lstrip('.'), voice='pm_alex', speed=min(1.4, sp * 1.13), lang='pt-br')
    thr = 0.01 * np.abs(s).max(); idx = np.where(np.abs(s) > thr)[0]
    s = s[max(0, idx[0] - 400): idx[-1] + 800]
    sf.write(raw, s, sr)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', CHAIN, '-ac', '1', out], check=True)
    res[key] = round(sf.info(out).duration, 3)
json.dump(res, open(os.path.join(D, 'lines.json'), 'w'), indent=1)
print(res); print('total', round(sum(res.values()), 1))
