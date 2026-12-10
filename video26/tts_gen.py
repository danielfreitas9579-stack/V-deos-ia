"""Vídeo 26: Como seria viver no mundo de One Piece — narração Kokoro pm_alex (voz aprovada)."""
import json, os, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
CHAIN = "asetrate=24000*1.2,aresample=44100,atempo=0.8333,highpass=f=90,equalizer=f=3000:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,volume=2.0"
k = Kokoro(os.path.join(D, 'tts', 'kokoro-v1.0.onnx'), os.path.join(D, 'tts', 'voices-v1.0.bin'))
LINES = [
    ('s0', 'Como seria viver no mundo de Uan Páis?'),
    ('s1', 'Pra começar... o mundo é quase todo mar. E você mora numa ilhazinha, no meio do oceano.'),
    ('s2', 'Pra ir pra qualquer lugar, só de navio. E quase todo mundo sonha em ser pirata!'),
    ('s3', 'Mas cuidado... o mar é cheio de monstros marinhos gigantes!'),
    ('s4', 'Aí um dia você acha uma fruta estranha... come... e ganha um superpoder!'),
    ('s5', 'Mas tem um preço: nunca mais vai conseguir nadar.'),
    ('s6', 'Você vira pirata... e aparece o seu cartaz de procurado. Cem milhões de bérris!'),
    ('s7', 'Aí a Marinha vem atrás de você... com canhão e tudo!'),
    ('s8', 'Mas no fim do dia... tem festa com a sua tripulação.'),
    ('s9', 'E aí? Você seria pirata... ou da Marinha? Comenta aí!'),
]
res = {}
for key, text in LINES:
    s, sr = k.create(text, voice='pm_alex', speed=1.06 * 1.12, lang='pt-br')
    thr = 0.01 * np.abs(s).max(); idx = np.where(np.abs(s) > thr)[0]; s = s[max(0, idx[0] - 300): idx[-1] + 700]
    raw = os.path.join(OUT, key + '_raw.wav'); fx = os.path.join(OUT, key + '.wav'); sf.write(raw, s, sr)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', CHAIN, '-ac', '1', fx], check=True)
    res[key] = round(sf.info(fx).duration, 3)
json.dump(res, open(os.path.join(D, 'lines.json'), 'w'), indent=1); print(res, 'total', round(sum(res.values()), 1))
