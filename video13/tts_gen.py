"""Narração do vídeo 4 (Kokoro pm_alex, animada) — gera audio/lines/*.wav e lines.json"""
import json, os, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
L, C = 'voce', 'cel'
LINES = [
    ('l00', 'E se todas as pessoas do mundo sumissem... menos você?', 1.0, L),
    ('l01', 'Você acorda... e a cidade tá em silêncio total.', 1.0, L),
    ('l02', 'Nenhum carro. Nenhuma buzina. Ninguém.', 0.95, L),
    ('l03', 'No começo, parece um sonho: um shopping inteiro só pra você!', 1.05, L),
    ('l04', 'Videogame de graça, sorvete à vontade... a cidade vira o seu parque.', 1.05, L),
    ('l05', 'Mas sem ninguém nas usinas... em um ou dois dias, a energia acaba.', 1.05, L),
    ('l06', 'A internet cai. O celular vira um peso de papel.', 1.02, L),
    ('l07', 'Mas o pior... ainda estava por vir.', 0.92, L),
    ('l08', 'Os bichos tomam conta: cachorros em bando e vacas passeando na avenida.', 1.05, L),
    ('l09', 'Em um ano, o mato começa a rachar o asfalto.', 1.02, L),
    ('l10', 'Em vinte anos, tem árvore crescendo dentro dos prédios.', 1.02, L),
    ('l11', 'Em cem anos, os prédios começam a cair.', 1.0, L),
    ('l12', 'E você, sozinho... fazendo amizade com uma bola de vôlei.', 1.02, L),
    ('l13', 'Até que um dia... você escuta um barulho.', 0.98, L),
    ('l14', 'Era o seu despertador. Tudo foi um sonho... e você tá atrasado pra escola!', 1.05, L),
    ('l15', 'E você? O que faria sozinho no mundo? Comenta aí!', 1.05, L),
]
VOICE = {L: 'pm_alex', C: 'pm_santa'}
CHAINS = {
    L: "asetrate=24000*1.2,aresample=44100,atempo=0.8333,highpass=f=90,equalizer=f=3000:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,volume=2.0",
    C: "asetrate=24000*1.08,aresample=44100,atempo=0.9259,flanger=delay=3:depth=2:speed=0.5,aecho=0.8:0.85:7:0.35,highpass=f=120,equalizer=f=2500:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,volume=2.0",
}
k = Kokoro(os.path.join(D, 'tts', 'kokoro-v1.0.onnx'), os.path.join(D, 'tts', 'voices-v1.0.bin'))
res = {}
for key, text, sp, who in LINES:
    out = os.path.join(OUT, key + '.wav'); raw = os.path.join(OUT, key + '_raw.wav')
    s, sr = k.create(text.lstrip('.'), voice=VOICE[who], speed=min(1.45, sp * 1.12), lang='pt-br')
    thr = 0.01 * np.abs(s).max(); idx = np.where(np.abs(s) > thr)[0]
    s = s[max(0, idx[0] - 400): idx[-1] + 800]
    sf.write(raw, s, sr)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', CHAINS[who], '-ac', '1', out], check=True)
    res[key] = round(sf.info(out).duration, 3)
json.dump(res, open(os.path.join(D, 'lines.json'), 'w'), indent=1)
print(res); print('total', round(sum(res.values()), 1))
