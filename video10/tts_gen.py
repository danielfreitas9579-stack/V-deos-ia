"""Narração do vídeo 4 (Kokoro pm_alex, animada) — gera audio/lines/*.wav e lines.json"""
import json, os, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
L, B, P = 'leo', 'bia', 'pai'
LINES = [
    ('p00', 'Meus filhos acharam que eram mentalistas...', 1.0, P),
    ('p01', 'mas esqueceram de uma coisa: eu sou policial investigativo.', 1.02, P),
    ('p02', 'Abri o caso: Operação Celular.', 0.98, P),
    ('p03', 'Evidência número um: três alarmes falsos... e o Léo sempre com um álibi perfeito.', 1.05, P),
    ('p04', 'Evidência número dois: a Bia, do nada, virou a filha perfeita.', 1.05, P),
    ('p05', 'Ninguém lava a louça sem segundas intenções.', 1.0, P),
    ('prh', 'Mas o pior... ainda estava por vir.', 0.92, P),
    ('p06', 'Foi aí que eu ativei... o modo mentalista.', 0.95, P),
    ('p07', 'Celular quente às duas da manhã... mas o Léo roncava. Então quem tava jogando?', 1.05, P),
    ('p08', 'A digital na tela dele... era pequenininha.', 1.0, P),
    ('k0', 'Foi ela!', 1.1, L), ('k1', 'Foi ele!', 1.1, B),
    ('p09', 'Os dois mentiram. Os dois armaram.', 1.0, P),
    ('p10', 'Celular do Léo: confiscado. Celular da Bia: confiscado.', 1.02, P),
    ('p11', 'E dessa vez... trancados no cofre.', 0.98, P),
    ('p12', 'Agora os dois lavam a louça juntos. Toda noite.', 1.0, P),
    ('p13', 'Mentalista é bom... mas pai policial é melhor.', 0.98, P),
    ('p14', 'Parte quatro? Comenta: quem é o maior mentalista da família?', 1.05, P),
]
VOICE = {L: 'pm_alex', B: 'pf_dora', P: 'pm_santa'}
CHAINS = {
    L: "asetrate=24000*1.2,aresample=44100,atempo=0.8333,highpass=f=90,equalizer=f=3000:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,volume=2.0",
    B: "asetrate=24000*1.28,aresample=44100,atempo=0.78125,highpass=f=150,equalizer=f=3500:t=q:w=1:g=3,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,volume=2.0",
    P: "asetrate=24000*0.88,aresample=44100,atempo=1.1364,equalizer=f=110:t=q:w=1:g=5,equalizer=f=3000:t=q:w=1:g=3,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,aecho=0.8:0.4:40|80:0.1|0.05,volume=2.0",
}
k = Kokoro(os.path.join(D, 'tts', 'kokoro-v1.0.onnx'), os.path.join(D, 'tts', 'voices-v1.0.bin'))
res = {}
for key, text, sp, who in LINES:
    out = os.path.join(OUT, key + '.wav'); raw = os.path.join(OUT, key + '_raw.wav')
    s, sr = k.create(text.lstrip('.'), voice=VOICE[who], speed=min(1.45, sp * 1.22), lang='pt-br')
    thr = 0.01 * np.abs(s).max(); idx = np.where(np.abs(s) > thr)[0]
    s = s[max(0, idx[0] - 400): idx[-1] + 800]
    sf.write(raw, s, sr)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', CHAINS[who], '-ac', '1', out], check=True)
    res[key] = round(sf.info(out).duration, 3)
json.dump(res, open(os.path.join(D, 'lines.json'), 'w'), indent=1)
print(res); print('total', round(sum(res.values()), 1))
