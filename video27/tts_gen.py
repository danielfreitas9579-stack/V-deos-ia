"""Vídeo 27 (Pixel Heróis ep. 1) — Kokoro pm_alex, voz aprovada."""
import json, os, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
LINES = [
    ('l00', 'Essa é a cidade Píxel Heróis.', 0.98),
    ('l01', 'Uma cidade onde quase todo mundo nasce com um superpoder.', 1.02),
    ('l02', 'E no centro dela... fica a academia de heróis. Só que ela tá vazia.', 1.0),
    ('l03', 'Quem vai estudar aqui... é você!', 1.0),
    ('l04', 'Segue o perfil, e comenta o seu nome... e o poder que você quer ter.', 1.04),
    ('l05', 'Fogo, gelo, voar, ficar invisível... vale quase tudo. Só não pode poder apelão!', 1.06),
    ('l06', 'E escolhe o seu lado: herói... ou vilão?', 1.0),
    ('l07', 'Os dez primeiros entram na primeira turma! E o primeiro de todos... vira o herói número um!', 1.04),
    ('l08', 'Agora vota: agência de heróis... ou arena de treino?', 1.0),
    ('l09', 'Segue, e comenta o seu poder!', 1.0),
]
CHAIN = "asetrate=24000*1.2,aresample=44100,atempo=0.8333,highpass=f=90,equalizer=f=3000:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,volume=2.0"
k = Kokoro(os.path.join(D, 'tts', 'kokoro-v1.0.onnx'), os.path.join(D, 'tts', 'voices-v1.0.bin'))
res = {}
for key, text, sp in LINES:
    out = os.path.join(OUT, key + '.wav'); raw = os.path.join(OUT, key + '_raw.wav')
    s, sr = k.create(text, voice='pm_alex', speed=sp * 1.12, lang='pt-br')
    thr = 0.01 * np.abs(s).max(); idx = np.where(np.abs(s) > thr)[0]; s = s[max(0, idx[0] - 400): idx[-1] + 800]
    sf.write(raw, s, sr); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', CHAIN, '-ac', '1', out], check=True)
    res[key] = round(sf.info(out).duration, 3)
json.dump(res, open(os.path.join(D, 'lines.json'), 'w'), indent=1); print(res, 'total', round(sum(res.values()), 1))
